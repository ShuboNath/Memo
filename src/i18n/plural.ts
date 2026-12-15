// Plural forms for the translations. Languages differ: Arabic has six forms,
// Ukrainian three, Chinese one. Intl.PluralRules picks the right one.

export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** plural('uk')(5, { one: '# питання', few: '# питання', many: '# питань', other: '# питання' }) */
export function plural(locale: string) {
  const rules = new Intl.PluralRules(locale);
  return (n: number, forms: PluralForms): string => (forms[rules.select(n)] ?? forms.other).replaceAll('#', String(n));
}
