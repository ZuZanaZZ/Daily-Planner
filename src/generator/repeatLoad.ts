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

const SOURCES: Record<LoadSource, { slot: TemplateSlot; spot: keyof NotesSettings; page: string; spotLabel: string }> = {
  day: { slot: 'daily', spot: 'day', page: 'Daily', spotLabel: 'Daily' },
  week: { slot: 'weekly', spot: 'week', page: 'Weekly', spotLabel: 'Weekly' },
  month: { slot: 'monthPlan', spot: 'month', page: 'Monthly right', spotLabel: 'Monthly' },
  year: { slot: 'yearPlan', spot: 'yearPlan', page: 'Yearly right', spotLabel: 'Yearly' },
};

export interface Load {
  needed: number; // tasks on the busiest page
  busiest: string; // which one: "1 Jan", "March", "any week", "the year"
  page: string; // name of the page template
  spot: keyof NotesSettings; // the notes spot that continues it
  /** Warning for Repeating tasks, or null when everything fits. */
  warning: string | null;
  /** Warning for the Notes list (not enough notes pages), or null. */
  notesWarning: string | null;
}

export interface LoadInput {
  year: number;
  repeats: RepeatItem[];
  notes: NotesSettings;
  weekly: boolean;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Compares the tasks on the busiest page with the room the templates and notes pages give them. */
function check(source: LoadSource, needed: number, busiest: string, input: LoadInput, templates: TemplateSet): Load | null {
  if (needed === 0) return null;
  const { slot, spot, page, spotLabel } = SOURCES[source];
  const template = templates[slot];
  const pageRows = todoSlots(template.blocks).capacity;
  const notesRows = todoSlots(templates.notes.blocks).capacity;
  const manual = input.notes[spot];
  const pages = manual.enabled ? manual.count : 0;
  const base = { needed, busiest, page, spot };

  if (!template.blocks.some((b) => b.type === 'todo')) {
    return {
      ...base,
      warning: `The ${page} page has no to-do block, so tasks can't appear on it. Add one under Page templates > ${page}.`,
      notesWarning: null,
    };
  }
  if (needed <= pageRows) return { ...base, warning: null, notesWarning: null };

  const intro = `${busiest}: ${plural(needed, 'task')}, the ${page} page fits ${pageRows}.`;
  if (notesRows === 0) {
    return {
      ...base,
      warning: `${intro} The Notes page has no to-do block to carry on in. Add one under Page templates > Notes, or remove tasks.`,
      notesWarning: null,
    };
  }
  const pagesNeeded = Math.ceil((needed - pageRows) / notesRows);
  if (pages >= pagesNeeded) return { ...base, warning: null, notesWarning: null };

  const fix =
    pages === 0
      ? `Turn on notes pages "${spotLabel}" (Page templates > Notes), or remove tasks.`
      : `Raise notes pages "${spotLabel}" to ${pagesNeeded} (Page templates > Notes), or remove tasks.`;
  return {
    ...base,
    warning: `${intro} ${fix}`,
    notesWarning: `${busiest}: ${plural(needed, 'task')} need ${plural(pagesNeeded, 'notes page')}.`,
  };
}

/** One entry per source page that has tasks; missing means nothing to warn about. */
export function repeatLoad(input: LoadInput, templates: TemplateSet): Partial<Record<LoadSource, Load>> {
  const { year, repeats } = input;
  const result: Partial<Record<LoadSource, Load>> = {};

  // Daily pages: the busiest day of the year.
  let dayMax = 0;
  let dayLabel = '';
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= daysInMonth(year, m); d++) {
      const date = new Date(year, m, d);
      const n = repeatsFor(repeats, date).length;
      if (n > dayMax) {
        dayMax = n;
        dayLabel = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
      }
    }
  }
  result.day = check('day', dayMax, dayLabel, input, templates) ?? undefined;

  // Weekly pages: every week has the same tasks. Only exist when weekly pages are on.
  if (input.weekly) result.week = check('week', repeatsForWeek(repeats).length, 'Every week', input, templates) ?? undefined;

  // Monthly pages: the busiest month.
  let monthMax = 0;
  let monthLabel = '';
  for (let m = 0; m < 12; m++) {
    const n = repeatsForMonth(repeats, m).length;
    if (n > monthMax) {
      monthMax = n;
      monthLabel = new Date(year, m, 1).toLocaleString('en-GB', { month: 'long' });
    }
  }
  result.month = check('month', monthMax, monthLabel, input, templates) ?? undefined;

  result.year = check('year', repeatsForYear(repeats).length, 'The year', input, templates) ?? undefined;
  return result;
}

/** Weekly tasks hidden from the daily page, when there are no weekly pages either: they print nowhere. */
export function tasksNowhere(input: Pick<LoadInput, 'repeats' | 'weekly'>): RepeatItem[] {
  if (input.weekly) return [];
  return input.repeats.filter((r) => r.text.trim() && r.frequency === 'weekly' && r.onDaily === false);
}
