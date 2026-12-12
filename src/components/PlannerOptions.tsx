import { useRef } from 'react';
import { DEFAULT_TEMPLATES } from '../model/defaultTemplates';
import { normalizeState, useStore } from '../state/store';
import { HolidayFields } from './HolidayFields';
import { PunchFields } from './PunchFields';
import { RepeatFields } from './RepeatFields';

export function PlannerOptions() {
  const { state, dispatch } = useStore();
  const { year } = state.settings;
  const fileInput = useRef<HTMLInputElement>(null);
  
  const saveDesign = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'planner-design.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const loadDesign = async (file: File) => {
    try {
      const loaded = normalizeState(JSON.parse(await file.text()), {
        templates: DEFAULT_TEMPLATES,
        settings: state.settings,
      });
      // Keep the currently chosen year; designs are reusable across years.
      dispatch({ type: 'load', state: { ...loaded, settings: { ...loaded.settings, year } } });
    } catch {
      alert('That file is not a planner design.');
    }
  };

  return (
    <>
      <div className='ed-options__body'>
        <h4 className="ed-options__title">Save and load designs</h4>
          <div className="menu__row">
            <button onClick={saveDesign}>Save design</button>
            <button onClick={() => fileInput.current?.click()}>Load design</button>
          </div>
          <p className="ed-hint">Save your page designs to a file and reuse them next year.</p>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadDesign(f);
              e.target.value = '';
            }}
          />
      </div>
      <div className='ed-options__body'>
        <h4 className="ed-options__title">Weekends and holidays</h4>
        <HolidayFields />
      </div>
      <div className='ed-options__body'>
        <h4 className="ed-options__title">Repeating tasks</h4>
        <RepeatFields />
      </div>
      <div className='ed-options__body'>
        <h4 className="ed-options__title">Binder holes</h4>
        <PunchFields />
      </div>
    </>
  );
}