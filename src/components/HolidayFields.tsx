import { COUNTRIES, type Country } from '../model/holidays';
import { useStore } from '../state/store';

/** Tick boxes for tinting weekend / public holiday pages, plus the holiday country. */
export function HolidayFields() {
  const { state, dispatch } = useStore();
  const { weekendColour, holidayColour, holidayCountry, notableDays } = state.settings;

  return (
    <>
      <p className="ed-hint">
        Weekend: tinted date header. Public holiday: a darker tint and its name, also on a weekend. Notable day: just
        its name.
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
      {notableDays && (
        <p className="ed-hint">Names working days worth knowing (Mother's Day, local traditions) without colouring the header.</p>
      )}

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
    </>
  );
}
