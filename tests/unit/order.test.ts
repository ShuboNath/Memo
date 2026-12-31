import { describe, expect, it } from 'vitest';
import { customOrder, moveId } from '../../src/lib/order';

describe('custom order', () => {
  it('follows the saved order, with unsaved items first, newest at the top', () => {
    const items = [
      { id: 'a', createdAt: 1 },
      { id: 'b', createdAt: 2 },
      { id: 'new', createdAt: 3 },
      { id: 'newer', createdAt: 4 }
    ];
    expect(customOrder(items, ['b', 'gone', 'a']).map((i) => i.id)).toEqual(['newer', 'new', 'b', 'a']);
  });

  it('moves an id and stays inside the list', () => {
    expect(moveId(['a', 'b', 'c'], 'c', 0)).toEqual(['c', 'a', 'b']);
    expect(moveId(['a', 'b', 'c'], 'a', 9)).toEqual(['b', 'c', 'a']);
  });
});
