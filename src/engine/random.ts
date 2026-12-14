// Randomness helpers. Fisher–Yates shuffle with a crypto-quality source.

export function cryptoRandom(): number {
  const buf = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
}

export function shuffled<T>(items: readonly T[], rand: () => number = cryptoRandom): T[] {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Shuffle, and if the result matches `previous` exactly (same answer in the
 * same spots as last time), shuffle once more. Lists of 0–1 items are returned as is.
 */
export function shuffledAvoiding<T>(
  items: readonly T[],
  previous: readonly T[] | undefined,
  rand: () => number = cryptoRandom
): T[] {
  let a = shuffled(items, rand);
  if (items.length > 1 && previous && same(a, previous)) a = shuffled(items, rand);
  return a;
}

function same<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((x, i) => x === b[i]);
}
