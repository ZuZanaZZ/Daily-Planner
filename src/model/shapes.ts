import type { PageKind, PageShapes } from './types';

/** Off, several icons that fit the month, or just the first icon of the month. */
export type ShapeMode = 'off' | 'mixed' | 'single';

export const SHAPE_MODES: { value: ShapeMode; label: string }[] = [
  { value: 'off', label: 'Off' },
  { value: 'mixed', label: 'Mixed per month' },
  { value: 'single', label: 'One shape per month' },
];

/** How visible the shapes are, in percent (the slider's range). */
export const SHAPE_STRENGTH = { min: 10, max: 60, step: 5, default: 30 };

/** Lucide icon names (react-icons/lu, without the "Lu" prefix) that belong to each month. January = index 0. */
export const MONTH_SHAPES: string[][] = [
  ['Snowflake', 'MountainSnow', 'Coffee', 'Crown', 'Sparkles'], // January: winter sports, hot drinks, Three Kings, New Year
  ['Heart', 'Donut', 'Mail', 'Gift', 'Coffee'], // February: Valentine's Day, fastelavn buns, hot chocolate
  ['Sprout', 'Clover', 'Flower2', 'Bird', 'Umbrella'], // March: first spring, St Patrick's Day, Women's Day
  ['Egg', 'Rabbit', 'Carrot', 'Umbrella', 'Flame'], // April: Easter, April showers, bonfire night on April 30
  ['Flower', 'Bike', 'Cherry', 'Heart', 'Tent'], // May: blossoms, cycling, Mother's Day, first camping
  ['Sun', 'IceCreamCone', 'Flame', 'Glasses', 'Cherry'], // June: ice cream, Sankt Hans bonfire, sunglasses
  ['Waves', 'Shell', 'Sailboat', 'CupSoda', 'Fish'], // July: beach, sailing, cold drinks
  ['TreePalm', 'Citrus', 'Grape', 'Tent', 'Backpack'], // August: holidays, camping, summer fruit
  ['Backpack', 'Pencil', 'Apple', 'GraduationCap', 'Leaf'], // September: back to school, first apples
  ['Ghost', 'Moon', 'Candy', 'Beer', 'Apple'], // October: Halloween, harvest, beer festivals, apple picking
  ['Leaf', 'Soup', 'Coffee', 'ShoppingBag', 'Wind'], // November: windy autumn, soup, Black Friday
  ['TreePine', 'Gift', 'CandyCane', 'Wine', 'Bell'], // December: Christmas, sweets, mulled wine
];

/** The festive set for the blank page, the intro and the yearly pages (they don't belong to a month). */
export const SPECIAL_SHAPES = ['Sparkles', 'PartyPopper', 'Star', 'Sparkle', 'Cake'];

export interface ShapeSpot {
  name: string;
  x: number; // mm from the left of the page
  y: number; // mm from the top
  size: number; // mm
  rot: number; // degrees
}

/** Small seeded random generator: the same seed always gives the same page, so printing is repeatable. */
function seeded(seed: number) {
  let a = (seed + 1) * 2654435761;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A frame of shapes, not a random scatter: big ones bleeding off the four corners (some bigger still), medium
 * ones on the side edges, one each on the top and bottom edge, and two small accents in the middle. Positions only vary a little from page to page.
 */
export function scatter(names: string[], seed: number, pageW = 148, pageH = 210): ShapeSpot[] {
  const rand = seeded(seed);
  const start = Math.floor(rand() * names.length);
  const spots: ShapeSpot[] = [];
  const add = (size: number, x: number, y: number, tilt: number) =>
    spots.push({ name: names[(start + spots.length) % names.length], x, y, size, rot: (rand() - 0.5) * tilt });

  // Corners: only about a tenth to a quarter of each shape hangs off the page (the page clips it).
  for (const [right, bottom] of [[false, false], [true, false], [false, true], [true, true]]) {
    const size = (24 + rand() * 10) * (rand() < 0.5 ? 1.4 : 1);
    const out = size * (0.08 + rand() * 0.15);
    add(size, right ? pageW - size + out : -out, bottom ? pageH - size + out : -out, 40);
  }
  // Side edges: three medium shapes at different heights, alternating sides in a random order.
  let right = rand() < 0.5;
  for (const band of [0.28, 0.5, 0.72]) {
    const size = 14 + rand() * 6;
    const out = size * (0.12 + rand() * 0.15);
    add(size, right ? pageW - size + out : -out, band * pageH - size / 2 + (rand() - 0.5) * 20, 50);
    right = !right;
  }
  // Top and bottom edge: one medium shape each, somewhere between the corners.
  for (const bottom of [false, true]) {
    const size = 14 + rand() * 6;
    const out = size * (0.12 + rand() * 0.15);
    add(size, 45 + rand() * 40, bottom ? pageH - size + out : -out, 50);
  }
  // Two small accents in the middle.
  for (let k = 0; k < 2; k++) {
    const size = 7 + rand() * 3;
    add(size, 35 + rand() * 70, 70 + rand() * 70, 60);
  }
  return spots;
}

/** What to draw behind a page's content. */
export function pageShapes(
  kind: PageKind,
  month: number,
  special: boolean,
  seed: number,
  mode: ShapeMode,
  strength: number,
): PageShapes | undefined {
  if (mode === 'off') return undefined;
  const set = special || kind === 'cover' || kind === 'blank' || kind === 'intro' ? SPECIAL_SHAPES : MONTH_SHAPES[month];
  // Old saves held a word (subtle/medium/strong) instead of a number: fall back to the default.
  const percent = Number.isFinite(Number(strength)) ? Number(strength) : SHAPE_STRENGTH.default;
  return { names: mode === 'single' ? [set[0]] : set, seed, strength: percent / 100 };
}
