import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildMessage, findAssessment, importsCleanly } from '../../src/lib/handoff';

const fixture = (n: string) => readFileSync(new URL(`../fixtures/${n}`, import.meta.url), 'utf8');

describe('AI hand-off', () => {
  it('builds one message with the request, the wishes and the instruction file', () => {
    const m = buildMessage('20 questions, chapter 3 only');
    expect(m).toMatch(/^Create a self-test assessment for the Mémo app/);
    expect(m).toContain('My preferences: 20 questions, chapter 3 only');
    expect(m).toContain('MÉMO ASSESSMENT INSTRUCTIONS');
    expect(buildMessage('  ')).not.toContain('My preferences');
  });

  it('never offers Mémo’s own message as an assessment', async () => {
    expect(await findAssessment(buildMessage(''))).toBeNull();
  });

  it('finds an assessment in an AI reply and ignores other text', async () => {
    const found = await findAssessment(fixture('instruction-example.txt'));
    expect(found?.result.assessment?.title).toBe('Chapter 4 - Photosynthesis');
    expect(importsCleanly(found!.result)).toBe(true);
    expect(await findAssessment('Hello, what can I help with?')).toBeNull();
    expect(await findAssessment(null)).toBeNull();
  });

  it('sends replies with problems to review', async () => {
    const found = await findAssessment(fixture('chat-paste.txt'));
    expect(found).not.toBeNull();
    expect(importsCleanly(found!.result)).toBe(false);
  });
});
