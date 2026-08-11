# SCREENMAP — OGGI Wholesale

Derived from the source on 11 August 2026. The application does not use
`data-screen` attributes — it renders into three top-level views
(`view-buyer`, `view-seller`, `view-owner`) and switches on state
(`STATE.bnav.screen`, and the `sellerTab` / `ownerTab` / `invTab` functions).

**`blockout_check.py` cannot walk this graph today.** That is a consequence of the
single-file structure, not an oversight, and it becomes checkable during the
module split (`docs/SPLIT-PLAN.md` Part B), when each screen becomes a module with
a declared id. Until then this map is maintained by hand and verified by clicking.

---

## Roles and their entry points

```
role = 'buyer'       → view-buyer      (also the open customer marketplace)
role = 'sales'       → view-seller     (rep subset)
role = 'wholesaler'  → view-seller     (full)
role = 'owner'       → view-owner
```

Each PWA link (`?app=owner`, `?app=wholesaler`, `?app=customer`, and the plain
link) holds its own Supabase Auth session in its own storage slot, so signing in
on one does not disturb another in the same browser.

---

## Buyer

```
tabs:  Suppliers  ·  Cart  ·  Account

home        → catalogs, product, orders, account
catalogs    → catalog, home
catalog     → product, catalogs
products    → product, catalog
product     → cart, catalog          (mode-aware: open / prepack / series / ratio)
cart        → order-placed, product
orders      → order-detail, home
order-detail→ orders                 (edit while `new`; change request after)
account     → home
activity    → home                   (feed, per-group unread)
```

## Wholesaler and rep

```
sellerTab:  dash · products · catalogs · orders · clients · inventory

dash        → orders, products, inventory
products    → product-edit, product-new, dash
product-edit→ products               (price, was, material, mode, stock, cost)
catalogs    → catalog-edit, preview-as-customer, dash
catalog-edit→ catalogs               (curate, per-catalogue price, restrict, launch)
orders      → order-detail, pick-list, dash
order-detail→ orders                 (new → confirmed → packed → shipped, per-line)
clients     → client-detail, reps, dash
client-detail→ clients               (discount, notes, visits, usual order)
reps        → clients                (rep accounts, server-side)
inventory   → the eight views below
```

### Inventory

```
invTab:  dash · stock · receive · movements · alerts · valuation

dash        → alerts, stock
stock       → product-stock, locations, cycle-count
receive     → stock                  (barcode scan or manual code)
movements   → stock
alerts      → product-stock          (breakout detection: ≥1.5× sibling median, low)
valuation   → stock
locations   → transfers, stock
cycle-count → stock                  (per (colour,size) cell when size-tracked)
barcodes    → stock
forecast    → stock
dead-stock  → stock
abc         → stock
insights    → stock
settings    → stock
```

## Owner

```
ownerTab:  dash · orders · requests · wholesalers

dash        → wholesalers, orders, requests
wholesalers → wholesaler-detail, dash
wholesaler-detail → products, orders, provisioning, active toggle
orders      → order-detail            (across every tenant)
requests    → request-detail          (across every tenant)
search      → anything                (universal)
```

---

## Every screen also needs four states

The checker cannot see these. You check them by clicking. They are the states that
get forgotten when the happy path is built first.

| State | The question |
|---|---|
| **empty** | first-ever use — does it explain what to do? |
| **loading** | is something visibly happening, or does it look frozen? |
| **error** | when it fails, is there a visible message? Not silence |
| **no permission** | wrong role — does it explain, or just look broken? |

### The ones that matter most in this product

- **Buyer, no approved suppliers** — the first screen a new buyer ever sees. If it
  is an empty list, the product has failed before it started.
- **Catalogue, unlaunched** — must be absent, not visible-and-broken.
- **Product, out of stock in prepack mode** — R-06 currently allows the order.
  Until that is fixed, the empty state is the only thing standing between a buyer
  and an order that cannot be filled.
- **Anything, offline** — the banner exists; every write path must state whether
  it queued or failed. Today the cloud save states neither.
- **Cycle count, interrupted** — currently loses the count entirely. Until
  `countSession` persists, there is no state to render.
