---
topic: prd
status: current
version: 3
date: 2026-08-11
supersedes: docs/archive/PRD-v2-2026-08-02.md
---

# PRD — OGGI Wholesale · v3

**11 August 2026 · Owner: Hadi Hamza (OGGI)**
**Status: live and in real use. Not yet safe for a second tenant — §11.**

**Supersedes** `docs/archive/PRD-v2-2026-08-02.md`. Nothing in v2 has been
dropped; where v2 is now out of date, the change is marked **`[v3]`** and the
reason given. v2 corrected v1's data model and that correction has since been
*built* — this version records what was actually shipped, adds the market
position, and states what a technical reviewer should attack.

> **How to read this.** §1–§7 are the product. §8–§10 are how it is built and
> run. §11 is what is wrong with it. §12 is where it stands against the market,
> and it is not flattering. If you have twenty minutes, read §11 and §12.

---

## 1. What it is

A wholesale ordering application for fashion and apparel wholesalers and their
stockists. A **buyer** (a retail shop) finds a wholesaler, requests access,
browses a private catalogue at their own pricing and places an order on a phone.
A **wholesaler** manages products, catalogues, orders, clients, reps and
inventory. A **rep** takes orders on behalf of clients. The **owner** (OGGI) has a
console across every wholesaler.

It installs to a phone home screen as a real app, works with the connection down,
and has no build step: it is static files plus a database.

**It is in daily use.** This is a working product with real orders in it, not a
prototype.

## 2. Goals and non-goals

**Goals.** A buyer places a *correct* order on a phone in under a minute · the
four real wholesale selling models are supported natively, not bent into a
generic cart · a wholesaler runs their whole catalogue and stock themselves ·
OGGI sees across every tenant · it keeps working when the connection does not.

**Non-goals for this phase.** Payments and checkout · shipping, logistics and
invoicing · native iOS and Android apps · e-invoicing compliance (§12.5).

**`[v3]` Multi-currency remains an open question, not a non-goal.** Lebanon is a
two-currency market and the `wholesalers` table already carries a `currency`
field with no UI successor. Recorded so it stays a decision rather than an
amnesia.

## 3. Roles

| Role | Who | What they do | What they must never do |
|---|---|---|---|
| **Buyer** | Retail shop owner or purchaser | Find wholesalers, request access, browse launched catalogues, order, track, reorder | See cost, supplier or stock. See another buyer's pricing |
| **Sales rep** | A wholesaler's own salesperson | Hold concurrent carts for several clients, order on their behalf, log visits | Reach another wholesaler's data |
| **Wholesaler** | The supplier account | Products, catalogues, orders, clients, reps, inventory, locations | See another wholesaler's anything |
| **Owner (OGGI)** | Hadi | Every wholesaler, provisioning, platform totals | — |

**`[v3]` Rep credentials moved server-side on 2 August 2026** (`public.reps`, via
`rep_login` / `create_rep`). They previously synced as plaintext inside the shared
document, readable by every authenticated tenant. **Any rep password that existed
before that date must be treated as leaked and rotated.**

## 4. The selling models — the domain heart

This is the reason a general-purpose B2B cart does not fit, and it is the
strongest technical argument in the product.

1. **Open stock** — any quantity per variant, capped at live on-hand.
2. **Prepack** — fixed packs; one pack is a preset size run (`PACK_RUN` 36:1,
   37:2, 38:3, 39:3, 40:2, 41:1 · `PACK_UNIT` 12 pcs). The buyer chooses packs.
3. **Full series** — the complete size run; the buyer chooses how many series.
4. **Ratio pack** — the buyer picks sizes and colours; `RATIO_CURVE` auto-fills.

Generic B2B platforms make a retailer *"click Add to Cart 30 separate times"* for
one style in several sizes and colours, because they treat every SKU as a
standalone item ([RepSpark](https://www.repspark.com/blog/why-standard-b2b-platforms-fail-apparel-brands)).
Handling the size run as a first-class object is the part of this product that is
genuinely well judged.

**Known gap, unchanged from v2 and still open.** Only *open* mode caps against
stock. `chgPack`, `chgSeries` and `chgPacks` check nothing, so a buyer can stage
an order against zero stock in three of the four modes. All four are size-run
shaped, so none can be capped correctly until per-size stock is complete (§7).

## 5. Journeys

**J1 — Buyer's first order.** Sign in → Suppliers → request access → approval →
launched catalogues → product → mode-aware ordering → cart → place → lands in the
wholesaler's Orders as `new`.

**J2 — Fulfilment.** `new → confirmed → packed → shipped`, plus per-line partial
shipment. Confirming deducts stock and writes an inventory OUT movement.

**J3 — Catalogue management.** Products (price, was, material, mode, per-variant
stock, cost) → Catalogues (curate, catalogue-special prices, restrict to named
clients, launch toggle) → preview as customer.

**J4 — Inventory.** Dashboard · alerts with breakout detection · stock · receive ·
movements · valuation · locations and transfers · barcodes · cycle count ·
forecast · dead stock · ABC.

**J5 — Owner console.** Platform totals → wholesalers (CRUD, login provisioning,
active toggle) → drill into products, requests, orders → universal search →
onboarding checklist.

**`[v3]` The audit log is now built** (`logAudit`, `auditLog`, `auditActionLabel`)
— v2 listed it as one of **three unbuilt items out of six specified owner
features**. Two remain unbuilt: **deactivation reason + notice**, and the
**two-signal at-risk flag**. The **billing renewals list is still partial** —
`paidUntil` and plan fields exist and are seeded (11 occurrences in source), but
there is no sorted list, no badges and no "mark paid".

## 6. What is shipped

Verified against the source on 11 August 2026, not from a previous list.

**Buyer** — supplier marketplace · access request · launched-catalogue list ·
product list · mode-aware product page · colour gallery · quantity keypad · cart ·
place order · **account screen with order history search** · order-status
timeline · reorder from history · searchable history · MOQ and pack-size stepper ·
out-of-stock labelling · edit-while-`new` and change request · activity feed ·
favourites · low-stock and price-change badges · order notes · "ordered N times".

*v2 counted 13 buyer features and separately listed a "supplier directory". No such
component exists in the source — the string appears nowhere — so it is treated as a
second name for the supplier marketplace rather than a lost feature. Recorded
because dropping it silently would have been indistinguishable from losing it.*

**Wholesaler** — dashboard KPIs · product CRUD with per-variant stock and internal
cost · multi-catalogue builder with per-catalogue pricing and client restriction ·
preview-as-customer · orders inbox · client and request approve/deny · pick list ·
reorder · bulk price update · duplicate-as-template · archive and discontinue ·
notify new arrivals *(see §11.3 — this one does not persist)* · WhatsApp broadcast
helper · days-since-last-order · per-client notes · locations and transfers ·
barcodes · cycle count.

**Rep** — searchable, recency-sorted client list · own order history ·
orders-by-rep summary · coverage snapshot · concurrent per-client carts ·
rep-curated "usual order" · call and visit notes · rep-to-wholesaler request note.

**Owner** — platform KPIs · wholesaler CRUD with login provisioning ·
per-wholesaler products · global requests and orders · universal search ·
onboarding checklist · audit log.

**Cross-cutting** — two themes · offline banner · guided tours · reset demo · PWA
install with four role manifests and a service worker.

*Counted from source: 551 distinct functions across 23 script blocks.*

## 7. Data model

**The normative specification is `docs/DATA-MODEL.md`.** It carries PRD v2 §7
forward in full — the product object, the variant key rules, the order-line matrix
including the `packs[]` branch, the stock/location invariant, the numbered
migration, and the `orders` and `requests` record shapes — corrected against the
source. Build from that file, not from this summary. In short:

A product declares its own axes. Variant keys are `_total` (no axes), the axis
value (one axis), or `Colour|Size` (two). Keys are stable identifiers — renaming a
colour **remaps** its keys and must never delete-and-recreate, which is a
confirmed regression that silently destroys stock. Order lines are a matrix of
`{variant, qty}` cells and must always be pick-ready — `Red-S×3, Red-M×5,
Blue-L×2` — never collapsed to a lumped number.

**`[v3]` The v2 correction has been built, and built carefully.** `vkey()`
implements the key format exactly. `stockVOf()` reads the legacy positional array
and the new keyed map through `isMapStock()`. `hasVariantStock()` gates per
product. `migrateProductStock` / `revertProductStock` are a matched pair, and
`variantSelfTest()` asserts against live data that every unit survives and that
migrate → revert is byte-identical.

**The migration rule stands: never invent a size split.** Dividing 47 units across
four sizes is wrong for every product and undetectable afterwards. A size-tracked
product asks its wholesaler once for the real numbers.

## 8. Non-functional

Mobile-first, desktop from 900 px · offline-capable · tap acknowledged under
100 ms, 60 fps, LCP under 2.5 s · OGGI dark green-black with mint `#54E5A0`, no
eye icon, no six-point star · `*.workers.dev` only · code commented to
handover standard.

## 9. Stack

Vanilla HTML, CSS and JavaScript in one file, no build step, Poppins, CSS-gradient
imagery, supabase-js v2 from CDN, Supabase for Postgres/Auth/Storage, static
upload to Cloudflare Workers.

**The no-build-step decision was correct for its context and expensive in
maintenance.** Both halves are true and the roadmap treats them as one trade to
be renegotiated, not a mistake to be apologised for (§13).

## 10. Deploy

**Twelve files, not three.** Uploading only `index.html` and the logos silently
strips install, icons and offline support. Full list in `docs/ARCHITECTURE.md` §8.
The Deploy button often needs a second click, and **the live URL must be checked
for the new bytes** — a dashboard saying "deployed" is not evidence.

## 11. What is wrong with it

Full detail, with line numbers and reproduction, in `docs/AUDIT-2026-08-11.md`.
Ranked by consequence.

**11.1 The entire business is one row.** `wholesale_state` where `id='main'` holds
every tenant's everything as one JSON document, rewritten whole 400 ms after any
change. Concurrent edits do not merge — the later write replaces the earlier one
entirely. The error callback on that write is empty, so a failed save looks like a
success. Row-level security cannot express tenancy on a single row. **This is the
first thing to fix and the first thing a reviewer will find.**

**11.2 The committed schema does not run the application.** Six tables
(`wholesale_state`, `catalogs`, `catalog_items`, `catalog_clients`, `reps`,
`profiles`) and three functions (`get_catalog`, `rep_login`, `create_rep`) exist
in the live Supabase project and in no file here. **This repository cannot
currently rebuild the product it describes.** An hour of work fixes it.

**11.3 Three things never persist.** `announcements` — which powers the "notify
new arrivals" feature — is written to memory and to no save list, so it does not
survive a reload and **has never reached a buyer**. `countSession` loses a stock
count in progress. `reorderDraft` loses a draft.

**11.4 Tenant isolation is deliberately open.** `03_owner_auth.sql` grants every
authenticated user full access to every tenant's products, clients, orders and
wholesalers via `using(true)`. The file says so in its own closing comment. That
is defensible while OGGI is the sole account holder and indefensible the moment a
second wholesaler gets a login. **The trigger for fixing it is the second tenant,
not a date.**

**11.5 One old copy of the UI is still in the file** — about 1,000 lines
containing 21 dead function copies and most of the 14 duplicated element ids.
Nothing is broken by it, but editing the wrong copy changes nothing while
appearing to succeed.

**11.6 Silence.** 21 empty catch blocks and 10 more that return a default and move
on. Two of them are the cloud save and the image-upload fallback.

**11.7 Thirteen unescaped writes to the page.** `esc()` is used 226 times, so
escaping is the norm; two of the thirteen are genuinely wholesaler-supplied
values. **`[v3]` A Content-Security-Policy now exists** (v2 recorded it as
missing) but carries `script-src 'unsafe-inline'`, which it must while the UI is
built on inline handlers — so it is not yet a real backstop.

**11.8 One file, 6,249 lines.** Editors have silently truncated it on save on five
separate occasions, each time killing every login and button.

**`[v3]` Items now closed since v2:** server-side rep auth ✅ · access-request
persistence ✅ (2 Aug, `a71c0d3b`) · `demo_all` policy dropped ✅ (1 Aug) ·
plaintext rep passwords removed from the synced document ✅ · CSP present ✅ ·
variant-keyed model built ✅ · owner audit log built ✅.

## 12. Where this stands in its market

Researched 11 August 2026; sources and the full competitive set in
`docs/MARKET-2026-08-11.md`. This section is deliberately unflattering.

**12.1 Five of the six "distinctive" features are table stakes.** Private
customer-specific catalogue links with per-buyer pricing is the *defining* feature
of the category, not a differentiator — SparkLayer gives three price lists on its
free tier, Shopify ships three B2B catalogues on every paid plan from $39/mo,
B2B Wave gives 20–200. Buyer self-service, order minimums, per-customer price
lists and multi-location inventory are all standard, usually tier-gated. Barcode
scanning is standard in inventory tools and absent from fashion line-sheet tools
only because their customers use a separate WMS.

**12.2 One feature is genuinely rare: offline.** Only Onsight ($54–70/user/month)
and Pepperi ($500–1,500/month) ship real offline order capture in the mainstream
set, and Pepperi's offline sync is itself a recurring complaint. Nothing in the
fashion tier has it. **But offline is rarely *requested* in reviews** — the demand
for it is regional, not global.

**12.3 The honest wedge is geography, economics and service — not features.**

- **Faire operates in 40 countries and not one is in MENA.** Ankorstore is Europe
  only. A Beirut wholesaler is structurally excluded from the two largest B2B
  marketplaces.
- **Connectivity is coupled to electricity.** Freedom House's 2025 report
  documents months-long outages in southern Lebanon and Beirut suburbs. This is
  the strongest possible justification for the offline-first design, and it is
  evidence, not assertion.
- **Support is the category's worst-rated attribute, everywhere.** NuORDER:
  *"7 out of 10 times issues are not resolved properly."* Faire: *"trying to get
  help for nearly 3 weeks."* Pepperi: *"support is not 24/7 and the time zone is
  CET."* An agency in Beirut answering on WhatsApp in Arabic within the hour beats
  every vendor in the set on the thing they are all worst at.
- **Recurring card payments are unreliable in Lebanon.** Free is not only
  generous, it may be the only collectable model.

**12.4 What it competes with is free, not expensive.** Both marketplaces charge
**0% commission on a brand's own retailers** — Faire Direct and Ankorstore's My
Network. Private catalogues to buyers you already have is exactly this product's
job, and the marketplaces' price for that job is already zero. The commission only
bites on *new customer discovery*, which this product does not do at all.

**12.5 The regulatory line to hold.** Saudi ZATCA e-invoicing Wave 24 (threshold
SAR 375,000) went live 30 June 2026 with the penalty waiver ended; the UAE's
Peppol mandate begins piloting 1 July 2026. Both demand structured XML, Arabic,
cryptographic stamps and in-country retention. **Stay on the ordering side of the
line and hand invoicing to the customer's accounting system.** Building compliant
e-invoicing would sink a team this size.

**12.6 The cautionary tale worth telling.** Intuit sunset TradeGecko /
QuickBooks Commerce on 31 August 2023 and cut off every non-US user in June 2022
**with no migration path offered.** Shopify retired Handshake around October 2023.
Owning the code and the database is not paranoia in this category; it is the
observed failure mode.

## 13. Roadmap

Ordered by consequence, not by appetite.

| # | Item | Size | Gate it opens |
|---|---|---|---|
| 1 | Dump and commit the live schema | 1 h | The repository can rebuild the product |
| 2 | Report failures on the cloud save and image fallback | 1 h | Failures stop being invisible |
| 3 | Persist `announcements` and `countSession` | 2 h | One shipped feature starts working; counts stop being lost |
| 4 | Delete the dead UI blocks | 2 h | Two check failures close; edits get safer |
| 5 | Per-tenant rows instead of `id='main'` | days | **The gate to a second tenant** |
| 6 | Real RLS keyed to `wid` | half a day | Same gate. Do 5 and 6 together |
| 7 | Cap stock in all four selling modes | days | Depends on 8 |
| 8 | Finish per-size stock across all products | weeks, per wholesaler | Correct breakout detection, valuation, capping |
| 9 | Split into ES modules | 6–10 sessions | Editing stops being dangerous — `docs/SPLIT-PLAN.md` |

**Items 5 and 6 are the production gate.** Everything before them is worth doing
this week; nothing after them matters if a second wholesaler can read the first
one's cost prices.

## 14. What is genuinely good — do not rebuild

Re-verified in the source today. The gradient imagery system · the two-theme
engine where overlays inherit colours · the offline localStorage layer · **the
responsive patches** · the dependency-free guided tour · inventory breakout
detection and valuation · the
four-stage order ladder with per-line partial shipment · the complete rep module ·
the reversible, self-testing variant migration · bcrypt password hashing with a
`SECURITY DEFINER` login function · the buyer-safe `catalog_products` view.

---

## Change log

**2026-08-11 — v3.** Rebuilt from source rather than from v2. Recorded that v2's
data-model correction has been *built* and how. Closed seven v2 open items with
evidence. Added §12 (market position, researched today) and §13 (ranked roadmap).
Added the two findings no previous document contained: the committed schema does
not match the running application, and three state keys never persist. Corrected
two claims in the public README that were false.

**Correction made the same day, after an adversarial completeness audit:** the
first draft of v3 claimed nothing from v2 had been dropped. That was false. v2 §7
was a *normative specification* and had been replaced with a description of the
implementation, losing the `packs[]` order-line branch, the product object shape,
the `orders` and `requests` record shapes, the `needsSizing` flag, the
palette-index conversion rule, the axis-order rule, the batch/expiry reservation
and the `{total:n}` decision record — plus, outside §7, the append-only `orders`
requirement, "the responsive patches" from the do-not-rebuild list, and the buyer
account screen. All are now restored in `docs/DATA-MODEL.md` and here.

**2026-08-02 — v2.** Corrected the data model to the variant-keyed design,
resolved the `_total` / `{total:n}` / positional-array conflict, corrected §11.6
from "per-colour" to "per-variant", corrected the deploy manifest from 3 files to
12, corrected the order ladder to 4 stages, corrected `DATA_KEYS` from 9 to 14,
marked `locations` live, added the rep role, redacted the admin password, recorded
the multi-currency question. Archived at `docs/archive/PRD-v2-2026-08-02.md`.
