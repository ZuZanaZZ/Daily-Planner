# Adding a setting

Ask if not given: name, type, default, where it appears (`PlannerOptions`, `PlannerFields` or `SettingsMenu`), and whether it changes the generated pages.

1. `store.tsx`: add to `Settings`, and a default in `initialState()`. Old saves fall back to it; only nested objects need a manual merge in `normalizeState`.
2. If it changes pages: add to `PlannerConfig` (`types.ts`), then in `App.tsx` the destructuring, the config object **and** the `useMemo` deps, then use it in `year.ts` (or put it in `PageContext` and read it in `Page`/a block).
3. UI: `dispatch({ type: 'setSettings', settings: { ... } })`. Group controls in a small component (like `HolidayFields`) under an `ed-options__title` heading in `PlannerOptions`. Reuse existing CSS classes.
4. `Editor.tsx` builds its own sample `ctx`; add new ctx fields there too.
5. Page CSS in mm, `--page-*` vars; editor UI uses `--ui-*`.
6. `npm run build`.

Afterwards explain what each file change was for and how to test (change, reload, Save/Load).
