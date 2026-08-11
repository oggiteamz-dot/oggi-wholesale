---
topic: audit
status: superseded
superseded_by: docs/AUDIT-2026-08-11.md
superseded_on: 2026-08-11
---

# ⛔ SUPERSEDED

This file has been replaced by **[`docs/AUDIT-2026-08-11.md`](AUDIT-2026-08-11.md)**,
which was produced by running the checks against the current source rather than by
reading the code by hand.

Two findings in the original were later shown to be wrong:

- **"Buttons with no handler"** was a false positive in the checker, which read
  `onclick="if(event.target===this) …"` as a call to a function named `if`.
  Every control in the application is wired.
- **The duplicate-function counts were overstated.** The correct figures,
  generated from source, are 18 function names and 21 dead copies.

The original text is preserved at
[`docs/archive/CODE-AUDIT-2026-08-02.md`](archive/CODE-AUDIT-2026-08-02.md).
