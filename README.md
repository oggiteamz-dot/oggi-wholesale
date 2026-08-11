# OGGI Wholesale

A wholesale ordering application for fashion wholesalers and their stockists.
Private catalogues at per-buyer pricing, four real wholesale selling models, live
stock, multi-location inventory with transfers, barcode scanning, reps with
concurrent client carts, and a Progressive Web App that installs to a phone and
keeps working when the connection does not.

Backed by Supabase (Postgres, Auth, Storage). Deployed as static files to
Cloudflare Workers. **No build step.**

**Status: live and in daily use. Not yet cleared for a second tenant** — see
*The production gate* below. This repository is published so it can be reviewed.
It is not presented as finished or exemplary work, and the sections on what is
wrong with it are deliberately specific.

---

## If you are reviewing this, read in this order

| # | File | What it answers | Time |
|---|---|---|---|
| 1 | [`docs/PRD.md`](docs/PRD.md) | What it is, what ships, what is broken, where it stands in its market | 20 min |
| 2 | [`docs/AUDIT-2026-08-11.md`](docs/AUDIT-2026-08-11.md) | Every defect, with line numbers, reproducible in 6 seconds | 10 min |
| 3 | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | How it actually works, including the part that is wrong | 10 min |
| 4 | [`docs/SPLIT-PLAN.md`](docs/SPLIT-PLAN.md) | How both migrations get done without a rewrite | 10 min |
| 5 | [`docs/MARKET-2026-08-11.md`](docs/MARKET-2026-08-11.md) | The competitive set, sourced, and where this genuinely does not compete | 15 min |
| 6 | [`docs/FEATURE-MATRIX.csv`](docs/FEATURE-MATRIX.csv) | Agreed scope, and every deliberate refusal with its reason | 5 min |

**Short on time?** `docs/PRD.md` §11 and §12. Those are the arguments.

---

## What is in here

```
app/            the deployed application — index.html plus PWA assets
                (four role manifests, service worker, icons) and browser
                test harnesses from specific debugging sessions
supabase/       schema and seed — INCOMPLETE, see below
docs/           PRD, audit, architecture, market research, split plan,
                the generated feature ledger
features/       one file per open piece of work: steps, persistence, failure modes
scripts/        the quality gate — 14 checks, about 6 seconds, Python 3 only
justfile        every command, documented in plain English
```

`app/index.html` is the whole application: **462 KB, 6,249 lines, 23 script
blocks, 551 functions.** That is a deliberate historical choice and it is also the
single largest maintenance problem in the codebase. Both are addressed below.

## Running it

```bash
cd app && python3 -m http.server 8080
# then open http://localhost:8080
```

Supabase configuration sits at the top of `index.html`: the project URL and the
**publishable** key (`sb_publishable_…`). That key is designed for client-side use
and is already served to every visitor of the live site. Access control is
row-level security in the database, not key secrecy — which is exactly why the RLS
section below matters.

## Run the checks

```bash
python3 scripts/inventory.py     # regenerate the feature ledger from the source
python3 scripts/check.py         # the gate
```

**It will not pass.** That is intentional. The gate ships so its findings are
reproducible rather than asserted, and so a reviewer sees the current state rather
than a snapshot someone chose to write down.

Each check prints the file, the line and the remedy in plain language. Every one
exists because of a specific defect that reached production in this estate; the
reasoning is in the comment header of each script.

---

## Known problems — stated plainly

An honest review is more useful than a tidy one. These are known, not discovered
by the reader. Full detail and line numbers in
[`docs/AUDIT-2026-08-11.md`](docs/AUDIT-2026-08-11.md).

**1. The entire business is one database row.** `wholesale_state` where
`id='main'` holds every tenant's products, orders, clients, catalogues and
inventory as a single JSON document, rewritten whole 400 ms after any change.
Concurrent edits do not merge — the later write replaces everything, including
changes it never saw. The error callback on that write is empty, so a failed save
looks exactly like a successful one. **This is the most important thing in the
repository and the first thing to fix.**

**2. The committed schema does not run the application.** Six tables
(`wholesale_state`, `catalogs`, `catalog_items`, `catalog_clients`, `reps`,
`profiles`) and three functions (`get_catalog`, `rep_login`, `create_rep`) exist
in the live Supabase project and in no file here. **Clone this repository, run the
SQL, and you get a database this app cannot use.** About an hour of work to fix,
and it is the highest value-per-minute item on the list.

**3. Tenant isolation is deliberately open.** `supabase/03_owner_auth.sql` grants
every authenticated user full access to every tenant with `using (true)`. The
file's own closing comment says so. Defensible while OGGI is the sole account
holder; indefensible the moment a second wholesaler has a login. Same shape as
CVE-2025-48757. Recorded as a dated, deliberate position — not a discovery.

**4. Three things never persist.** `announcements` powers the "notify new
arrivals" feature and is on no save list — it does not survive a reload and **has
never reached a buyer**. `countSession` loses a stock count in progress.
`reorderDraft` loses a draft.

**5. Stock is only capped in one of four selling modes.** A buyer can stage an
order against zero stock in prepack, series and ratio modes. Blocked on finishing
the per-size stock migration.

**6. It is one file.** 6,249 lines. Editors have silently truncated it on save on
five separate occasions, each incident killing every login and button.

**7. Around a thousand lines of a previous UI are still in the file** — 21 dead
function copies and most of 14 duplicated element ids. Nothing is broken by their
presence, but editing the wrong copy changes nothing while appearing to succeed.

**8. Silence.** 21 empty catch blocks and 10 more that return a default. Two of
them are the cloud save and the image-upload fallback.

**9. No automated test suite.** The `test_*.js` and `harness_*.js` files in `app/`
are ad-hoc browser harnesses from specific debugging sessions, not a maintained
suite. `variantSelfTest()` inside the app is the exception and is genuinely good.

### Two claims this README used to make that were false

Both are withdrawn, and the corrections are recorded rather than quietly edited:

- *"A small number of buttons reference functions that do not exist."* **There are
  none.** Every control is wired. The claim came from this repository's own
  `orphans` check matching `onclick="if(event.target===this) …"` and reporting a
  missing function named `if`. The check has been fixed.
- *"44 functions are defined more than once — 55 dead copies."* The real figures,
  generated from source, are **18 functions and 21 dead copies.**

---

## The production gate

Two items, and nothing after them matters until both are done:

1. **Per-tenant rows** instead of `id='main'` — `docs/SPLIT-PLAN.md` Part A3.
2. **Real RLS keyed to `wid`**, with a test that asserts cross-tenant denial
   rather than assuming it — Part A4.

Until then, a second wholesaler cannot safely be given a login, because they would
be able to read the first one's cost prices, suppliers and clients.

## Direction

The remediation is **a one-time split into ES modules** — no build step, still
deployed by copying a folder — using the generated inventory as the checklist and
a strict move-never-rewrite method. A rewrite from memory is precisely the failure
being corrected: the 2.0 rewrite dropped the size axis that had been specified,
built and deployed, and the next document then wrote the loss down as if it were
the intent. So nothing is re-authored; every function moves. Estimated 6–10
working sessions. Full method in [`docs/SPLIT-PLAN.md`](docs/SPLIT-PLAN.md).

## Where this stands commercially

Read [`docs/MARKET-2026-08-11.md`](docs/MARKET-2026-08-11.md) before forming a
view. The short version, and it is not flattering: **five of the six features that
look distinctive are table stakes** in this category. Private per-buyer catalogue
links — the thing this product is built around — is the *defining* feature of the
category, not a differentiator.

What is genuinely rare is **offline capability** (only Onsight and Pepperi ship it,
at $54–$1,500 a month, and nothing in the fashion tier has it), and the honest
wedge is **geography, economics and service**: Faire operates in 40 countries and
not one is in MENA; Lebanese connectivity is coupled to electricity; and support is
the worst-rated attribute of every vendor in the set without exception.

The wider process this product belongs to — the gate, the generated ledger, the
completeness matrix, the build loop — is documented separately in *The OGGI Build
System* technical brief.

---

## What this repository is for

Technical review, not portfolio. The most useful thing a reviewer can do is run
`python3 scripts/check.py` and read the failures. They are accurate, current, and
each one names the defect it is protecting against.
