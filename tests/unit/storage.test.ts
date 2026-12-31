import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../src/storage/db';
import * as repo from '../../src/storage/repo';
import { parseAssessment } from '../../src/parser';
import { getModule } from '../../src/questionTypes/registry';
import { findSection } from '../../src/engine/attempt';

beforeEach(async () => {
  await db.delete();
  await db.open();
});

describe('storage layer', () => {
  it('creates the default profile and sample on first run, once', async () => {
    const p = await repo.initStorage();
    expect(p.name).toBe('Me');
    await repo.initStorage();
    const lib = await repo.listLibrary(p.id);
    expect(lib).toHaveLength(1);
    expect(lib[0].assessment.label).toMatch(/Sample/);
  });

  it('runs a full attempt: answer, check, flag, retry, submit, reset', async () => {
    const p = await repo.initStorage();
    const [item] = await repo.listLibrary(p.id);
    const { parsed } = (await repo.getParsed(item.assessment.id))!;
    const at = await repo.startAttempt(item.assessment.id, p.id, parsed);
    expect(await repo.startAttempt(item.assessment.id, p.id, parsed)).toMatchObject({ id: at.id });

    // Answer every question correctly except s1.q1, which is answered wrong then corrected after a check.
    for (const sec of parsed.sections) {
      const mod = getModule(sec.type)!;
      for (const q of sec.questions) {
        await repo.saveResponse(at.id, q.key, mod.correctResponse(q, sec), true);
      }
    }
    await repo.saveResponse(at.id, 's1.q1', ['o1'], true);
    let a = await repo.recordCheck(at.id, 's1.q1', false);
    expect(a).toMatchObject({ lastCheck: 'wrong', locked: false });
    await repo.saveResponse(at.id, 's1.q1', ['o2'], true);
    a = await repo.recordCheck(at.id, 's1.q1', true);
    expect(a).toMatchObject({ lastCheck: 'correct', locked: true });
    // Locked answers ignore changes.
    await repo.saveResponse(at.id, 's1.q1', ['o3'], true);
    expect((await repo.getAnswers(at.id))['s1.q1'].response).toEqual(['o2']);

    await repo.setFlag(at.id, 's2.q2', true, null);
    const sec = findSection(parsed, 's2.q2')!;
    const r = await repo.retryQuestion(at, parsed, 's2.q2');
    expect(r.answer).toMatchObject({ flagged: true, answered: false, response: null });
    expect(sec.key).toBe('s2');
    await repo.saveResponse(at.id, 's2.q2', 'FALSE', true);

    const lib = await repo.listLibrary(p.id);
    expect(lib[0].answered).toBe(8);

    const done = await repo.submitAttempt(r.attempt, parsed);
    expect(done.score).toMatchObject({ total: 8, correct: 8 });
    expect(await repo.getCurrentAttempt(item.assessment.id)).toBeUndefined();

    const next = await repo.startAttempt(item.assessment.id, p.id, parsed);
    expect(next.number).toBe(2);
    await repo.resetAssessment(item.assessment.id);
    expect(await repo.getCurrentAttempt(item.assessment.id)).toBeUndefined();
    expect(await repo.listSubmittedAttempts(item.assessment.id)).toHaveLength(1);
  });

  it('moves folders and assessments through the recycle bin', async () => {
    const p = await repo.initStorage();
    const [item] = await repo.listLibrary(p.id);
    const f = await repo.createFolder(p.id, 'Biology');
    await repo.moveAssessment(item.assessment.id, f.id);
    await repo.moveFolderToBin(f.id);
    expect(await repo.listLibrary(p.id)).toHaveLength(0);
    let bin = await repo.listBin(p.id);
    expect(bin.folders).toHaveLength(1);
    expect(bin.assessments).toHaveLength(0); // it travels with its folder
    await repo.restoreFolder(f.id);
    expect(await repo.listLibrary(p.id)).toHaveLength(1);

    await repo.moveAssessmentToBin(item.assessment.id);
    bin = await repo.listBin(p.id);
    expect(bin.assessments).toHaveLength(1);
    await repo.emptyBin(p.id);
    expect(await repo.getAssessment(item.assessment.id)).toBeUndefined();
  });

  it('rebuilds an outdated parse cache from rawText', async () => {
    const p = await repo.initStorage();
    const [item] = await repo.listLibrary(p.id);
    await db.parsedCache.update(item.assessment.id, { parserVersion: 0 });
    const r = await repo.getParsed(item.assessment.id);
    expect(r?.parsed.sections).toHaveLength(5);
    expect((await db.parsedCache.get(item.assessment.id))?.parserVersion).toBe(1);
  });

  it('replaces edited text and clears only that assessment\'s progress', async () => {
    const p = await repo.initStorage();
    const [item] = await repo.listLibrary(p.id);
    const id = item.assessment.id;
    const { parsed } = (await repo.getParsed(id))!;
    const other = await repo.importAssessment(p.id, item.assessment.rawText, parsed, [], 'Other', null);
    const keep = await repo.startAttempt(other.id, p.id, parsed);
    const at = await repo.startAttempt(id, p.id, parsed);
    await repo.saveResponse(at.id, 's1.q1', ['o1'], true);

    const r = parseAssessment(item.assessment.rawText.replace(/^TITLE:.*$/m, 'TITLE: Edited'));
    await repo.replaceAssessmentText(id, r.text, r.assessment!, r.problems);

    expect((await repo.getAssessment(id))?.rawText).toContain('TITLE: Edited');
    expect((await repo.getParsed(id))?.parsed.title).toBe('Edited');
    expect(await repo.getCurrentAttempt(id)).toBeUndefined();
    expect(await repo.getAnswers(at.id)).toEqual({});
    expect(await repo.getCurrentAttempt(other.id)).toMatchObject({ id: keep.id });
  });
});
