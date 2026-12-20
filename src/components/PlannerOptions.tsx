import { useRef } from 'react';
import { DEFAULT_TEMPLATES } from '../model/defaultTemplates';
import { normalizeState, useStore } from '../state/store';
import { FontFields } from './FontFields';
import { HolidayFields } from './HolidayFields';
import { ShapeFields } from './ShapeFields';
import { RepeatFields } from './RepeatFields';
import { SubSection } from './SubSection';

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
      <SubSection title="Save and load designs">
          <p className="ed-hint">Save your page designs to a file and reuse them next year.</p>
          <div className="menu__row">
            <button onClick={saveDesign}>Save design</button>
            <button onClick={() => fileInput.current?.click()}>Load design</button>
          </div>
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
      </SubSection>
      <SubSection title="Page font">
        <FontFields />
      </SubSection>
      <SubSection title="Background shapes">
        <ShapeFields />
      </SubSection>
      <SubSection title="Weekends and holidays">
        <HolidayFields />
      </SubSection>
      <SubSection title="Repeating tasks">
        <RepeatFields />
      </SubSection>
    </>
  );
}