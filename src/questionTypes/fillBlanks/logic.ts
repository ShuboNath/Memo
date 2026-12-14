import type { BankWord, QuestionBase, QuestionTypeModule } from '../contract';
import { bankText, buildBank, first, questionWhere, readBankSettings, splitAlternatives } from '../common';
import { shuffled } from '../../engine/random';
import { matchesAny } from '../../engine/normalise';

export type Segment = { text: string } | { blank: string };

export interface Blank {
  key: string; // "b1"
  answers: string[]; // first = main answer, rest = accepted alternatives
}

export interface FillQuestion extends QuestionBase {
  type: 'FILL_BLANKS';
  segments: Segment[];
  blanks: Blank[];
}

export interface FillSettings {
  mode: 'BANK' | 'TYPED';
  bank: BankWord[];
}

/** blank key -> typed text (TYPED) or bank word key (BANK). */
export type FillResponse = Record<string, string>;

const BLANK_RE = /\{(\d+)\}/g;

export const fillBlanks: QuestionTypeModule<FillQuestion, FillResponse, FillSettings> = {
  type: 'FILL_BLANKS',
  label: 'Fill in the blanks',

  parseSection(raw, ctx) {
    const { mode, distractors } = readBankSettings(raw.settings, ctx);
    const questions: FillQuestion[] = [];

    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      const text = first(rq.fields, 'TEXT')?.value.trim() ?? '';
      if (!text) {
        ctx.problem('error', where, 'TEXT is missing, so the question was skipped.');
        continue;
      }
      const blankLines = new Map<number, string[]>();
      for (const f of rq.fields) {
        const m = /^BLANK (\d+)$/.exec(f.key);
        if (m) blankLines.set(Number(m[1]), splitAlternatives(f.value));
        else if (f.key !== 'TEXT' && f.key !== 'EXPLAIN') ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
      }

      const segments: Segment[] = [];
      const blanks: Blank[] = [];
      let lastIndex = 0;
      let ok = true;
      for (const m of text.matchAll(BLANK_RE)) {
        const n = Number(m[1]);
        if (m.index! > lastIndex) segments.push({ text: text.slice(lastIndex, m.index) });
        lastIndex = m.index! + m[0].length;
        const answers = blankLines.get(n);
        if (!answers || answers.length === 0) {
          ctx.problem('error', where, `{${n}} has no matching "BLANK ${n}" line, so the question was skipped.`);
          ok = false;
          break;
        }
        if (blanks.some((b) => b.key === `b${n}`)) {
          ctx.problem('error', where, `{${n}} appears twice in TEXT, so the question was skipped.`);
          ok = false;
          break;
        }
        blanks.push({ key: `b${n}`, answers });
        segments.push({ blank: `b${n}` });
      }
      if (!ok) continue;
      if (lastIndex < text.length) segments.push({ text: text.slice(lastIndex) });
      if (blanks.length === 0) {
        ctx.problem('error', where, 'TEXT has no blanks such as {1}, so the question was skipped.');
        continue;
      }
      if (blanks.length > 4) ctx.problem('warning', where, `${blanks.length} blanks (the limit is 4).`);
      for (const n of blankLines.keys()) {
        if (!blanks.some((b) => b.key === `b${n}`)) ctx.problem('info', where, `BLANK ${n} has no {${n}} in TEXT and was ignored.`);
      }
      for (const b of blanks) {
        if (b.answers.length > 8) ctx.problem('warning', where, `Blank ${b.key.slice(1)} lists ${b.answers.length} answers (the limit is 8).`);
      }

      const explain = first(rq.fields, 'EXPLAIN')?.value.trim() || undefined;
      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'FILL_BLANKS', text, segments, blanks, explain });
    }

    let bank: BankWord[] = [];
    if (mode === 'BANK') {
      const total = questions.reduce((n, q) => n + q.blanks.length, 0);
      if (total > 12) ctx.problem('warning', ctx.sectionLabel, `${total} blanks in a word-bank section (the limit is 12).`);
      bank = buildBank(
        questions.flatMap((q) => q.blanks.map((b) => b.answers[0])),
        distractors
      );
    }
    return { settings: { mode, bank }, questions };
  },

  shuffleQuestion: () => ({}),
  shuffleSection: (section, rand) => shuffled(section.settings.bank.map((w) => w.key), rand),

  emptyResponse(q) {
    const r: FillResponse = {};
    for (const b of q.blanks) r[b.key] = '';
    return r;
  },
  isAnswered: (q, r) => q.blanks.every((b) => Boolean(r?.[b.key]?.trim())),

  grade(q, r, section) {
    let right = 0;
    for (const b of q.blanks) {
      const given = section.settings.mode === 'BANK' ? bankText(section, r?.[b.key]) : r?.[b.key] ?? '';
      if (matchesAny(given, b.answers)) right++;
    }
    const detail = q.blanks.length > 1 ? `${right} of ${q.blanks.length} blanks` : undefined;
    return { correct: right === q.blanks.length, detail };
  },

  correctResponse(q, section) {
    const r: FillResponse = {};
    for (const b of q.blanks) {
      if (section.settings.mode === 'BANK') {
        const w = section.settings.bank.find((x) => matchesAny(x.text, [b.answers[0]]));
        r[b.key] = w?.key ?? '';
      } else {
        r[b.key] = b.answers[0];
      }
    }
    return r;
  },

  describeResponse(q, r, section) {
    return q.blanks
      .map((b) => (section.settings.mode === 'BANK' ? bankText(section, r?.[b.key]) : r?.[b.key] ?? '') || '—')
      .join('; ');
  },

  hasExplanation: (q) => Boolean(q.explain),
  loadView: () => import('./FillBlanksView.svelte').then((m) => m.default)
};
