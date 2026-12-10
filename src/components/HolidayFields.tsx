import { COUNTRIES, type Country } from '../model/holidays';
import { useStore } from '../state/store';

/** Tick boxes for tinting weekend / public holiday pages, plus the holiday country. */
export function HolidayFields() {
  const { state, dispatch } = useStore();
  const { weekendColour, holidayColour, holidayCountry } = state.settings;

  return (
    <>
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
      </div>

      {holidayColour && (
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

      <p className="ed-hint">Tinted pages use the month's soft colour.</p>
    </>
  );
}
