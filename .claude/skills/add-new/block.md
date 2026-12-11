# Adding a block

Ask if not given: label, what it shows, palette group (`daily`, `month`, `year`, `general`), default size, editable props, icon.

1. Component in `src/blocks/`: `({ ctx, props, widthMm, heightMm })`, wrapped in `blk-box`, title in `blk-title`.
   - Sizes in mm, never px.
   - Colours via `--page-primary/accent/soft/line/text`.
   - Rows use `margin-left: var(--page-block-padding)` and keep `padding-bottom`.
2. CSS in `page.css` (`blk-` prefix).
3. Entry in `defs` in `registry.ts` (type, label, icon, group, `defaultSize`, `defaultProps`, `fields`, `Component`). The one entry drives palette, page and properties panel.
4. Optional icon: Lucide, imported and added to `ICONS` in `editor/icons.tsx`.
5. Saved props override `defaultProps`, so later default changes don't affect placed blocks.
6. `npm run build`; try the block in the editor across a few months.

Afterwards explain how the registry entry connects the three parts.
