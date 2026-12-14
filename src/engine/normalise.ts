// Normalisation for typed answers (design guide: "Grading and answer matching").
// Both the student's answer and every accepted answer go through this before
// comparing. Spelling is never corrected; accents are kept.

const KEEP_DOT = '\u0000';
const KEEP_COMMA = '\u0001';
const KEEP_MINUS = '\u0002';

export function normalise(input: string): string {
  let t = input.normalize('NFC').toLowerCase();

  // Curly quotes and apostrophes to straight ones, dashes to hyphens.
  t = t.replace(/[‘’‚‛′`´]/g, "'");
  t = t.replace(/[“”„‟″]/g, '"');
  t = t.replace(/[‐-―−]/g, '-');

  // Protect a dot or comma between two digits (3.5, 1,000) and a minus sign
  // in front of a number (-5).
  t = t.replace(/(\d)\.(?=\d)/g, `$1${KEEP_DOT}`);
  t = t.replace(/(\d),(?=\d)/g, `$1${KEEP_COMMA}`);
  t = t.replace(/(^|\s)-(?=\d)/g, `$1${KEEP_MINUS}`);

  // Hyphens and slashes become spaces; other punctuation is removed.
  t = t.replace(/[-/\\]/g, ' ');
  t = t.replace(/[.,;:!?'"()[\]{}]/g, '');

  t = t.replaceAll(KEEP_DOT, '.').replaceAll(KEEP_COMMA, ',').replaceAll(KEEP_MINUS, '-');
  return t.replace(/\s+/g, ' ').trim();
}

export function matchesAny(answer: string, accepted: string[]): boolean {
  const a = normalise(answer);
  if (!a) return false;
  return accepted.some((x) => normalise(x) === a);
}
