// A small hash router. Every screen has its own address (e.g.
// #/a/<id>/q/s2.q5), so the Android back button and reopening the app work.

export const route = $state({ path: [] as string[], query: {} as Record<string, string> });

/** Re-read the address (use after changing it with history.replaceState). */
export function read(): void {
  const hash = location.hash.replace(/^#\/?/, '');
  const [p, q] = hash.split('?');
  route.path = (p ?? '').split('/').filter(Boolean).map(decodeURIComponent);
  route.query = Object.fromEntries(new URLSearchParams(q ?? ''));
}

addEventListener('hashchange', read);
read();

export function href(...parts: string[]): string {
  return '#/' + parts.map(encodeURIComponent).join('/');
}

export function go(path: string, opts: { replace?: boolean } = {}): void {
  const target = path.startsWith('#') ? path : '#' + path;
  if (opts.replace) {
    history.replaceState(history.state, '', target);
    read();
  } else if (location.hash !== target) {
    location.hash = target;
  }
}

/** Go back in history when the previous page was inside Mémo, otherwise to `fallback`. */
export function back(fallback = '#/'): void {
  if (history.state?.memo && history.length > 1) history.back();
  else go(fallback, { replace: true });
}

// Mark every in-app history entry so back() knows it can use history.back().
addEventListener('hashchange', () => {
  if (!history.state?.memo) history.replaceState({ ...(history.state ?? {}), memo: true }, '');
});
