<script lang="ts">
  import { onMount } from 'svelte';
  import { slide } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import * as repo from '../storage/repo';
  import type { Assessment, Folder } from '../storage/repo';
  import { parseAssessment, fixRequest, contentHash, type ParseResult } from '../parser';
  import { getModule } from '../questionTypes/registry';
  import { app, toast } from '../lib/app.svelte';
  import { copyText } from '../lib/clipboard';
  import { go, href, route } from '../lib/router.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/index.svelte';

  let tab = $state<'paste' | 'upload'>('paste');
  let text = $state('');
  let fileName = $state('');
  let result = $state<ParseResult | null>(null);
  let label = $state('');
  let labelTouched = $state(false);
  let folderId = $state<string>('');
  let folders = $state<Folder[]>([]);
  let duplicate = $state<Assessment | null>(null);
  let saving = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  onMount(async () => {
    folders = await repo.listFolders(app.profile!.id);
    if (route.query.shared) {
      const shared = sessionStorage.getItem('memo-shared');
      sessionStorage.removeItem('memo-shared');
      if (shared) setText(shared);
    }
  });

  function setText(v: string) {
    text = v;
    clearTimeout(timer);
    timer = setTimeout(analyse, 250);
  }

  async function analyse() {
    if (!text.trim()) {
      result = null;
      duplicate = null;
      return;
    }
    const r = parseAssessment(text);
    result = r;
    if (r.assessment && !labelTouched) label = r.assessment.title;
    duplicate = r.text ? ((await repo.findDuplicate(app.profile!.id, await contentHash(r.text))) ?? null) : null;
  }

  async function pasteFromClipboard() {
    try {
      const v = await navigator.clipboard.readText();
      if (v) setText(v);
      else toast(t.importer.pasteFailed);
    } catch {
      toast(t.importer.pasteFailed);
    }
  }

  async function onFile(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (!f) return;
    try {
      fileName = f.name;
      setText(await f.text());
    } catch {
      toast(t.importer.readFailed);
    }
  }

  async function copyFix() {
    if (!result) return;
    toast((await copyText(fixRequest(result.problems))) ? t.common.copied : t.instructions.copyFailed);
  }

  async function save() {
    if (!result?.assessment || saving) return;
    saving = true;
    const a = await repo.importAssessment(
      app.profile!.id,
      result.text,
      $state.snapshot(result.assessment),
      $state.snapshot(result.problems),
      label,
      folderId || null
    );
    toast(t.importer.saved);
    go(href('a', a.id), { replace: true });
  }

  const shown = $derived(result ? result.problems.filter((p) => p.severity !== 'info') : []);
  const fatal = $derived(Boolean(result && !result.assessment));
  const fix = $derived(result ? fixRequest(result.problems) : '');
</script>

<TopBar title={t.importer.title} backTo="#/" />

<div class="page">
  <div class="segmented tabs" role="tablist">
    <button role="tab" aria-selected={tab === 'paste'} onclick={() => (tab = 'paste')}>
      {t.importer.paste}
    </button>
    <button role="tab" aria-selected={tab === 'upload'} onclick={() => (tab = 'upload')}>
      {t.importer.upload}
    </button>
  </div>

  {#if tab === 'paste'}
    <button class="btn block" onclick={pasteFromClipboard}><Icon name="clipboard" size={20} />{t.importer.pasteButton}</button>
    <textarea
      class="input paste"
      placeholder={t.importer.placeholder}
      value={text}
      oninput={(e) => setText(e.currentTarget.value)}
      spellcheck="false"
      aria-label={t.importer.paste}
    ></textarea>
  {:else}
    <label class="drop">
      <Icon name="upload" size={32} />
      <span>{fileName || t.importer.chooseFile}</span>
      <input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" onchange={onFile} />
    </label>
  {/if}

  {#if result}
    <section class="card summary" transition:slide={{ duration: duration(200) }}>
      {#if result.assessment}
        <h2>{result.assessment.title}</h2>
        <p class="muted">
          {t.importer.summary(result.assessment.sections.length, result.questionCount)}{#if result.skippedCount}<br /><span class="warn"
              >{t.importer.skipped(result.skippedCount)}</span
            >{/if}
        </p>
        <ul class="sections">
          {#each result.assessment.sections as s (s.key)}
            <li>
              <span class="dot" class:off={!s.supported}></span>
              {s.title}
              <span class="muted">({s.supported ? `${t.types[s.type] ?? getModule(s.type)?.label}, ${t.home.questions(s.questions.length)}` : t.importer.unsupported})</span>
            </li>
          {/each}
        </ul>
      {/if}

      {#if shown.length}
        <h3>{t.importer.problems}</h3>
        <ul class="problems">
          {#each shown as p, i (i)}
            <li class={p.severity}>
              <span class="sev">{t.importer.severity[p.severity]}</span>
              <span>{p.where ? `${p.where}: ` : ''}{p.message}</span>
            </li>
          {/each}
        </ul>
        {#if fix}
          <button class="btn small" onclick={copyFix}><Icon name="clipboard" size={18} />{t.importer.fixRequest}</button>
          <p class="muted hint">{t.importer.fixHint}</p>
        {/if}
      {:else if result.assessment}
        <p class="ok"><Icon name="check" size={18} />{t.importer.noProblems}</p>
      {/if}
    </section>

    {#if !fatal}
      <label class="field">
        <span>{t.importer.label}</span>
        <input
          class="input"
          bind:value={label}
          oninput={() => (labelTouched = true)}
          maxlength="120"
        />
      </label>
      {#if folders.length}
        <label class="field">
          <span>{t.importer.folder}</span>
          <select class="input" bind:value={folderId}>
            <option value="">{t.home.noFolder}</option>
            {#each folders as f (f.id)}<option value={f.id}>{f.name}</option>{/each}
          </select>
        </label>
      {/if}
      {#if duplicate}<p class="dup"><Icon name="info" size={18} />{t.importer.duplicate(duplicate.label)}</p>{/if}
      <button class="btn primary block" disabled={saving || !label.trim()} onclick={save}>{t.importer.save}</button>
    {/if}
  {/if}
</div>

<style>
  .tabs {
    margin: 16px 0;
  }
  .paste {
    margin-top: 12px;
    min-height: 200px;
    resize: vertical;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.85rem;
  }
  .drop {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 36px 16px;
    border: 2px dashed var(--border);
    border-radius: var(--radius);
    color: var(--text-2);
    font-weight: 600;
    text-align: center;
    cursor: pointer;
  }
  .drop input {
    position: absolute;
    opacity: 0;
    width: 1px;
    height: 1px;
  }
  .summary {
    margin: 16px 0;
  }
  .summary h2 {
    font-size: 1.15rem;
  }
  .summary h3 {
    font-size: 1rem;
    margin: 14px 0 6px;
  }
  .summary p {
    margin: 4px 0;
  }
  .warn {
    color: var(--wrong);
    font-weight: 600;
  }
  .sections,
  .problems {
    list-style: none;
    padding: 0;
    margin: 8px 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 99px;
    background: var(--accent);
    margin-inline-end: 6px;
    vertical-align: middle;
  }
  .dot.off {
    background: var(--text-2);
  }
  .problems li {
    display: flex;
    gap: 8px;
    font-size: 0.92rem;
    align-items: baseline;
  }
  .sev {
    flex: none;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    padding: 2px 8px;
    border-radius: 99px;
    background: var(--flag-bg);
    color: var(--flag);
  }
  .problems li.error .sev,
  .problems li.fatal .sev {
    background: var(--wrong-bg);
    color: var(--wrong);
  }
  .hint {
    font-size: 0.88rem;
  }
  .ok {
    display: flex;
    gap: 6px;
    align-items: center;
    color: var(--correct);
    font-weight: 600;
  }
  .dup {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    color: var(--flag);
    font-weight: 600;
  }
</style>
