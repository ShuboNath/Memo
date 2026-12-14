// Installation: Android/desktop Chrome fire `beforeinstallprompt`, which we keep
// so Mémo can show its own Install button. iPhone has no prompt, so screens
// show the "Add to Home Screen" guide instead.

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const install = $state({
  canPrompt: false,
  installed: isStandalone(),
  isIos: /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
});

let deferred: BeforeInstallPromptEvent | null = null;

function isStandalone(): boolean {
  return matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e as BeforeInstallPromptEvent;
  install.canPrompt = true;
});

addEventListener('appinstalled', () => {
  install.installed = true;
  install.canPrompt = false;
  deferred = null;
});

export async function promptInstall(): Promise<void> {
  if (!deferred) return;
  await deferred.prompt();
  const choice = await deferred.userChoice;
  if (choice.outcome === 'accepted') install.installed = true;
  deferred = null;
  install.canPrompt = false;
}
