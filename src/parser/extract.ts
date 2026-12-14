// Step 1 of parsing: find the assessment inside whatever the student pasted.
// Everything before @@BEGIN ASSESSMENT and after @@END ASSESSMENT (chat text,
// code fences) is ignored.

import type { Problem } from '../questionTypes/contract';

export interface Extracted {
  /** Lines between the markers, markers excluded, already cleaned. */
  lines: string[];
  /** The extracted assessment text, markers included, used for hashing and storage. */
  text: string;
  problems: Problem[];
}

const BEGIN = /^@@\s*BEGIN\s+ASSESSMENT$/i;
const END = /^@@\s*END\s+ASSESSMENT$/i;
const SECTION = /^@@\s*SECTION$/i;
const QUESTION = /^@@\s*QUESTION$/i;

/** Remove markdown decoration an LLM or a chat app may add around a line. */
export function cleanLine(line: string): string {
  let t = line.replace(/ /g, ' ').trim();
  t = t.replace(/\*\*|__/g, ''); // bold markers
  t = t.replace(/^(?:[-*•>]\s+|\d+[.)]\s+(?=[A-Za-z@]+\s*\d*\s*:|@@))/, ''); // bullets / numbering before a key
  return t.trim();
}

export function extract(input: string): Extracted {
  const problems: Problem[] = [];
  const all = input.replace(/\r\n?/g, '\n').split('\n').map(cleanLine);

  // Use the first BEGIN marker whose block actually contains a section. This
  // skips marker lines that only mention the format (e.g. a pasted copy of
  // the instruction file, which quotes "@@BEGIN ASSESSMENT" in its rules).
  // If several blocks qualify, the one with the most questions wins.
  const begins = all.flatMap((l, i) => (BEGIN.test(l) ? [i] : []));
  let start = begins[0] ?? -1;
  let best = 0;
  for (const b of begins) {
    const e = all.findIndex((l, i) => i > b && END.test(l));
    const block = all.slice(b + 1, e < 0 ? all.length : e);
    if (!block.some((l) => SECTION.test(l))) continue;
    const questions = block.filter((l) => QUESTION.test(l)).length + 1;
    if (questions > best) {
      best = questions;
      start = b;
    }
  }
  if (start < 0) {
    const firstSection = all.findIndex((l) => SECTION.test(l));
    if (firstSection < 0) {
      problems.push({
        severity: 'fatal',
        where: '',
        message:
          'No assessment was found. The text must contain a line "@@BEGIN ASSESSMENT". Make sure you copied the whole code block from the AI.'
      });
      return { lines: [], text: '', problems };
    }
    problems.push({ severity: 'warning', where: '', message: 'The "@@BEGIN ASSESSMENT" line is missing; reading from the first section.' });
    start = firstSection - 1;
  }

  let end = all.findIndex((l, i) => i > start && END.test(l));
  if (end < 0) {
    problems.push({
      severity: 'warning',
      where: '',
      message: 'The "@@END ASSESSMENT" line is missing, so the text may be cut off. Everything to the end was read.'
    });
    end = all.length;
  }

  const lines = all.slice(start + 1, end).filter((l) => !/^```/.test(l));
  const text = ['@@BEGIN ASSESSMENT', ...lines, '@@END ASSESSMENT'].join('\n');
  return { lines, text, problems };
}
