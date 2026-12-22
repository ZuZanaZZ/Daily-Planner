import type { PageContext } from '../model/types';

/** How a calendar day looks: CSS classes plus the name to write (holiday first, then notable day). */
export function dayMark(ctx: PageContext, month: number, day: number): { cls: string; name?: string; notable: boolean } {
  const marks = ctx.marks;
  if (!marks) return { cls: '', notable: false };
  const holiday = marks.holidays.get(`${month}-${day}`);
  const notable = marks.notable.get(`${month}-${day}`);
  const dow = new Date(ctx.year, month, day).getDay();
  const weekend = marks.weekend && (dow === 0 || dow === 6);
  const cls = (holiday ? ' is-holiday' : weekend ? ' is-weekend' : '') + (notable ? ' is-notable' : '');
  return { cls, name: holiday ?? notable, notable: Boolean(notable) && !holiday };
}
