// The question-type registry. The parser and screens find modules here by the
// section's TYPE. To add a type: build its folder, then add one line below.

import type { QuestionTypeModule } from './contract';
import { mcq } from './mcq/logic';
import { trueFalse } from './trueFalse/logic';
import { match } from './match/logic';
import { fillBlanks } from './fillBlanks/logic';
import { name } from './name/logic';

const modules: QuestionTypeModule[] = [mcq, trueFalse, match, fillBlanks, name];

const byType = new Map(modules.map((m) => [m.type, m]));

/** Accept a few common spellings an LLM might use for a TYPE. */
const ALIASES: Record<string, string> = {
  'MULTIPLE CHOICE': 'MCQ',
  MULTIPLE_CHOICE: 'MCQ',
  'TRUE FALSE': 'TRUE_FALSE',
  'TRUE/FALSE': 'TRUE_FALSE',
  TRUEFALSE: 'TRUE_FALSE',
  TF: 'TRUE_FALSE',
  MATCHING: 'MATCH',
  'MATCH THE FOLLOWING': 'MATCH',
  FILL_IN_THE_BLANKS: 'FILL_BLANKS',
  'FILL IN THE BLANKS': 'FILL_BLANKS',
  FILL_BLANK: 'FILL_BLANKS',
  'NAME THE FOLLOWING': 'NAME',
  NAME_THE_FOLLOWING: 'NAME'
};

export function canonicalType(raw: string): string {
  const t = raw.trim().toUpperCase().replace(/\s+/g, ' ');
  return ALIASES[t] ?? t;
}

export function getModule(type: string): QuestionTypeModule | undefined {
  return byType.get(type);
}

export function allModules(): QuestionTypeModule[] {
  return modules;
}
