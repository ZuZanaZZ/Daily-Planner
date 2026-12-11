---
name: print-check
description: Use after changing page layout, page CSS, margins, templates, page order or printing code in the Daily Planner, or when asked to check that it will print correctly.
---

# Print check

Review the change, report findings, fix only what the owner agrees to.

- **Units:** page CSS and blocks use mm only; grep changed files for `px`, `rem`, `em`, `vh`.
- **Overflow:** pages are A5 with `contain: strict` and `overflow: hidden`, so overflowing content is clipped silently.
- **Alignment:** all templates start at the same top and left; compare first-block `x`/`y`.
- **Margins:** right pages have the inner margin on the left, left pages on the right.
- **Block padding:** `--page-block-padding` indent and `padding-bottom` kept.
- **Parity:** even = right, odd = left; spreads start on a left page (fillers). Recount after page changes.
- **Colours:** `--page-*` variables, no hard-coded colours. Very pale tints may vanish on paper.
- **Print CSS:** `print.css` doesn't hide or split new elements.
- **A4:** `cutAndStack()` pads with blanks in A4 only; backs swap halves and long-edge flip rotates (`sheet--rotated`), so check anything asymmetric. Booklet mode, if present: page count multiple of 4, first/last paired.

Check with `npm run build`, then the editor and Preview (A5 and A4, single and double sided, two months). Say clearly if real printing wasn't tested.

Report: fine, wrong (file:line, plain words), not verified.
