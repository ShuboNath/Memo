import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/storage/db';
import * as repo from '../../src/storage/repo';
import { buildOrder, findClashes, nameProblem, readBackup, writeBackup } from '../../src/lib/backup';
import sample from '../../src/assets/sample-assessment.txt?raw';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

const file = () =>
  writeBackup({
    folders: [{ id: 'f1', name: 'Biology' }],
    assessments: [
      { label: 'In folder', folder: 'f1', text: sample, createdAt: 1 },
      { label: 'Loose', folder: null, text: sample, createdAt: 2 },
      { label: 'Broken', folder: null, text: 'not an assessment', createdAt: 3 }
    ]
  });

describe('backup', () => {
  it('restores folders and assessments without progress, leaving out unreadable ones', async () => {
    const p = await repo.createProfile('Me');
    const b = readBackup(file());
    if (typeof b === 'string') throw new Error(b);
    expect(b.unreadable).toEqual(['Broken']);
    await repo.restoreLibrary(p.id, b);

    const [folder] = await repo.listFolders(p.id);
    const lib = await repo.listLibrary(p.id);
    expect(lib.map((i) => [i.assessment.label, i.assessment.folderId]).sort()).toEqual([
      ['In folder', folder.id],
      ['Loose', null]
    ]);
    expect(lib.every((i) => i.answered === null && i.attempts === 0 && i.assessment.questionCount > 0)).toBe(true);
  });

  it('keeps the custom order of All and of each folder', async () => {
    const assessments = ['a', 'b', 'c'].map((id, i) => ({ id, label: id, folder: id === 'c' ? null : 'f1', text: sample, createdAt: i }));
    const order = buildOrder(assessments, { '': ['b', 'c', 'a'], f1: ['a', 'b'] });
    const b = readBackup(writeBackup({ folders: [{ id: 'f1', name: 'Bio' }], assessments, order }));
    if (typeof b === 'string') throw new Error(b);

    const q = await repo.createProfile('Me');
    const there = { id: 'z', label: 'already there', folder: null, text: sample, createdAt: 9 };
    await repo.restoreLibrary(q.id, readBackup(writeBackup({ folders: [], assessments: [there] })) as any);
    await repo.restoreLibrary(q.id, b);

    const lib = await repo.listLibrary(q.id);
    const names = (ids: string[]) => ids.map((id) => lib.find((i) => i.assessment.id === id)!.assessment.label);
    const [folder] = await repo.listFolders(q.id);
    expect(names(await repo.getCustomOrder(q.id, null))).toEqual(['b', 'c', 'a', 'already there']);
    expect(names(await repo.getCustomOrder(q.id, folder.id))).toEqual(['a', 'b']);
  });

  it('rejects other files and newer backups', () => {
    expect(readBackup(sample)).toBe('not-backup');
    expect(readBackup('{"kind":"memo-backup","version":9}')).toBe('newer');
    expect(readBackup('{"kind":"memo-backup","version":1,"folders":[],"assessments":[{}]}')).toBe('not-backup');
  });

  it('finds names used by the library or repeated in the file, and suggests free ones', () => {
    expect(findClashes(['cells ', 'Atoms', 'atoms', 'Atoms (2)'], ['Cells'])).toEqual([
      { index: 0, original: 'cells ', suggestion: 'cells  (2)' },
      { index: 2, original: 'atoms', suggestion: 'atoms (3)' }
    ]);
    expect(nameProblem(['A', 'a'], 1, [])).toBe('taken');
    expect(nameProblem([' '], 0, [])).toBe('empty');
    expect(nameProblem(['New'], 0, ['Old'])).toBeNull();
  });
});

describe('folder colours in backups', () => {
  it('keeps a known colour and drops an unknown one', () => {
    const folders = [
      { id: 'f1', name: 'Bio', colour: 'green' },
      { id: 'f2', name: 'Art', colour: 'nonsense' }
    ];
    const read = readBackup(writeBackup({ folders, assessments: [] })) as any;
    expect(read.folders.map((f: any) => f.colour)).toEqual(['green', undefined]);
  });
});
