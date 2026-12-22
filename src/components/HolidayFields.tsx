import { COUNTRIES, type Country } from '../model/holidays';
import type { HolidayPages } from '../model/types';
import { useStore } from '../state/store';

/** Tick boxes for tinting weekend / public holiday pages, plus the holiday country. */
export function HolidayFields() {
  const { state, dispatch } = useStore();
  const { weekendColour, holidayColour, holidayCountry, notableDays, holidayPages } = state.settings;

  return (
    <>
      <p className="ed-hint">
        Weekend: tint.
        <br />
        Holiday: darker tint and name.
        <br />
        Notable day: name only with a star.
      </p>
      <div className="notes-fields">
        <div className={`notes-fields__row${weekendColour ? '' : ' is-off'}`}>
          <label className="notes-fields__check">
            <input
              type="checkbox"
              checked={weekendColour}
              onChange={(e) => dispatch({ type: 'setSettings', settings: { weekendColour: e.target.checked } })}
            />
            Colour weekend pages
          </label>
        </div>

        <div className={`notes-fields__row${holidayColour ? '' : ' is-off'}`}>
          <label className="notes-fields__check">
            <input
              type="checkbox"
              checked={holidayColour}
              onChange={(e) => dispatch({ type: 'setSettings', settings: { holidayColour: e.target.checked } })}
            />
            Colour public holiday pages
          </label>
        </div>

        <div className={`notes-fields__row${notableDays ? '' : ' is-off'}`}>
          <label className="notes-fields__check">
            <input
              type="checkbox"
              checked={notableDays}
              onChange={(e) => dispatch({ type: 'setSettings', settings: { notableDays: e.target.checked } })}
            />
            Show notable days
          </label>
        </div>
      </div>

      {(holidayColour || notableDays) && (
        <div className="fields">
          <label className="field field--wide">
            <span>Country</span>
            <select
              value={holidayCountry}
              onChange={(e) =>
                dispatch({ type: 'setSettings', settings: { holidayCountry: e.target.value as Country } })
              }
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {(weekendColour || holidayColour || notableDays) && (
        <div className="fields">
          <label className="field field--wide">
            <span>Also show in the calendars of</span>
            <select
              value={holidayPages}
              onChange={(e) => dispatch({ type: 'setSettings', settings: { holidayPages: e.target.value as HolidayPages } })}
            >
              <option value="daily">Daily pages only</option>
              <option value="month-week">Monthly and weekly pages</option>
              <option value="all">Monthly, weekly and yearly pages</option>
            </select>
          </label>
        </div>
      )}
    </>
  );
}
