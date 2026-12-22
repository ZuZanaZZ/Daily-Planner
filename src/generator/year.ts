import { daysInMonth } from './calendar';
import { pageShapes } from '../model/shapes';
import { DEFAULT_THEME, MONTH_THEMES, withFont } from '../model/themes';
import { BLANK_PAGE, MONTH_INTRO_PAGE } from '../model/defaultTemplates';
import { holidaysFor, notableDaysFor } from '../model/holidays';
import { buildMarks, showsMarks } from './marks';
import { repeatsFor, repeatsForMonth, repeatsForWeek, repeatsForYear, todoSlots } from '../model/repeats';
import type {
  NotesPlacement,
  PageContext,
  PlannerConfig,
  PlannerPage,
  TemplateSet,
  TemplateSlot,
} from '../model/types';

/**
 * Builds the ordered list of A5 pages for a whole year from the page designs.
 *
 * Page index 0 is a right-hand page (front of the first leaf), so even
 * indexes are right-hand pages and odd indexes are left-hand pages.
 */
export function buildYear(config: PlannerConfig, templates: TemplateSet): PlannerPage[] {
  const pages: PlannerPage[] = [];
  /** How many notes pages go at a spot (0 when that option is unticked). */
  const notesAt = (p: NotesPlacement) => {
    const n = config.notes[p];
    return n.enabled ? Math.max(0, Math.min(100, Math.floor(Number(n.count) || 0))) : 0;
  };
  let weekNo = 0;
  const lastDayOfWeek = (config.weekStart + 6) % 7;
  const base = { year: config.year, weekStart: config.weekStart, locale: config.locale, punchHoles: config.punchHoles };

  const push = (slot: TemplateSlot, month: number, extra: Partial<PageContext> = {}) => {
    const template = templates[slot];
    const kind = template.kind;
    const theme = withFont(kind === 'cover' || kind === 'intro' || kind === 'year' ? DEFAULT_THEME : MONTH_THEMES[month], config.font);
    pages.push({
      key: `${slot}-${month}-${extra.date?.getDate() ?? ''}-${pages.length}`,
      template,
      ctx: { ...base, kind, month, theme, ...extra },
    });
  };

  /**
   * Notes pages of a spot. Their to-do blocks carry on the tasks that didn't fit the page before:
   * `items` is that page's task list, `pageRows` how many of them its own to-do blocks took.
   */
  const notesCapacity = todoSlots(templates.notes.blocks).capacity;
  const pushNotes = (spot: NotesPlacement, month: number, items: string[], pageRows: number, extra: Partial<PageContext> = {}) => {
    let used = pageRows;
    // Opt-in: when the pages the owner set aren't enough, add the missing ones (never fewer than set).
    // Needs a to-do block on the page and on the notes page, otherwise there is nothing to carry on.
    const missing =
      config.autoNotes && pageRows > 0 && notesCapacity > 0
        ? Math.ceil(Math.max(0, items.length - pageRows) / notesCapacity)
        : 0;
    const pages = Math.min(100, Math.max(notesAt(spot), missing));
    for (let i = 0; i < pages; i++) {
      push('notes', month, { ...extra, repeats: items.slice(used, used + notesCapacity) });
      used += notesCapacity;
    }
  };
  const rowsOf = (slot: TemplateSlot) => todoSlots(templates[slot].blocks).capacity;

  push('cover', 0);
  // Blank back of the cover, so marker ink doesn't show through on the cover.
  // Not a template slot (nothing to edit), so it's added directly instead of via push().
  pages.push({
    key: 'blank-after-cover',
    template: BLANK_PAGE,
    ctx: { ...base, kind: 'blank', month: 0, theme: withFont(DEFAULT_THEME, config.font) },
  });
  push('intro', 0);
  // Year spread: cover 0, blank 1, intro 2, so this lands on pages 3-4 facing each other.
  push('year', 0);
  const yearItems = repeatsForYear(config.repeats);
  push('yearPlan', 0, { repeats: yearItems });
  pushNotes('yearPlan', 0, yearItems, rowsOf('yearPlan'), { theme: withFont(DEFAULT_THEME, config.font) });

  // Weekly tasks are the same every week. Without weekly pages there is no list to carry on.
  const weekItems = repeatsForWeek(config.repeats);

  // Holiday names by "month-day", only looked up when holiday colouring is on.
  const holidays = config.holidayColour ? holidaysFor(config.holidayCountry, config.year) : new Map<string, string>();
  const notable = config.notableDays ? notableDaysFor(config.holidayCountry, config.year) : new Map<string, string>();

  // Booklet mode: index of the first page of each month's booklet (January's also holds the yearly pages).
  const bookletStarts: number[] = [];

  for (let m = 0; m < 12; m++) {
    if (config.booklet) {
      // Finish the previous booklet with notes pages: a folded sheet holds 4 pages.
      while (m > 0 && pages.length % 4 !== 0) push('notes', m - 1);
      bookletStarts.push(m === 0 ? 0 : pages.length);
      // The month intro is a right-hand (even) page, so the spread after it starts on a left-hand page.
      if (pages.length % 2 === 1) push('notes', m === 0 ? 0 : m - 1);
      pages.push({
        key: `month-intro-${m}`,
        template: MONTH_INTRO_PAGE,
        ctx: { ...base, kind: 'month-intro', month: m, theme: withFont(MONTH_THEMES[m], config.font) },
      });
    } else if (config.sides === 'double' && pages.length % 2 === 0) {
      // Double-sided: a spread must start on a left-hand (odd) page so both halves
      // face each other. Single-sided pages never face each other, so no filler.
      push('notes', m === 0 ? 0 : m - 1);
    }
    push('monthCalendar', m);
    const monthItems = repeatsForMonth(config.repeats, m);
    push('monthPlan', m, { repeats: monthItems });
    pushNotes('month', m, monthItems, rowsOf('monthPlan'));

    const days = daysInMonth(config.year, m);
    for (let d = 1; d <= days; d++) {
      const date = new Date(config.year, m, d);
      const weekend = date.getDay() === 0 || date.getDay() === 6;
      const due = repeatsFor(config.repeats, date);
      push('daily', m, {
        date,
        isWeekend: config.weekendColour && weekend,
        holiday: holidays.get(`${m}-${d}`),
        notable: notable.get(`${m}-${d}`),
        repeats: due,
      });
      pushNotes('day', m, due, rowsOf('daily'));

      // A week ends on its last weekday; the final days of the year close the last week.
      const endOfWeek = date.getDay() === lastDayOfWeek || (m === 11 && d === days);
      if (endOfWeek) {
        weekNo++;
        if (config.weekly) push('weekly', m, { date, week: weekNo, repeats: weekItems });
        pushNotes('week', m, config.weekly ? weekItems : [], rowsOf('weekly'));
      }
    }
  }

  for (let i = 0; i < notesAt('end'); i++) push('notes', 11, { theme: withFont(DEFAULT_THEME, config.font) });

  if (config.booklet) {
    while (pages.length % 4 !== 0) push('notes', 11);
    let b = 0;
    pages.forEach((p, i) => {
      while (b < 11 && i >= bookletStarts[b + 1]) b++;
      p.ctx.booklet = b;
    });
  }

  // Monthly, weekly and yearly pages mark weekends, holidays and notable days in their calendars, if chosen.
  const marks = config.holidayPages === 'daily' ? undefined : buildMarks(config);
  if (marks) pages.forEach((p) => showsMarks(p.ctx.kind, config.holidayPages) && (p.ctx.marks = marks));

  // Pale background icons. Pages without a month (yearly pages, intro, blank) get the festive set.
  pages.forEach((p, i) => {
    const special = p.ctx.theme.name === DEFAULT_THEME.name;
    p.ctx.shapes = pageShapes(p.ctx.kind, p.ctx.month, special, i, config.shapes, config.shapeStrength);
  });

  // Page numbers count from the cover (page 1), but are printed only from the year overview on (page 4).
  if (config.pageNumbers) {
    pages.forEach((p, i) => {
      if (i >= 3 && p.ctx.kind !== 'month-intro') p.ctx.pageNo = i + 1;
    });
  }

  return pages;
}

/**
 * Right-hand pages bind on the left; left-hand pages bind on the right.
 * Single-sided, every page is a right-hand page (rings always on the left).
 */
export function sideOf(index: number, sides: 'double' | 'single' = 'double'): 'left' | 'right' {
  if (sides === 'single') return 'right';
  return index % 2 === 0 ? 'right' : 'left';
}
