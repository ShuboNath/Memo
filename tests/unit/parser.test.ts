import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseAssessment, fixRequest } from '../../src/parser';
import { normalise, matchesAny } from '../../src/engine/normalise';
import { createShuffle, displayOrder, scoreAttempt } from '../../src/engine/attempt';
import { getModule } from '../../src/questionTypes/registry';
import type { McqQuestion } from '../../src/questionTypes/mcq/logic';
import type { MatchQuestion } from '../../src/questionTypes/match/logic';
import type { FillQuestion } from '../../src/questionTypes/fillBlanks/logic';

const fixture = (n: string) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), 'utf8');

describe('instruction file example', () => {
  const r = parseAssessment(fixture('instruction-example.txt'));

  it('parses every section and question', () => {
    expect(r.assessment).not.toBeNull();
    const a = r.assessment!;
    expect(a.title).toBe('Chapter 4 - Photosynthesis');
    expect(a.sections.map((s) => s.type)).toEqual(['MCQ', 'TRUE_FALSE', 'MATCH', 'FILL_BLANKS', 'NAME']);
    expect(r.questionCount).toBe(8);
    expect(r.problems.filter((p) => p.severity !== 'info')).toEqual([]);
  });

  it('assigns position keys', () => {
    const q = r.assessment!.sections[0].questions[1] as McqQuestion;
    expect(q.key).toBe('s1.q2');
    expect(q.mode).toBe('MULTIPLE');
    expect(q.options.map((o) => o.key)).toEqual(['o1', 'o2', 'o3', 'o4']);
    const first = r.assessment!.sections[0].questions[0] as McqQuestion;
    expect(first.options[0].why).toMatch(/Mitochondria/);
  });

  it('builds match items with extras', () => {
    const q = r.assessment!.sections[2].questions[0] as MatchQuestion;
    expect(q.left).toHaveLength(3);
    expect(q.right).toHaveLength(4);
    expect(q.pairs).toEqual({ l1: 'r1', l2: 'r2', l3: 'r3' });
  });

  it('builds blanks and word banks', () => {
    const fill = r.assessment!.sections[3].questions[0] as FillQuestion;
    expect(fill.blanks.map((b) => b.key)).toEqual(['b1', 'b2']);
    expect(fill.blanks[1].answers).toContain('light energy');
    const name = r.assessment!.sections[4];
    expect((name.settings as any).mode).toBe('BANK');
    expect((name.settings as any).bank.map((w: any) => w.text)).toEqual(['Chlorophyll', 'Carbon dioxide', 'Xylem', 'Respiration']);
  });

  it('reads the same assessment from the instruction file itself (code fences around it)', () => {
    const r2 = parseAssessment(fixture('../../src/assets/Memo_Assessment_Instructions.txt'));
    // The instruction file contains the example inside a code block.
    expect(r2.assessment?.title).toBe('Chapter 4 - Photosynthesis');
  });
});

describe('messy chat paste', () => {
  const r = parseAssessment(fixture('chat-paste.txt'));
  const a = r.assessment!;

  it('ignores chat text and joins wrapped lines', () => {
    expect(a.title).toBe('The Water Cycle');
    const q = a.sections[0].questions[0] as McqQuestion;
    expect(q.text).toBe('What is the process of water vapour turning into liquid water?');
  });

  it('infers a missing MODE and warns', () => {
    const q = a.sections[0].questions[1] as McqQuestion;
    expect(q.mode).toBe('MULTIPLE');
    expect(r.problems.some((p) => p.where === 'Section 1, question 2' && /MODE/.test(p.message))).toBe(true);
  });

  it('accepts a TYPE alias and skips an unreadable question', () => {
    expect(a.sections[1].type).toBe('TRUE_FALSE');
    expect(a.sections[1].questions).toHaveLength(1);
    expect(r.problems.some((p) => p.severity === 'error' && p.where === 'Section 2, question 2')).toBe(true);
    expect(r.skippedCount).toBe(1);
  });

  it('keeps an unknown section type in the outline as unsupported', () => {
    const s = a.sections.find((x) => x.type === 'DIAGRAM_LABEL')!;
    expect(s.supported).toBe(false);
    expect(s.key).toBe('s4');
  });

  it('writes a fix request', () => {
    const msg = fixRequest(r.problems);
    expect(msg).toMatch(/Section 2, question 2/);
    expect(msg).toMatch(/@@BEGIN ASSESSMENT/);
  });
});

describe('fatal cases', () => {
  it('refuses text with no assessment', () => {
    const r = parseAssessment('Hello, here are some questions: 1) what is 2+2?');
    expect(r.assessment).toBeNull();
    expect(r.problems[0].severity).toBe('fatal');
  });

  it('refuses a newer format', () => {
    const r = parseAssessment('@@BEGIN ASSESSMENT\nFORMAT: 2\nTITLE: x\n@@SECTION\nTYPE: MCQ\n@@QUESTION\nTEXT: a\nCORRECT: b\nOPTION: c\n@@END ASSESSMENT');
    expect(r.assessment).toBeNull();
    expect(r.problems.some((p) => /newer version/.test(p.message))).toBe(true);
  });
});

describe('normalisation', () => {
  it('matches the guide examples', () => {
    expect(normalise('U.S.A.')).toBe(normalise('usa'));
    expect(normalise('Carbon-dioxide')).toBe('carbon dioxide');
    expect(normalise('3.5')).toBe('3.5');
    expect(normalise('1,000')).toBe('1,000');
    expect(normalise('  The   Sun! ')).toBe('the sun');
    expect(normalise('café')).not.toBe(normalise('cafe'));
    expect(normalise('-5 °C')).toBe('-5 °c');
    expect(matchesAny('Light Energy', ['sunlight', 'light energy'])).toBe(true);
    expect(matchesAny('', [''])).toBe(false);
  });
});

describe('shuffling and grading', () => {
  const a = parseAssessment(fixture('instruction-example.txt')).assessment!;

  it('never moves sections and keeps every question', () => {
    for (let i = 0; i < 20; i++) {
      const order = displayOrder(a, createShuffle(a));
      const sections = order.map((o) => o.sectionKey);
      expect([...new Set(sections)]).toEqual(['s1', 's2', 's3', 's4', 's5']);
      expect(order).toHaveLength(8);
    }
  });

  it('grades by key regardless of shuffle', () => {
    const sec = a.sections[0];
    const mod = getModule('MCQ')!;
    const q = sec.questions[0] as McqQuestion;
    const correctKey = q.options.find((o) => o.correct)!.key;
    for (let i = 0; i < 10; i++) {
      createShuffle(a);
      expect(mod.grade(q, [correctKey], sec).correct).toBe(true);
    }
    expect(mod.grade(q, ['o1'], sec).correct).toBe(false);
  });

  it('scores all-or-nothing with detail', () => {
    const sec = a.sections[0];
    const mod = getModule('MCQ')!;
    const q = sec.questions[1] as McqQuestion;
    const g = mod.grade(q, ['o1'], sec);
    expect(g.correct).toBe(false);
    expect(g.detail).toBe('1 of 2 correct options chosen');
  });

  it('grades word banks and typed answers', () => {
    const fillSec = a.sections[3];
    const fill = getModule('FILL_BLANKS')!;
    const fq = fillSec.questions[0];
    expect(fill.grade(fq, { b1: 'Photosynthesis', b2: 'the Sun' }, fillSec).correct).toBe(true);
    expect(fill.grade(fq, { b1: 'photosynthsis', b2: 'sun' }, fillSec)).toEqual({ correct: false, detail: '1 of 2 blanks' });

    const nameSec = a.sections[4];
    const nm = getModule('NAME')!;
    const nq = nameSec.questions[1];
    const right = nm.correctResponse(nq, nameSec);
    expect(nm.grade(nq, right, nameSec).correct).toBe(true);
    expect(nm.grade(nq, 'w3', nameSec).correct).toBe(false);
  });

  it('summarises an attempt', () => {
    const responses: Record<string, unknown> = {};
    for (const sec of a.sections) {
      const mod = getModule(sec.type)!;
      for (const q of sec.questions) responses[q.key] = mod.correctResponse(q, sec);
    }
    delete responses['s2.q1'];
    responses['s1.q1'] = ['o1'];
    const s = scoreAttempt(a, responses);
    expect(s).toMatchObject({ total: 8, correct: 6, wrong: 1, unanswered: 1 });
    expect(s.sections[1]).toMatchObject({ key: 's2', unanswered: 1 });
  });
});
