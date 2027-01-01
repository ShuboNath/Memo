// The backup file: every folder and assessment, without progress or scores.
// It is a .txt file holding JSON, so nothing written inside an assessment can
// be mistaken for a separator. This module only works with the file's content;
// reading and saving data stays in the storage layer.

import { isFolderColour } from './folderColours';
import { parseAssessment, type ParsedAssessment } from '../parser';
import type { Problem } from '../questionTypes/contract';
import { customOrder } from './order';

const KIND = 'memo-backup';
/** Raise only when the file layout changes; keep reading older versions. */
const VERSION = 1;
export const MAX_NAME = 120;

export interface BackupFolder {
  id: string;
  name: string;
  colour?: string;
}

export interface BackupAssessment {
  /** Only used to refer to the assessment from `order`. */
  id?: string;
  label: string;
  /** Id of a folder in this file, or null for "No folder". */
  folder: string | null;
  text: string;
  createdAt: number;
}

/** Custom orders, as assessment ids. A list the student never arranged is left out. */
export interface BackupOrder {
  all?: string[];
  /** Keyed by the folder's id in this file. */
  folders: Record<string, string[]>;
}

export interface Backup {
  /** Missing in files made before orders were included. */
  order?: BackupOrder;
  folders: BackupFolder[];
  assessments: BackupAssessment[];
}

export interface ReadyAssessment extends BackupAssessment {
  parsed: ParsedAssessment;
  problems: Problem[];
}

export interface CheckedBackup {
  order?: BackupOrder;
  folders: BackupFolder[];
  assessments: ReadyAssessment[];
  /** Names of assessments that cannot be read, so are left out. */
  unreadable: string[];
}

/** The order each arranged list is showing now. `saved` is keyed by folder id, '' for All. */
export function buildOrder(assessments: BackupAssessment[], saved: Record<string, string[]>): BackupOrder {
  const items = assessments.map((a) => ({ id: a.id!, folder: a.folder, createdAt: a.createdAt }));
  const order: BackupOrder = { folders: {} };
  for (const [key, ids] of Object.entries(saved)) {
    if (!ids.length) continue;
    const shown = customOrder(key ? items.filter((i) => i.folder === key) : items, ids).map((i) => i.id);
    if (key) order.folders[key] = shown;
    else order.all = shown;
  }
  return order;
}

/** Ignores anything in a file's order that is not a list of ids. */
function readOrder(value: any): BackupOrder {
  const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined);
  const folders = Object.entries(value?.folders ?? {}).flatMap(([k, v]) => (ids(v) ? [[k, ids(v)!]] : []));
  return { all: ids(value?.all), folders: Object.fromEntries(folders) };
}

export function writeBackup(b: Backup): string {
  return JSON.stringify({ kind: KIND, version: VERSION, ...b }, null, 2);
}

/** Keeps only the assessments that can be opened again. */
export function checkAssessments(b: Backup): CheckedBackup {
  const assessments: ReadyAssessment[] = [];
  const unreadable: string[] = [];
  for (const a of b.assessments) {
    const r = parseAssessment(a.text);
    // The stored text is kept exactly as it is; parsing only checks it.
    if (r.assessment) assessments.push({ ...a, parsed: r.assessment, problems: r.problems });
    else unreadable.push(a.label);
  }
  return { folders: b.folders, assessments, unreadable, order: b.order };
}

export type ReadError = 'not-backup' | 'newer';

export function readBackup(content: string): CheckedBackup | ReadError {
  let data: any;
  try {
    data = JSON.parse(content.replace(/^\uFEFF/, ''));
  } catch {
    return 'not-backup';
  }
  if (data?.kind !== KIND || !Number.isInteger(data.version)) return 'not-backup';
  if (data.version > VERSION) return 'newer';
  if (!Array.isArray(data.folders) || !Array.isArray(data.assessments)) return 'not-backup';

  const text = (v: unknown) => typeof v === 'string' && v.trim() !== '';
  if (!data.folders.every((f: any) => text(f?.id) && text(f?.name))) return 'not-backup';
  if (!data.assessments.every((a: any) => text(a?.label) && text(a?.text))) return 'not-backup';

  const ids = new Set(data.folders.map((f: BackupFolder) => f.id));
  return checkAssessments({
    order: readOrder(data.order),
    folders: data.folders.map((f: BackupFolder) => ({ id: f.id, name: f.name.trim(), ...(f.colour && isFolderColour(f.colour) ? { colour: f.colour } : {}) })),
    assessments: data.assessments.map((a: any) => ({
      id: typeof a.id === 'string' ? a.id : undefined,
      label: a.label.trim(),
      folder: ids.has(a.folder) ? a.folder : null,
      text: a.text,
      createdAt: Number.isFinite(a.createdAt) ? a.createdAt : Date.now()
    }))
  });
}

/* ---------------------------------------------------------------- names */

/** Names that differ only in capitals or spacing count as the same name. */
export const nameKey = (name: string) => name.normalize('NFC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();

export interface NameClash {
  /** Position in the backup's list. */
  index: number;
  original: string;
  suggestion: string;
}

/**
 * Which names in the backup are already used, by the library or by an earlier
 * entry in the same file, each with a free name to suggest.
 */
export function findClashes(incoming: string[], existing: string[]): NameClash[] {
  const used = new Set(existing.map(nameKey));
  const reserved = new Set([...used, ...incoming.map(nameKey)]);
  const clashes: NameClash[] = [];
  incoming.forEach((name, index) => {
    if (!used.has(nameKey(name))) {
      used.add(nameKey(name));
      return;
    }
    let suggestion = name;
    for (let n = 2; reserved.has(nameKey(suggestion)); n++) {
      const tail = ` (${n})`;
      suggestion = name.slice(0, MAX_NAME - tail.length) + tail;
    }
    reserved.add(nameKey(suggestion));
    clashes.push({ index, original: name, suggestion });
  });
  return clashes;
}

/** Whether `names[index]` is empty, or the same as an existing or another incoming name. */
export function nameProblem(names: string[], index: number, existing: string[]): 'empty' | 'taken' | null {
  const key = nameKey(names[index]);
  if (!key) return 'empty';
  if (existing.some((n) => nameKey(n) === key)) return 'taken';
  return names.some((n, i) => i !== index && nameKey(n) === key) ? 'taken' : null;
}
