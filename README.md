# OGGI Wholesale 2.0

A single-page wholesale ordering and inventory application — catalogue, orders, clients, inventory,
barcode scanning, locations and transfers, private catalogue links, and a PWA install — backed by
Supabase (Postgres + auth + edge functions) and deployed as static files to Cloudflare.

**Status: semi-finalised and in real use.** This repository is published so it can be reviewed. It is
not presented as finished or exemplary work, and the section on known problems below is deliberately
specific.

---

## What is in here

```
app/            the deployed application — index.html plus PWA assets
                (manifests, icons, service worker) and browser test harnesses
supabase/       schema and demo seed
docs/           the PRD and the previous code audit
scripts/        an automated quality gate — see "Run the checks" below
justfile        command shortcuts
```

`app/index.html` is the whole application: **~464 KB, 6,249 lines, 23 script blocks, 614 functions.**
That is a deliberate historical choice, and it is also the single largest problem with the codebase.
Both are addressed below.

## Running it

No build step, no dependencies. It is static files.

```bash
cd app && python3 -m http.server 8080
# then open http://localhost:8080
```

Supabase configuration sits at the top of `index.html`: project URL and the **publishable** key
(`sb_publishable_…`). That key is designed for client-side use and is already served to every visitor
of the live site; access control is row-level security in the database, not key secrecy.

## Run the checks

The repository ships the quality gate used across OGGI products. It takes about six seconds and needs
only Python 3.

```bash
python3 scripts/inventory.py     # generate the feature inventory from the source
python3 scripts/check.py         # the gate
```

**It will not pass.** That is intentional — the gate is included so its findings are reproducible
rather than asserted, and so the reviewer sees the current state rather than a snapshot someone chose
to write down.

Each check prints the file, the line, and the remedy in plain language. Every one of them exists
because of a specific defect that reached production in this estate; the reasoning is in the comment
header of each script.

---

## Known problems — stated plainly

An honest review is more useful than a tidy one. These are known, not discovered by the reader:

**1. It is one file.** 464 KB, 6,249 lines. Consequences that have actually occurred: editors
silently truncating the file's tail on save (five separate incidents, each killing every login and
button); the file exceeding what can be held in view, so edits degrade into whole-file rewrites; and
duplicate definitions accumulating unnoticed.

**2. Duplicate definitions.** 44 functions are defined more than once — 55 dead copies. Because later
definitions win, editing the wrong copy changes nothing while appearing to succeed. The generated
inventory (`docs/FEATURE-LEDGER.generated.md`, §2) identifies the active definition for each, computed
fresh on every run rather than maintained by hand.

**3. Unescaped output in places.** Some values reach the DOM without escaping. Input arriving from
public-facing forms is the material concern. `scripts/check.py --only xss` lists the current
locations.

**4. Swallowed errors.** Around two dozen catch blocks discard the error. The estate's most expensive
defect was of this class — a notification path that silently never ran, undetected for weeks.

**5. Controls with no handler.** A small number of buttons reference functions that do not exist.

**6. No automated test suite.** The `test_*.js` and `harness_*.js` files in `app/` are ad-hoc browser
harnesses from specific debugging sessions, not a maintained suite.

**7. Documentation drift.** A previously hand-maintained feature ledger reached the point where 294 of
500 functions were undocumented and every line number was wrong. It was replaced by generation from
source, which is why `docs/FEATURE-LEDGER.generated.md` carries a do-not-edit banner.

## Direction

The remediation is a **one-time split into ES modules** — no build step, still deployed by copying a
folder — using the generated inventory as the checklist, with a strict move-never-rewrite method. A
rewrite from memory is precisely the failure being corrected, so nothing is re-authored; every
function moves. Duplicates are eliminated first, then one feature area at a time, orders and checkout
last. Estimated 6–10 working sessions.

The wider process this belongs to — the gate, the feature registry, the completeness matrix, the
role-based content layer — is documented separately in *The OGGI Build System* technical brief.

---

## A note on what this repository is for

It is published for technical review, not as a portfolio piece. The most useful thing a reviewer can
do is run `python3 scripts/check.py` and read the failures — they are accurate, current, and each one
names the defect it is protecting against.
