// Attempt logic that does not touch storage: building shuffles and scoring.

import type { SectionBase, QuestionShuffle } from '../questionTypes/contract';
import { getModule } from '../questionTypes/registry';
import type { ParsedAssessment } from '../parser';
import { cryptoRandom, shuffledAvoiding } from './random';

export interface ShuffleState {
  /** section key -> question keys in display order. Sections themselves never move. */
  questionOrder: Record<string, string[]>;
  /** question key -> its option/item orders. */
  optionOrders: Record<string, QuestionShuffle>;
  /** section key -> word-bank order. */
  bankOrders: Record<string, string[]>;
}

export function createShuffle(a: ParsedAssessment, previous?: ShuffleState, rand = cryptoRandom): ShuffleState {
  const s: ShuffleState = { questionOrder: {}, optionOrders: {}, bankOrders: {} };
  for (const sec of a.sections) {
    if (!sec.supported) continue;
    const mod = getModule(sec.type)!;
    s.questionOrder[sec.key] = shuffledAvoiding(
      sec.questions.map((q) => q.key),
      previous?.questionOrder[sec.key],
      rand
    );
    for (const q of sec.questions) s.optionOrders[q.key] = reshuffleQuestion(sec, q.key, previous?.optionOrders[q.key], rand);
    const bank = mod.shuffleSection(sec, rand);
    if (bank.length) s.bankOrders[sec.key] = bank;
  }
  return s;
}

/** A fresh option order for one question, avoiding the previous order where possible. */
export function reshuffleQuestion(
  sec: SectionBase,
  questionKey: string,
  previous: QuestionShuffle | undefined,
  rand = cryptoRandom
): QuestionShuffle {
  const mod = getModule(sec.type)!;
  const q = sec.questions.find((x) => x.key === questionKey)!;
  let next = mod.shuffleQuestion(q, rand);
  if (previous) {
    for (let tries = 0; tries < 2 && sameShuffle(next, previous) && Object.values(next).some((l) => l.length > 1); tries++) {
      next = mod.shuffleQuestion(q, rand);
    }
  }
  return next;
}

function sameShuffle(a: QuestionShuffle, b: QuestionShuffle): boolean {
  const ka = Object.keys(a);
  return ka.length === Object.keys(b).length && ka.every((k) => (a[k] ?? []).join() === (b[k] ?? []).join());
}

/** Questions in display order: sections in file order, questions in shuffled order. */
export function displayOrder(a: ParsedAssessment, shuffle: ShuffleState): { sectionKey: string; questionKey: string }[] {
  const out: { sectionKey: string; questionKey: string }[] = [];
  for (const sec of a.sections) {
    if (!sec.supported) continue;
    const order = shuffle.questionOrder[sec.key] ?? sec.questions.map((q) => q.key);
    // Keep any question the shuffle does not know (should not happen) at the end.
    const known = order.filter((k) => sec.questions.some((q) => q.key === k));
    const rest = sec.questions.map((q) => q.key).filter((k) => !known.includes(k));
    for (const k of [...known, ...rest]) out.push({ sectionKey: sec.key, questionKey: k });
  }
  return out;
}

export interface SectionScore {
  key: string;
  title: string;
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
}

export interface ScoreSummary {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  sections: SectionScore[];
  /** question key -> outcome */
  outcomes: Record<string, 'correct' | 'wrong' | 'unanswered'>;
}

export function scoreAttempt(a: ParsedAssessment, responses: Record<string, unknown>): ScoreSummary {
  const summary: ScoreSummary = { total: 0, correct: 0, wrong: 0, unanswered: 0, sections: [], outcomes: {} };
  for (const sec of a.sections) {
    if (!sec.supported) continue;
    const mod = getModule(sec.type)!;
    const ss: SectionScore = { key: sec.key, title: sec.title, total: 0, correct: 0, wrong: 0, unanswered: 0 };
    for (const q of sec.questions) {
      ss.total++;
      const r = responses[q.key] ?? mod.emptyResponse(q);
      let outcome: 'correct' | 'wrong' | 'unanswered';
      if (!mod.isAnswered(q, r)) outcome = 'unanswered';
      else outcome = mod.grade(q, r, sec).correct ? 'correct' : 'wrong';
      ss[outcome]++;
      summary.outcomes[q.key] = outcome;
    }
    summary.sections.push(ss);
    summary.total += ss.total;
    summary.correct += ss.correct;
    summary.wrong += ss.wrong;
    summary.unanswered += ss.unanswered;
  }
  return summary;
}

export function findSection(a: ParsedAssessment, questionKey: string): SectionBase | undefined {
  const sk = questionKey.split('.')[0];
  return a.sections.find((s) => s.key === sk);
}
