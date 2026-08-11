---
topic: architecture
status: current
date: 2026-08-11
---

# OGGI Wholesale — architecture

What the system actually is, as of 11 August 2026, derived from the source in
this repository rather than from intent. Where the code and a previous document
disagree, this file follows the code.

---

## 1. Shape in one diagram

```
   ┌──────────────────────────────────────────────────────────────┐
   │  BROWSER  (the whole application)                            │
   │                                                              │
   │  app/index.html — 6,249 lines, 23 <script> blocks,           │
   │                   551 functions, no build step               │
   │                                                              │
   │  ┌────────────┬────────────┬────────────┬────────────┐       │
   │  │ view-buyer │ view-seller│ view-owner │  (rep uses │       │
   │  │            │            │            │  seller)   │       │
   │  └────────────┴────────────┴────────────┴────────────┘       │
   │         all driven from one in-memory object: STATE          │
   │                                                              │
   │  localStorage 'oggi_wholesale_v1'  ← instant + offline cache │
   │  service worker sw.js              ← install + shell cache   │
   └────────────────┬─────────────────────────────────────────────┘
                    │  supabase-js v2 from CDN, publishable key
                    ▼
   ┌──────────────────────────────────────────────────────────────┐
   │  SUPABASE (Postgres + Auth + Storage)                        │
   │                                                              │
   │  wholesale_state ─── id='main' ─── doc  (JSONB)              │
   │        ↑ ONE ROW. THE ENTIRE BUSINESS, ALL TENANTS.          │
   │                                                              │
   │  relational, newer:  catalogs · catalog_items ·              │
   │                      catalog_clients · reps · profiles       │
   │  relational, older:  wholesalers · products · clients ·      │
   │                      orders (defined; the app does not use   │
   │                      it — orders live in the blob)           │
   │                                                              │
   │  RPC: client_login · upsert_client · rep_login ·             │
   │       create_rep · get_catalog                               │
   │  view: catalog_products  (cost/supplier/stock stripped)      │
   └──────────────────────────────────────────────────────────────┘
                    │
                    ▼
   ┌──────────────────────────────────────────────────────────────┐
   │  CLOUDFLARE WORKERS — static upload of 12 files              │
   │  https://oggi-wholesale.oggi-teamz.workers.dev               │
   └──────────────────────────────────────────────────────────────┘
```

**Note the two architectures side by side.** The product is mid-migration from a
single JSON document to a relational schema. Catalogues and reps were rebuilt
relationally; the core — products, orders, clients, inventory — was not. Both are
live simultaneously. That is the central fact about this codebase and everything
else follows from it.

---

## 2. The single-row document

`wholesale_state` holds one row, `id = 'main'`, with a JSONB column `doc`
containing fourteen top-level keys:

```
buyer · wholesalers · products · catalogs · requests · orders ·
invMoves · locations · clients · invSettings · salesCarts ·
repRequests · wholesalerSignups · auditLog
```

Write path (`app/index.html:2833`):

```js
function sbPush(){
  clearTimeout(_sbTimer);
  _sbTimer = setTimeout(function(){
    sb.from('wholesale_state')
      .upsert({ id:'main', doc: collectData(), updated_at: … })
      .then(function(){}, function(){});   // ← both callbacks empty
  }, 400);
}
```

Read path (`2836`): `select('doc').eq('id','main').maybeSingle()` — the whole
document, on every load, for every user.

**Properties, stated without euphemism:**

| Property | Consequence |
|---|---|
| Whole-document upsert | Concurrent edits do not merge. The later write replaces everything, including changes it never saw |
| 400 ms debounce | Narrows the window. Does not close it |
| Empty error callback | A failed save is indistinguishable from a successful one |
| One row for all tenants | Row-level security cannot express per-tenant access |
| Full download per client | Every device receives every tenant's data before the UI filters it |
| Base64 image fallback | A failed bucket upload embeds the image in the shared document, silently |

`localStorage` is the cache in front of it, written by `saveLocal()` and read by
`hydrate()`. This is why a same-tab reload test passes while the feature has never
worked on a second device — the reload is served from cache. The runtime check in
`scripts/verify_live.mjs` opens a **fresh browser context** for exactly this
reason and reports `survives_reload` and `survives_fresh_device` separately.
Failing only the second is the fingerprint of this bug.

---

## 3. Identity and roles

Four roles: **buyer**, **sales** (a rep working for a wholesaler), **wholesaler**
(the seller console) and **owner** (OGGI's view across every wholesaler).

Three separate authentication paths, which is unusual and worth understanding:

| Who | How they sign in | Where the credential lives |
|---|---|---|
| Owner, wholesaler | Supabase Auth (email + password) | Supabase Auth. Session re-verified against the server on every load — never trusted from localStorage |
| Buyer | `client_login(wid, user, pass)` RPC | `clients.password_hash`, bcrypt via pgcrypto. Buyers never read the `clients` table |
| Sales rep | `rep_login` / `create_rep` RPCs | `public.reps`, server-side since 2 Aug 2026 |

Each installed PWA shortcut keeps its own Supabase Auth session in its own
localStorage slot (`sb-oggi-<app>-auth`), so signing in on the owner link does not
overwrite the wholesaler link's session in the same browser.

**The rep credentials used to be worse.** Rep accounts previously synced inside
the shared document as `users` with plaintext passwords, readable by every
authenticated tenant. They were moved server-side on 2 August 2026 and `users` was
removed from the persisted key list. The code comment at line 2851 records it.
**Any password that was in that document before 2 August must be treated as
leaked and rotated** — removing it from the file does not un-leak it.

---

## 4. The variant model

**Normative specification: `docs/DATA-MODEL.md`.** This section is the orientation;
that file is what binds. The domain heart. A product declares its own axes; the UI labels them Colour and
Size by default but reads whatever the product defines, so the same model serves
flavour × pack-size later with no schema change.

```
axes = []                → key is the reserved "_total"
axes = ["Colour"]        → key is the colour name,      e.g. "Blue"
axes = ["Colour","Size"] → key is "Colour|Size",        e.g. "Blue|M"
```

Implemented at `vkey()` (`645`), enumerated by `variantKeysOf()` (`756`).

**Stock is mid-migration, deliberately and reversibly.** Two shapes coexist, and
**the per-location breakdown carries the legacy shape too** — converting `p.stock`
without converting every `p.loc[locId]` leaves a product internally inconsistent.
The invariant `p.stock[i] === Σ over locations p.loc[loc][i]` holds at all times
(`app/index.html:544`).

- **Legacy** — a positional array indexed by colour. `stockMapOf()` (`653`)
  projects it into a colour-keyed map.
- **Current** — a keyed map per location. `stockVOf()` (`~782`) reads *either*
  shape via `isMapStock()` and returns variant-keyed totals.

`hasVariantStock(p, wid)` decides per product which world it is in;
`blockedByVariantStock()` gates the behaviours that require real per-size numbers,
such as offering each (colour, size) cell separately during a cycle count.

`migrateProductStock()` / `revertProductStock()` are a matched pair, and
`variantSelfTest()` runs against whatever data is actually loaded to assert that
every unit is preserved and that migrate → revert is byte-identical.

**The migration rule, and it is the right one:** never invent a size split.
Dividing 47 units across four sizes is wrong for every product and undetectable
afterwards. A size-tracked product prompts its wholesaler once for the real
numbers and is marked `sizingStatus: "ok"` only then.

---

## 5. Selling models

Four, and they are the reason a generic B2B cart does not fit this domain:

1. **Open stock** — any quantity per variant, capped at live on-hand.
2. **Prepack** — fixed packs; one pack is a preset size run (`PACK_RUN` 36:1,
   37:2, 38:3, 39:3, 40:2, 41:1 · `PACK_UNIT` 12 pcs). The buyer chooses packs.
3. **Full series** — the complete size run; the buyer chooses how many series.
4. **Ratio pack** — the buyer picks sizes and colours; `RATIO_CURVE` auto-fills.

**Known gap:** only *open* mode caps against stock. `chgPack`, `chgSeries` and
`chgPacks` check nothing, so a buyer can stage an order against zero stock in
three of the four modes. All four modes are size-run-shaped, so none can be capped
correctly until every product carries real per-size stock — which is what §4's
migration is for. One dependency, four symptoms.

---

## 6. Order lifecycle

`new → confirmed → packed → shipped`, plus per-line `toggleLineShipped` for
partial shipment.

- **confirm** deducts stock and writes an inventory OUT movement.
- **packed** is a status flag with no stock effect.
- A buyer may edit an order while it is still `new`; after that they raise a
  change request the seller approves.

Orders live in the JSON document, not in the `orders` table that
`supabase/01_schema.sql` defines. That table is currently unused.

---

## 7. Inventory

Larger than the label suggests. Verified present: dashboard, alerts with breakout
detection, stock view, receive, movements, valuation, locations and transfers,
barcodes, cycle count, forecast, dead stock, ABC analysis, insights, settings.

**Breakout detection is the system's stated first job** — *"the Blue tee is flying
and nobody noticed."* A variant selling at ≥1.5× the median of its siblings while
low on stock raises a reorder flag. It is strictly weaker without the size axis: a
style can look dead in aggregate while `Blue|M` is stocking out. That is the
commercial argument for finishing the variant migration, and it is stronger than
the tidiness argument.

---

## 8. Deployment

Static upload to Cloudflare Workers. **Twelve files, not three** — uploading only
`index.html` and the two logos silently strips PWA install, icons and offline
support:

```
index.html · sw.js
manifest-default.json · manifest-customer.json
manifest-owner.json · manifest-wholesaler.json
oggi-logo.png · oggi-logo-white.png
icon-192.png · icon-192-maskable.png
icon-512.png · icon-512-maskable.png
```

**The click path:** Cloudflare → Workers & Pages → `oggi-wholesale` → New
deployment → upload all 12 → Deploy.

`*.workers.dev` only — `*.pages.dev` is blocked on the owner's network.

After deploying, **verify the live URL serves the new bytes.** A dashboard that
says "deployed" is not evidence. `scripts/verify_live.mjs` does this and also
proves the critical journeys in a fresh browser context.

---

## 9. What is not written down anywhere

Six tables and three functions exist in the live Supabase project and in no file
in this repository: `wholesale_state`, `catalogs`, `catalog_items`,
`catalog_clients`, `reps`, `profiles`, and `get_catalog`, `rep_login`,
`create_rep`.

They were created through the Supabase dashboard. **This repository therefore
cannot rebuild the product it describes.** Fixing that is the first item in
`docs/AUDIT-2026-08-11.md`, and it is an hour of work:

```bash
supabase db dump --schema public > supabase/00_current_schema.sql
```

---

## 10. Constraints that shaped these choices

Not excuses — the reasons the design is what it is, and the reasons a reviewer
should judge it against its own market rather than against a Shopify Plus build.

- **Connectivity in Lebanon is coupled to electricity and is genuinely
  unreliable.** Offline capability is not a nice-to-have here; it is why the
  localStorage-first design exists at all.
- **No build step, deliberately.** A single file that can be uploaded by hand
  survives a context where CI, npm and a stable connection cannot be assumed.
  That decision bought real resilience and cost the maintainability this audit
  documents. Both halves are true.
- **Recurring card payments are unreliable in Lebanon**, which is why the product
  bills nothing and why the roadmap does not assume a subscription can be
  collected.

Sources for all three are in `docs/MARKET-2026-08-11.md` §5.
