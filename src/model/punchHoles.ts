/**
 * Binder hole patterns for A5 pages, in mm.
 *
 * `gaps` are the distances between neighbouring hole centres, top to bottom.
 * The pattern is centred on the page height. `edge` is the distance from the
 * binding edge to the hole centres. Binders vary: check these against yours.
 */
import type { Margins } from './types';

/** Free space between the holes and the page content, for comfortable writing. */
const HOLE_CLEARANCE_MM = 5;

export type PunchHoles = 'none' | '2' | '4' | '6' | '20';

export interface PunchPattern {
  label: string;
  gaps: number[];
  diameter: number;
  edge: number;
}

export const PUNCH_PATTERNS: Record<Exclude<PunchHoles, 'none'>, PunchPattern> = {
  '2': { label: '2 holes', gaps: [80], diameter: 6, edge: 12 },
  '4': { label: '4 holes (45-65-45)', gaps: [45, 65, 45], diameter: 6, edge: 12 },
  '6': { label: '6 holes', gaps: [19, 19, 70, 19, 19], diameter: 5.5, edge: 6 },
  '20': { label: '20 holes (Japanese)', gaps: Array<number>(19).fill(9.5), diameter: 6, edge: 6 },
};

/** Widens the binding margin when the chosen holes would come too close to the content. */
export function marginsFor(margins: Margins, holes: PunchHoles = 'none'): Margins {
  if (holes === 'none') return margins;
  const { edge, diameter } = PUNCH_PATTERNS[holes];
  return { ...margins, inner: Math.max(margins.inner, edge + diameter / 2 + HOLE_CLEARANCE_MM) };
}

/** Distance of each hole centre from the top of the page. */
export function holeCentres(gaps: number[], pageHeight: number): number[] {
  let y = (pageHeight - gaps.reduce((sum, g) => sum + g, 0)) / 2;
  return [y, ...gaps.map((g) => (y += g))];
}
