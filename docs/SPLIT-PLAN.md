---
topic: plan
status: current
date: 2026-08-11
---

# The split plan — from one file to modules, and from one row to many

Two migrations, in a deliberate order. Neither is a rewrite. **Nothing is
re-authored from memory, because re-authoring from memory is precisely the failure
being corrected.**

---

## Why not just rewrite it

Because the product works, is in daily use, and contains 551 functions of accrued
domain knowledge — four selling models, pack runs, ratio curves, breakout
detection, four-stage fulfilment with partial shipment, a reversible variant
migration. A rewrite would reproduce perhaps 80% of that and silently lose the
rest, and nobody would notice which 20% until a wholesaler did.

The estate has already run this experiment. The 2.0 rewrite dropped the size axis
that had been specified, built and deployed — and then the next PRD *wrote the
loss down as if it were the intent.* Anyone building faithfully from that document
would have reproduced the bug on purpose.

**So: move, never rewrite.** Every function is cut from `index.html` and pasted
into a module, unchanged. Renames are a separate commit from moves. If a function
needs fixing, it gets fixed *after* it has landed in its module and the checks are
green on the move alone.

---

## The order, and why

The database migration comes **before** the module split, even though the module
split is what makes daily work bearable.

Reason: the single-row document is the thing that blocks a second tenant, and a
second tenant is the thing that turns this from a tool into a business. The file
size is a tax on the builder; the single row is a ceiling on the product. Pay
attention to the ceiling first.

---

# Part A — the database

## A1. Write down what exists (1 hour, do this first)

Six tables and three functions exist only in the Supabase dashboard. Until they
are in this repository, every other change is being made blind and the product
cannot be rebuilt if the project is lost.

```bash
supabase db dump --schema public > supabase/00_current_schema.sql
```

Then reconcile: `01_schema.sql` and `03_owner_auth.sql` describe a system that is
no longer the whole truth. Mark them as historical, or fold them into the dump.
**Do not leave two files both claiming to be the schema** — the `sources` check
exists for exactly that.

## A2. Make failures visible (1 hour)

```js
// today, app/index.html:2834
.then(function(){}, function(){});

// instead
.then(
  function(){ markSynced(); },
  function(err){ reportError(err, 'saving to the cloud'); showOfflineBadge(); }
);
```

`scripts/error-sink.js` is already in this repository and is not wired in. The
same treatment for the image-upload fallback at `4268`, which currently embeds a
base64 image into the shared document, or returns an empty string, without anyone
learning that the bucket upload failed.

**This is one hour that converts the product's largest silent failure into a
visible one. Do it before anything structural.**

## A3. Split `id='main'` into per-tenant rows

The current shape:

```
wholesale_state
  id = 'main'
  doc = { wholesalers, products, catalogs, orders, clients,
          invMoves, locations, … }        ← every tenant, one blob
```

The next shape, and note it is still a document store — this is deliberately not
the full relational migration:

```
wholesale_state
  wid = 'sq'      doc = { products, catalogs, orders, clients, … }
  wid = 'mg'      doc = { … }
  wid = '_platform'  doc = { wholesalers, wholesalerSignups, auditLog }
```

**Why a per-tenant document rather than going straight to tables:** it is a
mechanical change to the read and write paths — `eq('id','main')` becomes
`eq('wid', STATE.wid)` — and it immediately buys the three things that matter:

1. **RLS becomes expressible.** `using (wid = current_wid())` is a policy you can
   write. Against one row it is not.
2. **The blast radius of a concurrent overwrite shrinks to one tenant.**
3. **A buyer downloads their wholesaler's data, not the estate's.**

Full relational normalisation of products and orders is a later, separate project
and should not be bundled with this one.

**One exception, carried forward from PRD v2 §11.3 and not optional: `orders` must
become append-only.** That is a durability property, not a normalisation
preference — an order that has been placed must not be rewritable by a later
whole-document upsert. It can ship in the same change as the per-tenant split or
immediately after it, but it must not be lost in the framing of "normalisation
comes later." Tracked in FEAT-0003.

**Migration steps:**

1. Add the `wid` column; keep `id` temporarily.
2. Write a one-off script that reads `id='main'` and fans it out per `wid`. Assert
   totals before and after — the same discipline as `variantSelfTest()`: count
   products, orders and units, and refuse to proceed on a mismatch.
3. Ship a build that **writes both** (old row and new rows) and **reads new,
   falling back to old**. Run it for a week.
4. Ship a build that writes only new.
5. Delete the old row only after a successful `drill-restore` from a backup taken
   *after* step 4.

**Do not skip step 3.** Dual-write is what makes this reversible, and reversible
is the difference between a migration and a gamble.

## A4. Real RLS (half a day, immediately after A3)

Replace `using (true)` in `03_owner_auth.sql` with ownership keyed to `wid`, and
add a test that **asserts cross-tenant denial** rather than assuming it:

```sql
-- the shape, not the final text
create policy products_tenant on public.products
  for all to authenticated
  using      (wid = auth_wid())
  with check (wid = auth_wid());
```

Then a test that signs in as tenant A and asserts that selecting tenant B's rows
returns zero. **An untested policy is not a policy, it is a hope** — the same
reasoning as `drill-restore`: an untested backup is not a backup.

Private shareable catalogue links are unauthenticated by design and need their own
treatment: sufficient link entropy, an expiry, a revoke control, and rate
limiting. That is a threat model, not a policy.

**A3 and A4 together are the production gate.** Until both are done, a second
wholesaler cannot safely be given a login.

---

# Part B — the file

## B0. Delete the dead code first (2 hours, biggest win per hour)

Two blocks of a previous UI remain in the file:

| Block | Approximate lines | Removing it kills |
|---|---|---|
| Old buyer UI | 972 – 1800 | 6 dead function copies, 5 duplicated ids |
| Old seller / owner UI | 1847 – 2049 | 15 dead function copies, 5 duplicated ids |

Later definitions win, so the live product already runs the newer copies —
deleting these changes no behaviour. It closes the `duplicates` check entirely and
most of `duplicate-ids`, and it removes about a thousand lines before anything is
moved, which makes everything after it easier.

**Method:** delete, deploy, and run the full Proof Cards. Not "delete and move on."
The whole discipline of this plan is that each step is independently provable.

## B1. The target shape

ES modules, `<script type="module">`, still no build step, still deployed by
uploading a folder.

```
app/
  index.html          ← shell, <=200 lines: markup, CSS link, one module import
  core/
    state.js          STATE, DATA_KEYS, collectData, applyData
    store.js          saveLocal, hydrate, sbPush, sbPull, persist
    supabase.js       client creation, per-app session key
    auth.js           doLogin, signOut, applySession, role resolution
    text.js           esc, esc2, formatting
    ui.js             toast, sheet, flashSaved, theme
  features/
    buyer/            renderBuyer, catalogue browse, product page, cart, orders
    seller/           dashboard, products, catalogues, orders, clients
    inventory/        stock, receive, movements, valuation, locations,
                      barcodes, cycle count, alerts, forecast, ABC
    owner/            platform console, wholesaler CRUD, provisioning
    rep/              client list, concurrent carts, visits, usual order
    variants/         vkey, variantKeysOf, stockVOf, migration, self-test
    pwa/              install overlay, service worker registration, tours
```

**The rule that makes this hold:** a feature may import from `core/`. A feature may
**never** import another feature. Anything two features need moves into `core/`.
The `boundaries` check enforces this and fails the build on violation — which is
what stops the file from silently re-tangling.

## B2. The order of moves

Least-connected first, so early moves are easy and confidence is earned before the
hard ones.

| # | Move | Why here |
|---|---|---|
| 1 | `core/text.js` — `esc`, `esc2`, formatters | Nothing depends on anything. Proves the pipeline works |
| 2 | `core/ui.js` — toast, sheet, theme, `flashSaved` | Fixes `savedChip` appearing in three renderers |
| 3 | `features/pwa/` — install overlay, service worker, tours | Self-contained, zero domain logic |
| 4 | `features/variants/` — `vkey`, `stockVOf`, migration, self-test | Well-bounded, already has its own test |
| 5 | `core/state.js` + `core/store.js` | The centre. Do it once everything above is stable |
| 6 | `features/inventory/` | Large but internally coherent |
| 7 | `features/owner/` and `features/rep/` | Lower traffic, lower risk |
| 8 | `features/seller/` | Bigger, more entangled |
| 9 | `features/buyer/` — **orders and checkout last** | The money path. Move it when the method is proven, never before |

**Estimate: 6–10 working sessions.** One move per session, sometimes two.

## B3. The rule for every single move

1. `just census` — is my copy the same as what is live?
2. `just baseline` — record the current surface.
3. Cut the functions out. Paste them in. **Change nothing else.**
4. `just diff` — the surface diff must show **zero removals**. A removal here means
   something was dropped in the move, which is the exact failure this method
   exists to prevent. If one appears, it must be explained and approved in
   `REMOVALS-APPROVED.md` or reverted.
5. `just check` — no new failures against the adopted baseline.
6. Deploy. `node scripts/verify_live.mjs` — including the fresh-device check.
7. Tick the Proof Cards for the moved area. Commit.

**A session that ends with the surface diff unexplained does not get committed.**

## B4. What must not happen during the split

- **No feature work.** A split commit that also adds behaviour cannot be reviewed,
  and cannot be reverted cleanly.
- **No renames in a move commit.** Move, commit, then rename in a separate commit.
- **No "while I'm in here" fixes.** Write them down, do them after.
- **No skipping the fresh-device check** because the reload worked. The reload is
  served from localStorage; that is the entire trap.

## B5. Turning the file-size gate on

`filesize_enforce` is currently `false`, because turning it on today would fail
the build on a 6,249-line file and freeze a working product. That is the adoption
position and it is correct for now.

**Flip it to `true` after step 9,** with `max_file_lines: 300`. From then on the
file cannot grow back — which is the only durable fix, since it has grown back
before.

---

## What this plan is worth stating plainly

Part A takes about a week of real work and unlocks a second tenant. Part B takes
6–10 sessions and makes every future change cheaper and safer.

Neither is glamorous and neither adds a feature. Both are the difference between a
product one person can hold in their head and a product a team can work on.
