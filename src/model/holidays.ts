/**
 * Public holidays (days off work) per country, as data.
 *
 * A rule is either a fixed date (month 0 = January) or a number of days counted
 * from Easter Sunday (-2 = Good Friday, +1 = Easter Monday). Turning the rules
 * into real dates for a year needs an Easter calculation, which is not in this file.
 */
export type Country = 'cz' | 'sk' | 'dk';

export const COUNTRIES: { code: Country; label: string }[] = [
  { code: 'cz', label: 'Czechia' },
  { code: 'sk', label: 'Slovakia' },
  { code: 'dk', label: 'Denmark' },
];

export type HolidayRule =
  | { month: number; day: number; name: string } // fixed date
  | { easter: number; name: string }; // days from Easter Sunday

export const HOLIDAYS: Record<Country, HolidayRule[]> = {
  cz: [
    { month: 0, day: 1, name: "New Year's Day" },
    { easter: -2, name: 'Good Friday' },
    { easter: 1, name: 'Easter Monday' },
    { month: 4, day: 1, name: 'Labour Day' },
    { month: 4, day: 8, name: 'Liberation Day' },
    { month: 6, day: 5, name: 'Saints Cyril and Methodius Day' },
    { month: 6, day: 6, name: 'Jan Hus Day' },
    { month: 8, day: 28, name: 'Czech Statehood Day' },
    { month: 9, day: 28, name: 'Independent Czechoslovak State Day' },
    { month: 10, day: 17, name: 'Struggle for Freedom and Democracy Day' },
    { month: 11, day: 24, name: 'Christmas Eve' },
    { month: 11, day: 25, name: 'Christmas Day' },
    { month: 11, day: 26, name: "St. Stephen's Day" },
  ],

  // Only days off work. 1 Sep (Constitution Day), 28 Oct and 17 Nov are state
  // holidays in Slovakia but ordinary working days, so they are left out.
  sk: [
    { month: 0, day: 1, name: 'Day of the Establishment of the Slovak Republic' },
    { month: 0, day: 6, name: 'Epiphany' },
    { easter: -2, name: 'Good Friday' },
    { easter: 1, name: 'Easter Monday' },
    { month: 4, day: 1, name: 'Labour Day' },
    { month: 4, day: 8, name: 'Victory over Fascism Day' },
    { month: 6, day: 5, name: 'Saints Cyril and Methodius Day' },
    { month: 7, day: 29, name: 'Slovak National Uprising Anniversary' },
    { month: 8, day: 15, name: 'Our Lady of Sorrows' },
    { month: 10, day: 1, name: "All Saints' Day" },
    { month: 11, day: 24, name: 'Christmas Eve' },
    { month: 11, day: 25, name: 'Christmas Day' },
    { month: 11, day: 26, name: "St. Stephen's Day" },
  ],

  // Great Prayer Day (Store Bededag) stopped being a public holiday in 2024.
  // 24 Dec is widely observed in Denmark but is not an official public holiday.
  dk: [
    { month: 0, day: 1, name: "New Year's Day" },
    { easter: -3, name: 'Maundy Thursday' },
    { easter: -2, name: 'Good Friday' },
    { easter: 0, name: 'Easter Sunday' },
    { easter: 1, name: 'Easter Monday' },
    { easter: 39, name: 'Ascension Day' },
    { easter: 49, name: 'Whit Sunday' },
    { easter: 50, name: 'Whit Monday' },
    { month: 11, day: 25, name: 'Christmas Day' },
    { month: 11, day: 26, name: 'Second Day of Christmas' },
  ],
};

/** Easter Sunday of a year (Gregorian calendar, Meeus/Jones/Butcher algorithm). */
export function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** The holidays of one country in one year, as "month-day" (month 0 = January) -> name. */
export function holidaysFor(country: Country, year: number): Map<string, string> {
  const easter = easterSunday(year);
  const result = new Map<string, string>();
  for (const rule of HOLIDAYS[country]) {
    const date =
      'easter' in rule
        ? new Date(year, easter.getMonth(), easter.getDate() + rule.easter)
        : new Date(year, rule.month, rule.day);
    result.set(`${date.getMonth()}-${date.getDate()}`, rule.name);
  }
  return result;
}
