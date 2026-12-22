import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { LuSparkle } from 'react-icons/lu';
import type { BlockProps } from './registry';
import { formatDay, monthName } from '../generator/calendar';
import type { PageContext } from '../model/types';

/**
 * Sets the box's font size (mm) so that the text inside fits the box, up to `maxMm`: every `[data-probe]`
 * text must fit the width, and the visible lines the height (the block clips what sticks out).
 * Width and height grow with the size, so measuring at a probe size is enough. Measured in the page's
 * real font, and again once the font has loaded, so it works with every font preset.
 */
function useFitFont(box: RefObject<HTMLDivElement | null>, maxMm: number, key: string) {
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const probe = 20;
    const fit = () => {
      el.style.fontSize = `${probe}mm`;
      const widths = Array.from(el.querySelectorAll<HTMLElement>('[data-probe]')).map((s) => s.offsetWidth);
      const widest = Math.max(...widths);
      const lines = Array.from(el.children).filter((c) => !c.classList.contains('blk-header__probe')) as HTMLElement[];
      const first = lines[0];
      const last = lines[lines.length - 1];
      const tall = first && last ? last.offsetTop + last.offsetHeight - first.offsetTop : 0;
      if (widest <= 0 || tall <= 0) return;
      const byWidth = (probe * el.clientWidth * 0.95) / widest;
      const byHeight = (probe * el.clientHeight * 0.9) / tall;
      el.style.fontSize = `${Math.min(maxMm, byWidth, byHeight)}mm`;
    };
    fit();
    document.fonts.ready.then(fit);
    document.fonts.addEventListener('loadingdone', fit);
    return () => document.fonts.removeEventListener('loadingdone', fit);
  }, [box, maxMm, key]);
}

/** The cover: "planner" and the year, as big as fits. Both texts scale with the box's font size (see page.css). */
function CoverTitle({ ctx, cls }: { ctx: PageContext; cls: string }) {
  const box = useRef<HTMLDivElement>(null);
  useFitFont(box, 48, `${ctx.year}`);
  return (
    <div ref={box} className={`${cls} blk-header--cover`}>
      <span data-probe className="blk-header__sub">planner</span>
      <span data-probe className="blk-header__big">{ctx.year}</span>
    </div>
  );
}

/**
 * The month name as big as fits. The size is set by the widest of the 12 month names, so every
 * month intro looks the same and none spills over.
 */
function MonthTitle({ ctx }: { ctx: PageContext }) {
  const box = useRef<HTMLDivElement>(null);
  const names = useMemo(() => Array.from({ length: 12 }, (_, m) => monthName(ctx.locale, m)), [ctx.locale]);
  useFitFont(box, 36, names.join());

  return (
    <div ref={box} className="blk-header blk-header--center blk-header--plain">
      <span className="blk-header__title">{monthName(ctx.locale, ctx.month)}</span>
      {names.map((n) => (
        <span key={n} data-probe className="blk-header__title blk-header__probe">
          {n}
        </span>
      ))}
    </div>
  );
}

export function Header({ ctx, props }: BlockProps<{ align: 'left' | 'center' | 'right' }>) {
  const cls = `blk-header blk-header--${props.align}`;

  if (ctx.kind === 'cover') return <CoverTitle ctx={ctx} cls={cls} />;

  if (ctx.kind === 'month-intro') {
    return <MonthTitle ctx={ctx} />;
  }

  if (ctx.kind === 'intro') {
    return (
      <div className={cls}>
        <span className="blk-header__title">This planner belongs to</span>
      </div>
    );
  }
  
  if (ctx.kind === 'year') {
    return (
      <div className={cls}>
        <span className="blk-header__title">{ctx.year}</span>
        <span className="blk-header__sub">year at a glance</span>
      </div>
    );
  }

  if (ctx.kind === 'weekly') {
    return (
      <div className={cls}>
        <span className="blk-header__title">Week {ctx.week}</span>
      </div>
    );
  }

  if (ctx.kind === 'daily' && ctx.date) {
    const d = formatDay(ctx.locale, ctx.date);
    return (
      <div className={cls}>
        <span className="blk-header__big">{d.day}</span>
        <span className="blk-header__sub">
          <strong>{d.weekday}</strong>
          <br />
          {d.month} {ctx.year}
          {ctx.holiday ? (
            <span className="blk-header__holiday">{ctx.holiday}</span>
          ) : (
            ctx.notable && (
              <span className="blk-header__holiday">
                <LuSparkle className="blk-header__notable-icon" aria-hidden="true" />
                {ctx.notable}
              </span>
            )
          )}
        </span>
      </div>
    );
  }
  
  return (
    <div className={cls}>
      <span className="blk-header__title">{monthName(ctx.locale, ctx.month)}</span>
      <span className="blk-header__sub">{ctx.year}</span>
    </div>
  );
}
