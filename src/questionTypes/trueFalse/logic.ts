import type { QuestionBase, QuestionTypeModule } from '../contract';
import { first, questionWhere } from '../common';
import { shuffled } from '../../engine/random';

export interface TrueFalseQuestion extends QuestionBase {
  type: 'TRUE_FALSE';
  answer: boolean;
}

export type TrueFalseResponse = 'TRUE' | 'FALSE' | null;

const KNOWN = new Set(['TEXT', 'ANSWER', 'EXPLAIN']);

// The instruction file asks for TRUE or FALSE in English, but an AI writing in
// another language sometimes translates them. These are accepted too.
const TRUE_WORDS = ['TRUE', 'T', 'YES', 'VERDADERO', 'VERDAD', 'VRAI', 'VERO', 'DOĞRU', 'ПРАВДА', 'ІСТИНА', 'صحيح', 'صح', 'सत्य', 'सही', 'সত্য', '正确', '对', '是', '真'];
const FALSE_WORDS = ['FALSE', 'F', 'NO', 'FALSO', 'FAUX', 'YANLIŞ', 'НЕПРАВДА', 'ХИБНО', 'خطأ', 'خاطئ', 'असत्य', 'गलत', 'মিথ্যা', '错误', '错', '否', '假'];

function readAnswer(v: string): boolean | null {
  const t = v.trim().toUpperCase().replace(/[.!。！]$/, '');
  if (TRUE_WORDS.includes(t)) return true;
  if (FALSE_WORDS.includes(t)) return false;
  return null;
}

export const trueFalse: QuestionTypeModule<TrueFalseQuestion, TrueFalseResponse, Record<string, never>> = {
  type: 'TRUE_FALSE',
  label: 'True or false',

  parseSection(raw, ctx) {
    for (const f of raw.settings) ctx.problem('info', ctx.sectionLabel, `Unknown section field "${f.key}" was ignored.`);
    const questions: TrueFalseQuestion[] = [];
    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      for (const f of rq.fields) if (!KNOWN.has(f.key)) ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
      const text = first(rq.fields, 'TEXT')?.value.trim() ?? '';
      const ans = first(rq.fields, 'ANSWER');
      const answer = ans ? readAnswer(ans.value) : null;
      if (!text) {
        ctx.problem('error', where, 'TEXT is missing, so the question was skipped.');
        continue;
      }
      if (answer === null) {
        ctx.problem('error', where, 'ANSWER must be TRUE or FALSE; the question was skipped.');
        continue;
      }
      const explain = first(rq.fields, 'EXPLAIN')?.value.trim() || undefined;
      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'TRUE_FALSE', text, answer, explain });
    }
    return { settings: {}, questions };
  },

  shuffleQuestion: (_q, rand) => ({ options: shuffled(['TRUE', 'FALSE'], rand) }),
  shuffleSection: () => [],
  emptyResponse: () => null,
  isAnswered: (_q, r) => r === 'TRUE' || r === 'FALSE',
  grade: (q, r) => ({ correct: r === (q.answer ? 'TRUE' : 'FALSE') }),
  correctResponse: (q) => (q.answer ? 'TRUE' : 'FALSE'),
  describeResponse: (_q, r) => (r === 'TRUE' ? 'True' : r === 'FALSE' ? 'False' : ''),
  hasExplanation: (q) => Boolean(q.explain),
  loadView: () => import('./TrueFalseView.svelte').then((m) => m.default)
};
