<script lang="ts">
  import { onMount } from 'svelte';
  import { fly } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import * as repo from '../storage/repo';
  import type { Assessment, Folder } from '../storage/repo';
  import { app, confirmDialog } from '../lib/app.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/en';

  let folders = $state<(Folder & { count: number })[]>([]);
  let assessments = $state<Assessment[]>([]);
  let loaded = $state(false);

  async function load() {
    const bin = await repo.listBin(app.profile!.id);
    folders = await Promise.all(bin.folders.map(async (f) => ({ ...f, count: await repo.countInFolder(f.id) })));
    assessments = bin.assessments;
    loaded = true;
  }
  onMount(load);

  const when = (ts: number | null) => (ts ? new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '');

  async function forever(kind: 'folder' | 'assessment', id: string) {
    const ok = await confirmDialog({ title: t.bin.deleteTitle, message: t.bin.deleteMsg, confirm: t.bin.deleteForever, danger: true });
    if (!ok) return;
    if (kind === 'folder') await repo.deleteFolderPermanently(id);
    else await repo.deleteAssessmentPermanently(id);
    await load();
  }

  async function restore(kind: 'folder' | 'assessment', id: string) {
    if (kind === 'folder') await repo.restoreFolder(id);
    else await repo.restoreAssessment(id);
    await load();
  }

  async function empty() {
    const ok = await confirmDialog({ title: t.bin.emptyTitle, message: t.bin.emptyMsg, confirm: t.bin.emptyBin, danger: true });
    if (!ok) return;
    await repo.emptyBin(app.profile!.id);
    await load();
  }
</script>

<TopBar title={t.bin.title} backTo="#/" />

<div class="page">
  {#if loaded && !folders.length && !assessments.length}
    <div class="empty">
      <Icon name="trash" size={48} stroke={1.5} />
      <p class="muted">{t.bin.empty}</p>
    </div>
  {:else if loaded}
    <ul class="list">
      {#each folders as f (f.id)}
        <li out:fly={{ x: -40, duration: duration(180) }}>
          <Icon name="folder" />
          <div class="grow">
            <strong>{f.name}</strong>
            <span class="muted small">{t.bin.folder(f.count)} · {t.bin.deleted(when(f.deletedAt))}</span>
          </div>
          <button class="icon-btn" aria-label="{t.common.restore}: {f.name}" onclick={() => restore('folder', f.id)}><Icon name="restore" /></button>
          <button class="icon-btn del" aria-label="{t.bin.deleteForever}: {f.name}" onclick={() => forever('folder', f.id)}><Icon name="trash" /></button>
        </li>
      {/each}
      {#each assessments as a (a.id)}
        <li out:fly={{ x: -40, duration: duration(180) }}>
          <Icon name="book" />
          <div class="grow">
            <strong>{a.label}</strong>
            <span class="muted small">{t.home.questions(a.questionCount)} · {t.bin.deleted(when(a.deletedAt))}</span>
          </div>
          <button class="icon-btn" aria-label="{t.common.restore}: {a.label}" onclick={() => restore('assessment', a.id)}><Icon name="restore" /></button>
          <button class="icon-btn del" aria-label="{t.bin.deleteForever}: {a.label}" onclick={() => forever('assessment', a.id)}><Icon name="trash" /></button>
        </li>
      {/each}
    </ul>
    <button class="btn danger block" onclick={empty}>{t.bin.emptyBin}</button>
  {/if}
</div>

<style>
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 60px 0;
    color: var(--text-2);
  }
  .list {
    list-style: none;
    padding: 0;
    margin: 16px 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .list li {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 6px 10px 14px;
    border-radius: var(--radius);
    background: var(--surface);
    border: 1px solid var(--border);
  }
  .grow {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .grow strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .small {
    font-size: 0.85rem;
  }
  .del {
    color: var(--wrong);
  }
</style>
