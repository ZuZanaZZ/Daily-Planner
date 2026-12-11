# Adding a holiday country

Data only, in `src/model/holidays.ts`. Ask for the country and lowercase code. Include only public holidays that are days off work; leave out state holidays that are working days.

1. Add the code to `Country`, `{ code, label }` to `COUNTRIES`, and a list to `HOLIDAYS`.
2. Rules: fixed `{ month, day, name }` (**month 0-based**) or `{ easter: offset, name }` (Good Friday -2, Easter Monday +1, Ascension +39, Whit Monday +50).
3. Other rules (e.g. "second Monday of May") aren't supported. Tell the owner and propose extending `HolidayRule`/`holidaysFor()`.
4. Verify every date against an official source. Names: short English (shown in the daily header).
5. Nothing else to wire. `npm run build`, then check a few holiday pages in the preview.

Afterwards say which source you used and what was left out.
