import { SHAPE_MODES, SHAPE_STRENGTH, type ShapeMode } from '../model/shapes';
import { useStore } from '../state/store';

/** Pale icons in the corners and along the edges of the pages. */
export function ShapeFields() {
  const { state, dispatch } = useStore();
  const { shapes, shapeStrength } = state.settings;
  // Old saves held a word here instead of a number.
  const strength = Number.isFinite(Number(shapeStrength)) ? Number(shapeStrength) : SHAPE_STRENGTH.default;

  return (
    <>
      <p className="ed-hint">Pale icons that belong to each month, drawn behind the content. The cover has none.</p>
      <div className="fields">
        <label className="field field--wide">
          <span>Shapes</span>
          <select
            value={shapes}
            onChange={(e) => dispatch({ type: 'setSettings', settings: { shapes: e.target.value as ShapeMode } })}
          >
            {SHAPE_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="ed-field">
        <span>
          Strength <b>{strength}%</b>
        </span>
        <input
          type="range"
          min={SHAPE_STRENGTH.min}
          max={SHAPE_STRENGTH.max}
          step={SHAPE_STRENGTH.step}
          value={strength}
          disabled={shapes === 'off'}
          onChange={(e) => dispatch({ type: 'setSettings', settings: { shapeStrength: Number(e.target.value) } })}
        />
      </label>
    </>
  );
}
