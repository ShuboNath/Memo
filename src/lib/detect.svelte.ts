// Notices an assessment on the clipboard when the student comes back from
// their AI app, and offers to import it.

import { app, confirmDialog, toast } from './app.svelte';
import { go, href, route } from './router.svelte';
import {
  clearAwaiting,
  clipboardAccess,
  findAssessment,
  importsCleanly,
  isAwaiting,
  markSeen,
  quickImport,
  readClipboard,
  type Found
} from './handoff';
import { t } from '../i18n/en';

export const detect = $state({
  /** Show the "Back from your AI? Paste" banner (browsers that need a tap to read the clipboard). */
  showBanner: false
});

let busy = false;

let checking: Promise<void> | null = null;

/** Called on launch and whenever Mémo comes back to the front. */
export function checkOnReturn(): Promise<void> {
  // "focus" and "visibilitychange" often fire together: run one check at a time.
  checking ??= runCheck().finally(() => (checking = null));
  return checking;
}

async function runCheck(): Promise<void> {
  if (busy || !app.ready || !isAwaiting() || route.path[0] === 'import') {
    detect.showBanner = false;
    return;
  }
  const access = await clipboardAccess();
  if (access === 'granted') {
    const found = await findAssessment(await readClipboard());
    if (found) {
      detect.showBanner = false;
      await offer(found);
      return;
    }
  }
  // The browser needs a tap before it lets Mémo read the clipboard (or there
  // is nothing there yet): show the Paste banner.
  detect.showBanner = true;
}

/** "Paste" tapped (banner or Create screen). Reading inside a tap works in every browser. */
export async function pasteFromAi(): Promise<void> {
  const text = await readClipboard();
  if (text === null) {
    toast(t.detect.blocked, t.home.import, () => go(href('import')), 7000);
    return;
  }
  const found = await findAssessment(text);
  if (!found) {
    toast(t.detect.nothing, undefined, undefined, 6000);
    return;
  }
  detect.showBanner = false;
  await offer(found);
}

export function stopWaiting(): void {
  clearAwaiting();
  detect.showBanner = false;
}

async function offer(found: Found): Promise<void> {
  busy = true;
  try {
    markSeen(found.hash);
    const a = found.result.assessment!;
    if (importsCleanly(found.result)) {
      const ok = await confirmDialog({
        title: t.detect.foundTitle,
        message: t.detect.foundMsg(a.title, found.result.questionCount),
        confirm: t.detect.import
      });
      if (!ok) return;
      const { assessment, duplicate } = await quickImport(app.profile!.id, found);
      clearAwaiting();
      toast(duplicate ? t.detect.duplicate : t.detect.imported);
      go(href('a', assessment.id));
    } else {
      const ok = await confirmDialog({ title: t.detect.problemsTitle, message: t.detect.problemsMsg, confirm: t.detect.review });
      if (!ok) return;
      clearAwaiting();
      sessionStorage.setItem('memo-shared', found.text);
      go('#/import?shared=1');
    }
  } finally {
    busy = false;
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') checkOnReturn();
  });
  addEventListener('focus', () => checkOnReturn());
}
