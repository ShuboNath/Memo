// The instruction file as students give it to their AI: the bundled file with
// one line on top that asks for the assessment in the app's language.

import instructions from '../assets/Memo_Assessment_Instructions.txt?raw';
import { lang, languageOf } from '../i18n/index.svelte';

export const INSTRUCTIONS_FILE_NAME = 'Memo_Assessment_Instructions.txt';

export function languageLine(code = lang.code): string {
  const l = languageOf(code);
  const name = l.native === l.english ? l.english : `${l.english} (${l.native})`;
  return [
    `LANGUAGE: Write the whole assessment in ${name}: titles, descriptions, questions, options, answers, distractors and explanations.`,
    'Keep every structure line and every KEY exactly in English, as in the templates below',
    '(for example @@SECTION, TYPE: MCQ, TEXT:, CORRECT:, MODE: BANK, ANSWER: TRUE).'
  ].join('\n');
}

export function instructionsForAi(code = lang.code): string {
  return `${languageLine(code)}\n\n${instructions}`;
}
