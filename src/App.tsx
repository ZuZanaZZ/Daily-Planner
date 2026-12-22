import { useEffect, useMemo, useState } from 'react';
import { SettingsMenu } from './components/SettingsMenu';
import { YearView } from './components/YearView';
import { Editor } from './editor/Editor';
import { buildYear } from './generator/year';
import { DEFAULT_MARGINS } from './model/defaultTemplates';
import { useStore } from './state/store';

const LOCALE = 'en-GB';
const params = new URLSearchParams(window.location.search);

export function App() {
  const { state } = useStore();
  const { year, weekStart, weekly, layout: settingsLayout, flip, notes, sides: settingsSides, weekendColour, holidayColour, holidayCountry, notableDays, holidayPages, punchHoles, repeats, autoNotes, font, pageNumbers, shapes, shapeStrength, booklet, foldLine, stapleMarks } = state.settings;
  // Booklets need A4 sheets, double-sided and no binder holes, whatever is chosen below.
  const layout = booklet ? 'a4' : settingsLayout;
  const sides = booklet ? 'double' : settingsSides;
  const [view, setView] = useState<'editor' | 'year'>(params.get('view') === 'year' ? 'year' : 'editor');
  const [printing, setPrinting] = useState(false);

  const pages = useMemo(
    () =>
      buildYear(
        { year, weekStart, weekly, locale: LOCALE, margins: DEFAULT_MARGINS, notes, sides, weekendColour, holidayColour, holidayCountry, notableDays, holidayPages, punchHoles: booklet ? 'none' : punchHoles, repeats, autoNotes, font, pageNumbers, shapes, shapeStrength, booklet },
        state.templates,
      ),
    [year, weekStart, weekly, notes, sides, weekendColour, holidayColour, holidayCountry, notableDays, holidayPages, punchHoles, repeats, autoNotes, font, pageNumbers, shapes, shapeStrength, booklet, state.templates],
  );

  // Render the full year first, then open the print dialog (once the page fonts have loaded,
  // otherwise the print could use the fallback font).
  useEffect(() => {
    if (!printing) return;
    document.fonts.ready.then(() => {
      window.print();
      setPrinting(false);
    });
  }, [printing]);

  const showYear = view === 'year' || printing;

  return (
    <div className="app">
      <header className="toolbar no-print">
        <h1>Daily Planner Maker</h1>
        <div className="toggle">
          <button className={view === 'editor' ? 'is-active' : ''} onClick={() => setView('editor')}>
            Edit
          </button>
          <button className={view === 'year' ? 'is-active' : ''} onClick={() => setView('year')}>
            Preview
          </button>
        </div>
        <div className="toolbar__end">
          <span className="toolbar__info">{year}</span>
          <SettingsMenu pageCount={pages.length} />
          <button className="primary" onClick={() => setPrinting(true)}>
            Print whole year
          </button>
        </div>
      </header>

      <div className="app__main">
        {showYear ? (
          <YearView
            pages={pages}
            margins={DEFAULT_MARGINS}
            layout={layout}
            flip={flip}
            sides={sides}
            booklet={booklet}
            foldLine={foldLine}
            stapleMarks={stapleMarks}
            renderAll={printing}
          />
        ) : (
          <Editor />
        )}
      </div>

      {view === 'year' && (
        <aside className="help no-print">
          <button className="help__icon" aria-label="How to print" aria-describedby="print-help">
            i
          </button>
          <div id="print-help" className="help__panel" role="tooltip">
            <strong>How to print:</strong> <PrintSteps layout={layout} sides={sides} flip={flip} booklet={booklet} />
          </div>
        </aside>
      )}
    </div>
  );
}

/** Print instructions for the chosen paper and sides. */
function PrintSteps(props: { layout: 'a4' | 'a5'; sides: 'double' | 'single'; flip: 'short' | 'long'; booklet: boolean }) {
  const { layout, sides, flip, booklet } = props;
  const common = 'scale 100% / “actual size”, margins none.';
  const cut =
    ' Keep the sheets in order, cut the whole stack in half along the marks, then put the left-half stack on top of the right-half stack.';

  if (booklet) {
    return (
      <>
        print on A4 double-sided, flip on the <b>{flip} edge</b>, {common} Each month is one booklet: fold its sheets in
        half along the line and nest them, first sheet outermost.
      </>
    );
  }
  if (layout === 'a4' && sides === 'double') {
    return (
      <>
        print on A4 double-sided, flip on the <b>{flip} edge</b>, {common}
        {cut}
      </>
    );
  }
  if (layout === 'a4') {
    return (
      <>
        print on A4 <b>single-sided</b>, {common}
        {cut}
      </>
    );
  }
  if (sides === 'double') {
    return (
      <>
        print on A5 paper double-sided, flip on the <b>long edge</b>, {common}
      </>
    );
  }
  return (
    <>
      print on A5 paper <b>single-sided</b>, {common}
    </>
  );
}
