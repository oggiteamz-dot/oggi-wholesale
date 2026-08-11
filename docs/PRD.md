# PRD — OGGI Wholesale 2.0 · **v2 (CORRECTED)**

**Supersedes** `[C] PRD — OGGI Wholesale 2.0.md` (v1, 2026-07-16), which must be
marked **⛔ SUPERSEDED — DO NOT BUILD FROM**.

**Prepared:** 2026-08-02. **Status:** working build, deployed live at
`oggi-wholesale.oggi-teamz.workers.dev`. **Not production-safe for real customer
data** (§11).
**Owner:** Hadi Hamza (OGGI). Non-technical product owner — the developer is the
technical authority.

> ### Why v2 exists
> v1 defined product stock as **per-colour only**, with no size dimension, and
> order lines as `{c,q,pid}` — colour, quantity, product id, **no size**.
> That was not the design. The `Colour|Size` variant model was specified in
> `Inventory System — Design & Research` (24 Jun), built, and deployed as backend
> Version 8. The 2.0 rewrite dropped it, and **v1 then wrote the loss down as if
> it were the intent.**
>
> **Anyone who builds v1 faithfully reproduces the bug.** Worse, v1 §11 item 6
> instructs the developer to *"emit **per-colour** order lines"* — following that
> remediation repairs the multi-colour defect while permanently cementing the
> missing size dimension.
>
> Every change from v1 is marked **`[v2]`** and justified. Nothing from v1 has
> been silently dropped.

---

## 1. One-paragraph summary

*(unchanged from v1)* OGGI Wholesale 2.0 is a single-file web app (one
`index.html`, vanilla JavaScript, no build step) that lets a fashion **buyer**
(retail shop) discover wholesalers, request access, browse a catalog, and place
orders using four wholesale selling modes; lets a **wholesaler** manage products,
catalogs, orders, clients and inventory; and gives the **owner** (OGGI) a CRM
over every wholesaler. Deployed as a Cloudflare Worker, sharing data through a
single Supabase row plus a localStorage offline cache. An excellent **UX
prototype** with a weak **backend/security model**.

## 2. Goals & non-goals

**Goals** *(unchanged)* — buyer places a correct order on a phone in under a
minute · support the four real selling models · self-serve wholesaler console ·
owner CRM · offline-first, syncs, never loses work.

**Non-goals (current phase)** — payments/checkout · shipping/logistics/invoicing/
accounting · native iOS/Android.

**`[v2]` Multi-currency — status changed from flat non-goal to OPEN QUESTION.**
v1 declared single-`$` a non-goal. The pre-2.0 CRM carried a per-wholesaler
`currency` field with no successor. Lebanon is a two-currency market. Flagged for
Hadi; not scheduled. *Recording it so it is a decision, not an amnesia.*

## 3. Personas & roles

| Role | Who | Core jobs |
|---|---|---|
| **Buyer** | Retail shop owner / purchaser | Find wholesalers → request access → browse → order → track |
| **Wholesaler** | Supplier account (SQUARE, Milano) | Dashboard, products, catalogs, orders, clients, inventory |
| **Owner** | OGGI operator (Hadi) | CRM over all wholesalers, create accounts + logins, all requests & orders |
| **`[v2]` Salesperson / rep** | Wholesaler's own staff, created by the wholesaler | Orders **on behalf of** a client; own client list, own order history, per-client held carts |

**`[v2]` The rep role was missing from v1 entirely** and is fully built
(8 features, verified in code 2 Aug).

**`[v2]` Credentials removed from this document.** v1 §3 printed the live admin
password in plaintext. Treat it as **leaked** and rotate it (audit T1-1).
Demo logins now live in Supabase Auth, not in page code.

## 4. Selling models (the domain heart)

1. **Open stock** — any quantity per variant, capped at live on-hand.
2. **Prepack** — fixed packs; one pack = a preset size run (`PACK_RUN` = 36:1,
   37:2, 38:3, 39:3, 40:2, 41:1 · `PACK_UNIT` 12 pcs). Buyer chooses pack count.
3. **Full series** — the complete size run; buyer chooses how many series.
4. **Ratio pack** — buyer picks sizes/colours; `RATIO_CURVE` auto-fills.

**`[v2]` Correctness gaps restated at the correct root:**
- v1 called the multi-colour collapse (T2-1) a *line-emission* bug. It is not.
  It is a **data-model** bug: there is nowhere to put a per-variant quantity, so
  the cart is forced to lump. Fixing emission alone does not fix it.
- Only **open** mode caps against stock. `chgPack` / `chgSeries` / `chgPacks`
  check nothing — a buyer can stage an order for a zero-stock product in three
  of the four modes. **All four modes are size-run-shaped, so none can be capped
  correctly until stock carries the size axis.**

## 5. Primary user journeys

**J1 — Buyer onboarding & first order.** Sign in → Suppliers → request access →
approval → launched catalogs → product → mode-aware ordering → cart → place order
→ lands in the wholesaler's Orders as `new`.
**`[v2]` v1's "single most important functional fix" (unpersisted access request)
was FIXED and deployed 2 Aug** — version `a71c0d3b`. `denyReq` had the same
defect and is fixed in the same deployment.

**J2 — Wholesaler fulfilment.** **`[v2]` The ladder is FOUR stages, not three:**
`new → confirmed → packed → shipped`, plus per-line `toggleLineShipped` for
partial shipments. On **confirm**, stock deducts and an inventory OUT movement is
logged. `packed` is a pure status flag with no stock effect.

**J3 — Catalog management.** Products (price, was, material, mode, **`[v2]`
per-variant stock**, cost) → Catalogs (curate, catalog-special prices, launch
toggle) → Preview as customer.

**J4 — Inventory intelligence.** Dashboard · Alerts (breakout detection: a
variant selling ≥1.5× the sibling median while low → reorder flag) · Stock ·
Receive · Movements · Valuation. **`[v2]` Breakout detection is the system's
stated #1 job** — *"the Blue tee is flying and nobody noticed"* — and it is
**strictly weaker without the size axis**: a style can be dead in aggregate while
`Blue|M` is stocking out.

**J5 — Owner CRM.** Totals → Wholesalers (CRUD + login provisioning, toggle
active) → drill into products/requests/orders. **`[v2]` Of the six specified
owner features, three are NOT built:** audit log, deactivation reason + notice,
2-signal at-risk flag. The billing renewals list is partial (fields exist; no
sorted list, badges, or "mark paid").

## 6. Functional requirements (by module)

**Auth & session** — single login; role from credentials; persists across
reloads; sign out clears. *(Must be server-side — §11.)*

**Buyer** — supplier marketplace · access-request form · catalog list (launched
only) · product list · mode-aware product page · colour gallery · quantity keypad
· cart · place order · account. **`[v2]` Plus 13 shipped features:** order-status
timeline · reorder from history · searchable order history · MOQ/pack-size
stepper · out-of-stock labelling · edit-while-`new` + change request · activity
feed · supplier directory · favourites · low-stock & price-change badges · order
notes · "ordered N times" line.

**Wholesaler** — dashboard KPIs · product CRUD incl. **`[v2]` per-variant stock**
+ internal cost · multi-catalog builder · preview-as-customer · orders inbox ·
client/request approve-deny · inventory. **`[v2]` Plus:** pick-list · reorder ·
bulk price update · duplicate-as-template · archive/discontinue · notify new
arrivals · WhatsApp broadcast helper · days-since-last-order · per-client notes ·
locations & transfers · barcodes · cycle count.

**Owner** — platform KPIs · wholesaler CRUD incl. login provisioning ·
per-wholesaler products · global requests & orders · **`[v2]`** universal search ·
onboarding checklist.

**`[v2]` Salesperson** — searchable/recency-sorted client list · own order history
· wholesaler's orders-by-rep summary · coverage snapshot · **concurrent per-client
carts** · rep-curated "usual order" · call/visit note · rep→wholesaler request note.

**Cross-cutting** — two themes · offline banner · guided tours · reset-demo ·
**`[v2]`** PWA install (4 role manifests + service worker).

---

## 7. `[v2]` DATA MODEL — **THE CORE CORRECTION**

### 7.1 What v1 said (wrong)

```
products {wid:[{ …, colours[], stock[] }]}     // stock[] is per-colour
orders   [{ …, lines:[{c, q, pid}] }]          // colour, qty, product — no size
```

### 7.2 What the code actually does today (worse than v1 admitted)

```js
mkProduct(...) → { colours:[0,1,2,3],        // indices into a global palette
                   stock:[120,80,8,60] }     // POSITIONAL array, indexed by colour
p.loc = { "L1":[120,80,8,60], "L2":[…] }     // per-location, same positional index
recalcStock(p,wid): nc = p.colours.length    // the only axis that exists
order line: { c, q, pid, note, voice, shipped? }   // c = colour NAME string
```

Stock is a **positional array keyed by colour index**. `p.stock[2]` is "the third
colour". There is no size anywhere in stock, at any location.

**Three competing representations exist across the estate:**

| Source | No-variant key | Variant stock |
|---|---|---|
| `Inventory System — Design & Research` §3 | `_total` | `{"Colour\|Size": qty}` |
| `BUILD STATUS & HANDOFF` session 5 | `{total: n}` | `{"Colour\|Size": qty}` |
| **The live code** | *(none)* | **positional array by colour index** |

### 7.3 `[v2]` THE CORRECTED MODEL (normative)

**A variant is generic.** The product declares its own axes; the app labels them
Colour/Size by default but reads whatever the product defines.

```js
product = {
  id, name, ref, price, was, material, mode, cost, moq, supplier…,
  axes:   ["Colour","Size"],                 // 0, 1 or 2 axes. Declared per product.
  cols:   [{name, hex, img, barcode}],       // axis-1 values (colour objects)
  sizes:  ["S","M","L","XL"],                // axis-2 values
  stock:  { "Blue|M": 24, "Blue|L": 8, "Red|M": 0 },   // ← KEYED MAP, not an array
  loc:    { "L1": { "Blue|M": 20, … }, "L2": { … } },  // same keys, per location
  sizingStatus: "ok" | "needsSizing"         // migration flag — see 7.5
}
```

**Variant key rules (resolves the three-way conflict — this is F2):**

| Axes declared | Key format | Example |
|---|---|---|
| 2 | `"<Axis1>\|<Axis2>"` | `"Blue\|M"`, `"Mango\|500ml"` |
| 1 | the single axis value, **no pipe** | `"Blue"` |
| 0 | the reserved key **`_total`** | `_total` |

- `_total` wins over `{total:n}` — it lives in the same keyspace as real variants,
  so one map shape covers every product. A colour literally named `_total` is not
  a realistic collision.
- **Keys are stable identifiers.** Renaming a colour **remaps its keys** — it must
  never delete-and-recreate (that is confirmed regression #3, which silently
  destroys stock).
- Axis order is fixed by `axes[]` and never inferred from key content.

**Order lines become a matrix, not a scalar:**

```js
line = { pid, sellHow,
         cells: [ {v:"Blue|M", q:5}, {v:"Blue|L", q:3}, {v:"Red|M", q:2} ],
         packs: [ {v:"Blue", pack:"Pack A", count:2} ],   // prepack / series modes
         note, voice, shipped }
```

**A line must always be pick-ready** — `Red-S×3, Red-M×5, Blue-L×2` — and must
never collapse to a lumped number. This is the fix v1 §11.6 got wrong.

**Stock is keyed by (location × variant).** Batch/expiry remain **nullable** extra
dimensions per the Inventory design, so FMCG works later with no schema change.

### 7.4 `[v2]` What this unblocks

Colour × size stock · per-colour(-and-size) barcodes · size-break/breakage table ·
correct deduction on confirm · stock capping in all four selling modes · correct
variant-velocity and breakout detection · valuation and dead-stock by variant ·
Sell-How v2 Mode A's colour × size grid. **Seven open items, one change.**

### 7.5 `[v2]` Migration (decision taken 2 Aug: **ask the wholesaler per product**)

1. Convert each positional `stock[i]` to `{"<colourName>": qty}` — a **1-axis**
   map. **No number changes; totals are preserved exactly.**
2. Set `sizingStatus:"needsSizing"` on any product that declares `sizes[]`.
3. That product shows a one-time "Set your size split" prompt in the editor. The
   wholesaler enters the real per-size numbers **once**; the app then writes
   2-axis keys and sets `sizingStatus:"ok"`.
4. **Never invent a split.** Dividing 47 across 4 sizes is wrong for every
   product and undetectable afterwards. Rejected explicitly.
5. Legacy `colours:[0,1,2,3]` palette-index products must be converted to `cols[]`
   objects first — `pcv()` already reads both; the migration must not.

### 7.6 Other state (corrected)

**`[v2]` `DATA_KEYS` is 14 keys, not the 9 v1 listed:**
`users, buyer, wholesalers, products, catalogs, requests, orders, invMoves,
locations, clients, invSettings, salesCarts, repRequests, wholesalerSignups`.

- **`[v2]` `locations` is LIVE**, not "defined but unused (dead)" as v1 states —
  locations, transfers and per-location stock all ship.
- **`[v2]` `users` must be removed from `DATA_KEYS`.** It syncs rep accounts with
  **plaintext passwords** into the shared doc, which every authenticated tenant
  downloads. Open Tier-1 item.
- **orders** `[{id,wid,buyer,rep,cust{},when,pcs,total,status,lines[],note}]`
- **requests** `[{id,buyer,wid,phone,loc,sells,vol,status}]`

### 7.7 Persistence *(unchanged, still the root problem)*

localStorage `oggi_wholesale_v1` (offline cache) + Supabase
`public.wholesale_state` — **the entire business for all tenants in ONE row
`id='main'`**, upserted whole. Last-write-wins. **`[v2]`** Partial branch sync
(1 Aug) narrowed the blast radius; the architecture is unchanged.

---

## 8. Non-functional requirements

*(unchanged)* Mobile-first, desktop ≥900px · offline-capable · tap-ack <100 ms,
60 fps, LCP <2.5 s · OGGI brand dark green-black + mint `#54E5A0`, **no eye icon,
no 6-point star** · `*.workers.dev` only (`*.pages.dev` is blocked on the owner's
network) · fully commented, handoff-ready code.

## 9. Tech stack

*(unchanged)* Vanilla HTML/JS/CSS, single file, no build · Poppins · CSS-gradient
imagery · Supabase JS v2 from CDN · Cloudflare Worker static upload.

## 10. `[v2]` Deploy & assets — **CORRECTED, v1 IS DANGEROUS HERE**

v1 says upload three files (`index.html` + two logos). **The build is now a PWA
and requires all 12.** Uploading three would silently strip install, icons and
offline support.

```
index.html · sw.js
manifest-default.json · manifest-customer.json · manifest-owner.json · manifest-wholesaler.json
oggi-logo.png · oggi-logo-white.png
icon-192.png · icon-192-maskable.png · icon-512.png · icon-512-maskable.png
```

Cloudflare → Workers & Pages → `oggi-wholesale` → New deployment → upload all 12
→ Deploy (button often needs a second click) → **verify the live URL actually
serves the new bytes**, not just that the dashboard says "deployed".

## 11. Known limitations & the gate to production

1. **Server-side auth.** ✅ largely done (Supabase Auth, Jul 25). **Reps still use
   the client-side fallback. Admin password never confirmed rotated — treat as leaked.**
2. **Per-tenant isolation + real RLS.** ✅ `demo_all` dropped 1 Aug.
3. **Split the `id='main'` row** into per-tenant rows + append-only `orders`. ❌ **open.**
4. **Escape all user input + CSP.** 🟡 `esc()` exists and is used 208×. **No CSP. ❌**
5. **Persist the access-request flow.** ✅ **done and deployed 2 Aug** (`a71c0d3b`).
6. **`[v2]` CORRECTED — v1's wording is a trap.** v1 said *"cap stock across all
   four modes and emit **per-colour** order lines."* Per-colour is not enough and
   locks in the defect. **Requirement: cap stock across all four modes against
   the VARIANT key, and emit per-VARIANT order lines** (§7.3).
7. **`[v2]` Remove `users` from `DATA_KEYS`** — plaintext rep passwords currently
   sync to a doc readable by every authenticated tenant. ❌ **open.**

## 12. What already works well (do not rebuild)

*(unchanged, and re-verified 2 Aug)* Gradient imagery · the two-theme system
engineered so overlays inherit colours · the offline localStorage layer · the
responsive patches · the dependency-free guided-tour engine · inventory
breakout-detection and valuation logic. **`[v2]` Add:** the 4-stage order ladder
with per-line partial shipment, the rep module (8/8), and the buyer round (13/13).

---

## `[v2]` Change log
- **2026-08-02 — v2 created.** Corrected the data model to the variant-keyed
  design (§7), resolved the three-way `_total`/`{total:n}`/positional-array
  conflict, corrected §11.6 from "per-colour" to "per-variant", corrected the
  deploy manifest from 3 files to 12, corrected the order ladder to 4 stages,
  corrected `DATA_KEYS` 9→14, marked `locations` live, added the rep role,
  redacted the admin password, recorded the multi-currency question, and marked
  items 5 and 2 done. **No requirement from v1 was removed.**
