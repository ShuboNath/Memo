// Step 2: split the extracted lines into the header, sections and questions,
// turning each `KEY: value` line into a Field. This step knows nothing about
// question types.

import type { Field, Problem } from '../questionTypes/contract';

export interface SplitQuestion {
  line: number;
  fields: Field[];
}

export interface SplitSection {
  line: number;
  fields: Field[]; // section-level fields (TYPE, TITLE, ... settings)
  questions: SplitQuestion[];
}

export interface SplitResult {
  header: Field[];
  sections: SplitSection[];
  problems: Problem[];
}

const KEY_LINE = /^([A-Za-z][A-Za-z_]*(?:[ \t]*\d+)?)[ \t]*:(.*)$/;
const STRUCTURE = /^@@\s*([A-Za-z ]+)$/;

export function parseField(line: string, lineNo: number): Field | null {
  const m = KEY_LINE.exec(line);
  if (!m) return null;
  const key = m[1].toUpperCase().replace(/\s+/g, ' ').replace(/^([A-Z_]+)\s*(\d+)$/, '$1 $2');
  return { key, value: m[2].trim(), line: lineNo };
}

export function split(lines: string[]): SplitResult {
  const header: Field[] = [];
  const sections: SplitSection[] = [];
  const problems: Problem[] = [];
  let section: SplitSection | null = null;
  let question: SplitQuestion | null = null;
  let lastField: Field | null = null;

  lines.forEach((line, i) => {
    const lineNo = i + 2; // +1 for 1-based, +1 for the BEGIN line
    if (!line) return;

    const s = STRUCTURE.exec(line);
    if (s) {
      const word = s[1].trim().toUpperCase().replace(/\s+/g, ' ');
      if (word === 'SECTION') {
        section = { line: lineNo, fields: [], questions: [] };
        sections.push(section);
        question = null;
        lastField = null;
      } else if (word === 'QUESTION') {
        if (!section) {
          problems.push({ severity: 'error', where: `Line ${lineNo}`, message: 'A @@QUESTION appears before any @@SECTION and was skipped.' });
          question = null;
        } else {
          question = { line: lineNo, fields: [] };
          section.questions.push(question);
        }
        lastField = null;
      } else {
        problems.push({ severity: 'info', where: `Line ${lineNo}`, message: `Unknown line "@@${s[1]}" was ignored.` });
      }
      return;
    }

    const field = parseField(line, lineNo);
    if (field) {
      if (question) question.fields.push(field);
      else if (section) section.fields.push(field);
      else header.push(field);
      lastField = field;
      return;
    }

    // A line that is not a field: the LLM probably wrapped a long value.
    if (lastField) {
      lastField.value = `${lastField.value} ${line}`.trim();
      problems.push({ severity: 'info', where: `Line ${lineNo}`, message: 'A value continued onto a new line; the lines were joined.' });
    } else {
      problems.push({ severity: 'info', where: `Line ${lineNo}`, message: `Text "${line.slice(0, 40)}" is not a field and was ignored.` });
    }
  });

  return { header, sections, problems };
}
