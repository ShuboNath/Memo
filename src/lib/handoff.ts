// "Create with AI" hand-off: Mémo prepares one message (request + instruction
// file), copies it, opens the student's AI app, and when the student comes
// back with the AI's answer on the clipboard, offers to import it.

import instructions from '../assets/Memo_Assessment_Instructions.txt?raw';
import { parseAssessment, contentHash, type ParseResult } from '../parser';
import * as repo from '../storage/repo';
import type { Assessment } from '../storage/repo';

export interface AiApp {
  id: string;
  name: string;
  url: string | null; // null = copy only, the student opens their own app
}

export const AI_APPS: AiApp[] = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/app' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
  { id: 'copilot', name: 'Copilot', url: 'https://copilot.microsoft.com/' },
  { id: 'other', name: 'Another AI app', url: null }
];

/** First line of the instruction file. Used to recognise our own message on the clipboard. */
const INSTRUCTIONS_MARK = instructions.split('\n')[0].trim();

/** The single message the student pastes into the AI, with the material attached. */
export function buildMessage(wishes: string): string {
  const request = [
    'Create a self-test assessment for the Mémo app from the study material I have attached (photos, a document or notes).',
    wishes.trim() ? `My preferences: ${wishes.trim()}` : '',
    'Follow the instructions below exactly. Reply with the assessment in one code block.'
  ]
    .filter(Boolean)
    .join('\n');
  return `${request}\n\n${instructions}`;
}

/* ---------------------------------------------------------- waiting state */

// After a hand-off, Mémo looks for an assessment on the clipboard whenever the
// student comes back, for up to 3 hours.
const AWAIT_KEY = 'memo-awaiting-ai';
const AWAIT_MS = 3 * 60 * 60 * 1000;
const SEEN_KEY = 'memo-clipboard-seen';

export function markAwaiting(): void {
  try {
    localStorage.setItem(AWAIT_KEY, String(Date.now()));
  } catch {
    /* storage unavailable: detection simply won't run */
  }
}

export function isAwaiting(): boolean {
  try {
    const t = Number(localStorage.getItem(AWAIT_KEY) ?? 0);
    return t > 0 && Date.now() - t < AWAIT_MS;
  } catch {
    return false;
  }
}

export function clearAwaiting(): void {
  try {
    localStorage.removeItem(AWAIT_KEY);
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------- clipboard check */

export type ClipboardAccess = 'granted' | 'ask' | 'unavailable';

/**
 * Whether Mémo may read the clipboard without a tap. Chrome on Android can,
 * once the student has allowed it. Safari and most other browsers only allow
 * it during a tap, so Mémo shows a "Paste" button instead.
 */
export async function clipboardAccess(): Promise<ClipboardAccess> {
  if (!navigator.clipboard?.readText || !window.isSecureContext) return 'unavailable';
  try {
    const status = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
    return status.state === 'granted' ? 'granted' : 'ask';
  } catch {
    return 'ask';
  }
}

export async function readClipboard(): Promise<string | null> {
  try {
    return await navigator.clipboard.readText();
  } catch {
    return null;
  }
}

export interface Found {
  text: string;
  result: ParseResult;
  hash: string;
}

/**
 * Looks for a Mémo assessment in clipboard text. Ignores Mémo's own message
 * (it contains the instruction file, whose example would otherwise be found)
 * and text that was already offered once.
 */
export async function findAssessment(text: string | null): Promise<Found | null> {
  if (!text || !/@@\s*BEGIN\s+ASSESSMENT/i.test(text)) return null;
  if (text.includes(INSTRUCTIONS_MARK)) return null;
  const result = parseAssessment(text);
  if (!result.assessment || !result.text) return null;
  const hash = await contentHash(result.text);
  try {
    if (sessionStorage.getItem(SEEN_KEY) === hash) return null;
  } catch {
    /* ignore */
  }
  return { text, result, hash };
}

export function markSeen(hash: string): void {
  try {
    sessionStorage.setItem(SEEN_KEY, hash);
  } catch {
    /* ignore */
  }
}

/** True when the assessment can be saved without the student reviewing problems first. */
export function importsCleanly(r: ParseResult): boolean {
  return Boolean(r.assessment) && !r.problems.some((p) => p.severity === 'fatal' || p.severity === 'error');
}

/** Saves a found assessment straight into the library (or returns the existing copy). */
export async function quickImport(profileId: string, found: Found): Promise<{ assessment: Assessment; duplicate: boolean }> {
  const existing = await repo.findDuplicate(profileId, found.hash);
  if (existing) return { assessment: existing, duplicate: true };
  const a = found.result.assessment!;
  const saved = await repo.importAssessment(profileId, found.result.text, a, found.result.problems, a.title, null);
  return { assessment: saved, duplicate: false };
}
