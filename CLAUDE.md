# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"Daily Planner Maker": a local, browser-only app (Vite + React 19 + TypeScript) for designing an A5 daily planner with a snap-to-grid block editor and printing the whole year via the browser's print dialog. No backend, no tests, no linter. Runtime deps are only `react`, `react-dom` and `react-icons` (Lucide set, `react-icons/lu`). The user deliberately avoids extra dependencies (no date library, no state library, no drag-and-drop library); don't add one without asking.

## Commands

- `npm run dev`: dev server, at `http://localhost:5173/Daily-Planner/` (Vite `base` is `/Daily-Planner/` for GitHub Pages)
- `npm run build`: `tsc --noEmit && vite build`. This is the only check there is (strict TS with `noUnusedLocals`/`noUnusedParameters`, so unused imports fail the build).
- `npm run preview`: serve the production build

URL params override saved settings, handy for testing: `?year=2027&layout=a5&flip=long&sides=single&weekStart=0&view=year`.

Deployment: every push to `main` runs `.github/workflows/deploy.yml` (build, then GitHub Pages). Work happens on `dev`; merging into `main` publishes the site.

## Architecture

Core idea: **templates are data, pages are generated from them, blocks are components that draw themselves from `(ctx, props)`.**

- `src/model/types.ts`: all core types plus geometry constants. Everything is in **mm**: A5 148x210, a 12-column grid with 5 mm rows and 2 mm column gap. Block positions are in grid units. `contentRows(margins)` gives the usable row count (38 with the default margins in `defaultTemplates.ts`).
- `src/model/defaultTemplates.ts`: the 9 editable page designs (`TemplateSet` slots: cover, intro, year, yearPlan, monthCalendar, monthPlan, weekly, daily, notes) and `SLOTS`, the editor metadata per slot (tab section, left/right side, which palette block group opens first). `BLANK_PAGE` (the page after the cover) is a constant, not a slot, so it has no editor button.
- `src/generator/year.ts`: `buildYear(config, templates)` expands the templates into the ordered `PlannerPage[]` for the year: cover, blank, intro, year spread, then per month the spread, daily pages (the same template reused per date) and optional weekly pages, with optional notes pages at five spots: after the yearly plan, after each monthly plan (before the dailies), after each day, after each week and at the end (`NotesSettings`). Filler notes pages make spreads start on a left-hand page when double-sided. `pushNotes` there fills the notes pages' to-do blocks with the tasks that didn't fit the page before, and adds missing pages when `autoNotes` is on. Even index = right-hand page, odd = left-hand (`sideOf`); the inner (binding) margin flips accordingly.
- `src/model/holidays.ts`: own public-holiday tables (CZ, SK, DK) as rules (fixed date or days from Easter); `holidaysFor(country, year)` gives names by date. No date library. `buildYear` puts `isWeekend`/`holiday` on the daily page context, and `Page` draws a tinted band behind the date header on those pages (`.page__tint`), with a stronger schedule title.
- `src/model/repeats.ts`: repeating tasks (daily, weekly, monthly, yearly) from the `repeats` setting. `repeatsFor` (daily page, yearly first, tasks with "show on the daily page" off are skipped), `repeatsForWeek`, `repeatsForMonth` (monthly plus that month's yearly tasks) and `repeatsForYear` give the texts, with date hints on the last three. `buildYear` puts them in `ctx.repeats`; the `todo` block prints them in its first lines. `todoSlots(blocks)` gives how many lines a page's to-do blocks have (blocks fill in reading order, via the `repeatsFrom` prop `Page` passes).
- `src/generator/repeatLoad.ts`: `repeatLoad()` compares the tasks on the busiest page with the room in the real templates and the notes pages, and returns the warnings (or the "adds N notes pages" info when `autoNotes` is on). Used by `RepeatFields` and `NotesFields` through `useRepeatLoad`.
- `src/model/shapes.ts` + `src/components/ShapeLayer.tsx`: pale background icons (Lucide). `MONTH_SHAPES` lists 5 icon names per month, `SPECIAL_SHAPES` is the festive set for pages without a month (cover, blank, intro, yearly pages). `scatter(names, seed)` places 9 shapes as a frame (big ones bleeding off the corners, medium on the side edges, 2 small in the middle), seeded by page index so printing is repeatable. `buildYear` sets `ctx.shapes` via `pageShapes()` (setting `shapes`: off / mixed / single, `shapeStrength` in percent); `Page` draws `ShapeLayer` behind the content. A new icon needs an entry in both `shapes.ts` (name) and the `SHAPE_ICONS` map in `ShapeLayer.tsx`.
- `src/model/punchHoles.ts`: binder hole patterns (gaps between holes, centred on the page height). `marginsFor()` widens the binding margin so holes keep clear of content; `Page` and `EditorCanvas` must use it instead of the raw margins. `Page` draws the circles (`.page__hole`).
- `src/generator/imposition.ts`: `cutAndStack()` for A4 printing, two A5 pages per A4 side ("cut the stack in half, put left stack on right stack"). Back sides swap halves; long-edge flip rotates the back (`sheet--rotated`).
- `src/blocks/registry.ts`: one `BlockDef` per block drives three things at once: the palette (label/icon/group), `Page` rendering (`Component`, `defaultProps` merged under saved `props`), and the properties panel form (`fields`). Adding a block = component in `src/blocks/`, entry in `defs`, optional icon in `editor/icons.tsx`; no other file needs to change. Style blocks with the theme CSS variables (`var(--page-primary)`, `--page-accent`, `--page-soft`, `--page-line`) so they follow monthly colours (`src/model/themes.ts`).
- `src/model/themes.ts`: the 12 month colour themes, `FONTS` (page font presets with per-font tuning: `letterSpacing`, `sizeAdjust`, `textStroke`) and `withFont()`, which `buildYear` and the editor apply to each page's theme. `themeVars` sets the `--page-*` variables; page text is the month's primary colour. Fonts are self-hosted: `.woff2` files in `public/fonts/`, `@font-face` rules at the bottom of `global.css`. Page numbers: with `pageNumbers` on, `buildYear` sets `ctx.pageNo` (cover = 1, shown from the yearly page = 4) and `Page` draws it in the bottom outer corner (`.page__number`).
- `src/components/Page.tsx`: renders one template as a CSS grid; shared by the editor and the preview. `EditorCanvas` wraps it and overlays transparent `.ed-item` boxes in the same grid cells to receive drag/resize.
- `src/state/store.tsx`: a single `useReducer` wrapped by a history reducer, exposed through context (`useStore`). Undo/redo (limit `UNDO_LIMIT = 10`) records only `templates`, never `settings`. Consecutive actions sharing a `group` string collapse into one undo step (a drag or a typing burst). State is saved to localStorage key `daily-planner.v1` (present state only); `normalizeState` merges old saves over defaults, so new settings need defaults in `initialState()` and nested objects (like `notes`) merged by hand there.
- `src/components/YearView.tsx`: the Preview. Performance is deliberate: `Lazy` (IntersectionObserver) renders big pages only near the viewport, `Thumb` renders sidebar thumbnails only after 150 ms in view, `memo` on `Page`/`NavItem`/`MainList`, `contain: strict` on `.page`, and `beforeprint` + `flushSync` render everything before printing. Keep these in mind before changing how pages render; thumbnails avoid blurred shadows for the same reason.
- Printing: no PDF library. `App` triggers `window.print()` after rendering all pages; the `@page` rule (A4 landscape or A5 portrait) is injected by `YearView`; `src/styles/print.css` and the `.no-print` class hide UI and force page breaks and exact colours.

## Conventions and gotchas

- All page-internal sizing is in mm so screen equals print; don't use px inside pages.
- Icons come from `react-icons/lu` (Lucide). The editor palette maps registry `icon` name strings to components in `src/editor/icons.tsx`; icons inside blocks use the `.blk-icon` class from `page.css`. Hand-drawn SVG icons were intentionally removed. The only standalone SVG is `public/favicon.svg` (it can't use React components).
- Cursor choice is intentional: `grab` everywhere in the editor, including while dragging (Chrome's `grabbing` cursor is an invisible white blob on Windows).
- Saved block props override registry defaults, so changing a block's `defaultProps` won't affect blocks already placed on a saved design.
- The locale `'en-GB'` is hard-coded in `App.tsx`, `Editor.tsx` and `YearView.tsx`.
- CSS variables: `--ui-*` tokens (global.css) for the editor UI, `--page-*` (set per page from the month theme, plus `--page-block-padding`) inside pages. Block rows indent with `--page-block-padding`.
- The editor UI is always Nunito with one `--ui-letter-spacing`, independent of the page font; pages set their own spacing per font (`FONTS`). Don't add `letter-spacing` to UI titles, and reset it for editor elements that sit inside a `.page` (like `.ed-item__label`). Sliders (`input[type='range']`) and checkboxes have app-wide styles in `app.css`.
- Negative letter spacing shrinks text boxes, so `overflow: hidden` can clip the last letter (see `.blk-todo__text` padding). While tuning `FONTS` values, reload fully: the generated pages are memoised in `App.tsx`.
- Sidebar sections use the collapsible `Section` component ("Planner settings", "Page templates", "Blocks"); groups inside them use `SubSection` (folded by default, hint straight under the title). Extra planner options (font, background shapes, holidays, repeating tasks) live in `PlannerOptions.tsx`, printing options (page numbers, binder holes, default 2 holes) in `SettingsMenu.tsx` ("Printing settings"). Folds inside folds (repeating tasks) use the `.ed-fold` class (see `RepeatFields.tsx`).
- Saved designs keep their own page templates: changing `defaultTemplates.ts` only affects new designs and "Reset" on a page. Adding a setting touches `Settings`, `initialState`, `PlannerConfig` and three places in `App.tsx` (see the `add-new` skill).
- Project skills in `.claude/skills/`: `add-new` (setting, page type, block, holiday country), `print-check`, `update-claude-md`, `suggest-commit-message` (commit messages use `type: description`, e.g. `feat:`, `fix:`, `docs:`).

## Working with the user

- The user is learning to work with Claude Code. They know the architecture of this app well and want to take on more of the design decisions themselves; Claude implements what they decide.
- Output style: concise, clear and not wordy. Short sentences and bullet points. Answer first; no recaps, preambles or long caveats. Keep replies to 50 to 100 words, very succinct, with short plain sentences. Go longer only if the user asks for more.
- They want to understand what is happening and why at all times: say what you are changing and the reason why, and use the project's own terms. If something is unclear they will ask for an explanation, so don't over-explain what they already know.
- When a decision is theirs (naming, behaviour, look, structure) and not obvious, offer options with a recommendation instead of silently choosing.
- If they ask how to do something or ask for a plan, explain the steps and don't write the code until they ask you to.
- Don't commit or push unless asked.
