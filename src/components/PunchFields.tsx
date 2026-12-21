import { PUNCH_PATTERNS, type PunchHoles } from '../model/punchHoles';
import { useStore } from '../state/store';

/** Choice of binder hole pattern drawn on the pages. */
export function PunchFields() {
  const { state, dispatch } = useStore();

  return (
    <>
      <div className="fields">
        <label className="field field--wide">
          <span>Pattern</span>
          <select
            value={state.settings.punchHoles}
            onChange={(e) => dispatch({ type: 'setSettings', settings: { punchHoles: e.target.value as PunchHoles } })}
          >
            <option value="none">None</option>
            {Object.entries(PUNCH_PATTERNS).map(([id, p]) => (
              <option key={id} value={id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="ed-hint">Circles on the binding edge show where to punch.</p>
    </>
  );
}
