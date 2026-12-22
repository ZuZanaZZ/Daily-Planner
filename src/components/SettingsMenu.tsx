import { useEffect, useRef, useState } from 'react';
import { LuChevronDown } from 'react-icons/lu';
import { useStore } from '../state/store';
import { PunchFields } from './PunchFields';

interface Props {
  pageCount: number;
}

/** "Settings" dropdown in the top bar, grouped into Planner / Printing / Design file. */
export function SettingsMenu({ pageCount }: Props) {
  const { state, dispatch } = useStore();
  const { flip, pageNumbers, booklet, foldLine, stapleMarks } = state.settings;
  // Booklets are always A4, double-sided.
  const layout = booklet ? 'a4' : state.settings.layout;
  const sides = booklet ? 'double' : state.settings.sides;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Pages that fit on one sheet of paper: 2 per side on A4, 1 per side on A5; doubled when double-sided.
  const pagesPerSheet = (layout === 'a4' ? 2 : 1) * (sides === 'double' ? 2 : 1);
  const sheets = Math.ceil(pageCount / pagesPerSheet);

  return (
    <div className="menu" ref={root}>
      <button className={`menu__button${open ? ' is-open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open}>
        Printing settings
        <LuChevronDown size={14} aria-hidden="true" />
      </button>

      {open && (
        <div className="menu__panel">

          <section>
            <div className="fields">
              <label className="field field--wide">
                <span>Print on</span>
                <select
                  value={layout}
                  disabled={booklet}
                  onChange={(e) => dispatch({ type: 'setSettings', settings: { layout: e.target.value as 'a4' | 'a5' } })}
                >
                  <option value="a4">A4, 2 pages per side (cut & stack)</option>
                  <option value="a5">A5 paper, 1 page per side</option>
                </select>
              </label>
              <label className="field field--wide">
                <span>Sides</span>
                <select
                  value={sides}
                  disabled={booklet}
                  onChange={(e) =>
                    dispatch({ type: 'setSettings', settings: { sides: e.target.value as 'double' | 'single' } })
                  }
                >
                  <option value="double">Double-sided</option>
                  <option value="single">Single-sided</option>
                </select>
              </label>
              {layout === 'a4' && sides === 'double' && (
                <label className="field field--wide">
                  <span>Duplex flip</span>
                  <select
                    value={flip}
                    onChange={(e) =>
                      dispatch({ type: 'setSettings', settings: { flip: e.target.value as 'short' | 'long' } })
                    }
                  >
                    <option value="short">Short edge</option>
                    <option value="long">Long edge</option>
                  </select>
                </label>
              )}
            </div>
            <div className="menu__group">
              <label className="notes-fields__check">
                <input
                  type="checkbox"
                  checked={booklet}
                  onChange={(e) => dispatch({ type: 'setSettings', settings: { booklet: e.target.checked } })}
                />
                Booklets (one per month)
              </label>
              {booklet && (
                <label className="notes-fields__check">
                  <input
                    type="checkbox"
                    checked={foldLine}
                    onChange={(e) => dispatch({ type: 'setSettings', settings: { foldLine: e.target.checked } })}
                  />
                  Fold line
                </label>
              )}
              {booklet && (
                <label className="notes-fields__check">
                  <input
                    type="checkbox"
                    checked={stapleMarks}
                    onChange={(e) => dispatch({ type: 'setSettings', settings: { stapleMarks: e.target.checked } })}
                  />
                  Staple marks
                </label>
              )}
            </div>
            <div className="menu__group">
              <label className="notes-fields__check">
                <input
                  type="checkbox"
                  checked={pageNumbers}
                  onChange={(e) => dispatch({ type: 'setSettings', settings: { pageNumbers: e.target.checked } })}
                />
                Page numbers
              </label>
            </div>
            {!booklet && (
              <div className="menu__group">
                <PunchFields />
              </div>
            )}
            <p className="menu__info">
              {pageCount} A5 pages · {sheets} {layout === 'a4' ? 'A4' : 'A5'} sheets
              {sides === 'single' ? ' (no backs, ring margin always on the left)' : ''}
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
