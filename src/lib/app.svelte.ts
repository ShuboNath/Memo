// App-wide state: the active profile, toasts and dialogs.

import type { Profile, ProfileSettings } from '../storage/repo';
import * as repo from '../storage/repo';
import { setTheme } from '../theme/theme';
import { applyLanguage, detectLanguage } from '../i18n/index.svelte';

export const app = $state({
  ready: false,
  profile: null as Profile | null
});

export async function startApp(): Promise<void> {
  const p = await repo.initStorage();
  // First launch: use the phone's language if Mémo supports it, and remember it.
  if (!p.settings.language) {
    p.settings.language = detectLanguage();
    await repo.updateProfileSettings(p.id, { language: p.settings.language });
  }
  await applyLanguage(p.settings.language);
  app.profile = p;
  setTheme(p.settings.theme, p.settings.motion);
  app.ready = true;
}

export function profileId(): string {
  return app.profile!.id;
}

export async function changeSettings(s: Partial<ProfileSettings>): Promise<void> {
  if (!app.profile) return;
  await repo.updateProfileSettings(app.profile.id, s);
  if (s.language) {
    await applyLanguage(s.language);
    dismissToast();
  }
  app.profile = { ...app.profile, settings: { ...app.profile.settings, ...s } };
  setTheme(app.profile.settings.theme, app.profile.settings.motion);
}

/** Whether the language picker is open. */
export const languagePicker = $state({ open: false });

/* --------------------------------------------------------------- toasts */

export interface ToastSpec {
  id: number;
  message: string;
  action?: string;
  onAction?: () => void;
}

export const toasts = $state({ current: null as ToastSpec | null });
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let toastId = 0;

export function toast(message: string, action?: string, onAction?: () => void, ms = 5000): void {
  clearTimeout(toastTimer);
  toasts.current = { id: ++toastId, message, action, onAction };
  toastTimer = setTimeout(() => (toasts.current = null), ms);
}

export function dismissToast(): void {
  clearTimeout(toastTimer);
  toasts.current = null;
}

/* -------------------------------------------------------------- dialogs */

export interface ColourField {
  label: string;
  value: string;
  onpick: (colour: string) => void;
}

export interface DialogSpec {
  title: string;
  message?: string;
  confirm: string;
  cancel?: string;
  danger?: boolean;
  /** When set, the dialog shows a text field with this label. */
  input?: { label: string; value: string };
  /** When set, the dialog shows a list of choices instead of a text field. */
  choices?: { label: string; value: string }[];
  /** When set, the dialog also shows a colour drop-down. */
  colour?: ColourField;
  resolve: (value: string | boolean | null) => void;
}

export const dialogs = $state({ current: null as DialogSpec | null });

export function confirmDialog(o: { title: string; message?: string; confirm: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    dialogs.current = { ...o, resolve: (v) => resolve(v === true) };
  });
}

export function promptDialog(o: { title: string; message?: string; label: string; value?: string; confirm: string; colour?: ColourField }): Promise<string | null> {
  return new Promise((resolve) => {
    dialogs.current = {
      title: o.title,
      message: o.message,
      colour: o.colour,
      confirm: o.confirm,
      input: { label: o.label, value: o.value ?? '' },
      resolve: (v) => resolve(typeof v === 'string' ? v : null)
    };
  });
}

export function chooseDialog(o: { title: string; choices: { label: string; value: string }[]; colour?: ColourField }): Promise<string | null> {
  return new Promise((resolve) => {
    dialogs.current = {
      title: o.title,
      confirm: '',
      choices: o.choices,
      colour: o.colour,
      resolve: (v) => resolve(typeof v === 'string' ? v : null)
    };
  });
}

export function closeDialog(value: string | boolean | null): void {
  const d = dialogs.current;
  dialogs.current = null;
  d?.resolve(value);
}
