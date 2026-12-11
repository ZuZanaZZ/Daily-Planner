# Daily Planner Maker

Design an A5 planner and print a whole year of it.

<img width="1865" height="918" alt="image" src="https://github.com/user-attachments/assets/8aac6136-7788-4116-ba9e-ac6d13108eab" />
<img width="1858" height="915" alt="image" src="https://github.com/user-attachments/assets/1a197c56-1052-4685-9a9a-2358e66d3e9c" />

Runs in the browser. No backend. Your design is saved in `localStorage`.

## Features

- Snap-to-grid editor with undo/redo and about 20 blocks (hourly planner, to-do, habit tracker, mood, sleep, calendars, and more).
- Editable page designs: cover, intro, yearly, monthly, weekly, daily, notes.
- A page for every day, with a colour theme per month.
- Tinted weekends and public holidays, with the holiday name (Czechia, Slovakia, Denmark).
- Double-sided printing: margins flip, spreads start on a left page.
- A4 (two pages per sheet, cut and stack) or A5 output, with a preview.
- Save and load designs as a file.

## Run it

```
npm install
npm run dev
```

- `npm run build`: type-check and build
- `npm run preview`: serve the build
- URL params override saved settings, e.g. `?year=2027&layout=a5&sides=single`

## How it works

- Page designs are data: lists of blocks with grid positions. `buildYear()` turns them into the pages of the year.
- One registry entry per block drives the palette, the page and the properties panel.
- All sizes are in mm, so screen matches print.

## Tech

Vite, React 19, strict TypeScript, plain CSS.
