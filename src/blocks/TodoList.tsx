import { todoRows } from '../model/repeats';
import type { BlockProps } from './registry';

export function TodoList({
  ctx,
  props,
  heightMm,
}: BlockProps<{ title: string; spacing: number; checkboxes: boolean; repeatsFrom?: number }>) {
  const rows = todoRows(heightMm, props.spacing, Boolean(props.title));
  // Repeating tasks fill the first lines. `repeatsFrom` is where this block starts when
  // the page has several to-do blocks (the first one takes the first tasks, the next carries on).
  const from = props.repeatsFrom ?? 0;
  const repeats = (ctx.repeats ?? []).slice(from, from + rows);
  return (
    <div className="blk-box">
      {props.title && <div className="blk-title">{props.title}</div>}
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="blk-todo__row" style={{ height: `${props.spacing}mm` }}>
          {props.checkboxes && <span className="blk-todo__check" />}
          {repeats[i] && <span className="blk-todo__text">{repeats[i]}</span>}
        </div>
      ))}
    </div>
  );
}
