// The storage layer. Screens and stores call these functions and never touch
// Dexie directly, so the storage engine can change later (for example inside a
// Capacitor app) by rewriting this file and db.ts only.

import { db, type Answer, type Assessment, type Attempt, type Folder, type Profile, type ProfileSettings } from './db';
import { parseAssessment, PARSER_VERSION, contentHash, type ParsedAssessment } from '../parser';
import { createShuffle, reshuffleQuestion, scoreAttempt, findSection } from '../engine/attempt';
import { customOrder } from '../lib/order';
import { getModule } from '../questionTypes/registry';
import type { Problem } from '../questionTypes/contract';
import sampleText from '../assets/sample-assessment.txt?raw';

export type { Answer, Assessment, Attempt, Folder, Profile, ProfileSettings };

const now = () => Date.now();

export function newId(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const b = new Uint8Array(16);
  globalThis.crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/* ------------------------------------------------------------------ meta */

export async function getMeta<T>(key: string, fallback: T): Promise<T> {
  const row = await db.appMeta.get(key);
  return row ? (row.value as T) : fallback;
}

export async function setMeta(key: string, value: unknown): Promise<void> {
  await db.appMeta.put({ key, value });
}

/* ---------------------------------------------------------- custom order */

/** The student's own arrangement of one list: a folder, or All (null). */
const orderKey = (profileId: string, folderId: string | null) => `order:${profileId}:${folderId ?? 'all'}`;

export const getCustomOrder = (profileId: string, folderId: string | null) =>
  getMeta<string[]>(orderKey(profileId, folderId), []);

export const saveCustomOrder = (profileId: string, folderId: string | null, ids: string[]) =>
  setMeta(orderKey(profileId, folderId), ids);

/* ------------------------------------------------------- recently opened */

export interface Recent {
  assessment: Assessment;
  openedAt: number;
}

type Opened = { id: string; at: number };

const recentKey = (profileId: string) => `recent:${profileId}`;
const RECENT_SHOWN = 10;
/** More are kept than shown, so the list stays full when some are in the bin. */
const RECENT_KEPT = 30;

export async function recordOpened(profileId: string, id: string): Promise<void> {
  await db.transaction('rw', db.appMeta, async () => {
    const list = await getMeta<Opened[]>(recentKey(profileId), []);
    await setMeta(recentKey(profileId), [{ id, at: now() }, ...list.filter((o) => o.id !== id)].slice(0, RECENT_KEPT));
  });
}

/** Newest first, without assessments that are deleted or in the bin. */
export async function listRecent(profileId: string): Promise<Recent[]> {
  const list = await getMeta<Opened[]>(recentKey(profileId), []);
  const found = await db.assessments.bulkGet(list.map((o) => o.id));
  return list
    .flatMap((o, i) => {
      const a = found[i];
      return a && !a.deletedAt ? [{ assessment: a, openedAt: o.at }] : [];
    })
    .slice(0, RECENT_SHOWN);
}

/** Forgets the list only. Assessments, progress and scores are not touched. */
export const clearRecent = (profileId: string) => setMeta(recentKey(profileId), []);

/* -------------------------------------------------------------- profiles */

const PROFILE_COLOURS = ['#0C65E0', '#1E8E3E', '#C2410C', '#7C3AED', '#DB2777', '#0F766E'];
export const DEFAULT_SETTINGS: ProfileSettings = { theme: 'system', motion: 'full', language: '' };

export async function createProfile(name: string): Promise<Profile> {
  const count = await db.profiles.count();
  const p: Profile = {
    id: newId(),
    name: name.trim() || 'Me',
    colour: PROFILE_COLOURS[count % PROFILE_COLOURS.length],
    settings: { ...DEFAULT_SETTINGS },
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null
  };
  await db.profiles.add(p);
  return p;
}

/**
 * First-run setup and every-launch housekeeping. Creates the default "Me"
 * profile and the sample assessment on first launch, and asks the browser to
 * keep Mémo's data.
 */
export async function initStorage(): Promise<Profile> {
  if (navigator.storage?.persist) {
    navigator.storage.persist().catch(() => undefined);
  }
  let activeId = await getMeta<string | null>('activeProfileId', null);
  let profile = activeId ? await db.profiles.get(activeId) : undefined;
  if (!profile || profile.deletedAt) {
    profile = (await db.profiles.filter((p) => !p.deletedAt).first()) ?? (await createProfile('Me'));
    await setMeta('activeProfileId', profile.id);
  }
  if (!(await getMeta('installedAt', 0))) {
    await setMeta('installedAt', now());
    await setMeta('dbVersion', db.verno);
    const r = parseAssessment(sampleText);
    if (r.assessment) await importAssessment(profile.id, r.text, r.assessment, r.problems, 'Sample – Photosynthesis', null);
  }
  // Settings added in later versions get their defaults here, without a migration.
  profile.settings = { ...DEFAULT_SETTINGS, ...profile.settings };
  return profile;
}

export async function updateProfileSettings(profileId: string, settings: Partial<ProfileSettings>): Promise<void> {
  const p = await db.profiles.get(profileId);
  if (!p) return;
  await db.profiles.update(profileId, { settings: { ...DEFAULT_SETTINGS, ...p.settings, ...settings }, updatedAt: now() });
}

/* --------------------------------------------------------------- folders */

export async function listFolders(profileId: string): Promise<Folder[]> {
  const all = await db.folders.where('profileId').equals(profileId).toArray();
  return all.filter((f) => !f.deletedAt).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export async function createFolder(profileId: string, name: string, colour = ''): Promise<Folder> {
  const order = await nextFolderOrder(profileId);
  const f: Folder = { id: newId(), profileId, name: name.trim() || 'New folder', colour, order, createdAt: now(), updatedAt: now(), deletedAt: null };
  await db.folders.add(f);
  return f;
}

export async function renameFolder(id: string, name: string): Promise<void> {
  await db.folders.update(id, { name: name.trim() || 'Folder', updatedAt: now() });
}

export async function saveFolderOrder(ids: string[]): Promise<void> {
  await db.transaction('rw', db.folders, async () => {
    for (const [order, id] of ids.entries()) await db.folders.update(id, { order, updatedAt: now() });
  });
}

/** A place after every folder, including those in the bin. */
async function nextFolderOrder(profileId: string): Promise<number> {
  const all = await db.folders.where('profileId').equals(profileId).toArray();
  return Math.max(-1, ...all.map((f) => f.order)) + 1;
}

export async function setFolderColour(id: string, colour: string): Promise<void> {
  await db.folders.update(id, { colour, updatedAt: now() });
}

/** Moves the folder and the assessments inside it to the recycle bin. */
export async function moveFolderToBin(id: string): Promise<void> {
  const t = now();
  await db.transaction('rw', db.folders, db.assessments, async () => {
    await db.folders.update(id, { deletedAt: t, updatedAt: t });
    const inside = await db.assessments.where('folderId').equals(id).toArray();
    for (const a of inside) {
      if (!a.deletedAt) await db.assessments.update(a.id, { deletedAt: t, deletedWithFolder: id, updatedAt: t });
    }
  });
}

export async function restoreFolder(id: string): Promise<void> {
  const t = now();
  await db.transaction('rw', db.folders, db.assessments, async () => {
    await db.folders.update(id, { deletedAt: null, updatedAt: t });
    const inside = await db.assessments.where('folderId').equals(id).toArray();
    for (const a of inside) {
      if (a.deletedWithFolder === id) await db.assessments.update(a.id, { deletedAt: null, deletedWithFolder: null, updatedAt: t });
    }
  });
}

export async function deleteFolderPermanently(id: string): Promise<void> {
  const inside = await db.assessments.where('folderId').equals(id).toArray();
  for (const a of inside) {
    if (a.deletedWithFolder === id) await deleteAssessmentPermanently(a.id);
    else await db.assessments.update(a.id, { folderId: null });
  }
  await db.folders.delete(id);
}

/* ----------------------------------------------------------- assessments */

export interface LibraryItem {
  assessment: Assessment;
  /** Answered questions in the attempt in progress (null when none is in progress). */
  answered: number | null;
  lastScore: { correct: number; total: number } | null;
  attempts: number;
}

export async function listLibrary(profileId: string): Promise<LibraryItem[]> {
  const list = (await db.assessments.where('profileId').equals(profileId).toArray()).filter((a) => !a.deletedAt);
  const items: LibraryItem[] = [];
  for (const a of list) {
    const attempts = await db.attempts.where('assessmentId').equals(a.id).toArray();
    const current = attempts.find((x) => x.status === 'in_progress');
    const submitted = attempts.filter((x) => x.status === 'submitted').sort((x, y) => (y.submittedAt ?? 0) - (x.submittedAt ?? 0));
    let answered: number | null = null;
    if (current) {
      answered = (await db.answers.where('attemptId').equals(current.id).toArray()).filter((x) => x.answered).length;
    }
    const s = submitted[0]?.score;
    items.push({
      assessment: a,
      answered,
      lastScore: s ? { correct: s.correct, total: s.total } : null,
      attempts: submitted.length
    });
  }
  return items;
}

export async function findDuplicate(profileId: string, hash: string): Promise<Assessment | undefined> {
  const same = await db.assessments.where('contentHash').equals(hash).toArray();
  return same.find((a) => a.profileId === profileId && !a.deletedAt);
}

export async function importAssessment(
  profileId: string,
  text: string,
  parsed: ParsedAssessment,
  problems: Problem[],
  label: string,
  folderId: string | null
): Promise<Assessment> {
  const a: Assessment = {
    id: newId(),
    profileId,
    folderId,
    label: label.trim() || parsed.title,
    rawText: text,
    formatVersion: parsed.formatVersion,
    contentHash: await contentHash(text),
    questionCount: parsed.sections.reduce((n, s) => n + s.questions.length, 0),
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedWithFolder: null
  };
  await db.transaction('rw', db.assessments, db.parsedCache, async () => {
    await db.assessments.add(a);
    await db.parsedCache.put({ assessmentId: a.id, parserVersion: PARSER_VERSION, parsed, problems });
  });
  return a;
}

/**
 * Replaces the text of an assessment after the student edited it. Answers,
 * flags and scores are stored by each question's position in the text, so
 * they are cleared: keeping them could attach them to different questions.
 */
export async function replaceAssessmentText(
  id: string,
  text: string,
  parsed: ParsedAssessment,
  problems: Problem[]
): Promise<void> {
  const hash = await contentHash(text); // before the transaction, which must not wait on non-database work
  await db.transaction('rw', [db.assessments, db.parsedCache, db.attempts, db.answers], async () => {
    const attempts = await db.attempts.where('assessmentId').equals(id).toArray();
    for (const at of attempts) await db.answers.where('attemptId').equals(at.id).delete();
    await db.attempts.where('assessmentId').equals(id).delete();
    await db.assessments.update(id, {
      rawText: text,
      formatVersion: parsed.formatVersion,
      contentHash: hash,
      questionCount: parsed.sections.reduce((n, s) => n + s.questions.length, 0),
      updatedAt: now()
    });
    await db.parsedCache.put({ assessmentId: id, parserVersion: PARSER_VERSION, parsed, problems });
  });
}

export async function getAssessment(id: string): Promise<Assessment | undefined> {
  return db.assessments.get(id);
}

/**
 * The parsed questions for an assessment. The cache is rebuilt from rawText
 * whenever it is missing or was made by an older parser.
 */
export async function getParsed(assessmentId: string): Promise<{ parsed: ParsedAssessment; problems: Problem[] } | null> {
  const cached = await db.parsedCache.get(assessmentId);
  if (cached && cached.parserVersion === PARSER_VERSION) return { parsed: cached.parsed, problems: cached.problems };
  const a = await db.assessments.get(assessmentId);
  if (!a) return null;
  const r = parseAssessment(a.rawText);
  if (!r.assessment) return null;
  await db.parsedCache.put({ assessmentId, parserVersion: PARSER_VERSION, parsed: r.assessment, problems: r.problems });
  return { parsed: r.assessment, problems: r.problems };
}

export async function renameAssessment(id: string, label: string): Promise<void> {
  if (label.trim()) await db.assessments.update(id, { label: label.trim(), updatedAt: now() });
}

export async function moveAssessment(id: string, folderId: string | null): Promise<void> {
  await db.assessments.update(id, { folderId, updatedAt: now() });
}

export async function moveAssessmentToBin(id: string): Promise<void> {
  await db.assessments.update(id, { deletedAt: now(), deletedWithFolder: null, updatedAt: now() });
}

export async function restoreAssessment(id: string): Promise<void> {
  const a = await db.assessments.get(id);
  if (!a) return;
  let folderId = a.folderId;
  if (folderId) {
    const f = await db.folders.get(folderId);
    if (!f || f.deletedAt) folderId = null; // its folder is still in the bin: restore to "no folder"
  }
  await db.assessments.update(id, { deletedAt: null, deletedWithFolder: null, folderId, updatedAt: now() });
}

export async function deleteAssessmentPermanently(id: string): Promise<void> {
  await db.transaction('rw', [db.assessments, db.parsedCache, db.attempts, db.answers], async () => {
    const attempts = await db.attempts.where('assessmentId').equals(id).toArray();
    for (const at of attempts) await db.answers.where('attemptId').equals(at.id).delete();
    await db.attempts.where('assessmentId').equals(id).delete();
    await db.parsedCache.delete(id);
    await db.assessments.delete(id);
  });
}

/* ------------------------------------------------------------ recycle bin */

export async function listBin(profileId: string): Promise<{ folders: Folder[]; assessments: Assessment[] }> {
  const folders = (await db.folders.where('profileId').equals(profileId).toArray()).filter((f) => f.deletedAt);
  const assessments = (await db.assessments.where('profileId').equals(profileId).toArray()).filter(
    (a) => a.deletedAt && !a.deletedWithFolder
  );
  const byDate = (x: { deletedAt: number | null }, y: { deletedAt: number | null }) => (y.deletedAt ?? 0) - (x.deletedAt ?? 0);
  return { folders: folders.sort(byDate), assessments: assessments.sort(byDate) };
}

export async function countInFolder(folderId: string): Promise<number> {
  return db.assessments.where('folderId').equals(folderId).count();
}

export async function emptyBin(profileId: string): Promise<void> {
  const bin = await listBin(profileId);
  for (const f of bin.folders) await deleteFolderPermanently(f.id);
  for (const a of bin.assessments) await deleteAssessmentPermanently(a.id);
}

/* --------------------------------------------------------------- attempts */

export async function getCurrentAttempt(assessmentId: string): Promise<Attempt | undefined> {
  return db.attempts.where('[assessmentId+status]').equals([assessmentId, 'in_progress']).first();
}

export async function listSubmittedAttempts(assessmentId: string): Promise<Attempt[]> {
  const list = await db.attempts.where('[assessmentId+status]').equals([assessmentId, 'submitted']).toArray();
  return list.sort((a, b) => b.number - a.number);
}

export async function getAttempt(id: string): Promise<Attempt | undefined> {
  return db.attempts.get(id);
}

/** Starts a new attempt with a fresh shuffle (avoiding the last attempt's order). */
export async function startAttempt(assessmentId: string, profileId: string, parsed: ParsedAssessment): Promise<Attempt> {
  const existing = await getCurrentAttempt(assessmentId);
  if (existing) return existing;
  const all = await db.attempts.where('assessmentId').equals(assessmentId).toArray();
  const last = all.sort((a, b) => b.startedAt - a.startedAt)[0];
  const shuffle = createShuffle(parsed, last);
  const at: Attempt = {
    id: newId(),
    assessmentId,
    profileId,
    number: all.length ? Math.max(...all.map((a) => a.number)) + 1 : 1,
    status: 'in_progress',
    ...shuffle,
    lastQuestionKey: null,
    startedAt: now(),
    updatedAt: now(),
    submittedAt: null,
    score: null
  };
  await db.attempts.add(at);
  return at;
}

export async function setLastQuestion(attemptId: string, questionKey: string): Promise<void> {
  await db.attempts.update(attemptId, { lastQuestionKey: questionKey, updatedAt: now() });
}

export async function getAnswers(attemptId: string): Promise<Record<string, Answer>> {
  const rows = await db.answers.where('attemptId').equals(attemptId).toArray();
  return Object.fromEntries(rows.map((r) => [r.questionKey, r]));
}

function blankAnswer(attemptId: string, questionKey: string, response: unknown): Answer {
  return { attemptId, questionKey, response, answered: false, lastCheck: null, locked: false, revealed: false, flagged: false, updatedAt: now() };
}

async function answerRow(attemptId: string, questionKey: string): Promise<Answer | undefined> {
  return db.answers.get([attemptId, questionKey]);
}

/** Saves a changed response immediately. A changed answer clears its last Check result. */
export async function saveResponse(attemptId: string, questionKey: string, response: unknown, answered: boolean): Promise<Answer> {
  const prev = await answerRow(attemptId, questionKey);
  if (prev?.locked) return prev;
  const row: Answer = {
    ...(prev ?? blankAnswer(attemptId, questionKey, response)),
    response,
    lastCheck: null,
    updatedAt: now(),
    answered
  };
  await db.answers.put(row);
  return row;
}

export async function recordCheck(attemptId: string, questionKey: string, correct: boolean): Promise<Answer | undefined> {
  const prev = await answerRow(attemptId, questionKey);
  if (!prev) return undefined;
  const row: Answer = { ...prev, lastCheck: correct ? 'correct' : 'wrong', locked: correct, updatedAt: now() };
  await db.answers.put(row);
  return row;
}

export async function revealAnswer(attemptId: string, questionKey: string, emptyResponse: unknown): Promise<Answer> {
  const prev = (await answerRow(attemptId, questionKey)) ?? blankAnswer(attemptId, questionKey, emptyResponse);
  const row: Answer = { ...prev, revealed: true, updatedAt: now() };
  await db.answers.put(row);
  return row;
}

export async function setFlag(attemptId: string, questionKey: string, flagged: boolean, emptyResponse: unknown): Promise<Answer> {
  const prev = (await answerRow(attemptId, questionKey)) ?? blankAnswer(attemptId, questionKey, emptyResponse);
  const row: Answer = { ...prev, flagged, updatedAt: now() };
  await db.answers.put(row);
  return row;
}

/** Retry question: clears the answer and reshuffles its options. The flag is kept. */
export async function retryQuestion(attempt: Attempt, parsed: ParsedAssessment, questionKey: string): Promise<{ attempt: Attempt; answer: Answer }> {
  const sec = findSection(parsed, questionKey)!;
  const mod = getModule(sec.type)!;
  const q = sec.questions.find((x) => x.key === questionKey)!;
  const optionOrders = { ...attempt.optionOrders, [questionKey]: reshuffleQuestion(sec, questionKey, attempt.optionOrders[questionKey]) };
  const prev = await answerRow(attempt.id, questionKey);
  const answer: Answer = {
    ...blankAnswer(attempt.id, questionKey, mod.emptyResponse(q)),
    flagged: prev?.flagged ?? false
  };
  await db.transaction('rw', db.attempts, db.answers, async () => {
    await db.attempts.update(attempt.id, { optionOrders, updatedAt: now() });
    await db.answers.put(answer);
  });
  return { attempt: { ...attempt, optionOrders }, answer };
}

export async function submitAttempt(attempt: Attempt, parsed: ParsedAssessment): Promise<Attempt> {
  const answers = await getAnswers(attempt.id);
  const responses = Object.fromEntries(Object.entries(answers).map(([k, v]) => [k, v.response]));
  const score = scoreAttempt(parsed, responses);
  const done: Attempt = { ...attempt, status: 'submitted', submittedAt: now(), updatedAt: now(), score };
  await db.attempts.put(done);
  return done;
}

/** Reset: clears the attempt in progress (answers, flags, checks). Submitted attempts stay as history. */
export async function resetAssessment(assessmentId: string): Promise<void> {
  const current = await getCurrentAttempt(assessmentId);
  if (!current) return;
  await db.transaction('rw', db.attempts, db.answers, async () => {
    await db.answers.where('attemptId').equals(current.id).delete();
    await db.attempts.delete(current.id);
  });
}

/* ---------------------------------------------------------------- restore */

export interface RestoreSet {
  /** Custom orders, by the ids used in the backup file. */
  order?: { all?: string[]; folders: Record<string, string[]> };
  folders: { id: string; name: string; colour?: string }[];
  assessments: {
    id?: string;
    label: string;
    folder: string | null;
    text: string;
    createdAt: number;
    parsed: ParsedAssessment;
    problems: Problem[];
  }[];
}

/** Adds everything from a backup as new records, all of it or nothing. */
export async function restoreLibrary(profileId: string, set: RestoreSet): Promise<void> {
  // Hashes are made first: a transaction must not wait on non-database work.
  const hashes = await Promise.all(set.assessments.map((a) => contentHash(a.text)));
  await db.transaction('rw', [db.folders, db.assessments, db.parsedCache, db.appMeta], async () => {
    // Where the lists stand before anything is added.
    const existing = await db.assessments.where('profileId').equals(profileId).filter((a) => !a.deletedAt).toArray();
    const assessmentIds = new Map<string, string>();
    const restored = (ids: string[]) => ids.flatMap((id) => assessmentIds.get(id) ?? []);
    const order = await nextFolderOrder(profileId);
    const folderIds = new Map<string, string>();
    for (const [i, f] of set.folders.entries()) {
      const id = newId();
      folderIds.set(f.id, id);
      await db.folders.add({ id, profileId, name: f.name.trim(), colour: f.colour ?? '', order: order + i, createdAt: now(), updatedAt: now(), deletedAt: null });
    }
    for (const [i, a] of set.assessments.entries()) {
      const id = newId();
      if (a.id) assessmentIds.set(a.id, id);
      await db.assessments.add({
        id,
        profileId,
        folderId: a.folder ? (folderIds.get(a.folder) ?? null) : null,
        label: a.label.trim(),
        rawText: a.text,
        formatVersion: a.parsed.formatVersion,
        contentHash: hashes[i],
        questionCount: a.parsed.sections.reduce((n, s) => n + s.questions.length, 0),
        createdAt: a.createdAt,
        updatedAt: now(),
        deletedAt: null,
        deletedWithFolder: null
      });
      await db.parsedCache.put({ assessmentId: id, parserVersion: PARSER_VERSION, parsed: a.parsed, problems: a.problems });
    }

    for (const [oldId, ids] of Object.entries(set.order?.folders ?? {})) {
      const folderId = folderIds.get(oldId);
      if (folderId) await saveCustomOrder(profileId, folderId, restored(ids));
    }
    // All: the restored ones on top in their own order, then what was already there, unchanged.
    if (set.order?.all?.length) {
      const before = customOrder(existing, await getCustomOrder(profileId, null)).map((a) => a.id);
      await saveCustomOrder(profileId, null, [...restored(set.order.all), ...before]);
    }
  });
}

/* --------------------------------------------------------------- storage */

export async function storageStatus(): Promise<{ persisted: boolean; usage: number | null; quota: number | null }> {
  const persisted = (await navigator.storage?.persisted?.()) ?? false;
  const est = await navigator.storage?.estimate?.();
  return { persisted, usage: est?.usage ?? null, quota: est?.quota ?? null };
}
