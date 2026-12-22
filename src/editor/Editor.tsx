import { Fragment, useEffect, useState } from 'react';
import { BLOCKS } from '../blocks/registry';
import { monthName } from '../generator/calendar';
import { DEFAULT_MARGINS, PAGE_SECTIONS, SLOTS } from '../model/defaultTemplates';
import { repeatsFor, repeatsForMonth, repeatsForWeek, repeatsForYear } from '../model/repeats';
import { pageShapes } from '../model/shapes';
import { DEFAULT_THEME, MONTH_THEMES, withFont } from '../model/themes';
import { contentRows, GRID, type PageContext, type TemplateSlot } from '../model/types';
import { newBlockId, useStore } from '../state/store';
import { NotesFields } from '../components/NotesFields';
import { PlannerFields } from '../components/PlannerFields';
import { Section } from '../components/Section';
import { SubSection } from '../components/SubSection';
import { PlannerOptions } from '../components/PlannerOptions'
import { BlockPalette } from './BlockPalette';
import { buildMarks, showsMarks } from '../generator/marks';
import { BlockIcon } from './icons';
import { EditorCanvas } from './EditorCanvas';
import { clamp, findFreeSpot } from './layout';
import { PropertiesPanel } from './PropertiesPanel';

const LOCALE = 'en-GB';
const SAMPLE_DAY = 14;

export function Editor() {
  const { state, dispatch, canUndo, canRedo } = useStore();
  const [slot, setSlot] = useState<TemplateSlot>('daily');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [month, setMonth] = useState(0);
  const [zoom, setZoom] = useState(1);

  const info = SLOTS.find((s) => s.slot === slot)!;
  const template = state.templates[slot];
  const selected = template.blocks.find((b) => b.id === selectedId) ?? null;
  const rows = contentRows(DEFAULT_MARGINS);
  const { year, weekStart, sides, punchHoles: settingsHoles, booklet, repeats, font, pageNumbers, shapes, shapeStrength, holidayPages, weekendColour, holidayColour, holidayCountry, notableDays } = state.settings;

  const kind = template.kind;
  const ctx: PageContext = {
    kind,
    year,
    month,
    weekStart,
    locale: LOCALE,
    punchHoles: booklet ? 'none' : settingsHoles,
    pageNo: pageNumbers ? 4 : undefined,
    marks: showsMarks(kind, holidayPages) ? buildMarks({ year, holidayCountry, weekendColour, holidayColour, notableDays }) : undefined,
    shapes: pageShapes(kind, month, kind === 'cover' || kind === 'intro' || kind === 'year', 1, shapes, shapeStrength),
    theme: withFont(kind === 'cover' || kind === 'intro' || kind === 'year' ? DEFAULT_THEME : MONTH_THEMES[month], font),
    date: kind === 'daily' || kind === 'weekly' ? new Date(year, month, SAMPLE_DAY) : undefined,
    week: kind === 'weekly' ? 1 : undefined,
    repeats:
      kind === 'daily'
        ? repeatsFor(repeats, new Date(year, month, SAMPLE_DAY))
        : kind === 'weekly'
          ? repeatsForWeek(repeats)
          : kind === 'month-plan'
            ? repeatsForMonth(repeats, month)
            : kind === 'year'
              ? repeatsForYear(repeats)
              : undefined,
  };

  const addBlock = (type: string) => {
    const def = BLOCKS[type];
    const w = Math.min(def.defaultSize.w, GRID.cols);
    const h = Math.min(def.defaultSize.h, rows);
    const block = { id: newBlockId(type), type, ...findFreeSpot(template.blocks, w, h, rows), w, h, props: {} };
    dispatch({ type: 'addBlock', slot, block });
    setSelectedId(block.id);
  };

  // Keyboard shortcuts: undo/redo, and moving/resizing/deleting the selected block.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      // While typing in a field, leave keys (incl. the browser's own text undo) alone.
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod && key === 'z') {
        e.preventDefault();
        dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
        return;
      }
      if (mod && key === 'y') {
        e.preventDefault();
        dispatch({ type: 'redo' });
        return;
      }

      if (!selected) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        dispatch({ type: 'removeBlock', slot, id: selected.id });
        setSelectedId(null);
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') return setSelectedId(null);
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      const patch = e.shiftKey
        ? { w: clamp(selected.w + d[0], 1, GRID.cols - selected.x), h: clamp(selected.h + d[1], 1, rows - selected.y) }
        : { x: clamp(selected.x + d[0], 0, GRID.cols - selected.w), y: clamp(selected.y + d[1], 0, rows - selected.h) };
      dispatch({ type: 'updateBlock', slot, id: selected.id, patch });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, slot, rows, dispatch]);

  return (
    <div className="editor">
      <aside className="ed-sidebar">
        <Section title="Planner settings">
          <SubSection title="General">
            <PlannerFields />
          </SubSection>
          <PlannerOptions />
        </Section>
        <Section title="Page templates">
        <div className="ed-pages">
          {PAGE_SECTIONS.map(({ section }) => (
            <Fragment key={section}>
              <div className="ed-pages__group">
                {SLOTS.filter((s) => s.section === section).map((s) => (
                  <button
                    key={s.slot}
                    className={s.slot === slot ? 'is-active' : ''}
                    onClick={() => {
                      setSlot(s.slot);
                      setSelectedId(null);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {/* Front matter (cover, intro, notes) is set apart from the calendar pages. */}
              {section === 'notes' && <hr className="ed-pages__divider" />}
            </Fragment>
          ))}
        </div>
        {(slot === 'notes' || slot === 'weekly') && (
          <div className="ed-page-options">
            {slot === 'notes' && (
              <>
                <p className="ed-hint">Notes pages to add after each page template.</p>
                <NotesFields />
              </>
            )}
            {slot === 'weekly' && (
              <>
                <div className={`notes-fields__row${state.settings.weekly ? '' : ' is-off'}`}>
                  <label className="notes-fields__check">
                    <input
                      type="checkbox"
                      checked={state.settings.weekly}
                      onChange={(e) => dispatch({ type: 'setSettings', settings: { weekly: e.target.checked } })}
                    />
                    Include weekly pages in the planner
                  </label>
                </div>
                <p className="ed-hint">Adds one page after every week.</p>
              </>
            )}
          </div>
        )}
        </Section>
        <Section title="Blocks">
          <BlockPalette key={info.group} group={info.group} onAdd={addBlock} />
        </Section>
      </aside>

      <section className="ed-stage">
        <div className="ed-stage__bar">
          <div className="ed-history">
            <button
              className="ed-history__btn"
              onClick={() => dispatch({ type: 'undo' })}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
              aria-label="Undo"
            >
              <BlockIcon name="undo" size={18} />
            </button>
            <button
              className="ed-history__btn"
              onClick={() => dispatch({ type: 'redo' })}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
              aria-label="Redo"
            >
              <BlockIcon name="redo" size={18} />
            </button>
          </div>
          <label>
            Preview month
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, m) => (
                <option key={m} value={m}>
                  {monthName(LOCALE, m)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Zoom
            <select value={zoom} onChange={(e) => setZoom(Number(e.target.value))}>
              {[0.75, 1, 1.25, 1.5].map((z) => (
                <option key={z} value={z}>
                  {z * 100}%
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="ed-stage__scroll" onPointerDown={() => setSelectedId(null)}>
          <EditorCanvas
            slot={slot}
            ctx={ctx}
            side={sides === 'single' ? 'right' : info.side}
            zoom={zoom}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>
      </section>

      <aside className="ed-sidebar ed-sidebar--right">
        <PropertiesPanel slot={slot} block={selected} onSelect={setSelectedId} />
      </aside>
    </div>
  );
}
