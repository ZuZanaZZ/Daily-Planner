import { holidaysFor, notableDaysFor, type Country } from '../model/holidays';
import type { DayMarks, HolidayPages, PageKind } from '../model/types';

/** Page kinds that show holiday marks for each "Also show on" choice (daily pages always have their own). */
const KINDS: Record<HolidayPages, PageKind[]> = {
  daily: [],
  'month-week': ['month-spread', 'month-plan', 'weekly'],
  all: ['month-spread', 'month-plan', 'weekly', 'year'],
};

export function showsMarks(kind: PageKind, scope: HolidayPages): boolean {
  return KINDS[scope].includes(kind);
}

/** Weekends, holidays and notable days of the year for the calendar blocks; undefined when nothing is switched on. */
export function buildMarks(s: {
  year: number;
  holidayCountry: Country;
  weekendColour: boolean;
  holidayColour: boolean;
  notableDays: boolean;
}): DayMarks | undefined {
  if (!s.weekendColour && !s.holidayColour && !s.notableDays) return undefined;
  return {
    weekend: s.weekendColour,
    holidays: s.holidayColour ? holidaysFor(s.holidayCountry, s.year) : new Map(),
    notable: s.notableDays ? notableDaysFor(s.holidayCountry, s.year) : new Map(),
  };
}
