/** A task that comes back on a schedule, e.g. "Pay rent" every month on the 1st. */
export type RepeatFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface RepeatItem {
  id: string;
  text: string;
  frequency: RepeatFrequency;
  weekday: number; // 0-6 (Sunday = 0), used by weekly
  day: number; // 1-31, used by monthly and yearly
  month: number; // 0-11, used by yearly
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

/** Texts of the items due on a date, in list order; empty texts are skipped. */
export function repeatsFor(items: RepeatItem[], date: Date): string[] {
  return items.filter((i) => i.text.trim() && isDue(i, date)).map((i) => i.text.trim());
}
