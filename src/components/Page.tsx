import { memo, type ReactNode, type Ref } from 'react';
import { BLOCKS } from '../blocks/registry';
import { ShapeLayer } from './ShapeLayer';
import { todoSlots } from '../model/repeats';
import { holeCentres, marginsFor, PUNCH_PATTERNS } from '../model/punchHoles';
import { themeVars } from '../model/themes';
import { contentRows, contentWidthMm, GRID, PAGE, type Margins, type PageContext, type PageTemplate } from '../model/types';

interface Props {
  template: PageTemplate;
  ctx: PageContext;
  margins: Margins;
  /** Right-hand pages bind on the left; left-hand pages bind on the right. */
  side: 'left' | 'right';
  /** Extra grid items drawn above the blocks (used by the editor). */
  children?: ReactNode;
  contentRef?: Ref<HTMLDivElement>;
}

/** Memoised: a page only re-renders when its own design or date changes. */
export const Page = memo(function Page({ template, ctx, margins, side, children, contentRef }: Props) {
  const fitted = marginsFor(margins, ctx.punchHoles);
  const padLeft = side === 'right' ? fitted.inner : fitted.outer;
  const padRight = side === 'right' ? fitted.outer : fitted.inner;
  const width = contentWidthMm(fitted);
  // Weekend / public holiday pages get a tinted band behind the date header.
  const tinted = ctx.isWeekend || Boolean(ctx.holiday);
  const header = tinted ? template.blocks.find((b) => b.type === 'header') : undefined;
  // The band also covers a week strip standing right next to the header.
  const strip =
    header &&
    template.blocks.find(
      (b) =>
        b.type === 'weekStrip' &&
        b.y === header.y &&
        b.h === header.h &&
        (b.x === header.x + header.w || b.x + b.w === header.x),
    );
  // Where each to-do block starts in the page's repeating tasks.
  const todoOffsets = todoSlots(template.blocks).offsets;
  const punch = ctx.punchHoles && ctx.punchHoles !== 'none' ? PUNCH_PATTERNS[ctx.punchHoles] : undefined;

  return (
    <div
      className={`page${tinted ? ' page--tinted' : ''}${ctx.holiday ? ' page--holiday' : ''}`}
      style={{
        ...themeVars(ctx.theme),
        width: `${PAGE.width}mm`,
        height: `${PAGE.height}mm`,
        padding: `${margins.top}mm ${padRight}mm ${margins.bottom}mm ${padLeft}mm`,
      }}
    >
      {ctx.shapes && <ShapeLayer shapes={ctx.shapes} />}
      <div
        ref={contentRef}
        className="page__content"
        style={{
          gridTemplateColumns: `repeat(${GRID.cols}, 1fr)`,
          gridAutoRows: `${GRID.rowMm}mm`,
          // The last row takes the leftover height, so blocks can reach the bottom margin.
          gridTemplateRows: `repeat(${contentRows(fitted) - 1}, ${GRID.rowMm}mm) 1fr`,
          columnGap: `${GRID.gapMm}mm`,
        }}
      >
        {header && (
          <div
            className="page__tint"
            style={{
              gridColumn: `${Math.min(header.x, strip?.x ?? header.x) + 1} / span ${header.w + (strip?.w ?? 0)}`,
              gridRow: `${header.y + 1} / span ${header.h}`,
            }}
          />
        )}
        {template.blocks.map((b) => {
          const def = BLOCKS[b.type];
          if (!def) return null;
          const { Component } = def;
          return (
            <div
              key={b.id}
              className={`page__block page__block--${b.type}`}
              style={{ gridColumn: `${b.x + 1} / span ${b.w}`, gridRow: `${b.y + 1} / span ${b.h}` }}
            >
              <Component
                ctx={ctx}
                props={{ ...def.defaultProps, ...b.props, ...(b.type === 'todo' && { repeatsFrom: todoOffsets.get(b.id) }) }}
                widthMm={(width * b.w) / GRID.cols}
                heightMm={b.h * GRID.rowMm}
              />
            </div>
          );
        })}
        {children}
      </div>
      {ctx.pageNo !== undefined && (
        <div className="page__number" style={{ [side === 'right' ? 'right' : 'left']: `${fitted.outer}mm` }}>
          {ctx.pageNo}
        </div>
      )}
      {punch &&
        holeCentres(punch.gaps, PAGE.height).map((y) => (
          <div
            key={y}
            className="page__hole"
            style={{
              top: `${y - punch.diameter / 2}mm`,
              // The binding edge: left on right-hand pages, right on left-hand pages.
              [side === 'right' ? 'left' : 'right']: `${punch.edge - punch.diameter / 2}mm`,
              width: `${punch.diameter}mm`,
              height: `${punch.diameter}mm`,
            }}
          />
        ))}
    </div>
  );
});
