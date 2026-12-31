<script lang="ts">
  import { onMount } from 'svelte';
  import { flip } from 'svelte/animate';
  import { fly } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import ProgressRing from '../components/ProgressRing.svelte';
  import Welcome from './Welcome.svelte';
  import { dragSort } from '../lib/dragSort';
  import { customOrder, moveId } from '../lib/order';
  import * as repo from '../storage/repo';
  import type { Folder, LibraryItem } from '../storage/repo';
  import { app, toast, promptDialog, confirmDialog, chooseDialog, languagePicker } from '../lib/app.svelte';
  import { go, href } from '../lib/router.svelte';
  import { install, promptInstall } from '../pwa/install.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/index.svelte';

  let { folderId }: { folderId: string | null } = $props();

  let items = $state<LibraryItem[]>([]);
  let folders = $state<Folder[]>([]);
  let loaded = $state(false);
  let query = $state('');
  type Sort = 'newest' | 'name' | 'custom';
  let sort = $state<Sort>((localStorage.getItem('memo-sort') as Sort) ?? 'newest');
  /** Saved custom order of each list, keyed by folder id ('' for All). */
  let orders = $state<Record<string, string[]>>({});
  let dragging = $state<string | null>(null);
  let showWelcome = $state(false);
  let installDismissed = $state(true);

  const folder = $derived(folders.find((f) => f.id === folderId) ?? null);

  const visible = $derived.by(() => {
    const q = query.trim().toLowerCase();
    let list = items.filter((i) => (folderId ? i.assessment.folderId === folderId : true));
    if (q) list = list.filter((i) => i.assessment.label.toLowerCase().includes(q));
    if (sort === 'custom') {
      const byId = new Map(list.map((i) => [i.assessment.id, i]));
      return customOrder(list.map((i) => i.assessment), orders[folderId ?? ''] ?? []).map((a) => byId.get(a.id)!);
    }
    return list.sort((a, b) =>
      sort === 'name' ? a.assessment.label.localeCompare(b.assessment.label) : b.assessment.createdAt - a.assessment.createdAt
    );
  });

  // A search shows only part of a list, so it cannot be rearranged then.
  const sortable = $derived(sort === 'custom' && !query.trim() && visible.length > 1);

  function move(id: string, to: number) {
    orders[folderId ?? ''] = moveId(visible.map((i) => i.assessment.id), id, to);
  }

  function saveOrder() {
    dragging = null;
    repo.saveCustomOrder(app.profile!.id, folderId, visible.map((i) => i.assessment.id));
  }

  /** Alt + arrow keys move an item, for keyboards. */
  function onkey(e: KeyboardEvent, id: string, index: number) {
    if (!sortable || !e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    move(id, index + (e.key === 'ArrowUp' ? -1 : 1));
    saveOrder();
  }

  async function load() {
    const pid = app.profile!.id;
    const [library, found] = await Promise.all([repo.listLibrary(pid), repo.listFolders(pid)]);
    const ids = [null, ...found.map((f) => f.id)];
    const saved = await Promise.all(ids.map((id) => repo.getCustomOrder(pid, id)));
    orders = Object.fromEntries(ids.map((id, i) => [id ?? '', saved[i]]));
    [items, folders] = [library, found];
    loaded = true;
  }

  onMount(async () => {
    await load();
    showWelcome = !(await repo.getMeta('welcomeSeen', false));
    installDismissed = await repo.getMeta('installDismissed', false);
  });

  $effect(() => {
    localStorage.setItem('memo-sort', sort);
  });

  async function closeWelcome() {
    showWelcome = false;
    await repo.setMeta('welcomeSeen', true);
  }

  async function newFolder() {
    const name = await promptDialog({ title: t.home.newFolder, label: t.home.folderName, confirm: t.common.save });
    if (!name) return;
    const f = await repo.createFolder(app.profile!.id, name);
    await load();
    go(href('folder', f.id));
  }

  async function renameFolder() {
    if (!folder) return;
    const name = await promptDialog({ title: t.home.renameFolder, label: t.home.folderName, value: folder.name, confirm: t.common.save });
    if (name) {
      await repo.renameFolder(folder.id, name);
      await load();
    }
  }

  async function deleteFolder() {
    if (!folder) return;
    const f = folder;
    const n = items.filter((i) => i.assessment.folderId === f.id).length;
    const ok = await confirmDialog({ title: t.home.deleteFolder, message: t.home.deleteFolderMsg(n), confirm: t.common.delete, danger: true });
    if (!ok) return;
    await repo.moveFolderToBin(f.id);
    go('#/', { replace: true });
    await load();
    toast(t.home.movedToBin, t.common.undo, async () => {
      await repo.restoreFolder(f.id);
      await load();
    });
  }

  async function itemMenu(item: LibraryItem) {
    const choice = await chooseDialog({
      title: item.assessment.label,
      choices: [
        { label: t.common.rename, value: 'rename' },
        { label: t.home.moveTo, value: 'move' },
        { label: t.common.delete, value: 'delete' }
      ]
    });
    if (choice === 'rename') {
      const label = await promptDialog({ title: t.home.renameAssessment, label: t.home.label, value: item.assessment.label, confirm: t.common.save });
      if (label) await repo.renameAssessment(item.assessment.id, label);
    } else if (choice === 'move') {
      const target = await chooseDialog({
        title: t.home.moveTo,
        choices: [{ label: t.home.noFolder, value: '__none' }, ...folders.map((f) => ({ label: f.name, value: f.id }))]
      });
      if (target) await repo.moveAssessment(item.assessment.id, target === '__none' ? null : target);
    } else if (choice === 'delete') {
      const id = item.assessment.id;
      await repo.moveAssessmentToBin(id);
      toast(t.home.movedToBin, t.common.undo, async () => {
        await repo.restoreAssessment(id);
        await load();
      });
    }
    await load();
  }

  function meta(i: LibraryItem): string {
    const n = i.assessment.questionCount;
    if (i.answered !== null) return t.home.inProgress(i.answered, n);
    if (i.lastScore) return t.home.lastScore(i.lastScore.correct, i.lastScore.total);
    return t.home.notStarted;
  }

  function ring(i: LibraryItem): number {
    if (i.answered !== null) return i.answered / Math.max(1, i.assessment.questionCount);
    if (i.lastScore) return i.lastScore.correct / Math.max(1, i.lastScore.total);
    return 0;
  }

  async function dismissInstall() {
    installDismissed = true;
    await repo.setMeta('installDismissed', true);
  }
</script>

<TopBar title={folder ? folder.name : t.appName}>
  {#snippet actions()}
    <button class="icon-btn" aria-label={t.language.button} title={t.language.button} onclick={() => (languagePicker.open = true)}><Icon name="globe" /></button>
    <a class="icon-btn" href={href('help')} aria-label={t.help.button} title={t.help.button}><Icon name="help" /></a>
    <a class="icon-btn" href={href('bin')} aria-label={t.home.bin}><Icon name="trash" /></a>
    <a class="icon-btn" href={href('settings')} aria-label={t.home.settings}><Icon name="settings" /></a>
  {/snippet}
</TopBar>

<div class="page">
  {#if !installDismissed && !install.installed && (install.canPrompt || install.isIos)}
    <div class="card install" transition:fly={{ y: -8, duration: duration(200) }}>
      <img src="./icons/logo.png" alt="" width="40" height="40" />
      <div class="grow">
        <strong>{t.home.install}</strong>
        <p class="muted">{install.isIos ? t.settings.iosInstall : t.home.installHint}</p>
      </div>
      <div class="install-actions">
        {#if install.canPrompt}<button class="btn small primary" onclick={promptInstall}>{t.settings.install}</button>{/if}
        <button class="icon-btn" aria-label={t.common.close} onclick={dismissInstall}><Icon name="close" size={20} /></button>
      </div>
    </div>
  {/if}

  <div class="search">
    <Icon name="search" size={20} />
    <input class="input" type="search" placeholder={t.home.search} bind:value={query} aria-label={t.home.search} />
  </div>

  <div class="folders" role="toolbar" aria-label={t.a11y.folders}>
    <a class="chip" href="#/" aria-current={!folderId ? 'page' : undefined}>{t.home.all}</a>
    {#each folders as f (f.id)}
      <a class="chip" href={href('folder', f.id)} aria-current={folderId === f.id ? 'page' : undefined}><Icon name="folder" size={16} />{f.name}</a>
    {/each}
    <button class="chip add" onclick={newFolder} aria-label={t.home.newFolder}><Icon name="plus" size={18} /></button>
  </div>

  <div class="row">
    {#if folder}
      <div class="folder-actions">
        <button class="btn small ghost" onclick={renameFolder}><Icon name="edit" size={18} />{t.common.rename}</button>
        <button class="btn small ghost" onclick={deleteFolder}><Icon name="trash" size={18} />{t.common.delete}</button>
      </div>
    {:else}
      <h2 class="section-title">{t.home.title}</h2>
    {/if}
    <div class="segmented sort" role="group" aria-label={t.a11y.sort}>
      <button aria-pressed={sort === 'newest'} onclick={() => (sort = 'newest')}>{t.home.sortNewest}</button>
      <button aria-pressed={sort === 'name'} onclick={() => (sort = 'name')}>{t.home.sortName}</button>
      <button aria-pressed={sort === 'custom'} onclick={() => (sort = 'custom')}>{t.home.sortCustom}</button>
    </div>
  </div>

  {#if loaded && visible.length === 0}
    <div class="empty">
      <img src="./icons/logo.png" alt="" width="72" height="72" />
      <h3>{query ? t.home.emptySearch : t.home.empty}</h3>
      {#if !query}
        <p class="muted">{t.home.emptyHint}</p>
        <a class="btn" href={href('instructions')}><Icon name="book" size={20} />{t.home.instructions}</a>
      {/if}
    </div>
  {/if}

  {#if sortable}<p class="muted drag-hint">{t.home.dragHint}</p>{/if}

  <ul class="list" class:sortable use:dragSort={{ enabled: sortable, onstart: (id) => (dragging = id), onmove: move, onend: saveOrder }}>
    {#each visible as item, index (item.assessment.id)}
      <li
        data-id={item.assessment.id}
        class:dragging={dragging === item.assessment.id}
        animate:flip={{ duration: dragging === item.assessment.id ? 0 : duration(220) }}
        out:fly={{ x: -40, duration: duration(180) }}
      >
        <a class="item" draggable="false" href={href('a', item.assessment.id)} onkeydown={(e) => onkey(e, item.assessment.id, index)}>
          <ProgressRing value={ring(item)} colour={item.answered === null && item.lastScore ? 'var(--correct)' : 'var(--accent)'} />
          <div class="grow">
            <strong class="content-text">{item.assessment.label}</strong>
            <span class="muted small">{t.home.questions(item.assessment.questionCount)}</span>
            <span class="muted small">{meta(item)}</span>
          </div>
        </a>
        <button class="icon-btn" aria-label="{t.common.more}: {item.assessment.label}" onclick={() => itemMenu(item)}><Icon name="more" /></button>
      </li>
    {/each}
  </ul>
</div>

<a class="fab btn primary" href={href('import')}><Icon name="plus" />{t.home.import}</a>

{#if showWelcome}
  <Welcome onclose={closeWelcome} />
{/if}

<style>
  .install {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-top: 14px;
  }
  .install p {
    margin: 2px 0 0;
    font-size: 0.9rem;
  }
  .install-actions {
    display: flex;
    align-items: center;
  }
  .grow {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .search {
    position: relative;
    margin-top: 14px;
    color: var(--text-2);
  }
  .search :global(svg) {
    position: absolute;
    inset-inline-start: 14px;
    top: 14px;
  }
  .search input {
    padding-inline-start: 44px;
    border-radius: 999px;
    background: var(--surface);
  }
  .folders {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 14px 0 4px;
    scrollbar-width: none;
  }
  .folders a {
    text-decoration: none;
    color: inherit;
  }
  .chip.add {
    padding: 0 10px;
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 12px 0 8px;
  }
  .section-title {
    font-size: 1.05rem;
  }
  .folder-actions {
    display: flex;
    gap: 4px;
    margin-inline-start: -12px;
  }
  .row {
    flex-wrap: wrap;
  }
  .sort {
    min-width: 230px;
    margin-inline-start: auto;
  }
  .drag-hint {
    margin: 0 4px 8px;
    font-size: 0.88rem;
  }
  .list {
    position: relative;
  }
  .sortable li {
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .list li.dragging {
    position: relative;
    z-index: 5;
    border-color: var(--accent);
    box-shadow: var(--shadow);
    cursor: grabbing;
  }
  .sort button {
    min-height: 34px;
    font-size: 0.88rem;
  }
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .list li {
    display: flex;
    align-items: center;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding-inline-end: 4px;
  }
  .item {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 4px 14px 14px;
    color: inherit;
    text-decoration: none;
    border-radius: var(--radius);
  }
  .item strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .small {
    font-size: 0.88rem;
  }
  .empty {
    text-align: center;
    padding: 40px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }
  .empty p {
    margin: 0 0 8px;
    max-width: 340px;
  }
  .empty a {
    text-decoration: none;
  }
  .fab {
    position: fixed;
    inset-inline-end: max(16px, calc((100vw - var(--max)) / 2 + 16px));
    bottom: calc(20px + env(safe-area-inset-bottom));
    min-height: 56px;
    padding: 0 22px 0 18px;
    box-shadow: var(--shadow);
    text-decoration: none;
    z-index: 10;
  }
</style>
