// The contract every question-type module implements.
// The parser and the screens only ever talk to modules through this interface
// (via registry.ts), so a new question type is one new folder plus one line in
// the registry.

import type { Component } from 'svelte';

export type Severity = 'fatal' | 'error' | 'warning' | 'info';

export interface Problem {
  severity: Severity;
  /** Human-readable location, e.g. "Section 2, question 4". Empty for the whole file. */
  where: string;
  message: string;
}

/** One `KEY: value` line from the assessment text. */
export interface Field {
  key: string; // upper-case, single spaces, e.g. "BLANK 1"
  value: string;
  line: number; // 1-based line number in the extracted text
}

export interface RawQuestion {
  index: number; // 1-based position inside its section, in file order
  line: number;
  fields: Field[];
}

export interface RawSection {
  index: number; // 1-based position in file order
  line: number;
  type: string;
  settings: Field[]; // section fields other than TYPE / TITLE / DESCRIPTION
  questions: RawQuestion[];
}

export interface ParseContext {
  sectionKey: string; // e.g. "s2"
  sectionLabel: string; // e.g. "Section 2"
  problem(severity: Severity, where: string, message: string): void;
}

/** Fields every parsed question has. Modules extend it. */
export interface QuestionBase {
  key: string; // position key, e.g. "s2.q5"
  type: string;
  text: string;
  explain?: string;
}

export interface BankWord {
  key: string; // e.g. "w3"
  text: string;
}

export interface SectionBase<S = Record<string, unknown>, Q extends QuestionBase = QuestionBase> {
  key: string; // "s2"
  index: number;
  type: string;
  title: string;
  description?: string;
  supported: boolean; // false when this version of Mémo does not know the TYPE
  settings: S;
  questions: Q[];
}

/** A shuffle for one question: named lists of keys, e.g. { options: ["o3","o1","o2"] }. */
export type QuestionShuffle = Record<string, string[]>;

export interface GradeResult {
  correct: boolean;
  /** Optional partial detail shown in review, e.g. "3 of 4 pairs". */
  detail?: string;
}

export interface ViewProps<Q extends QuestionBase = QuestionBase, R = unknown> {
  question: Q;
  section: SectionBase;
  shuffle: QuestionShuffle;
  /** Section-level shuffle (e.g. word-bank order). */
  sectionShuffle: string[];
  response: R;
  /** When true the student cannot change the answer. */
  locked: boolean;
  /** When true, correct answers are highlighted (after "Show answer" or in review). */
  showCorrect: boolean;
  /**
   * Called with a new response whenever the student changes the answer.
   * Pass typing=true for keystrokes, so the save waits for a short pause.
   */
  onchange: (response: R, typing?: boolean) => void;
}

export interface QuestionTypeModule<Q extends QuestionBase = any, R = any, S = any> {
  type: string;
  /** Short label for outlines, e.g. "Multiple choice". */
  label: string;
  parseSection(raw: RawSection, ctx: ParseContext): { settings: S; questions: Q[] };
  shuffleQuestion(question: Q, rand: () => number): QuestionShuffle;
  /** Section-level shuffle (word banks). Return [] when not needed. */
  shuffleSection(section: SectionBase<S, Q>, rand: () => number): string[];
  emptyResponse(question: Q): R;
  isAnswered(question: Q, response: R): boolean;
  grade(question: Q, response: R, section: SectionBase<S, Q>): GradeResult;
  /** The correct answer as a response, used by review screens. */
  correctResponse(question: Q, section: SectionBase<S, Q>): R;
  /** Plain-text rendering of a response, used in review lists. */
  describeResponse(question: Q, response: R, section: SectionBase<S, Q>): string;
  hasExplanation(question: Q): boolean;
  /** The view, loaded only when a section of this type is first opened. */
  loadView(): Promise<Component<any>>;
}
