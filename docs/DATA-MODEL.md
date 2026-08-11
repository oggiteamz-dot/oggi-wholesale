---
topic: data-model
status: current
date: 2026-08-11
supersedes: docs/archive/PRD-v2-2026-08-02.md §7
---

# Data model — normative

**This is the specification, not a description.** Where it says *must* or *never*,
that is binding on any change to the product.

It carries forward §7 of PRD v2 (2 August 2026) in full, corrected against the
source on 11 August 2026. Where the specification and the code currently differ,
**both are stated**, and which one is authoritative is named explicitly — because
the alternative is a document that quietly describes a bug as if it were intent.
That has already happened once in this product's history and cost the size axis.

---

## 1. The product object

```js
product = {
  id, name, ref, price, was, material, mode, cost, moq, supplier, country,

  axes:  ["Colour", "Size"],              // 0, 1 or 2. DECLARED per product.
  cols:  [ {name, hex, img} ],            // axis-1 values, as objects
  sizes: ["S","M","L","XL"],              // axis-2 values

  stock: …,                               // see §3 — two shapes exist today
  loc:   { "L1": …, "L2": … },            // per location, SAME shape as stock

  sizingStatus: "ok" | "needsSizing"      // migration flag — see §5
}
```

**Correction against v2.** v2 specified `cols: [{name, hex, img, barcode}]`. In the
source, `hex` and `img` are present (12 occurrences each); **`barcode` is not a
field on `cols`.** Per-colour barcodes are generated rather than stored
(`barcodeSVG`). If stored per-colour barcodes are wanted, that is a new field and
a decision, not an existing capability.

**Axes are generic.** The UI labels them Colour and Size by default but reads
whatever the product declares, so the same model serves flavour × pack-size, or
model × storage, with no schema change. `pAxes()` derives them from whether
`cols` and `sizes` are populated.

---

## 2. Variant keys

| Axes declared | Key format | Example |
|---|---|---|
| 2 | `"<Axis1>\|<Axis2>"` | `"Blue\|M"` · `"Mango\|500ml"` |
| 1 | the single axis value, **no pipe** | `"Blue"` |
| 0 | the reserved key **`_total`** | `_total` |

Implemented at `vkey()` (`app/index.html:645`); the full declared grid is
enumerated by `variantKeysOf()` (`756`).

**Three binding rules:**

1. **`_total` wins over `{total: n}`.** Three shapes were once in circulation for
   a product with no axes: `_total` (the Inventory design), `{total: n}` (a later
   build note), and a bare positional array (the code). `_total` is authoritative
   **because it lives in the same keyspace as real variants, so one map shape
   covers every product.** A colour literally named `_total` is not a realistic
   collision. If `{total: n}` is encountered in legacy data, convert it.

2. **Keys are stable identifiers. Renaming a colour REMAPS its keys.** It must
   never delete-and-recreate. Delete-and-recreate silently destroys that colour's
   stock, and has done — this is a confirmed regression, not a hypothetical.

3. **Axis order is fixed by `axes[]` and is NEVER inferred from key content.**
   Do not split `"Blue|M"` to discover which axis is which. A colour containing a
   pipe, or a size that looks like a colour name, breaks any parser that guesses.

---

## 3. Stock — two shapes, one reader

Stock is keyed by **(location × variant)**. Two representations are live at once,
deliberately, during the migration:

```js
// LEGACY — positional array, indexed by colour, no size axis
p.stock = [120, 80, 8, 60]
p.loc   = { "L1": [100, 60, 8, 40], "L2": [20, 20, 0, 20] }

// CURRENT — keyed map, carries the size axis
p.stock = { "Blue|M": 24, "Blue|L": 8, "Red|M": 0 }
p.loc   = { "L1": { "Blue|M": 20, … }, "L2": { … } }
```

**The per-location form carries the legacy shape too.** That is the harder half of
the migration and is easy to miss: converting `p.stock` without converting every
`p.loc[locId]` leaves the product internally inconsistent.

### The invariant

```
p.stock[i] === Σ over locations p.loc[loc][i]        // app/index.html:544
```

**Product-level stock is the sum of its locations, at all times, in both shapes.**
Any write to one must maintain the other. This invariant is stated in the source
and was, until now, recorded in no document — which meant a developer working from
the documents alone could have broken it without ever seeing it.

### Reading it safely

| Function | Line | Reads |
|---|---|---|
| `isMapStock(raw)` | — | which shape this location is in |
| `stockVOf(p, wid)` | ~782 | **either** shape → variant-keyed totals. **Use this.** |
| `stockMapOf(p)` | 653 | legacy array → colour-keyed map. Legacy path only |
| `hasVariantStock(p, wid)` | ~800 | whether this product holds real per-size numbers |
| `blockedByVariantStock(p, loc)` | — | gates behaviour that needs per-size numbers |

**New code must read through `stockVOf`.** Reading `p.stock` directly assumes a
shape and will be wrong for half the catalogue.

### Reserved, deliberately unused

**Batch and expiry remain nullable extra dimensions per the Inventory design, so
FMCG works later with no schema change.** They are not implemented. They must not
be designed out — a normalisation that closes the door on them is a regression
against a decision already taken.

---

## 4. Order lines

An order line is a **matrix**, never a scalar.

```js
line = {
  pid,
  cells: [ {v:"Blue|M", q:5}, {v:"Blue|L", q:3}, {v:"Red|M", q:2} ],
  packs: [ {v:"Blue", pack:"Pack A", count:2} ],   // prepack / full-series modes
  note, voice, shipped
}
```

- **`cells`** carries per-variant quantities — open-stock mode, and the resolved
  quantities in every other mode.
- **`packs`** carries pack-level intent for **prepack and full-series** modes: the
  buyer chose *two of Pack A in Blue*, not twelve individual cells. Both are
  needed: `cells` is what the warehouse picks, `packs` is what the buyer meant and
  what the invoice should say.
- **`voice`** is a voice note attached to the line (39 occurrences in source).
- **`shipped`** drives per-line partial shipment.

**A line must always be pick-ready** — `Red-S×3, Red-M×5, Blue-L×2` — and must
**never** collapse to a lumped number.

**Why this is a data-model rule and not a rendering rule.** The multi-colour
collapse was once diagnosed as a line-*emission* bug. It is not. There was nowhere
to put a per-variant quantity, so the cart was *forced* to lump. **Fixing emission
alone does not fix it**, and a remediation that says "emit per-colour lines"
repairs the symptom while permanently cementing the missing size dimension. That
exact instruction appeared in a previous PRD and would have reproduced the bug on
purpose.

**Correction against v2.** v2 specified a `sellHow` field on the line. **It does
not exist in the source** (zero occurrences). The selling mode is carried on the
product as `mode`. Either the line needs it — in which case it is new work — or
the spec was aspirational. Recorded rather than silently dropped.

---

## 5. Migration — array to keyed map

Ordered. Do not reorder.

1. **Convert each positional `stock[i]` to `{"<colourName>": qty}`** — a **1-axis**
   map. **No number changes. Totals are preserved exactly.** Then do the same for
   every `p.loc[locId]`, preserving the §3 invariant.
2. **Set `sizingStatus: "needsSizing"`** on any product that declares `sizes[]`.
3. That product shows a one-time *"Set your size split"* prompt in the editor. The
   wholesaler enters the real per-size numbers **once**; the app then writes 2-axis
   keys and sets `sizingStatus: "ok"`.
4. **NEVER invent a split.** Dividing 47 units across four sizes is wrong for every
   product and undetectable afterwards. Rejected explicitly, permanently.
5. **Legacy `colours:[0,1,2,3]` palette-index products must be converted to `cols[]`
   objects FIRST.** `pcv()` already reads both shapes; **the migration must not.**
   A migration that tolerates two input shapes will silently mis-key one of them.

**Correction against v2.** The source currently sets `sizingStatus='ok'` and never
writes `"needsSizing"` — step 2 is **specified and not yet implemented**. The
prompt in step 3 therefore has no trigger. This is an open gap in FEAT-0002, and
it is the reason the migration is per-product-manual today.

**Proof obligation.** `variantSelfTest()` (`719`) runs against whatever data is
actually loaded and asserts that every unit survives and that migrate → revert is
byte-identical. **Run it after any migration work.** A migration without that
assertion is a gamble.

---

## 6. What the corrected model unblocks

Eight capabilities, one change:

1. Colour × size stock
2. Per-colour and per-size barcodes
3. **Size-break / breakage table** — which sizes broke the run
4. Correct stock deduction on confirm
5. **Stock capping in all four selling modes** (FEAT-0001)
6. Correct variant velocity and breakout detection — a style can look dead in
   aggregate while `Blue|M` is stocking out
7. Valuation and dead-stock by variant
8. **Sell-How v2 Mode A's colour × size grid**

Items 3 and 8 are named planned artefacts that exist nowhere else in this
repository. They are recorded here so they remain findable.

---

## 7. Other persisted state

`DATA_KEYS` — **14 keys**, the exact list the sync writes:

```
buyer · wholesalers · products · catalogs · requests · orders ·
invMoves · locations · clients · invSettings · salesCarts ·
repRequests · wholesalerSignups · auditLog
```

- **`locations` is LIVE** — locations, transfers and per-location stock all ship.
- **`users` was REMOVED** on 2 August 2026. It synced rep accounts with plaintext
  passwords into a document every authenticated tenant downloads. Rep credentials
  are now server-side in `public.reps`. **Any password from before that date must
  be treated as leaked and rotated** — removing it from a file does not un-leak it.
- **`auditLog` was ADDED**, capped at 500 entries.

### Record shapes

```js
orders   = [{ id, wid, buyer, rep, cust:{}, when, pcs, total, status, lines:[], note }]
requests = [{ id, buyer, wid, phone, loc, sells, vol, status }]
```

`requests` is the access-request form contract: `phone`, `loc` (location),
`sells` (what they sell) and `vol` (volume) are the fields a buyer actually fills
in. `orders.rep` is the attribution field for rep-placed orders; `pcs` is the
total piece count.

### Not persisted, on purpose

`theme` · `offline` · `bnav` / `snav` / `onav` (which tab you are on) · `role`,
`wid`, `username`, `authed`, `previewWid` (who is signed in on *this* device) ·
`cart` (local only) · `repsCache` · `sales`.

Declared in `oggi-build.config.json` under `persistence_device_only` so this is a
recorded decision rather than something someone remembers.

### Not persisted, and that is a BUG

`announcements` · `countSession` · `reorderDraft`. See
`docs/AUDIT-2026-08-11.md` §3 and FEAT-0006 / FEAT-0007.

---

## 8. Storage layer

The full picture is in `docs/ARCHITECTURE.md` §2. In one line: everything above
currently lives inside a single JSONB document in a single row —
`wholesale_state` where `id='main'` — plus `localStorage` as the offline cache,
with newer catalogue and rep data in real tables alongside.

**The requirement for the split, carried forward from v2 §11.3 and not to be
quietly dropped:** per-tenant rows **plus an append-only `orders` store.**
Append-only is a durability property, not a normalisation preference — an order
that has been placed must not be rewritable by a later whole-document upsert.
`docs/SPLIT-PLAN.md` §A3 currently specifies the per-tenant half only; the
append-only half is tracked in FEAT-0003.

---

## Provenance

The variant model was specified in *Inventory System — Design & Research*
(24 June 2026), built, and deployed as **backend Version 8**. The 2.0 rewrite
dropped the size axis; PRD v1 then recorded the loss as if it were the intent, and
its remediation item instructed a per-colour fix that would have cemented the
defect. PRD v2 (2 August 2026) corrected it. This file carries that correction
forward, verified against the source.

Original audit references: **T1-1** (rotate the admin credential), **T2-1** (the
multi-colour collapse). Demo tenants: **SQUARE** (`sq`, seeded in
`supabase/02_seed_demo.sql`) and **Milano Garments** (`mg`, in the seeded state
document only).
