// Arranging items by the student's own order.

/**
 * Sorts by the position of each id in `saved`. Items not in it yet (new
 * imports, or moved into the folder) come first, newest at the top.
 */
export function customOrder<T extends { id: string; createdAt: number }>(items: T[], saved: string[]): T[] {
  const at = new Map(saved.map((id, i) => [id, i]));
  return [...items].sort((a, b) => (at.get(a.id) ?? -1) - (at.get(b.id) ?? -1) || b.createdAt - a.createdAt);
}

/** A copy of `ids` with `id` moved to position `to`. */
export function moveId(ids: string[], id: string, to: number): string[] {
  const next = ids.filter((x) => x !== id);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, id);
  return next;
}
