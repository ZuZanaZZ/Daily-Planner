import { useState } from 'react';
import { LuTriangleAlert } from 'react-icons/lu';
import type { LoadSource } from '../generator/repeatLoad';
import { FREQUENCIES, newRepeat, showsOnDaily, type RepeatFrequency, type RepeatItem } from '../model/repeats';
import { useStore } from '../state/store';
import { useRepeatLoad } from './useRepeatLoad';

/** Which page a frequency's warnings are about. */
const LOAD_SOURCE: Record<RepeatFrequency, LoadSource> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' };

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? ' is' : 's are'}`;

// Monday first, values are Date.getDay() numbers.
const WEEKDAYS = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];

const MONTHS = Array.from({ length: 12 }, (_, m) =>
  new Date(2000, m, 1).toLocaleString('en-GB', { month: 'long' }),
);

/**
 * List editor for tasks that repeat; they appear in the daily to-do block.
 * One fold per frequency, and inside it one fold per task (closed, so long lists stay short).
 */
export function RepeatFields() {
  const { state, dispatch } = useStore();
  const { repeats, autoNotes } = state.settings;
  const { loads, nowhere } = useRepeatLoad();
  // The task just added opens by itself (and so does its group); all others start closed.
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const save = (next: RepeatItem[]) => dispatch({ type: 'setSettings', settings: { repeats: next } });
  const update = (id: string, patch: Partial<RepeatItem>) =>
    save(repeats.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  const add = (frequency: RepeatFrequency) => {
    const item = newRepeat(frequency);
    setJustAdded(item.id);
    save([...repeats, item]);
  };

  return (
    <>
      <p className="ed-hint">Shown first in the to-do blocks on the days they fall on.</p>
      <div className="notes-fields">
        <div className="notes-fields__row">
          <label className="notes-fields__check">
            <input
              type="checkbox"
              checked={autoNotes}
              onChange={(e) => dispatch({ type: 'setSettings', settings: { autoNotes: e.target.checked } })}
            />
            Add notes pages automatically
          </label>
        </div>
      </div>
      <p className="ed-hint">
        Adds notes pages only where tasks don't fit, after the notes pages you set under Page templates &gt; Notes.
      </p>
      {FREQUENCIES.map(({ value, label }) => {
        const items = repeats.filter((r) => r.frequency === value);
        // Warnings for the page this frequency lists on (daily tasks: the daily page, and so on).
        const warnings = [
          loads[LOAD_SOURCE[value]]?.warning,
          value === 'weekly' && nowhere.length > 0
            ? `${plural(nowhere.length, 'weekly task')} hidden from the daily page, and weekly pages are off, so they print nowhere. Tick "Include weekly pages" (Page templates > Weekly) or show them on the daily page.`
            : null,
        ].filter((w): w is string => Boolean(w));
        return (
          <details key={value} className="ed-fold" open={items.some((r) => r.id === justAdded)}>
            <summary>
              <span className="ed-fold__title">
                {label}
                <span className="ed-fold__count">{items.length || ''}</span>
              </span>
              {warnings.length > 0 && <LuTriangleAlert className="ed-fold__warn" size={14} aria-label="Warning" />}
            </summary>
            <div className="ed-fold__body">
              {warnings.map((w) => (
                <p key={w} className="ed-warn">
                  {w}
                </p>
              ))}
              {loads[LOAD_SOURCE[value]]?.info && <p className="ed-hint">{loads[LOAD_SOURCE[value]]?.info}</p>}
              {items.map((r) => (
                <details key={r.id} className="ed-fold" open={r.id === justAdded}>
                  <summary>
                    <span className="ed-fold__title">{r.text.trim() || 'New task'}</span>
                  </summary>
                  <div className="ed-fold__body">
                    <div className="fields">
                      <label className="field field--wide">
                        <span>Task</span>
                        <input
                          type="text"
                          value={r.text}
                          placeholder="e.g. Pay rent"
                          onChange={(e) => update(r.id, { text: e.target.value })}
                        />
                      </label>

                      {value === 'weekly' && (
                        <label className="field field--wide">
                          <span>On</span>
                          <select value={r.weekday} onChange={(e) => update(r.id, { weekday: Number(e.target.value) })}>
                            {WEEKDAYS.map((w) => (
                              <option key={w.value} value={w.value}>
                                {w.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {value === 'yearly' && (
                        <label className="field">
                          <span>Month</span>
                          <select value={r.month} onChange={(e) => update(r.id, { month: Number(e.target.value) })}>
                            {MONTHS.map((name, m) => (
                              <option key={m} value={m}>
                                {name}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      {(value === 'monthly' || value === 'yearly') && (
                        <label className="field">
                          <span>Day</span>
                          <input
                            type="number"
                            min={1}
                            max={31}
                            value={r.day}
                            onChange={(e) =>
                              update(r.id, { day: Math.max(1, Math.min(31, Math.floor(Number(e.target.value)) || 1)) })
                            }
                          />
                        </label>
                      )}
                    </div>
                    {value !== 'daily' && (
                      <label className="notes-fields__check">
                        <input
                          type="checkbox"
                          checked={showsOnDaily(r)}
                          onChange={(e) => update(r.id, { onDaily: e.target.checked })}
                        />
                        Show on the daily page
                      </label>
                    )}
                    <button onClick={() => save(repeats.filter((x) => x.id !== r.id))}>Remove</button>
                  </div>
                </details>
              ))}
              <button onClick={() => add(value)}>Add {label.toLowerCase()} task</button>
            </div>
          </details>
        );
      })}
    </>
  );
}
