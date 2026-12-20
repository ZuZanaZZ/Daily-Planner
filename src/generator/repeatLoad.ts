import { daysInMonth } from './calendar';
import {
  repeatsFor,
  repeatsForMonth,
  repeatsForWeek,
  repeatsForYear,
  todoSlots,
  type RepeatItem,
} from '../model/repeats';
import type { NotesSettings, TemplateSet, TemplateSlot } from '../model/types';

/** The pages that list repeating tasks, and the notes spot that continues them. */
export type LoadSource = 'day' | 'week' | 'month' | 'year';

const SOURCES: Record<
  LoadSource,
  { slot: TemplateSlot; spot: keyof NotesSettings; page: string; spotLabel: string; noun: string }
> = {
  day: { slot: 'daily', spot: 'day', page: 'Daily', spotLabel: 'Daily', noun: 'day' },
  week: { slot: 'weekly', spot: 'week', page: 'Weekly', spotLabel: 'Weekly', noun: 'week' },
  month: { slot: 'monthPlan', spot: 'month', page: 'Monthly right', spotLabel: 'Monthly', noun: 'month' },
  year: { slot: 'yearPlan', spot: 'yearPlan', page: 'Yearly right', spotLabel: 'Yearly', noun: 'year' },
};

export interface Load {
  spot: keyof NotesSettings; // the notes spot that continues the page
  /** Warning for Repeating tasks, or null when everything fits. */
  warning: string | null;
  /** Warning for the Notes list (not enough notes pages), or null. */
  notesWarning: string | null;
  /** Automatic notes pages: what gets added, or null when nothing is added. */
  info: string | null;
}

export interface LoadInput {
  year: number;
  repeats: RepeatItem[];
  notes: NotesSettings;
  weekly: boolean;
  autoNotes: boolean;
}

/** One page (or the same page repeated `count` times) with its number of tasks. */
interface PageNeed {
  label: string;
  needed: number;
  count: number;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Compares the tasks of the busiest page with the room the templates and notes pages give them. */
function check(source: LoadSource, pages: PageNeed[], input: LoadInput, templates: TemplateSet): Load | null {
  const busiest = pages.reduce<PageNeed | null>((a, p) => (p.needed > (a?.needed ?? 0) ? p : a), null);
  if (!busiest) return null;
  const { slot, spot, page, spotLabel, noun } = SOURCES[source];
  const template = templates[slot];
  const pageRows = todoSlots(template.blocks).capacity;
  const notesRows = todoSlots(templates.notes.blocks).capacity;
  const manual = input.notes[spot];
  const manualPages = manual.enabled ? manual.count : 0;
  const none = { spot, warning: null, notesWarning: null, info: null };

  if (!template.blocks.some((b) => b.type === 'todo')) {
    return {
      ...none,
      warning: `The ${page} page has no to-do block, so tasks can't appear on it. Add one under Page templates > ${page}.`,
    };
  }
  if (busiest.needed <= pageRows) return { ...none };

  const intro = `${busiest.label}: ${plural(busiest.needed, 'task')}, the ${page} page fits ${pageRows}.`;
  if (notesRows === 0) {
    return {
      ...none,
      warning: `${intro} The Notes page has no to-do block to carry on in. Add one under Page templates > Notes, or remove tasks.`,
    };
  }

  const pagesNeeded = (needed: number) => Math.ceil(Math.max(0, needed - pageRows) / notesRows);

  if (input.autoNotes) {
    // Only what the owner's own notes pages don't already cover is added.
    let added = 0;
    let places = 0;
    for (const p of pages) {
      const extra = Math.max(0, pagesNeeded(p.needed) - manualPages);
      if (extra > 0) {
        added += extra * p.count;
        places += p.count;
      }
    }
    if (added === 0) return { ...none };
    const where = places === 1 && source !== 'week' ? `after ${busiest.label}` : `after ${plural(places, noun)}`;
    return { ...none, info: `Adds ${plural(added, 'notes page')} automatically, ${where}.` };
  }

  const needPages = pagesNeeded(busiest.needed);
  if (manualPages >= needPages) return { ...none };

  const fix =
    manualPages === 0
      ? `Turn on notes pages "${spotLabel}" (Page templates > Notes), or remove tasks.`
      : `Raise notes pages "${spotLabel}" to ${needPages} (Page templates > Notes), or remove tasks.`;
  return {
    ...none,
    warning: `${intro} ${fix}`,
    notesWarning: `${busiest.label}: ${plural(busiest.needed, 'task')} need ${plural(needPages, 'notes page')}.`,
  };
}

/** One entry per source page that has tasks; missing means nothing to say about it. */
export function repeatLoad(input: LoadInput, templates: TemplateSet): Partial<Record<LoadSource, Load>> {
  const { year, repeats } = input;
  const result: Partial<Record<LoadSource, Load>> = {};

  // Daily pages: every day of the year (the busiest one is used for the warning).
  const days: PageNeed[] = [];
  let weeks = 0;
  for (let m = 0; m < 12; m++) {
    const last = daysInMonth(year, m);
    for (let d = 1; d <= last; d++) {
      const date = new Date(year, m, d);
      const needed = repeatsFor(repeats, date).length;
      if (needed > 0) {
        days.push({ label: date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), needed, count: 1 });
      }
      // Weeks end on Sunday (they always start on Monday); the last days of the year close the last week.
      if (date.getDay() === 0 || (m === 11 && d === last)) weeks++;
    }
  }
  result.day = check('day', days, input, templates) ?? undefined;

  // Weekly pages: every week has the same tasks. They only exist when weekly pages are on.
  const weekNeeded = repeatsForWeek(repeats).length;
  if (input.weekly && weekNeeded > 0) {
    result.week = check('week', [{ label: 'Every week', needed: weekNeeded, count: weeks }], input, templates) ?? undefined;
  }

  const months: PageNeed[] = [];
  for (let m = 0; m < 12; m++) {
    const needed = repeatsForMonth(repeats, m).length;
    if (needed > 0) {
      months.push({ label: new Date(year, m, 1).toLocaleString('en-GB', { month: 'long' }), needed, count: 1 });
    }
  }
  result.month = check('month', months, input, templates) ?? undefined;

  const yearNeeded = repeatsForYear(repeats).length;
  if (yearNeeded > 0) {
    result.year = check('year', [{ label: 'The year', needed: yearNeeded, count: 1 }], input, templates) ?? undefined;
  }
  return result;
}

/** Weekly tasks hidden from the daily page, when there are no weekly pages either: they print nowhere. */
export function tasksNowhere(input: Pick<LoadInput, 'repeats' | 'weekly'>): RepeatItem[] {
  if (input.weekly) return [];
  return input.repeats.filter((r) => r.text.trim() && r.frequency === 'weekly' && r.onDaily === false);
}
