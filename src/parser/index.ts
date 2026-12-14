// The parser entry point: extract -> split -> pick the format parser -> report.

import type { Problem } from '../questionTypes/contract';
import { extract } from './extract';
import { split } from './split';
import { parseV1, type ParsedAssessment } from './formats/v1';
import { first } from '../questionTypes/common';

export type { ParsedAssessment };

/** Bump when parsing rules change, so cached parses are rebuilt from rawText. */
export const PARSER_VERSION = 1;

/** Format versions this build of Mémo can read. Never remove an entry. */
const FORMATS: Record<number, typeof parseV1> = { 1: parseV1 };

export interface ParseResult {
  assessment: ParsedAssessment | null;
  /** The extracted assessment text (markers included). Stored as rawText. */
  text: string;
  problems: Problem[];
  questionCount: number;
  skippedCount: number;
}

export function parseAssessment(input: string): ParseResult {
  const ex = extract(input);
  const problems: Problem[] = [...ex.problems];
  if (problems.some((p) => p.severity === 'fatal')) {
    return { assessment: null, text: '', problems, questionCount: 0, skippedCount: 0 };
  }

  const sp = split(ex.lines);
  problems.push(...sp.problems);

  const fmt = first(sp.header, 'FORMAT');
  let version = 1;
  if (!fmt) {
    problems.push({ severity: 'warning', where: '', message: 'FORMAT is missing; reading it as format 1.' });
  } else {
    const n = Number(fmt.value.trim().replace(/^v/i, ''));
    if (!Number.isInteger(n) || n < 1) {
      problems.push({ severity: 'warning', where: '', message: `FORMAT "${fmt.value}" is not a number; reading it as format 1.` });
    } else {
      version = n;
    }
  }
  const parser = FORMATS[version];
  if (!parser) {
    problems.push({
      severity: 'fatal',
      where: '',
      message: `This assessment uses format ${version}, which needs a newer version of Mémo. Please update the app.`
    });
    return { assessment: null, text: ex.text, problems, questionCount: 0, skippedCount: 0 };
  }

  const { assessment, problems: fp } = parser(sp);
  problems.push(...fp);

  const questionCount = assessment.sections.reduce((n, s) => n + s.questions.length, 0);
  const rawCount = sp.sections.reduce((n, s) => n + s.questions.length, 0);
  const unsupported = new Set(assessment.sections.filter((s) => !s.supported).map((s) => s.index));
  const answerableRaw = sp.sections.reduce((n, s, i) => n + (unsupported.has(i + 1) ? 0 : s.questions.length), 0);

  if (questionCount === 0 && !unsupported.size) {
    problems.push({ severity: 'fatal', where: '', message: 'No questions could be read from this assessment.' });
    return { assessment: null, text: ex.text, problems, questionCount: 0, skippedCount: rawCount };
  }

  return { assessment, text: ex.text, problems, questionCount, skippedCount: Math.max(0, answerableRaw - questionCount) };
}

/** A message the student can paste back to the AI to get a corrected file. */
export function fixRequest(problems: Problem[]): string {
  const serious = problems.filter((p) => p.severity === 'fatal' || p.severity === 'error' || p.severity === 'warning');
  if (serious.length === 0) return '';
  const lines = serious.map((p) => `- ${p.where ? `${p.where}: ` : ''}${p.message}`);
  return [
    'The assessment you made has these problems:',
    ...lines,
    '',
    'Please fix them, follow the instruction file exactly, and send the whole assessment again in one code block, from @@BEGIN ASSESSMENT to @@END ASSESSMENT.'
  ].join('\n');
}

export async function contentHash(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
