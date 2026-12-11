# Adding a page type

An editable design is a template slot. A non-editable page (like the blank after the cover) is a constant pushed directly in `year.ts`.

Ask if not given: name, position in the book, left or right, month theme or `DEFAULT_THEME`, palette group.

Parity: even index = right-hand, odd = left-hand. Inserting a page shifts all later ones; check that year and month spreads still start on a left page (filler Notes in `year.ts`).

1. `types.ts`: add to `PageKind` and `TemplateSlot` (TypeScript then flags missing templates).
2. `defaultTemplates.ts`: the template (12 cols, 38 rows), add to `DEFAULT_TEMPLATES`, an entry in `SLOTS`, and a `PageSection`/`PAGE_SECTIONS` entry if it needs its own button group.
3. `year.ts`: `push('<slot>', month)` in the right place; add the kind to the `DEFAULT_THEME` check if not month-based.
4. `Editor.tsx`: same theme check in the sample ctx (plus `date`/`week` if needed).
5. `YearView.tsx`: a case in `describePage()`.
6. A block with kind-specific content (like Header's intro): branch on `ctx.kind`.
7. `npm run build`; check page order in A5 and A4 preview and that margins flip correctly.

Afterwards explain which steps are bookkeeping vs behaviour, and the parity effect.
