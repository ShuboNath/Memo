// Parser for FORMAT: 1. Keep this file forever: assessments written in format 1
// must open in every future version of Mémo. A future format gets its own file.

import type { Problem, SectionBase, Severity } from '../../questionTypes/contract';
import { canonicalType, getModule } from '../../questionTypes/registry';
import { first } from '../../questionTypes/common';
import type { SplitResult } from '../split';

export interface ParsedAssessment {
  formatVersion: number;
  title: string;
  description?: string;
  sections: SectionBase[];
}

const SECTION_KEYS = new Set(['TYPE', 'TITLE', 'DESCRIPTION']);
const HEADER_KEYS = new Set(['FORMAT', 'TITLE', 'DESCRIPTION']);

export function parseV1(split: SplitResult): { assessment: ParsedAssessment; problems: Problem[] } {
  const problems: Problem[] = [];
  const problem = (severity: Severity, where: string, message: string) => problems.push({ severity, where, message });

  const title = first(split.header, 'TITLE')?.value.trim() || 'Untitled assessment';
  if (!first(split.header, 'TITLE')) problem('warning', '', 'TITLE is missing; using "Untitled assessment".');
  const description = first(split.header, 'DESCRIPTION')?.value.trim() || undefined;
  for (const f of split.header) {
    if (!HEADER_KEYS.has(f.key)) problem('info', '', `Unknown field "${f.key}" was ignored.`);
  }

  const sections: SectionBase[] = [];
  split.sections.forEach((s, i) => {
    const index = i + 1;
    const key = `s${index}`;
    const label = `Section ${index}`;
    const typeField = first(s.fields, 'TYPE');
    const type = typeField ? canonicalType(typeField.value) : '';
    const sectionTitle = first(s.fields, 'TITLE')?.value.trim() || '';
    const sectionDescription = first(s.fields, 'DESCRIPTION')?.value.trim() || undefined;

    if (!type) {
      problem('error', label, 'TYPE is missing, so this section was skipped.');
      return;
    }
    const mod = getModule(type);
    if (!mod) {
      problem('warning', label, `Section type "${typeField!.value.trim()}" needs a newer version of Mémo. It is shown in the outline but cannot be answered.`);
      sections.push({
        key,
        index,
        type,
        title: sectionTitle || type,
        description: sectionDescription,
        supported: false,
        settings: {},
        questions: []
      });
      return;
    }
    if (s.questions.length === 0) {
      problem('error', label, 'This section has no questions and was skipped.');
      return;
    }
    if (s.questions.length > 25) problem('warning', label, `${s.questions.length} questions (the limit is 25).`);

    const parsed = mod.parseSection(
      {
        index,
        line: s.line,
        type,
        settings: s.fields.filter((f) => !SECTION_KEYS.has(f.key)),
        questions: s.questions.map((q, qi) => ({ index: qi + 1, line: q.line, fields: q.fields }))
      },
      { sectionKey: key, sectionLabel: label, problem }
    );
    if (parsed.questions.length === 0) {
      problem('error', label, 'None of the questions in this section could be read, so it was skipped.');
      return;
    }
    sections.push({
      key,
      index,
      type,
      title: sectionTitle || mod.label,
      description: sectionDescription,
      supported: true,
      settings: parsed.settings,
      questions: parsed.questions
    });
  });

  if (split.sections.length > 10) problem('warning', '', `${split.sections.length} sections (the limit is 10).`);
  const total = sections.reduce((n, s) => n + s.questions.length, 0);
  if (total > 100) problem('warning', '', `${total} questions in total (the limit is 100).`);

  return { assessment: { formatVersion: 1, title, description, sections }, problems };
}
