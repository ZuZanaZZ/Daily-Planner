import { Fragment } from 'react';
import type { NotesPlacement } from '../model/types';
import { useStore } from '../state/store';
import { useRepeatLoad } from './useRepeatLoad';

const OPTIONS: { key: NotesPlacement; label: string }[] = [
  { key: 'day', label: 'Daily' },
  { key: 'week', label: 'Weekly' },
  { key: 'month', label: 'Monthly' },
  { key: 'yearPlan', label: 'Yearly' },
  { key: 'end', label: 'At the end' },
];

const MAX = 50;

/** Tick boxes for where extra notes pages go, each with a page count. */
export function NotesFields() {
  const { state, dispatch } = useStore();
  const notes = state.settings.notes;

  const update = (key: NotesPlacement, patch: Partial<{ enabled: boolean; count: number }>) =>
    dispatch({ type: 'setSettings', settings: { notes: { ...notes, [key]: { ...notes[key], ...patch } } } });

  const { loads } = useRepeatLoad();
  // The warning for a spot comes from the page whose tasks it continues.
  const warningFor = (key: NotesPlacement) => Object.values(loads).find((l) => l?.spot === key)?.notesWarning;

  return (
    <div className="notes-fields">
      {OPTIONS.map(({ key, label }) => (
        <Fragment key={key}>
        <div className={`notes-fields__row${notes[key].enabled ? '' : ' is-off'}`}>
          <label className="notes-fields__check">
            <input
              type="checkbox"
              checked={notes[key].enabled}
              onChange={(e) => update(key, { enabled: e.target.checked })}
            />
            {label}
          </label>
          <input
            type="number"
            className="notes-fields__count"
            min={1}
            max={MAX}
            value={notes[key].count}
            disabled={!notes[key].enabled}
            aria-label={`Notes pages ${label.toLowerCase()}`}
            onChange={(e) =>
              update(key, { count: Math.max(1, Math.min(MAX, Math.floor(Number(e.target.value) || 1))) })
            }
          />
        </div>
        {warningFor(key) && <p className="ed-warn">{warningFor(key)}</p>}
        </Fragment>
      ))}
    </div>
  );
}
