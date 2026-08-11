"""
dup_ids.py — "does the same id appear twice on one page?"

THE FAILURE THIS PREVENTS
-------------------------
An HTML id must be unique in a document. When it is not, the browser does not
complain — `document.getElementById('ep_price')` simply returns the FIRST match
and every later element with that id becomes unreachable.

Found live in the wholesale product: sixteen ids duplicated across the product
editor, and `savedChip` six times. The visible symptom is the worst kind: the
control looks right, the click registers, and the code updates a different
element than the one the user is looking at. Nothing errors. Nothing logs.

This is the same family as duplicate function definitions — "editing the wrong
copy changes nothing while appearing to succeed" — but the duplicates check
only looks at JavaScript, so this class went unseen.

WHY IT IS A WARNING, NOT A FAILURE
----------------------------------
Templating engines legitimately emit the same id inside a repeated component,
and a single-page app that swaps whole screens can hold two copies of an id in
source while only one is ever mounted. Failing those would be a false alarm,
and a false alarm is the one thing that gets a gate deleted. So this reports
loudly, names every location, and lets a person judge — except for ids that a
`getElementById` call actually reaches, which ARE a failure, because there the
ambiguity is not theoretical: the code is already picking one and ignoring the
other.
"""

from __future__ import annotations

import re
from collections import defaultdict

from ._common import FAIL, PASS, WARN, Result, is_exempt, iter_source_files, read, rel

NAME = "duplicate-ids"
PLAIN = "No two elements share an id — getElementById always finds the right one"

ID_ATTR = re.compile(r"""\bid\s*=\s*["']([A-Za-z_][\w:.\-]*)["']""")
GET_BY_ID = re.compile(r"""getElementById\s*\(\s*["']([A-Za-z_][\w:.\-]*)["']""")

# Ids emitted inside an obvious template repetition are expected to repeat.
TEMPLATED = re.compile(r"(\{\{|\$\{|<%|\{%|v-for|\*ngFor|\.map\s*\()")

HTML_EXTS = {".html", ".htm", ".vue", ".svelte", ".jsx", ".tsx", ".php", ".erb"}


def run(cfg: dict) -> Result:
    seen: dict[str, list[str]] = defaultdict(list)
    looked_up: set[str] = set()
    scanned = 0

    for path in iter_source_files(cfg):
        if is_exempt(cfg, path) or path.suffix.lower() not in HTML_EXTS:
            continue
        text = read(path)
        scanned += 1
        label = rel(cfg, path)
        lines = text.split("\n")

        for lineno, line in enumerate(lines, 1):
            if TEMPLATED.search(line):
                # A line that is building markup in a loop may legitimately
                # repeat an id per row. Skip it rather than cry wolf.
                continue
            for m in ID_ATTR.finditer(line):
                seen[m.group(1)].append(f"{label}:{lineno}")

        for m in GET_BY_ID.finditer(text):
            looked_up.add(m.group(1))

    if not scanned:
        return Result(NAME, PASS, "No HTML files to check.")

    dups = {k: v for k, v in seen.items() if len(v) > 1}
    if not dups:
        return Result(NAME, PASS, f"Every id is unique across {scanned} page(s).")

    reached = {k: v for k, v in dups.items() if k in looked_up}
    other = {k: v for k, v in dups.items() if k not in looked_up}

    def fmt(d):
        out = []
        for k, places in sorted(d.items(), key=lambda x: -len(x[1])):
            out.append(f"id=\"{k}\" appears {len(places)}x  →  {', '.join(places[:6])}")
        return out

    if reached:
        total = sum(len(v) - 1 for v in reached.values())
        return Result(
            NAME,
            FAIL,
            f"{len(reached)} id(s) are used more than once AND read by getElementById — "
            f"{total} element(s) are unreachable, and the code silently updates the wrong one. "
            f"Fix: give each element its own id (suffix the row or screen it belongs to).",
            fmt(reached) + ([f"(also {len(other)} duplicated id(s) nothing looks up)"] if other else []),
        )

    return Result(
        NAME,
        WARN,
        f"{len(other)} id(s) appear more than once. Nothing reads them by id today, so "
        f"nothing is broken yet — but the first getElementById on one of these will "
        f"silently pick the wrong element.",
        fmt(other)[:30],
    )
