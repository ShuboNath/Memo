import { describe, expect, it } from 'vitest';
import { en } from '../../src/i18n/en';
import { es } from '../../src/i18n/es';
import { fr } from '../../src/i18n/fr';
import { it as itPack } from '../../src/i18n/it';
import { tr } from '../../src/i18n/tr';
import { uk } from '../../src/i18n/uk';
import { ar } from '../../src/i18n/ar';
import { hi } from '../../src/i18n/hi';
import { bn } from '../../src/i18n/bn';
import { zh } from '../../src/i18n/zh';
import { normalise, matchesAny } from '../../src/engine/normalise';
import { parseAssessment } from '../../src/parser';

const packs = { es, fr, it: itPack, tr, uk, ar, hi, bn, zh };

/** Every key path in a pack, with the kind of value ("string", "function:2", "array:3"). */
function shape(value: unknown, path = ''): Record<string, string> {
  if (typeof value === 'function') return { [path]: `function:${value.length}` };
  if (Array.isArray(value)) return value.reduce((acc, v, i) => ({ ...acc, ...shape(v, `${path}[${i}]`) }), { [path]: `array:${value.length}` });
  if (value && typeof value === 'object') {
    return Object.entries(value).reduce((acc, [k, v]) => ({ ...acc, ...shape(v, path ? `${path}.${k}` : k) }), {});
  }
  return { [path]: typeof value };
}

describe('translations', () => {
  const reference = shape(en);

  for (const [code, pack] of Object.entries(packs)) {
    it(`${code} has every entry English has, of the same kind`, () => {
      expect(shape(pack)).toEqual(reference);
    });

    it(`${code} has no empty text and no centre dots`, () => {
      const texts: string[] = [];
      const walk = (v: unknown): void => {
        if (typeof v === 'string') texts.push(v);
        else if (typeof v === 'function') texts.push(String(v.length === 1 ? v(3) : v.length === 2 ? v(3, 5) : v.length === 3 ? v(2, 'Label', 4) : v()));
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      walk(pack);
      for (const s of texts) {
        expect(s.trim()).not.toBe('');
        expect(s).not.toContain('·');
        expect(s).not.toContain('#'); // a plural placeholder that was not filled in
      }
    });
  }

  it('uses the right plural forms', () => {
    expect(uk.home.questions(1)).toBe('1 питання');
    expect(uk.home.questions(5)).toBe('5 питань');
    expect(uk.home.questions(22)).toBe('22 питання');
    expect(ar.home.questions(1)).toBe('سؤال واحد');
    expect(ar.home.questions(2)).toBe('سؤالان');
    expect(ar.home.questions(5)).toBe('5 أسئلة');
    expect(ar.home.questions(20)).toBe('20 سؤالًا');
    expect(es.home.questions(1)).toBe('1 pregunta');
    expect(fr.home.questions(2)).toBe('2 questions');
    expect(zh.home.questions(3)).toBe('3 道题');
  });
});

describe('answers in other languages', () => {
  it('ignores punctuation used in other languages', () => {
    expect(normalise('¿Madrid?')).toBe('madrid');
    expect(normalise('光合作用。')).toBe('光合作用');
    expect(normalise('«Paris»')).toBe('paris');
    expect(normalise('القاهرة؟')).toBe('القاهرة');
    expect(normalise('दिल्ली।')).toBe('दिल्ली');
    expect(normalise('２０２４')).toBe('2024'); // full-width digits typed on a Chinese keyboard
  });

  it('treats Turkish dotted and dotless i alike', () => {
    expect(matchesAny('ışık', ['IŞIK'])).toBe(true);
    expect(matchesAny('İstanbul', ['istanbul'])).toBe(true);
  });

  it('accepts TRUE and FALSE written in another language', () => {
    const r = parseAssessment(
      '@@BEGIN ASSESSMENT\nFORMAT: 1\nTITLE: t\n@@SECTION\nTYPE: TRUE_FALSE\nTITLE: x\n@@QUESTION\nTEXT: a\nANSWER: Verdadero\n@@QUESTION\nTEXT: b\nANSWER: خطأ\n@@QUESTION\nTEXT: c\nANSWER: 正确\n@@END ASSESSMENT'
    );
    const qs = r.assessment!.sections[0].questions as unknown as { answer: boolean }[];
    expect(qs.map((q) => q.answer)).toEqual([true, false, true]);
  });
});
