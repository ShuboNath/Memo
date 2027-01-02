import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { db } from '../../src/storage/db';
import * as repo from '../../src/storage/repo';

describe('recently opened', () => {
  it('lists the ten newest, skips binned ones, and clearing keeps the assessments', async () => {
    const ids = Array.from({ length: 12 }, (_, i) => `a${i}`);
    for (const id of ids) {
      await db.assessments.add({ id, profileId: 'p', folderId: null, label: id, rawText: '', formatVersion: 1, contentHash: id, questionCount: 1, createdAt: 0, updatedAt: 0, deletedAt: null, deletedWithFolder: null });
      await repo.recordOpened('p', id);
    }
    await repo.recordOpened('p', 'a0'); // opening again moves it to the top, once
    const shown = async () => (await repo.listRecent('p')).map((r) => r.assessment.id);
    expect(await shown()).toEqual(['a0', 'a11', 'a10', 'a9', 'a8', 'a7', 'a6', 'a5', 'a4', 'a3']);
    await repo.moveAssessmentToBin('a11');
    expect(await shown()).toEqual(['a0', 'a10', 'a9', 'a8', 'a7', 'a6', 'a5', 'a4', 'a3', 'a2']);
    await repo.clearRecent('p');
    expect(await shown()).toEqual([]);
    expect(await db.assessments.count()).toBe(12);
  });
});
