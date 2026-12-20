import { GRID, type PlacedBlock } from './types';

/** A task that comes back on a schedule, e.g. "Pay rent" every month on the 1st. */
export type RepeatFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RepeatItem {
  id: string;
  text: string;
  frequency: RepeatFrequency;
  weekday: number; // 0-6 (Sunday = 0), used by weekly
  day: number; // 1-31, used by monthly and yearly
  month: number; // 0-11, used by yearly
  onDaily?: boolean; // weekly, monthly, yearly: also list it on the daily page (missing = yes)
}

export const FREQUENCIES: { value: RepeatFrequency; label: string }[] = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export function newRepeat(frequency: RepeatFrequency): RepeatItem {
  return {
    id: `r-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    text: '',
    frequency,
    weekday: 1,
    day: 1,
    month: 0,
    onDaily: true,
  };
}

/** Does this item fall on the given date? Months without that day (31st in June) use the last day. */
export function isDue(item: RepeatItem, date: Date): boolean {
  switch (item.frequency) {
    case 'daily':
      return true;
    case 'weekly':
      return date.getDay() === item.weekday;
    case 'monthly':
      return date.getDate() === Math.min(item.day, lastDay(date.getFullYear(), date.getMonth()));
    case 'yearly':
      return (
        date.getMonth() === item.month && date.getDate() === Math.min(item.day, lastDay(date.getFullYear(), item.month))
      );
  }
}

function lastDay(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Defaults of the to-do block; the block registry uses the same numbers. */
export const TODO_SPACING = 6;
export const TODO_TITLE_MM = 6;

/** How many lines a to-do block has. */
export function todoRows(heightMm: number, spacing: number, titled: boolean): number {
  return Math.max(0, Math.floor((heightMm - (titled ? TODO_TITLE_MM : 0)) / spacing));
}

/**
 * Where each to-do block starts in the page's list of repeating tasks. Blocks are
 * filled in reading order (top to bottom, left to right), so the first block takes
 * the first tasks and the next one carries on. `capacity` is the total number of lines.
 */
export function todoSlots(blocks: PlacedBlock[]): { offsets: Map<string, number>; capacity: number } {
  const offsets = new Map<string, number>();
  let capacity = 0;
  const todos = blocks.filter((b) => b.type === 'todo').sort((a, b) => a.y - b.y || a.x - b.x);
  for (const b of todos) {
    offsets.set(b.id, capacity);
    const spacing = Number(b.props.spacing) || TODO_SPACING;
    const titled = (b.props.title ?? 'To do') !== '';
    capacity += todoRows(b.h * GRID.rowMm, spacing, titled);
  }
  return { offsets, capacity };
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** 1 -> "1st", 2 -> "2nd", 11 -> "11th". */
function ordinal(n: number): string {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

/** Weekly tasks for a weekly page, Monday first, each with its weekday ("Clean · Mon"). */
export function repeatsForWeek(items: RepeatItem[]): string[] {
  const monFirst = (d: number) => (d + 6) % 7; // Sunday goes last
  return items
    .filter((i) => i.frequency === 'weekly' && i.text.trim())
    .sort((a, b) => monFirst(a.weekday) - monFirst(b.weekday))
    .map((i) => `${i.text.trim()} · ${WEEKDAY_SHORT[i.weekday]}`);
}

/** Monthly tasks plus the yearly tasks of that month for a monthly page, by day ("Pay rent · 1st"). */
export function repeatsForMonth(items: RepeatItem[], month: number): string[] {
  return items
    .filter((i) => i.text.trim() && (i.frequency === 'monthly' || (i.frequency === 'yearly' && i.month === month)))
    .sort((a, b) => a.day - b.day)
    .map((i) => `${i.text.trim()} · ${ordinal(i.day)}`);
}

/** All yearly tasks for a yearly page, by date ("Mum's birthday · 14 Mar"). */
export function repeatsForYear(items: RepeatItem[]): string[] {
  return items
    .filter((i) => i.frequency === 'yearly' && i.text.trim())
    .sort((a, b) => a.month - b.month || a.day - b.day)
    .map((i) => `${i.text.trim()} · ${i.day} ${MONTH_SHORT[i.month]}`);
}

/** Rarest first, so if something has to be left out it is an everyday habit, not a birthday. */
const PRIORITY: Record<RepeatFrequency, number> = { yearly: 0, monthly: 1, weekly: 2, daily: 3 };

/** Shown on the daily page? Daily tasks always, the others unless unticked (old saves have no flag). */
export function showsOnDaily(item: RepeatItem): boolean {
  return item.frequency === 'daily' || item.onDaily !== false;
}

/**
 * Texts of the tasks for a daily page: yearly, monthly, weekly, then daily; in list order
 * within each. Empty texts and tasks switched off for the daily page are skipped.
 */
export function repeatsFor(items: RepeatItem[], date: Date): string[] {
  return items
    .filter((i) => i.text.trim() && showsOnDaily(i) && isDue(i, date))
    .sort((a, b) => PRIORITY[a.frequency] - PRIORITY[b.frequency])
    .map((i) => i.text.trim());
}
