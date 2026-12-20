import { FONTS } from '../model/themes';
import { useStore } from '../state/store';

/** Choice of the font used on all pages. */
export function FontFields() {
  const { state, dispatch } = useStore();

  return (
    <>
      <div className="fields">
        <label className="field field--wide">
          <span>Font</span>
          <select value={state.settings.font} onChange={(e) => dispatch({ type: 'setSettings', settings: { font: e.target.value } })}>
            {FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  );
}
