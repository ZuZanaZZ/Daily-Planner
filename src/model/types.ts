import type { PunchHoles } from './punchHoles';
import type { RepeatItem } from './repeats';
import { Country } from "./holidays";
import type { ShapeMode } from './shapes';

// Page geometry is in millimetres so the screen preview matches the print.
export const PAGE = {
  width: 148, // A5
  height: 210,
};

/** Snap grid used for laying out blocks inside the page content area. */
export const GRID = {
  cols: 12,
  rowMm: 5,
  gapMm: 2, // horizontal gap between columns
};

export interface Margins {
  top: number;
  bottom: number;
  inner: number; // binding side (ring holes)
  outer: number;
}

/** Number of grid rows that fit in the content area. */
export function contentRows(m: Margins): number {
  return Math.floor((PAGE.height - m.top - m.bottom) / GRID.rowMm);
}

export function contentWidthMm(m: Margins): number {
  return PAGE.width - m.inner - m.outer;
}

export interface Theme {
  name: string;
  primary: string; // darkest: headings and text
  accent: string; // highlights, checkboxes, shapes
  accent2: string; // wheel neighbour: shapes, block and weekend fills
  accent3: string; // the other neighbour
  soft: string; // light fills
  line: string; // ruling lines
  text: string;
  paper: string;
  font: string;
  letterSpacing?: string; // per font tuning, see FONTS in themes.ts
  sizeAdjust?: string;
  textStroke?: string; // thickens thin fonts
}

export type PageKind = 'cover'| 'blank' | 'intro' | 'year' | 'month-intro' | 'month-spread' | 'month-plan' | 'weekly' | 'daily' | 'notes';

/** Which palette section a block belongs to. */
export type BlockGroup = 'daily' | 'month' | 'year' | 'general';

/** A block placed on the page grid, in grid units. */
export interface PlacedBlock {
  id: string;
  type: string; // key into the block registry
  x: number;
  y: number;
  w: number;
  h: number;
  props: Record<string, unknown>;
}

export interface PageTemplate {
  id: string;
  name: string;
  kind: PageKind;
  blocks: PlacedBlock[];
}

/** The editable page designs that make up a planner. */
export type TemplateSlot = 'cover' | 'intro' | 'year' | 'yearPlan' | 'monthCalendar' | 'monthPlan' | 'weekly' | 'daily' | 'notes';
export type TemplateSet = Record<TemplateSlot, PageTemplate>;

export interface PlannerConfig {
  year: number;
  weekStart: 0 | 1;
  weekly: true | false;
  locale: string;
  margins: Margins;
  notes: NotesSettings;
  sides: 'double' | 'single';
  weekendColour: true | false;
  holidayColour: true | false;
  holidayCountry: Country;
  notableDays: true | false;
  holidayPages: HolidayPages;
  punchHoles: PunchHoles;
  repeats: RepeatItem[];
  autoNotes: boolean;
  font: string;
  pageNumbers: boolean;
  shapes: ShapeMode;
  shapeStrength: number;
  booklet: boolean; // one booklet per month (folded A4 sheets), see bookletSheets
}

/** Where extra notes pages go, and how many at each spot. */
export type NotesPlacement = 'yearPlan' | 'month' | 'day' | 'week' | 'end';
export type NotesSettings = Record<NotesPlacement, { enabled: boolean; count: number }>;

export const DEFAULT_NOTES: NotesSettings = {
  yearPlan: { enabled: false, count: 1 },
  day: { enabled: false, count: 1 },
  week: { enabled: false, count: 1 },
  month: { enabled: false, count: 2 },
  end: { enabled: false, count: 4 },
};

/** One concrete A5 page of the generated planner. */
export interface PlannerPage {
  key: string;
  template: PageTemplate;
  ctx: PageContext;
}

/** Date information handed to every block while rendering a concrete page. */
/** Background icons of a page: which ones, the seed that fixes their layout, and how visible they are (0-1). */
export interface PageShapes {
  names: string[];
  seed: number;
  strength: number;
}

/** Where the weekend / holiday / notable day marks show besides the daily pages. */
export type HolidayPages = 'daily' | 'month-week' | 'all';

/** The days of the year the calendar blocks mark. Keys are "month-day" (month 0-11). */
export interface DayMarks {
  weekend: boolean;
  holidays: Map<string, string>;
  notable: Map<string, string>;
}

export interface PageContext {
  kind: PageKind;
  year: number;
  month: number; // 0-11
  week?: number; // number of the week for weekly pages
  date?: Date;
  weekStart: 0 | 1; // 0 = Sunday, 1 = Monday
  locale: string;
  theme: Theme;
  isWeekend?: boolean; // Saturday or Sunday, daily pages only
  holiday?: string; // name of the public holiday, if there is one
  notable?: string; // name of a notable working day (no tint), if there is one
  marks?: DayMarks; // calendar blocks mark these days (monthly, weekly, yearly pages, when chosen)
  punchHoles?: PunchHoles; // binder hole pattern drawn on the page
  repeats?: string[]; // repeating tasks due on this date, daily pages only
  shapes?: PageShapes; // pale icons drawn behind the content; unset = none
  booklet?: number; // booklet mode: which booklet (0-11, the month) the page is printed in
  pageNo?: number; // printed page number (the cover is 1); unset = no number on this page
}
