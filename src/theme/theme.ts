// Applies the profile's theme and animation settings to the page.

import type { MotionSetting, ThemeSetting } from '../storage/db';

const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
const reduceMedia = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;

let currentTheme: ThemeSetting = 'system';
let currentMotion: MotionSetting = 'full';

function resolvedTheme(): 'light' | 'dark' {
  if (currentTheme === 'system') return media?.matches ? 'dark' : 'light';
  return currentTheme;
}

function apply(): void {
  const theme = resolvedTheme();
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.motion = currentMotion;
  const meta = document.querySelector('meta[name="theme-color"]:not([media])') ?? document.createElement('meta');
  meta.setAttribute('name', 'theme-color');
  meta.setAttribute('content', theme === 'dark' ? '#0B1220' : '#FFFFFF');
  if (!meta.parentNode) document.head.appendChild(meta);
}

media?.addEventListener('change', () => currentTheme === 'system' && apply());

export function setTheme(theme: ThemeSetting, motion: MotionSetting): void {
  currentTheme = theme;
  currentMotion = motion;
  apply();
}

/**
 * Duration for a Svelte transition in ms. "Off" removes motion; "Reduced" and
 * the phone's Reduce Motion setting keep only short fades (see `useSlide`).
 */
export function duration(ms: number): number {
  if (currentMotion === 'off') return 0;
  if (currentMotion === 'reduced' || reduceMedia?.matches) return Math.min(ms, 120);
  return ms;
}

/** Whether sliding/flipping motion is allowed (otherwise use fades only). */
export function useSlide(): boolean {
  return currentMotion === 'full' && !reduceMedia?.matches;
}
