// Language support. `t` always holds the text of the current language and is
// reactive, so every screen updates the moment the language changes.
//
// To add a language: copy en.ts to <code>.ts, translate every value (keep the
// keys and the shape), and add one entry to LANGUAGES below.

import { en, type Strings } from './en';

export type { Strings };

export interface Language {
  code: string; // BCP 47 code, also used for plural rules and dates
  native: string; // the language's own name, shown in the picker
  english: string; // English name, used in the message to the AI
  dir: 'ltr' | 'rtl';
  load: () => Promise<Strings>;
}

export const LANGUAGES: Language[] = [
  { code: 'en', native: 'English', english: 'English', dir: 'ltr', load: async () => en },
  { code: 'es', native: 'Español', english: 'Spanish', dir: 'ltr', load: () => import('./es').then((m) => m.es) },
  { code: 'fr', native: 'Français', english: 'French', dir: 'ltr', load: () => import('./fr').then((m) => m.fr) },
  { code: 'it', native: 'Italiano', english: 'Italian', dir: 'ltr', load: () => import('./it').then((m) => m.it) },
  { code: 'tr', native: 'Türkçe', english: 'Turkish', dir: 'ltr', load: () => import('./tr').then((m) => m.tr) },
  { code: 'uk', native: 'Українська', english: 'Ukrainian', dir: 'ltr', load: () => import('./uk').then((m) => m.uk) },
  { code: 'ar', native: 'العربية', english: 'Arabic', dir: 'rtl', load: () => import('./ar').then((m) => m.ar) },
  { code: 'hi', native: 'हिन्दी', english: 'Hindi', dir: 'ltr', load: () => import('./hi').then((m) => m.hi) },
  { code: 'bn', native: 'বাংলা', english: 'Bengali', dir: 'ltr', load: () => import('./bn').then((m) => m.bn) },
  { code: 'zh', native: '中文（简体）', english: 'Simplified Chinese (Mandarin)', dir: 'ltr', load: () => import('./zh').then((m) => m.zh) }
];

/** The current text. Read it as t.home.title, t.question.check and so on. */
export const t: Strings = $state({ ...en });

export const lang = $state({ code: 'en', dir: 'ltr' as 'ltr' | 'rtl' });

export function languageOf(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

/** The best supported language for this phone, from its language settings. */
export function detectLanguage(): string {
  const wanted = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const w of wanted) {
    const base = (w || '').toLowerCase().split('-')[0];
    if (LANGUAGES.some((l) => l.code === base)) return base;
  }
  return 'en';
}

/** Switch the whole app to another language. */
export async function applyLanguage(code: string): Promise<void> {
  const language = languageOf(code);
  const pack = await language.load();
  for (const key of Object.keys(pack) as (keyof Strings)[]) {
    (t as Record<string, unknown>)[key] = pack[key];
  }
  lang.code = language.code;
  lang.dir = language.dir;
  const root = document.documentElement;
  root.lang = language.code;
  root.dir = language.dir;
}

/** Dates in the app's language, e.g. "14 Dec". */
export function shortDate(ts: number | null, withYear = false): string {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString(lang.code, { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) });
}
