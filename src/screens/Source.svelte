<script lang="ts" module>
  // Unsaved edits are kept while the app stays open, so leaving the screen
  // by accident (for example with the phone's Back button) does not lose them.
  const drafts = new Map<string, string>();
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import * as repo from '../storage/repo';
  import { parseAssessment } from '../parser';
  import { session, review, openAssessment, flushSaves } from '../lib/session.svelte';
  import { profileId, toast, confirmDialog, chooseDialog } from '../lib/app.svelte';
  import { copyText, shareTextFile, downloadTextFile } from '../lib/clipboard';
  import { go, href } from '../lib/router.svelte';
  import { t } from '../i18n/index.svelte';

  let { id }: { id: string } = $props();
  let draft = $state<string | null>(null);
  let saving = $state(false);

  $effect(() => {
    const target = id;
    untrack(() => {
      draft = drafts.get(target) ?? null;
      openAssessment(target);
    });
  });

  const assessment = $derived(session.id === id && !session.loading ? session.assessment : null);
  const result = $derived(draft === null ? null : parseAssessment(draft));
  const problems = $derived(result?.problems.filter((p) => p.severity !== 'info') ?? []);
  const fileName = $derived(`${assessment?.label.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim() || 'assessment'}.txt`);

  function setDraft(v: string | null) {
    draft = v;
    if (v === null) drafts.delete(id);
    else drafts.set(id, v);
  }

  async function copy() {
    toast((await copyText(assessment!.rawText)) ? t.common.copied : t.source.copyFailed);
  }

  async function share() {
    const text = assessment!.rawText;
    if ((await shareTextFile(fileName, text)) !== 'unavailable') return;
    toast((await copyText(text)) ? t.source.copiedToShare : t.source.copyFailed, undefined, undefined, 7000);
  }

  async function save() {
    const a = assessment;
    const r = result;
    if (!a || !r?.assessment || saving) return;
    saving = true;
    try {
      if (r.text === a.rawText) return setDraft(null);
      if (r.problems.some((p) => p.severity === 'error')) {
        const ok = await confirmDialog({ title: t.source.errorsTitle, message: t.source.errorsMsg, confirm: t.common.save });
        if (!ok) return;
      }
      await flushSaves();
      const parsed = $state.snapshot(r.assessment);
      const found = $state.snapshot(r.problems);
      let choice: string | null = 'replace';
      if (session.attempt || session.history.length) {
        choice = await chooseDialog({
          title: t.source.saveTitle,
          choices: [
            { label: t.source.saveCopy, value: 'copy' },
            { label: t.source.replace, value: 'replace' }
          ]
        });
      }
      if (!choice) return;

      let target = a.id;
      if (choice === 'copy') {
        const label = `${a.label} (${t.source.copyName})`;
        target = (await repo.importAssessment(profileId(), r.text, parsed, found, label, a.folderId)).id;
      } else {
        await repo.replaceAssessmentText(a.id, r.text, parsed, found);
        review.attempt = null;
        await openAssessment(a.id, true);
      }
      setDraft(null);
      toast(t.source.saved);
      go(href('a', target), { replace: true });
    } finally {
      saving = false;
    }
  }
</script>

<TopBar title={t.source.title} backTo={href('a', id)} />

<div class="page">
  {#if session.notFound}
    <p class="muted center">{t.outline.notFound}</p>
  {:else if assessment}
    {#if draft === null}
      <div class="actions">
        <button class="btn" onclick={() => setDraft(assessment.rawText)}><Icon name="edit" size={20} />{t.source.edit}</button>
        <button class="btn" onclick={share}><Icon name="share" size={20} />{t.source.share}</button>
        <button class="btn" onclick={() => downloadTextFile(fileName, assessment.rawText)}><Icon name="download" size={20} />{t.source.download}</button>
        <button class="btn" onclick={copy}><Icon name="clipboard" size={20} />{t.common.copy}</button>
      </div>
      <pre class="text">{assessment.rawText}</pre>
    {:else}
      <div class="actions">
        <button class="btn" onclick={() => setDraft(null)}>{t.common.cancel}</button>
        <button class="btn primary" disabled={saving || !result?.assessment} onclick={save}>{t.common.save}</button>
      </div>
      <p class="muted">{t.source.hint}</p>
      {#if problems.length}
        <h2>{t.importer.problems}</h2>
        <ul class="problems">
          {#each problems as p, i (i)}
            <li><strong>{t.importer.severity[p.severity]}:</strong> {p.where ? `${p.where}: ` : ''}{p.message}</li>
          {/each}
        </ul>
      {/if}
      <textarea
        class="input text editor"
        value={draft}
        oninput={(e) => setDraft(e.currentTarget.value)}
        spellcheck="false"
        aria-label={t.source.title}
      ></textarea>
    {/if}
  {/if}
</div>

<style>
  .center {
    text-align: center;
    margin-top: 40px;
  }
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
    margin: 16px 0;
  }
  .actions .btn {
    padding: 0 10px;
  }
  h2 {
    font-size: 1rem;
  }
  .problems {
    padding-inline-start: 20px;
    color: var(--wrong);
    font-size: 0.92rem;
    max-height: 30vh;
    overflow: auto;
  }
  .text {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    unicode-bidi: plaintext;
    text-align: start;
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.85rem;
  }
  pre.text {
    margin: 0;
    padding: 12px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
  }
  .editor {
    min-height: 60vh;
    resize: vertical;
  }
</style>
