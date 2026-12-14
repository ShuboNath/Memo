// Service worker registration and the "new version ready" banner. The new
// version is only applied when the student taps Reload, never mid-question.

import { registerSW } from 'virtual:pwa-register';

export const updates = $state({ needRefresh: false });

let updateSW: ((reload?: boolean) => Promise<void>) | null = null;

export function setupServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      updates.needRefresh = true;
    },
    onRegisteredSW(_url, reg) {
      // Look for a new version every hour while the app stays open.
      if (reg) setInterval(() => reg.update().catch(() => undefined), 60 * 60 * 1000);
    }
  });
}

export async function applyUpdate(): Promise<void> {
  updates.needRefresh = false;
  await updateSW?.(true);
}
