import type { BankWord, QuestionBase, QuestionTypeModule } from '../contract';
import { bankText, buildBank, first, questionWhere, readBankSettings, splitAlternatives } from '../common';
import { shuffled } from '../../engine/random';
import { matchesAny } from '../../engine/normalise';

export interface NameQuestion extends QuestionBase {
  type: 'NAME';
  answers: string[]; // first = main answer
}

export interface NameSettings {
  mode: 'BANK' | 'TYPED';
  bank: BankWord[];
}

/** Typed text (TYPED) or bank word key (BANK). */
export type NameResponse = string;

const KNOWN = new Set(['TEXT', 'ANSWER', 'EXPLAIN']);

export const name: QuestionTypeModule<NameQuestion, NameResponse, NameSettings> = {
  type: 'NAME',
  label: 'Name the following',

  parseSection(raw, ctx) {
    const { mode, distractors } = readBankSettings(raw.settings, ctx);
    const questions: NameQuestion[] = [];
    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      for (const f of rq.fields) if (!KNOWN.has(f.key)) ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
      const text = first(rq.fields, 'TEXT')?.value.trim() ?? '';
      const answers = splitAlternatives(first(rq.fields, 'ANSWER')?.value ?? '');
      if (!text) {
        ctx.problem('error', where, 'TEXT is missing, so the question was skipped.');
        continue;
      }
      if (answers.length === 0) {
        ctx.problem('error', where, 'ANSWER is missing, so the question was skipped.');
        continue;
      }
      if (answers.length > 8) ctx.problem('warning', where, `${answers.length} accepted answers (the limit is 8).`);
      const explain = first(rq.fields, 'EXPLAIN')?.value.trim() || undefined;
      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'NAME', text, answers, explain });
    }
    let bank: BankWord[] = [];
    if (mode === 'BANK') {
      if (questions.length > 12) ctx.problem('warning', ctx.sectionLabel, `${questions.length} questions in a word-bank section (the limit is 12).`);
      bank = buildBank(questions.map((q) => q.answers[0]), distractors);
    }
    return { settings: { mode, bank }, questions };
  },

  shuffleQuestion: () => ({}),
  shuffleSection: (section, rand) => shuffled(section.settings.bank.map((w) => w.key), rand),
  emptyResponse: () => '',
  isAnswered: (_q, r) => Boolean(r?.trim()),

  grade(q, r, section) {
    const given = section.settings.mode === 'BANK' ? bankText(section, r) : r ?? '';
    return { correct: matchesAny(given, q.answers) };
  },

  correctResponse(q, section) {
    if (section.settings.mode === 'BANK') {
      return section.settings.bank.find((x) => matchesAny(x.text, [q.answers[0]]))?.key ?? '';
    }
    return q.answers[0];
  },

  describeResponse: (_q, r, section) => (section.settings.mode === 'BANK' ? bankText(section, r) : r ?? ''),
  hasExplanation: (q) => Boolean(q.explain),
  loadView: () => import('./NameView.svelte').then((m) => m.default)
};
