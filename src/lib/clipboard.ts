// Copying and sharing that also work inside phone browsers and in-app
// browsers (for example a link opened from WhatsApp), where the modern
// clipboard and share features are often blocked.

/** Copy text. Returns true when it worked. */
export async function copyText(text: string): Promise<boolean> {
  // 1. The modern clipboard API (needs HTTPS and a recent tap).
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the older method
  }
  // 2. The older method: select a hidden text box and copy it. This works
  //    in most in-app browsers and older phone browsers.
  return legacyCopy(text);
}

function legacyCopy(text: string): boolean {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  // Keep it on screen (iOS refuses to select off-screen text) but invisible.
  ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;';
  document.body.appendChild(ta);
  const selection = document.getSelection();
  const previous = selection && selection.rangeCount ? selection.getRangeAt(0) : null;
  ta.focus({ preventScroll: true });
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  if (previous && selection) {
    selection.removeAllRanges();
    selection.addRange(previous);
  }
  return ok;
}

export type ShareResult = 'shared' | 'cancelled' | 'unavailable';

/**
 * Share a text file through the phone's share sheet. Falls back to sharing
 * the text itself when files cannot be shared. Returns 'unavailable' when the
 * browser has no share sheet at all.
 */
export async function shareTextFile(fileName: string, text: string): Promise<ShareResult> {
  if (typeof navigator.share !== 'function') return 'unavailable';
  const attempts: ShareData[] = [];
  try {
    const file = new File([text], fileName, { type: 'text/plain' });
    if (navigator.canShare?.({ files: [file] })) attempts.push({ files: [file], title: fileName });
  } catch {
    // File sharing not supported
  }
  attempts.push({ title: fileName, text });

  for (const data of attempts) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (e) {
      const name = (e as DOMException)?.name;
      if (name === 'AbortError') return 'cancelled';
      // NotAllowedError / DataError / TypeError: try the next, simpler form.
    }
  }
  return 'unavailable';
}

/** Save text as a file in the device's downloads. */
export function downloadTextFile(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
