<script lang="ts">
  import Icon from './Icon.svelte';
  import * as repo from '../storage/repo';
  import { profileId, toast, promptDialog } from '../lib/app.svelte';
  import { downloadTextFile } from '../lib/clipboard';
  import {
    writeBackup,
    readBackup,
    checkAssessments,
    buildOrder,
    findClashes,
    nameProblem,
    MAX_NAME,
    type CheckedBackup,
    type NameClash
  } from '../lib/backup';
  import { t } from '../i18n/index.svelte';

  let { onrestored }: { onrestored?: () => void } = $props();

  type Kind = 'folders' | 'assessments';

  let fileInput: HTMLInputElement | undefined = $state();
  let busy = $state(false);
  let error = $state('');
  /** A backup waiting for the student to choose new names. */
  let pending = $state.raw<CheckedBackup | null>(null);
  let clashes = $state.raw<Record<Kind, NameClash[]>>({ folders: [], assessments: [] });
  let existing = $state.raw<Record<Kind, string[]>>({ folders: [], assessments: [] });
  /** Every name that will be restored, including the ones being edited. */
  let names = $state<Record<Kind, string[]>>({ folders: [], assessments: [] });

  const fill = (text: string, values: Record<string, string | number>) =>
    text.replace(/\{(\w+)\}/g, (_, k) => String(values[k] ?? ''));

  const blocked = $derived(
    (['folders', 'assessments'] as const).some((kind) => clashes[kind].some((c) => nameProblem(names[kind], c.index, existing[kind])))
  );

  async function currentNames(): Promise<Record<Kind, string[]>> {
    const folders = await repo.listFolders(profileId());
    const library = await repo.listLibrary(profileId());
    return { folders: folders.map((f) => f.name), assessments: library.map((i) => i.assessment.label) };
  }

  async function backup() {
    if (busy) return;
    busy = true;
    error = '';
    try {
      const folders = await repo.listFolders(profileId());
      const ids = new Set(folders.map((f) => f.id));
      const all = (await repo.listLibrary(profileId())).map(({ assessment: a }) => ({
        id: a.id,
        label: a.label,
        folder: a.folderId && ids.has(a.folderId) ? a.folderId : null,
        text: a.rawText,
        createdAt: a.createdAt
      }));
      if (!all.length && !folders.length) return toast(t.backup.nothing);

      // Check before asking: every assessment must open, and the finished file must read back.
      const checked = checkAssessments({ folders: folders.map((f) => ({ id: f.id, name: f.name, colour: f.colour })), assessments: all });
      const saved: Record<string, string[]> = {};
      for (const id of [null, ...ids]) saved[id ?? ''] = await repo.getCustomOrder(profileId(), id);
      const content = writeBackup({
        folders: checked.folders,
        assessments: checked.assessments.map(({ id, label, folder, text, createdAt }) => ({ id, label, folder, text, createdAt })),
        order: buildOrder(checked.assessments, saved)
      });
      const back = readBackup(content);
      if (typeof back === 'string' || back.assessments.length !== checked.assessments.length) {
        error = t.backup.failed;
        return;
      }

      const lines = [fill(t.backup.ready, { a: checked.assessments.length, f: checked.folders.length })];
      if (checked.unreadable.length) lines.push(fill(t.backup.skipped, { names: checked.unreadable.join(', ') }));
      const d = new Date();
      const day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const name = await promptDialog({
        title: t.backup.backup,
        message: lines.join(' '),
        label: t.backup.fileName,
        value: `memo-backup-${day}`,
        confirm: t.backup.backup
      });
      if (!name) return;
      const safe = name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').replace(/\.txt$/i, '').trim() || `memo-backup-${day}`;
      downloadTextFile(`${safe}.txt`, content);
      toast(t.backup.done);
    } catch {
      error = t.backup.failed;
    } finally {
      busy = false;
    }
  }

  async function onFile() {
    const file = fileInput?.files?.[0];
    if (!file) return;
    error = '';
    pending = null;
    try {
      const result = readBackup(await file.text());
      if (result === 'not-backup') error = t.backup.notBackup;
      else if (result === 'newer') error = t.backup.newer;
      else await review(result);
    } catch {
      error = t.importer.readFailed;
    } finally {
      fileInput!.value = ''; // so the same file can be chosen again
    }
  }

  /** Restores at once when no name is taken, otherwise asks for new names first. */
  async function review(b: CheckedBackup) {
    existing = await currentNames();
    const incoming = { folders: b.folders.map((f) => f.name), assessments: b.assessments.map((a) => a.label) };
    clashes = {
      folders: findClashes(incoming.folders, existing.folders),
      assessments: findClashes(incoming.assessments, existing.assessments)
    };
    for (const kind of ['folders', 'assessments'] as const) {
      for (const c of clashes[kind]) incoming[kind][c.index] = c.suggestion;
    }
    names = incoming;
    pending = b;
    if (!clashes.folders.length && !clashes.assessments.length) await restore();
  }

  async function restore() {
    const b = pending;
    if (!b || busy) return;
    busy = true;
    try {
      // The library may have changed since the file was chosen (another tab).
      existing = await currentNames();
      const taken = (['folders', 'assessments'] as const).some((kind) =>
        names[kind].some((_, i) => nameProblem(names[kind], i, existing[kind]))
      );
      if (taken) return await review(b);

      await repo.restoreLibrary(profileId(), {
        order: b.order,
        folders: b.folders.map((f, i) => ({ id: f.id, name: names.folders[i], colour: f.colour })),
        assessments: b.assessments.map((a, i) => ({ ...a, label: names.assessments[i] }))
      });
      pending = null;
      const parts = [t.backup.restored, fill(t.backup.summary, { a: b.assessments.length, f: b.folders.length })];
      if (b.unreadable.length) parts.push(fill(t.backup.skipped, { names: b.unreadable.join(', ') }));
      toast(parts.join(' '), undefined, undefined, 8000);
      onrestored?.();
    } catch {
      error = t.backup.failed;
    } finally {
      busy = false;
    }
  }
</script>

<p class="muted">{t.backup.hint}</p>
<div class="buttons">
  <button class="btn" disabled={busy} onclick={backup}><Icon name="download" size={20} />{t.backup.backup}</button>
  <button class="btn" disabled={busy} onclick={() => fileInput?.click()}><Icon name="upload" size={20} />{t.backup.restore}</button>
</div>
<input bind:this={fileInput} type="file" accept=".txt,text/plain" onchange={onFile} hidden />

{#if error}<p class="error" role="alert">{error}</p>{/if}

{#if pending && (clashes.folders.length || clashes.assessments.length)}
  <section class="names">
    <h3>{t.backup.namesTitle}</h3>
    <p class="muted">{t.backup.namesText}</p>
    {#each ['folders', 'assessments'] as const as kind (kind)}
      {#each clashes[kind] as c (c.index)}
        {@const problem = nameProblem(names[kind], c.index, existing[kind])}
        <label class="field">
          <span class="content-text">{kind === 'folders' ? t.backup.folder : t.backup.assessment}: {c.original}</span>
          <input class="input" bind:value={names[kind][c.index]} maxlength={MAX_NAME} aria-invalid={Boolean(problem)} />
          {#if problem}<small class="error">{problem === 'empty' ? t.backup.empty : t.backup.taken}</small>{/if}
        </label>
      {/each}
    {/each}
    <div class="buttons">
      <button class="btn" disabled={busy} onclick={() => (pending = null)}>{t.common.cancel}</button>
      <button class="btn primary" disabled={busy || blocked} onclick={restore}>{t.backup.confirm}</button>
    </div>
  </section>
{/if}

<style>
  .buttons {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin-top: 12px;
  }
  .buttons .btn {
    padding: 0 10px;
  }
  .names {
    margin-top: 18px;
    border-top: 1px solid var(--border);
    padding-top: 14px;
  }
  h3 {
    font-size: 1rem;
    margin-bottom: 6px;
  }
  .error {
    color: var(--wrong);
    font-weight: 600;
    margin-top: 10px !important;
  }
</style>
