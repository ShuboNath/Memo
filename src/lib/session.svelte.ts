// State for the assessment that is currently open (outline, questions,
// results). Screens read `session` and call the functions below; all saving
// goes through the storage layer.

import * as repo from '../storage/repo';
import type { Answer, Assessment, Attempt } from '../storage/repo';
import type { ParsedAssessment } from '../parser';
import type { Problem, QuestionBase, QuestionTypeModule, SectionBase } from '../questionTypes/contract';
import { getModule } from '../questionTypes/registry';
import { displayOrder } from '../engine/attempt';
import { app } from './app.svelte';

export interface OrderItem {
  sectionKey: string;
  questionKey: string;
}

export const session = $state({
  id: null as string | null,
  loading: false,
  notFound: false,
  assessment: null as Assessment | null,
  parsed: null as ParsedAssessment | null,
  problems: [] as Problem[],
  attempt: null as Attempt | null,
  answers: {} as Record<string, Answer>,
  order: [] as OrderItem[],
  history: [] as Attempt[]
});

export async function openAssessment(id: string, force = false): Promise<void> {
  if (session.id === id && session.assessment && !force) {
    await refreshAttempt();
    return;
  }
  await flushSaves();
  session.id = id;
  session.loading = true;
  session.notFound = false;
  const a = await repo.getAssessment(id);
  const p = a && !a.deletedAt ? await repo.getParsed(id) : null;
  if (!a || !p || session.id !== id) {
    session.notFound = session.id === id;
    session.loading = false;
    return;
  }
  session.assessment = a;
  session.parsed = p.parsed;
  session.problems = p.problems;
  await refreshAttempt();
  session.loading = false;
}

async function refreshAttempt(): Promise<void> {
  if (!session.id || !session.parsed) return;
  const at = (await repo.getCurrentAttempt(session.id)) ?? null;
  session.attempt = at;
  session.answers = at ? await repo.getAnswers(at.id) : {};
  session.order = at ? displayOrder(session.parsed, at) : naturalOrder(session.parsed);
  session.history = await repo.listSubmittedAttempts(session.id);
}

function naturalOrder(p: ParsedAssessment): OrderItem[] {
  return p.sections.filter((s) => s.supported).flatMap((s) => s.questions.map((q) => ({ sectionKey: s.key, questionKey: q.key })));
}

export async function ensureAttempt(): Promise<Attempt> {
  if (session.attempt) return session.attempt;
  const at = await repo.startAttempt(session.id!, app.profile!.id, session.parsed!);
  session.attempt = at;
  session.answers = await repo.getAnswers(at.id);
  session.order = displayOrder(session.parsed!, at);
  return at;
}

export interface QuestionInfo {
  section: SectionBase;
  question: QuestionBase;
  module: QuestionTypeModule;
  /** 1-based position among this section's questions in display order. */
  numberInSection: number;
  sectionSize: number;
  /** 0-based position in the whole display order. */
  index: number;
}

export function infoFor(questionKey: string, order: OrderItem[] = session.order, parsed = session.parsed): QuestionInfo | null {
  if (!parsed) return null;
  const index = order.findIndex((o) => o.questionKey === questionKey);
  if (index < 0) return null;
  const section = parsed.sections.find((s) => s.key === order[index].sectionKey)!;
  const question = section.questions.find((q) => q.key === questionKey)!;
  const inSection = order.filter((o) => o.sectionKey === section.key);
  return {
    section,
    question,
    module: getModule(section.type)!,
    numberInSection: inSection.findIndex((o) => o.questionKey === questionKey) + 1,
    sectionSize: inSection.length,
    index
  };
}

export function responseOf(questionKey: string): unknown {
  const a = session.answers[questionKey];
  if (a) return a.response;
  const info = infoFor(questionKey);
  return info ? info.module.emptyResponse(info.question) : null;
}

export function stats(): { answered: number; remaining: number; flagged: number; total: number } {
  const total = session.order.length;
  let answered = 0;
  let flagged = 0;
  for (const o of session.order) {
    const a = session.answers[o.questionKey];
    if (a?.answered) answered++;
    if (a?.flagged) flagged++;
  }
  return { answered, remaining: total - answered, flagged, total };
}

/* ------------------------------------------------------------- saving */

const pending = new Map<string, ReturnType<typeof setTimeout>>();
const pendingWork = new Map<string, () => Promise<unknown>>();

function blank(attemptId: string, questionKey: string, response: unknown): Answer {
  return { attemptId, questionKey, response, answered: false, lastCheck: null, locked: false, revealed: false, flagged: false, updatedAt: Date.now() };
}

/**
 * Change an answer. The screen updates at once. Taps are saved immediately;
 * typing is saved after a 400 ms pause (and whenever the app is hidden).
 */
export function setResponse(questionKey: string, response: unknown, typing = false): void {
  const at = session.attempt;
  const info = infoFor(questionKey);
  if (!at || !info) return;
  const prev = session.answers[questionKey] ?? blank(at.id, questionKey, response);
  if (prev.locked) return;
  const answered = info.module.isAnswered(info.question, response);
  session.answers[questionKey] = { ...prev, response, answered, lastCheck: null, updatedAt: Date.now() };

  clearTimeout(pending.get(questionKey));
  const work = () => repo.saveResponse(at.id, questionKey, $state.snapshot(response), answered);
  if (!typing) {
    pending.delete(questionKey);
    pendingWork.delete(questionKey);
    work();
    return;
  }
  pendingWork.set(questionKey, work);
  pending.set(
    questionKey,
    setTimeout(() => {
      pending.delete(questionKey);
      pendingWork.delete(questionKey);
      work();
    }, 400)
  );
}

export async function flushSaves(): Promise<void> {
  const jobs = [...pendingWork.values()];
  for (const t of pending.values()) clearTimeout(t);
  pending.clear();
  pendingWork.clear();
  await Promise.all(jobs.map((j) => j()));
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSaves();
  });
  addEventListener('pagehide', () => flushSaves());
}

/* ------------------------------------------------------------ actions */

export async function checkQuestion(questionKey: string): Promise<boolean | null> {
  const at = session.attempt;
  const info = infoFor(questionKey);
  if (!at || !info) return null;
  await flushSaves();
  const response = responseOf(questionKey);
  if (!info.module.isAnswered(info.question, response)) return null;
  const correct = info.module.grade(info.question, response, info.section).correct;
  const row = await repo.recordCheck(at.id, questionKey, correct);
  if (row) session.answers[questionKey] = row;
  return correct;
}

export async function revealAnswer(questionKey: string): Promise<void> {
  const at = session.attempt;
  const info = infoFor(questionKey);
  if (!at || !info) return;
  await flushSaves();
  session.answers[questionKey] = await repo.revealAnswer(at.id, questionKey, info.module.emptyResponse(info.question));
}

export async function toggleFlag(questionKey: string): Promise<void> {
  const at = session.attempt;
  const info = infoFor(questionKey);
  if (!at || !info) return;
  await flushSaves();
  const flagged = !session.answers[questionKey]?.flagged;
  session.answers[questionKey] = await repo.setFlag(at.id, questionKey, flagged, info.module.emptyResponse(info.question));
}

export async function retry(questionKey: string): Promise<void> {
  const at = session.attempt;
  if (!at || !session.parsed) return;
  await flushSaves();
  const r = await repo.retryQuestion($state.snapshot(at) as Attempt, $state.snapshot(session.parsed) as ParsedAssessment, questionKey);
  session.attempt = r.attempt;
  session.answers[questionKey] = r.answer;
}

export async function rememberPosition(questionKey: string): Promise<void> {
  if (session.attempt && session.attempt.lastQuestionKey !== questionKey) {
    session.attempt.lastQuestionKey = questionKey;
    await repo.setLastQuestion(session.attempt.id, questionKey);
  }
}

export async function submit(): Promise<Attempt | null> {
  const at = session.attempt;
  if (!at || !session.parsed) return null;
  await flushSaves();
  const done = await repo.submitAttempt($state.snapshot(at) as Attempt, $state.snapshot(session.parsed) as ParsedAssessment);
  await refreshAttempt();
  return done;
}

export async function resetCurrent(): Promise<void> {
  if (!session.id) return;
  await flushSaves();
  await repo.resetAssessment(session.id);
  await refreshAttempt();
}

/** Starts a fresh attempt (after Reset or "Practise again") and returns its first question key. */
export async function startFresh(): Promise<string | null> {
  await resetCurrent();
  await ensureAttempt();
  return session.order[0]?.questionKey ?? null;
}

/* -------------------------------------------------------------- review */

export const review = $state({
  attempt: null as Attempt | null,
  answers: {} as Record<string, Answer>,
  order: [] as OrderItem[]
});

export async function openReview(attemptId: string): Promise<boolean> {
  if (review.attempt?.id === attemptId) return true;
  const at = await repo.getAttempt(attemptId);
  if (!at || !session.parsed) return false;
  review.attempt = at;
  review.answers = await repo.getAnswers(at.id);
  review.order = displayOrder(session.parsed, at);
  return true;
}
