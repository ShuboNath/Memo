// Small helpers shared by the question-type modules.

import type { BankWord, Field, ParseContext, RawQuestion, SectionBase } from './contract';
import { normalise } from '../engine/normalise';

export function first(fields: Field[], key: string): Field | undefined {
  return fields.find((f) => f.key === key);
}

export function all(fields: Field[], key: string): Field[] {
  return fields.filter((f) => f.key === key);
}

/** Split "a | b | c" into trimmed, non-empty alternatives, without duplicates. */
export function splitAlternatives(value: string): string[] {
  const out: string[] = [];
  for (const part of value.split('|')) {
    const t = part.trim();
    if (t && !out.some((x) => x === t)) out.push(t);
  }
  return out;
}

export function questionWhere(ctx: ParseContext, q: RawQuestion): string {
  return `${ctx.sectionLabel}, question ${q.index}`;
}

/** Report keys a module does not know, as info (they are ignored). */
export function reportUnknownKeys(
  ctx: ParseContext,
  where: string,
  fields: Field[],
  known: (key: string) => boolean
): void {
  for (const f of fields) {
    if (!known(f.key)) ctx.problem('info', where, `Unknown field "${f.key}" was ignored.`);
  }
}

/** Read MODE: BANK | TYPED and DISTRACTOR lines from a section's settings. */
export function readBankSettings(
  settings: Field[],
  ctx: ParseContext
): { mode: 'BANK' | 'TYPED'; distractors: string[] } {
  const modeField = first(settings, 'MODE');
  let mode: 'BANK' | 'TYPED' = 'TYPED';
  if (!modeField) {
    ctx.problem('warning', ctx.sectionLabel, 'MODE is missing; using TYPED (students type their answers).');
  } else {
    const v = modeField.value.trim().toUpperCase();
    if (v === 'BANK' || v === 'TYPED') mode = v;
    else ctx.problem('warning', ctx.sectionLabel, `MODE "${modeField.value}" is not BANK or TYPED; using TYPED.`);
  }
  const distractors = all(settings, 'DISTRACTOR')
    .map((f) => f.value.trim())
    .filter(Boolean);
  if (mode === 'TYPED' && distractors.length) {
    ctx.problem('info', ctx.sectionLabel, 'DISTRACTOR lines are only used in BANK mode and were ignored.');
  }
  if (distractors.length > 5) {
    ctx.problem('warning', ctx.sectionLabel, `${distractors.length} distractors (the limit is 5).`);
  }
  for (const f of settings) {
    if (f.key !== 'MODE' && f.key !== 'DISTRACTOR') {
      ctx.problem('info', ctx.sectionLabel, `Unknown section field "${f.key}" was ignored.`);
    }
  }
  return { mode, distractors: mode === 'BANK' ? distractors : [] };
}

/**
 * Build a word bank from main answers plus distractors. A word appears once,
 * however many blanks need it (compared after normalising).
 */
export function buildBank(mainAnswers: string[], distractors: string[]): BankWord[] {
  const bank: BankWord[] = [];
  const seen = new Set<string>();
  for (const w of [...mainAnswers, ...distractors]) {
    const n = normalise(w);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    bank.push({ key: `w${bank.length + 1}`, text: w });
  }
  return bank;
}

export function bankText(section: SectionBase<any, any>, key: string | null | undefined): string {
  if (!key) return '';
  const bank = (section.settings as { bank?: BankWord[] }).bank ?? [];
  return bank.find((w) => w.key === key)?.text ?? '';
}
