import { useStore } from '../state/store';

/** Year input. */
export function PlannerFields() {
  const { state, dispatch } = useStore();
  const { year } = state.settings;
  const thisYear = new Date().getFullYear();
  const start = Math.min(year, thisYear);
  const end = Math.max(year, thisYear + 3);

  return (
    <div className="fields">
      <label className="field field--wide">
        <span>Year</span>
        <select
          value={year}
          onChange={(e) => dispatch({ type: 'setSettings', settings: { year: Number(e.target.value) } })}
        >
          {Array.from({ length: end - start + 1 }, (_, i) => (
            <option key={start + i} value={start + i}>
              {i + start}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
