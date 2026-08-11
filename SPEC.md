---
topic: spec
status: current
---

# OGGI Wholesale — SPEC

**Status:** Live and in real use. **Not cleared for a second tenant** — see §9.
**Approved by:** _(type APPROVED and the date once §9's two gate items are closed)_

> One page on purpose. The reasoning, the sources and the competitive position are
> in `docs/PRD.md`. This page is what gets checked against the running product.
>
> Of ten real failures in past OGGI builds, ONE came from bad planning and EIGHT
> from nobody checking the live product. So this page is written to be *checked*,
> not admired.

---

## 1. In one sentence

A wholesale ordering application for fashion wholesalers and their stockists —
private catalogues at per-buyer pricing, four real selling models, live stock, and
it keeps working when the connection does not.

## 2. The job it is hired to do

A Beirut wholesaler takes orders on WhatsApp and writes them by hand. Sizes get
missed, stock gets promised twice, and nobody knows which stockist has gone quiet.
Their buyers want to order at 11pm from a phone, at their own agreed prices,
without calling anyone.

## 3. Done looks like

**A buyer places a correct multi-size, multi-colour order on a phone in under a
minute, and the wholesaler picks it without phoning back to ask what was meant.**

## 4. Who touches it

| Role | What they do | What they must NEVER be able to do |
|---|---|---|
| **Buyer** | Request access, browse launched catalogues, order, track, reorder | See cost, supplier or stock. See another buyer's pricing |
| **Sales rep** | Hold carts for several clients, order for them, log visits | Reach another wholesaler's data |
| **Wholesaler** | Products, catalogues, orders, clients, reps, inventory, locations | See another wholesaler's anything |
| **Owner (OGGI)** | Every wholesaler, provisioning, platform totals | — |

## 5. What it must do

| ID | The system must… | How you personally check it (under 5 min) |
|---|---|---|
| R-01 | Let a buyer request access and the wholesaler approve or deny it, surviving a reload | Request, reload, approve |
| R-02 | Show only *launched* catalogues to a buyer, and only those they are allowed | Unlaunch one. Refresh the buyer |
| R-03 | Price every line at that buyer's own discount | Sign in as two buyers on the same product |
| R-04 | Take an order in all four selling models without lumping sizes | Order 3 colours × 3 sizes. Read the line |
| R-05 | Produce a pick-ready order line — `Red-S×3, Red-M×5` — never a total | Open the order as the wholesaler |
| R-06 | Cap against live stock in **all four** modes | Order past stock in prepack ⚠️ **currently fails** |
| R-07 | Move an order `new → confirmed → packed → shipped`, deducting stock on confirm | Confirm one. Check the movement log |
| R-08 | Let a buyer edit while `new`, and raise a change request after | Edit, then confirm, then try again |
| R-09 | Keep working with the connection off, and sync when it returns | Aeroplane mode. Add. Reconnect |
| R-10 | Install to a phone home screen as a real app | Add to Home Screen from all four links |
| R-11 | Never show cost, supplier or stock to a buyer | Sign in as a buyer. Read the page source |
| R-12 | Survive a rename of a colour without destroying its stock | Rename one. Check the numbers |
| R-13 | Count stock per (colour, size) cell during a cycle count | Start a count on a size-tracked product |
| R-14 | Tell someone when a save fails | Break the connection mid-save ⚠️ **currently silent** |
| R-15 | Deliver a new-arrivals announcement to a buyer's device | Announce. Open on a second phone ⚠️ **currently never arrives** |

**Three requirements are knowingly failing.** They are R-06, R-14 and R-15, they
are in `docs/AUDIT-2026-08-11.md` with line numbers, and they are on the roadmap
at `docs/PRD.md` §13. A spec that hides its own failures is decoration.

## 6. What must survive

Everything here must be on the save list **and** proven on a **second device in a
fresh browser context** — not a reload. localStorage is the cache; a reload reads
straight back out of it and proves nothing.

| What | Where | Proven on a second device? |
|---|---|---|
| Products, incl. per-variant stock and cost | `wholesale_state.doc.products` | Required |
| Catalogues and their launch state | `catalogs` table + doc | Required |
| Orders and their status | `wholesale_state.doc.orders` | Required |
| Clients, discounts, notes | `clients` table + doc | Required |
| Inventory movements | `wholesale_state.doc.invMoves` | Required |
| Locations and transfers | `wholesale_state.doc.locations` | Required |
| Access requests | `wholesale_state.doc.requests` | Required |
| Rep accounts | `reps` table, server-side | Required |
| Audit log | `wholesale_state.doc.auditLog` | Required |
| **New-arrivals announcements** | ❌ **nowhere** | **Failing** |
| **A stock count in progress** | ❌ **nowhere** | **Failing** |

Per-device on purpose, and declared as such in `oggi-build.config.json`: theme,
navigation position, offline flag, session identity, cart.

## 7. Who gets told, and when

| Event | Who | Channel | Reliable today? |
|---|---|---|---|
| An order is placed | The wholesaler | In-app inbox; WhatsApp ping to `owner_phone` | Yes |
| An access request arrives | The wholesaler | In-app | Yes |
| A request is approved or denied | The buyer | In-app | Yes |
| An order changes status | The buyer | In-app timeline | Yes |
| New arrivals in a catalogue | The buyer | In-app badge | **No — never arrives** |
| A cloud save fails | Whoever is using it | — | **No — silent** |

## 8. What can be changed without a developer

Product names, prices, was-prices, materials, selling mode, stock, cost, supplier ·
catalogue contents, per-catalogue prices, launch state, client restriction ·
client discounts and notes · wholesaler branding, logo, currency symbol, WhatsApp
number · locations · rep accounts.

**Not editable without a developer:** every UI label, empty state and error
message. That is a known gap against the OGGI content layer used elsewhere, and it
is deliberately not on this roadmap while §9 is open.

## 9. NO-GOS

1. **NOT a second tenant login until per-tenant rows and real RLS ship.** Today
   any authenticated user can read every tenant's cost prices. This is the gate.
2. NOT a rewrite. Every function moves; nothing is re-authored from memory. The
   2.0 rewrite already lost the size axis this way.
3. NOT a build step. It deploys by uploading a folder, and that must stay true.
4. NOT three files at deploy. **Twelve**, or install and offline silently break.
5. NOT `*.pages.dev` — blocked on the owner's network. `*.workers.dev` only.
6. NOT payments, shipping or invoicing in this phase.
7. NOT e-invoicing. KSA ZATCA and UAE Peppol are multi-quarter regulatory
   projects. Hand invoicing to the customer's accounting system.
8. NOT an invented size split. Never divide 47 units across four sizes — it is
   wrong for every product and undetectable afterwards. Ask the wholesaler once.
9. NOT delete-and-recreate on a colour rename. Remap the keys. The other way
   silently destroys stock and has done.
10. NOT a "deployed" message as evidence. Check the live URL serves the new bytes.
11. NOT a same-tab reload as proof a feature works. Fresh browser context, second
    device, or it is not proven.

## 10. Appetite

- **Now (about a week):** commit the real schema · make save failures visible ·
  persist announcements and count sessions · delete the dead UI blocks.
- **The gate (days):** per-tenant rows · real RLS with a cross-tenant denial test.
- **Then (6–10 sessions):** the module split.
- **When these run out we cut scope, not quality.** Cut first: forecast, ABC,
  dead-stock. **Never cut:** offline, the fresh-device proof, the buyer-safe view.

## 11. How it could fail

| It fails because… | We prevent it by… |
|---|---|
| Two people edit at once and one loses everything | Per-tenant rows, then real merge semantics |
| A save fails and nobody knows | `reportError` on the write path + a visible badge |
| A second wholesaler reads the first's cost prices | RLS keyed to `wid`, with a test that asserts denial |
| The editor truncates the file again | Split into modules, then a 300-line cap, enforced |
| A feature works on the laptop and never on a phone | Fresh-context second-device proof before "done" |
| The Supabase project is lost | Commit the real schema. Run `drill-restore` monthly |
| A shared catalogue link leaks | Link entropy, expiry, revoke, rate limit — own threat model |
| Scope drifts into invoicing | NO-GO 7 |
| The docs drift until they lie | The ledger is generated from source; freshness is a gate |
