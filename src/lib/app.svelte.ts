// App-wide state: the active profile, toasts and dialogs.

import type { Profile, ProfileSettings } from '../storage/repo';
import * as repo from '../storage/repo';
import { setTheme } from '../theme/theme';

export const app = $state({
  ready: false,
  profile: null as Profile | null
});

export async function startApp(): Promise<void> {
  const p = await repo.initStorage();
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
  app.profile = { ...app.profile, settings: { ...app.profile.settings, ...s } };
  setTheme(app.profile.settings.theme, app.profile.settings.motion);
}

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
  resolve: (value: string | boolean | null) => void;
}

export const dialogs = $state({ current: null as DialogSpec | null });

export function confirmDialog(o: { title: string; message?: string; confirm: string; danger?: boolean }): Promise<boolean> {
  return new Promise((resolve) => {
    dialogs.current = { ...o, resolve: (v) => resolve(v === true) };
  });
}

export function promptDialog(o: { title: string; label: string; value?: string; confirm: string }): Promise<string | null> {
  return new Promise((resolve) => {
    dialogs.current = {
      title: o.title,
      confirm: o.confirm,
      input: { label: o.label, value: o.value ?? '' },
      resolve: (v) => resolve(typeof v === 'string' ? v : null)
    };
  });
}

export function chooseDialog(o: { title: string; choices: { label: string; value: string }[] }): Promise<string | null> {
  return new Promise((resolve) => {
    dialogs.current = {
      title: o.title,
      confirm: '',
      choices: o.choices,
      resolve: (v) => resolve(typeof v === 'string' ? v : null)
    };
  });
}

export function closeDialog(value: string | boolean | null): void {
  const d = dialogs.current;
  dialogs.current = null;
  d?.resolve(value);
}
