---
topic: gotchas
status: current
---

# GOTCHAS — OGGI Wholesale

Things that have already gone wrong, or will. Written down so nobody rediscovers
them the expensive way. Each entry says what happens, why, and what to do instead.

---

## Deploying

**Twelve files, not three.** Uploading `index.html` and the two logos silently
strips PWA install, icons and offline support. The full list is in
`docs/ARCHITECTURE.md` §8. The failure is silent: the site works, and installing
it stops working.

**The Cloudflare Deploy button often needs a second click.** It looks like it
registered the first time.

**"Deployed" is not evidence.** The dashboard has said deployed while the live URL
served the previous bytes. Open the live URL and confirm the change is there, or
run `node scripts/verify_live.mjs`.

**`*.pages.dev` is blocked on the owner's network.** Use `*.workers.dev` only.
A deployment to pages.dev will look broken to the owner and fine to everyone else,
which is the worst possible debugging position.

---

## Editing the file

**It is 6,249 lines and editors have truncated it on save — five times.** Each
incident killed every login and button, because the tail of the file is where the
handlers live. Symptoms: everything renders, nothing responds. Check the line
count before and after any large edit.

**There are two copies of the buyer and seller UI in the file.** Roughly lines
972–1800 and 1847–2049 are a previous implementation. Later definitions win, so
the live product runs the newer copies — which means **editing the older copy
changes nothing while appearing to succeed.** Before editing any render function,
check `docs/FEATURE-LEDGER.generated.md` §2 for which line is active.

**Fourteen element ids appear more than once.** `getElementById` returns the
first. `savedChip` appears six times. If a control updates the wrong thing on
screen, this is why.

---

## Data

**Product stock must always equal the sum of its locations.** The invariant
`p.stock[i] === Σ over locations p.loc[loc][i]` is stated at `app/index.html:544`
and holds in both stock shapes. Any write to one side must maintain the other.
Until now it existed only as a code comment — see `docs/DATA-MODEL.md` §3.

**Read stock through `stockVOf`, never `p.stock` directly.** Two shapes are live
during the migration; reading the raw field assumes one and will be wrong for half
the catalogue.

**Renaming a colour must REMAP its variant keys, never delete and recreate.**
Delete-and-recreate silently destroys that colour's stock. This is a confirmed
regression, not a hypothetical.

**Never invent a size split.** Dividing 47 units across four sizes is wrong for
every product and undetectable afterwards. A size-tracked product asks its
wholesaler once for the real numbers. `variantSelfTest()` exists to prove no unit
was lost — run it after any migration work.

**A same-tab reload proves nothing.** localStorage is the cache layer, so a reload
reads the value straight back out and the test goes green while the feature has
never once worked on a second device. Use a fresh browser context, or a second
physical device. `scripts/verify_live.mjs` reports `survives_reload` and
`survives_fresh_device` separately for exactly this reason — failing only the
second is the fingerprint of this bug.

**A failed cloud save looks identical to a successful one.** `app/index.html:2834`
ends in `.then(function(){}, function(){})`. Until FEAT-0005 ships, if data seems
to have vanished, assume a save failed silently rather than assuming user error.

**Two people editing at the same time is not safe.** The whole document is
rewritten on every change, so the later write replaces the earlier one entirely —
not the field that was touched, the whole business. Until FEAT-0003 ships, treat
concurrent editing as a known hazard and stagger it.

---

## Security debt — open, dated, deliberate

**`supabase/03_owner_auth.sql` grants every authenticated user full access to
every tenant.** `for all to authenticated using (true) with check (true)` on
products, clients, orders and wholesalers. The file's own closing comment records
the reasoning: not needed while OGGI is the sole operator.

**The trigger for fixing this is the second tenant, not a date.** From the moment
a second wholesaler has a login, any authenticated wholesaler can read every other
wholesaler's cost prices, suppliers, clients and orders. For a product whose whole
proposition is private per-buyer pricing, that is not a bug — it is the business
ending. Tracked as FEAT-0004.

**Rep passwords before 2 August 2026 must be treated as leaked.** They previously
synced as plaintext inside the shared document, readable by every authenticated
tenant. They were moved server-side on 2 August. **Removing a password from a file
does not un-leak it — it has to be changed.**

**The admin password has never been confirmed rotated.** Treat it as leaked until
someone confirms otherwise, in writing, with a date.

**Shared catalogue links are unauthenticated by design.** That is a legitimate
pattern and it needs its own treatment: enough link entropy to resist guessing, an
expiry, a revoke control, and rate limiting. None of that is a row-level security
policy, so RLS work will not cover it.

---

## The environment

**Lebanese A2P SMS has been broken on both carriers since at least February 2025.**
Do not build anything — OTP, notification, verification — that depends on it.
WhatsApp is the reliable channel.

**Connectivity is coupled to electricity.** Extended outages are normal, not
exceptional. This is why the offline layer exists and why removing it would be a
bigger regression than it looks on a laptop in a city with power.

**Recurring card payments are unreliable in Lebanon.** Any future monetisation
needs a non-card collection path. Assume a subscription cannot simply be charged.

---

## Working on this repository

**`git` cannot be run inside the mounted project folder from the cloud
container** — lock files cannot be unlinked. Use GitHub Desktop on Windows for
commits, or run git natively.

**Files cannot be deleted through the desktop file bridge.** Moving them out of
the folder works. This is how `_to_delete/` and an installer archive ended up
committed to the CRM repository — worth remembering before it happens again.

**The gate is adopted, not clean.** `filesize_enforce` is `false` because turning
it on today would fail the build on a working product. Flip it to `true` with
`max_file_lines: 300` **after** the module split, so the file cannot grow back —
because it has grown back before.

**Three checks were found to be wrong on 11 August 2026 and fixed.** `orphans`
reported four working buttons as dead because it read `onclick="if(…)"` as a call
to a function named `if`. `persistence` reported three keys holding live business
data as dead because it did not detect `STATE.x[wid] = …`. `completeness` reported
twenty shipped features as never built because the product predates feature files.
**If a check tells you something surprising, consider that the check may be wrong —
and then fix the check, because a gate that cries wolf gets deleted.**
