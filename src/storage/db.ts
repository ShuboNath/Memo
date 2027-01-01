// The on-device database. ONLY storage/repo.ts may import this file.
// Every change to tables or indexes is a new numbered version below with an
// upgrade function. Never edit an old version's definition.

import Dexie, { type EntityTable } from 'dexie';
import type { ParsedAssessment } from '../parser';
import type { Problem, QuestionShuffle } from '../questionTypes/contract';
import type { ScoreSummary } from '../engine/attempt';

export type ThemeSetting = 'system' | 'light' | 'dark';
export type MotionSetting = 'full' | 'reduced' | 'off';

export interface ProfileSettings {
  theme: ThemeSetting;
  motion: MotionSetting;
  /** Language code such as 'en' or 'ar'. Empty = not chosen yet (use the phone's language). */
  language: string;
}

export interface Profile {
  id: string;
  name: string;
  colour: string;
  settings: ProfileSettings;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Folder {
  id: string;
  profileId: string;
  name: string;
  /** One of FOLDER_COLOURS; absent or '' means the default look. */
  colour?: string;
  order: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
}

export interface Assessment {
  id: string;
  profileId: string;
  folderId: string | null;
  label: string;
  /** The extracted assessment text. Changes only when the student edits it (replaceAssessmentText). */
  rawText: string;
  formatVersion: number;
  contentHash: string;
  questionCount: number;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  /** Set when the assessment went to the bin together with its folder. */
  deletedWithFolder: string | null;
}

export interface ParsedCache {
  assessmentId: string;
  parserVersion: number;
  parsed: ParsedAssessment;
  problems: Problem[];
}

export type AttemptStatus = 'in_progress' | 'submitted';

export interface Attempt {
  id: string;
  assessmentId: string;
  profileId: string;
  number: number; // 1, 2, 3 ... per assessment
  status: AttemptStatus;
  questionOrder: Record<string, string[]>;
  optionOrders: Record<string, QuestionShuffle>;
  bankOrders: Record<string, string[]>;
  lastQuestionKey: string | null;
  startedAt: number;
  updatedAt: number;
  submittedAt: number | null;
  score: ScoreSummary | null;
}

export type CheckResult = 'correct' | 'wrong' | null;

export interface Answer {
  attemptId: string;
  questionKey: string;
  response: unknown;
  /** Whether the response counts as answered (stored so the library can show progress cheaply). */
  answered: boolean;
  /** Result of the last Check on the current response (null = not checked since last change). */
  lastCheck: CheckResult;
  /** True after a correct Check; the answer cannot change until Retry. */
  locked: boolean;
  /** True after "Show answer". */
  revealed: boolean;
  flagged: boolean;
  updatedAt: number;
}

export interface AppMeta {
  key: string;
  value: unknown;
}

export class MemoDB extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  folders!: EntityTable<Folder, 'id'>;
  assessments!: EntityTable<Assessment, 'id'>;
  parsedCache!: EntityTable<ParsedCache, 'assessmentId'>;
  attempts!: EntityTable<Attempt, 'id'>;
  answers!: Dexie.Table<Answer, [string, string]>;
  appMeta!: EntityTable<AppMeta, 'key'>;

  constructor(name = 'memo') {
    super(name);
    // Version 1 – first release.
    this.version(1).stores({
      profiles: 'id, updatedAt',
      folders: 'id, profileId',
      assessments: 'id, profileId, folderId, contentHash, updatedAt',
      parsedCache: 'assessmentId',
      attempts: 'id, assessmentId, [assessmentId+status]',
      answers: '[attemptId+questionKey], attemptId',
      appMeta: 'key'
    });
  }
}

export const db = new MemoDB();
