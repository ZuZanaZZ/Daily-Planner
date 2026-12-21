import type { CSSProperties } from 'react';
import type { Theme } from './types';

const base = {
  text: '#3b3340',
  paper: '#ffffff',
  font: '"Nunito", "Segoe UI", system-ui, sans-serif',
};

/** One palette per month (index 0 = January): primary is the darkest (titles, text), accent/accent2/accent3 are neighbours on the colour wheel. */
export const MONTH_THEMES: Theme[] = [
  { ...base, name: 'Winter blue', primary: '#2c4a78', accent: '#6f9bc9', accent2: '#7fc3cc', accent3: '#a9b6e6', soft: '#eef4fb', line: '#d3e0ee' },
  { ...base, name: 'Love pink', primary: '#8a3a62', accent: '#e5859f', accent2: '#c99ad8', accent3: '#f4ada6', soft: '#fdf0f4', line: '#f0d5de' },
  { ...base, name: 'Fresh green', primary: '#3b6a3a', accent: '#86b866', accent2: '#c3d986', accent3: '#78c2ae', soft: '#f1f7ea', line: '#dde8cf' },
  { ...base, name: 'Soft purple', primary: '#6a4799', accent: '#a68ad0', accent2: '#e6a0c6', accent3: '#9db2e6', soft: '#f6f1fc', line: '#e2d9f0' },
  { ...base, name: 'Tulip red', primary: '#a03850', accent: '#ee6f84', accent2: '#f3a27c', accent3: '#dc92c4', soft: '#fef1f1', line: '#f2d6d8' },
  { ...base, name: 'Sunny yellow', primary: '#80620f', accent: '#f0bf2e', accent2: '#f4a64a', accent3: '#c4d866', soft: '#fdf8e1', line: '#efe3b8' },
  { ...base, name: 'Ocean blue', primary: '#1d6783', accent: '#4fb0cf', accent2: '#86dad8', accent3: '#7ea4e0', soft: '#ecf7fa', line: '#cfe6ec' },
  { ...base, name: 'Tropical orange', primary: '#9c4a14', accent: '#f09a48', accent2: '#f2bb50', accent3: '#ee7e6a', soft: '#fef2e6', line: '#f2dcc4' },
  { ...base, name: 'Falling leaves', primary: '#7a3a22', accent: '#dc9a3a', accent2: '#c4553a', accent3: '#b87b5c', soft: '#fbf3e4', line: '#ecd8bb' },
  { ...base, name: 'Halloween', primary: '#69262f', accent: '#e0702d', accent2: '#9a6ad0', accent3: '#e8a13a', soft: '#fcefe4', line: '#f0d6c4' },
  { ...base, name: 'Deep berry', primary: '#561843', accent: '#ae3f48', accent2: '#b95232', accent3: '#f0a47e', soft: '#fbeeee', line: '#ecd0d4' },
  { ...base, name: 'Holiday red', primary: '#962231', accent: '#d8505c', accent2: '#8fcca8', accent3: '#e8808a', soft: '#fdf0f1', line: '#f0d3d6' },
];

/** Used for pages that don't belong to a month (cover, year overview). */
export const DEFAULT_THEME: Theme = {
  ...base,
  name: 'Lavender',
  primary: '#6a4799',
  accent: '#a68ad0',
  accent2: '#e6a0c6',
  accent3: '#9db2e6',
  soft: '#f6f1fc',
  line: '#e2d9f0',
};

/** Font presets for the pages (the files are in public/fonts, see the @font-face rules in global.css). */
export const FONTS: { id: string; label: string; family: string; letterSpacing?: string; sizeAdjust?: string; textStroke?: string }[] = [
  { id: 'nunito', label: 'Nunito', family: '"Nunito", "Segoe UI", system-ui, sans-serif', letterSpacing: '-0.04em' },
  { id: 'chewy', label: 'Chewy', family: '"Chewy", "Segoe UI", system-ui, sans-serif', letterSpacing: '0.10em', sizeAdjust: '0.6' },
  { id: 'emilys', label: 'Emilys Candy', family: '"Emilys Candy", "Segoe UI", system-ui, sans-serif' },
  { id: 'roboto', label: 'Roboto', family: '"Roboto", "Segoe UI", system-ui, sans-serif' },
  { id: 'playwrite', label: 'Playwrite ID', family: '"Playwrite ID", "Segoe UI", system-ui, sans-serif', letterSpacing: '0.15em', sizeAdjust: '0.31', textStroke: '0.12mm' },
  { id: 'newrocker', label: 'New Rocker', family: '"New Rocker", "Segoe UI", system-ui, sans-serif', letterSpacing: '0.04em' },
];

/** The theme with the chosen font preset applied (unknown ids fall back to Nunito). */
export function withFont(t: Theme, fontId: string): Theme {
  const f = FONTS.find((f) => f.id === fontId) ?? FONTS[0];
  return { ...t, font: f.family, letterSpacing: f.letterSpacing, sizeAdjust: f.sizeAdjust, textStroke: f.textStroke };
}

export function themeVars(t: Theme): CSSProperties {
  return {
    '--page-primary': t.primary,
    '--page-accent': t.accent,
    '--page-accent2': t.accent2,
    '--page-accent3': t.accent3,
    '--page-fill2': `color-mix(in srgb, ${t.accent2} 22%, ${t.paper})`,
    '--page-fill3': `color-mix(in srgb, ${t.accent3} 22%, ${t.paper})`,
    '--page-soft': t.soft,
    '--page-line': t.line,
    '--page-text': t.primary,
    '--page-paper': t.paper,
    '--page-font': t.font,
    '--page-letter-spacing': t.letterSpacing ?? 'normal',
    '--page-size-adjust': t.sizeAdjust ?? 'none',
    '--page-text-stroke': t.textStroke ?? '0',
  } as CSSProperties;
}
