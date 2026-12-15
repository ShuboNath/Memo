import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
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

const packs = { en, es, fr, it: itPack, tr, uk, ar, hi, bn, zh };
const TOKEN = /\[\[([\w.]+)\]\]|\{(\w+)\}/g;
const iconSource = readFileSync(new URL('../../src/components/Icon.svelte', import.meta.url), 'utf8');
const icons = new Set([...iconSource.matchAll(/^\s{4}(\w+):/gm)].map((m) => m[1]));

function labelFor(source: unknown, path: string): unknown {
  let v: unknown = source;
  for (const part of path.split('.')) v = (v as Record<string, unknown> | undefined)?.[part];
  return v;
}

function helpTexts(p: typeof en): string[] {
  return [p.help.lead, p.help.howToRead, p.welcome.helpHint, ...p.help.topics.flatMap((x) => [x.title, ...x.steps])];
}

describe('user manual', () => {
  it('knows the icon list', () => {
    expect(icons.has('help')).toBe(true);
    expect(icons.has('check')).toBe(true);
  });

  for (const [code, pack] of Object.entries(packs)) {
    it(`${code}: every button name and icon in the manual exists`, () => {
      for (const text of helpTexts(pack)) {
        for (const m of text.matchAll(TOKEN)) {
          if (m[1]) expect(typeof labelFor(pack, m[1]), `${code} ${m[1]}`).toBe('string');
          else expect(icons.has(m[2]), `${code} {${m[2]}}`).toBe(true);
        }
      }
    });

    it(`${code}: uses the same buttons and icons as English, step by step`, () => {
      const tokens = (s: string) => [...s.matchAll(TOKEN)].map((m) => m[0]).sort();
      pack.help.topics.forEach((topic, i) => {
        topic.steps.forEach((step, j) => {
          expect(tokens(step), `${code} topic ${i + 1} step ${j + 1}`).toEqual(tokens(en.help.topics[i].steps[j]));
        });
      });
    });
  }
});

describe('animated examples', () => {
  it('have one entry per written step', async () => {
    // Read the table as text so the test does not need to load Svelte views.
    const src = readFileSync(new URL('../../src/help/demos/index.ts', import.meta.url), 'utf8');
    for (const m of src.matchAll(/^\s*(\d+): \{ view: \w+, taps: \[([\d, ]+)\](?:, hold: \[([\d, ]+)\])?/gm)) {
      const topic = en.help.topics[Number(m[1])];
      const taps = m[2].split(',').length;
      expect(taps, `topic ${Number(m[1]) + 1} taps`).toBe(topic.steps.length);
      if (m[3]) expect(m[3].split(',').length, `topic ${Number(m[1]) + 1} hold`).toBe(topic.steps.length);
    }
  });
});
