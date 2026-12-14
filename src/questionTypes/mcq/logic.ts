import type { QuestionBase, QuestionTypeModule } from '../contract';
import { first, questionWhere } from '../common';
import { shuffled } from '../../engine/random';

export interface McqOption {
  key: string; // "o1"
  text: string;
  correct: boolean;
  why?: string;
}

export interface McqQuestion extends QuestionBase {
  type: 'MCQ';
  mode: 'SINGLE' | 'MULTIPLE';
  options: McqOption[];
}

/** Selected option keys. */
export type McqResponse = string[];

const KNOWN = new Set(['MODE', 'TEXT', 'OPTION', 'CORRECT', 'WHY', 'EXPLAIN']);

export const mcq: QuestionTypeModule<McqQuestion, McqResponse, Record<string, never>> = {
  type: 'MCQ',
  label: 'Multiple choice',

  parseSection(raw, ctx) {
    for (const f of raw.settings) ctx.problem('info', ctx.sectionLabel, `Unknown section field "${f.key}" was ignored.`);
    const questions: McqQuestion[] = [];

    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      const text = first(rq.fields, 'TEXT')?.value.trim() ?? '';
      const options: McqOption[] = [];
      let explain: string | undefined;
      let last: McqOption | undefined;

      for (const f of rq.fields) {
        if (f.key === 'OPTION' || f.key === 'CORRECT') {
          const t = f.value.trim();
          if (!t) continue;
          if (options.some((o) => o.text.toLowerCase() === t.toLowerCase())) {
            ctx.problem('warning', where, `The option "${t}" appears twice; the second copy was ignored.`);
            last = undefined;
            continue;
          }
          last = { key: `o${options.length + 1}`, text: t, correct: f.key === 'CORRECT' };
          options.push(last);
        } else if (f.key === 'WHY') {
          if (last) last.why = f.value.trim() || undefined;
          else ctx.problem('info', where, 'A WHY line had no option above it and was ignored.');
        } else if (f.key === 'EXPLAIN') {
          explain = f.value.trim() || undefined;
        } else if (!KNOWN.has(f.key)) {
          ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
        }
      }

      if (!text) {
        ctx.problem('error', where, 'TEXT is missing, so the question was skipped.');
        continue;
      }
      const correctCount = options.filter((o) => o.correct).length;
      if (options.length < 2) {
        ctx.problem('error', where, 'A multiple-choice question needs at least 2 options; it was skipped.');
        continue;
      }
      if (correctCount === 0) {
        ctx.problem('error', where, 'No option is marked CORRECT, so the question was skipped.');
        continue;
      }
      if (options.length > 10) {
        ctx.problem('warning', where, `${options.length} options (the limit is 10).`);
      }

      const modeRaw = first(rq.fields, 'MODE')?.value.trim().toUpperCase();
      let mode: 'SINGLE' | 'MULTIPLE';
      if (modeRaw === 'SINGLE' || modeRaw === 'MULTIPLE') {
        mode = modeRaw;
      } else {
        mode = correctCount > 1 ? 'MULTIPLE' : 'SINGLE';
        ctx.problem('warning', where, `MODE is missing or unclear; using ${mode}.`);
      }
      if (mode === 'SINGLE' && correctCount > 1) {
        ctx.problem('warning', where, `MODE is SINGLE but ${correctCount} options are CORRECT; using MULTIPLE.`);
        mode = 'MULTIPLE';
      }
      if (mode === 'MULTIPLE' && correctCount === options.length) {
        ctx.problem('warning', where, 'Every option is CORRECT; a MULTIPLE question should have at least one wrong option.');
      }

      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'MCQ', text, mode, options, explain });
    }
    return { settings: {}, questions };
  },

  shuffleQuestion(q, rand) {
    return { options: shuffled(q.options.map((o) => o.key), rand) };
  },
  shuffleSection: () => [],

  emptyResponse: () => [],
  isAnswered: (_q, r) => Array.isArray(r) && r.length > 0,

  grade(q, r) {
    const chosen = new Set(r ?? []);
    const correctKeys = q.options.filter((o) => o.correct).map((o) => o.key);
    const allRight = correctKeys.every((k) => chosen.has(k)) && chosen.size === correctKeys.length;
    if (q.mode === 'SINGLE') return { correct: allRight };
    const hits = correctKeys.filter((k) => chosen.has(k)).length;
    const wrongPicked = [...chosen].filter((k) => !correctKeys.includes(k)).length;
    let detail = `${hits} of ${correctKeys.length} correct options chosen`;
    if (wrongPicked) detail += `, ${wrongPicked} wrong`;
    return { correct: allRight, detail };
  },

  correctResponse: (q) => q.options.filter((o) => o.correct).map((o) => o.key),

  describeResponse(q, r) {
    const texts = q.options.filter((o) => (r ?? []).includes(o.key)).map((o) => o.text);
    return texts.join('; ');
  },

  hasExplanation: (q) => Boolean(q.explain || q.options.some((o) => o.why)),
  loadView: () => import('./McqView.svelte').then((m) => m.default)
};
