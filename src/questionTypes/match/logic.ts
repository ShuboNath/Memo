import type { QuestionBase, QuestionTypeModule } from '../contract';
import { first, questionWhere } from '../common';
import { shuffled } from '../../engine/random';
import { normalise } from '../../engine/normalise';

export interface MatchItem {
  key: string; // left: "l1", right: "r1"
  text: string;
}

export interface MatchQuestion extends QuestionBase {
  type: 'MATCH';
  left: MatchItem[];
  right: MatchItem[]; // pairs' right sides first, then extras
  /** left key -> right key of its correct match */
  pairs: Record<string, string>;
}

/** left key -> chosen right key (or null). */
export type MatchResponse = Record<string, string | null>;

const KNOWN = new Set(['TEXT', 'PAIR', 'EXTRA', 'EXPLAIN']);

export const match: QuestionTypeModule<MatchQuestion, MatchResponse, Record<string, never>> = {
  type: 'MATCH',
  label: 'Match the following',

  parseSection(raw, ctx) {
    for (const f of raw.settings) ctx.problem('info', ctx.sectionLabel, `Unknown section field "${f.key}" was ignored.`);
    const questions: MatchQuestion[] = [];

    for (const rq of raw.questions) {
      const where = questionWhere(ctx, rq);
      const text = first(rq.fields, 'TEXT')?.value.trim() || 'Match each item on the left with one on the right.';
      const left: MatchItem[] = [];
      const right: MatchItem[] = [];
      const pairs: Record<string, string> = {};
      const extras: string[] = [];

      for (const f of rq.fields) {
        if (f.key === 'PAIR') {
          const idx = f.value.indexOf('=>');
          if (idx < 0) {
            ctx.problem('error', where, `PAIR "${f.value.trim()}" has no "=>" and was ignored.`);
            continue;
          }
          const l = f.value.slice(0, idx).trim();
          const r = f.value.slice(idx + 2).trim();
          if (!l || !r) {
            ctx.problem('error', where, `PAIR "${f.value.trim()}" is missing a side and was ignored.`);
            continue;
          }
          if (left.some((x) => normalise(x.text) === normalise(l))) {
            ctx.problem('warning', where, `The left item "${l}" appears twice; the second pair was ignored.`);
            continue;
          }
          const lk = `l${left.length + 1}`;
          left.push({ key: lk, text: l });
          let rItem = right.find((x) => normalise(x.text) === normalise(r));
          if (rItem) {
            ctx.problem('warning', where, `The right item "${r}" is used by more than one pair.`);
          } else {
            rItem = { key: `r${right.length + 1}`, text: r };
            right.push(rItem);
          }
          pairs[lk] = rItem.key;
        } else if (f.key === 'EXTRA') {
          const t = f.value.trim();
          if (t) extras.push(t);
        } else if (!KNOWN.has(f.key)) {
          ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
        }
      }
      for (const e of extras) {
        if (right.some((x) => normalise(x.text) === normalise(e))) {
          ctx.problem('warning', where, `EXTRA "${e}" repeats a right item and was ignored.`);
          continue;
        }
        right.push({ key: `r${right.length + 1}`, text: e });
      }

      if (left.length < 2) {
        ctx.problem('error', where, 'A matching question needs at least 2 pairs; it was skipped.');
        continue;
      }
      if (left.length > 8) ctx.problem('warning', where, `${left.length} pairs (the limit is 8).`);
      if (right.length > 8) ctx.problem('warning', where, `${right.length} right-hand items (the limit is 8).`);

      const explain = first(rq.fields, 'EXPLAIN')?.value.trim() || undefined;
      questions.push({ key: `${ctx.sectionKey}.q${rq.index}`, type: 'MATCH', text, left, right, pairs, explain });
    }
    return { settings: {}, questions };
  },

  shuffleQuestion(q, rand) {
    return {
      left: shuffled(q.left.map((x) => x.key), rand),
      right: shuffled(q.right.map((x) => x.key), rand)
    };
  },
  shuffleSection: () => [],

  emptyResponse(q) {
    const r: MatchResponse = {};
    for (const l of q.left) r[l.key] = null;
    return r;
  },
  isAnswered: (q, r) => q.left.every((l) => Boolean(r?.[l.key])),

  grade(q, r) {
    let right = 0;
    for (const l of q.left) {
      const chosen = r?.[l.key];
      const expected = q.pairs[l.key];
      // Compare by text so two pairs that share the same right text both grade correctly.
      const chosenText = q.right.find((x) => x.key === chosen)?.text;
      const expectedText = q.right.find((x) => x.key === expected)?.text;
      if (chosen && chosenText !== undefined && expectedText !== undefined && normalise(chosenText) === normalise(expectedText)) right++;
    }
    return { correct: right === q.left.length, detail: `${right} of ${q.left.length} pairs` };
  },

  correctResponse: (q) => ({ ...q.pairs }),

  describeResponse(q, r) {
    return q.left
      .map((l) => `${l.text} → ${q.right.find((x) => x.key === r?.[l.key])?.text ?? '—'}`)
      .join('; ');
  },

  hasExplanation: (q) => Boolean(q.explain),
  loadView: () => import('./MatchView.svelte').then((m) => m.default)
};
