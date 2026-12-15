<script lang="ts">
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import { toast } from '../lib/app.svelte';
  import { copyText, shareTextFile } from '../lib/clipboard';
  import { instructionsForAi, INSTRUCTIONS_FILE_NAME as FILE_NAME } from '../lib/instructions';
  import { t, lang, languageOf } from '../i18n/index.svelte';

  // The instruction file is bundled into the app, so it is always available offline.
  // Students receive it with a line on top asking for the app's language.
  const instructions = $derived(instructionsForAi(lang.code));

  async function copy(text: string) {
    toast((await copyText(text)) ? t.common.copied : t.instructions.copyFailed);
  }

  function download() {
    const blob = new Blob([instructions], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = FILE_NAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  async function share() {
    const result = await shareTextFile(FILE_NAME, instructions);
    if (result !== 'unavailable') return;
    // No share sheet in this browser: copy instead, so the student can paste.
    toast((await copyText(instructions)) ? t.instructions.sharedByCopy : t.instructions.copyFailed, undefined, undefined, 7000);
  }
</script>

<TopBar title={t.instructions.title} backTo="#/" />

<div class="page">
  <p class="lead">{t.instructions.lead}</p>
  <p class="note">{t.instructions.languageNote(languageOf(lang.code).native)}</p>

  <ol class="steps">
    {#each t.instructions.steps as s, i (i)}
      <li><span class="n">{i + 1}</span><span>{s}</span></li>
    {/each}
  </ol>

  <div class="actions">
    <button class="btn primary block" onclick={share}><Icon name="share" size={20} />{t.instructions.share}</button>
    <div class="two">
      <button class="btn" onclick={() => copy(instructions)}><Icon name="clipboard" size={20} />{t.common.copy}</button>
      <button class="btn" onclick={download}><Icon name="download" size={20} />{t.instructions.download}</button>
    </div>
  </div>

  <section class="card prompt">
    <h2>{t.instructions.promptTitle}</h2>
    <p>“{t.instructions.prompt}”</p>
    <button class="btn small" onclick={() => copy(t.instructions.prompt)}><Icon name="clipboard" size={18} />{t.instructions.copyPrompt}</button>
  </section>

  <details class="preview">
    <summary class="btn"><Icon name="eye" size={20} />{t.instructions.preview}<span class="chev"><Icon name="next" size={18} /></span></summary>
    <pre>{instructions}</pre>
  </details>
</div>

<style>
  .lead {
    font-size: 1.05rem;
    margin: 18px 0 8px;
  }
  .note {
    margin: 0 0 12px;
    color: var(--text-2);
    font-size: 0.95rem;
  }
  .steps {
    list-style: none;
    padding: 0;
    margin: 0 0 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .steps li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .n {
    flex: none;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 99px;
    background: var(--select-bg);
    color: var(--primary);
    font-weight: 800;
  }
  .actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .two {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .prompt {
    margin-top: 20px;
  }
  .prompt h2 {
    font-size: 1rem;
  }
  .prompt p {
    margin: 8px 0 12px;
    font-style: italic;
  }
  .preview {
    margin-top: 18px;
  }
  .preview summary {
    width: 100%;
    list-style: none;
  }
  .preview summary::-webkit-details-marker {
    display: none;
  }
  .chev {
    display: flex;
    margin-inline-start: auto;
    transition: transform 200ms var(--ease);
  }
  .preview[open] .chev {
    transform: rotate(90deg);
  }
  pre {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 0.78rem;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    padding: 12px;
    max-height: 60vh;
    overflow: auto;
  }
</style>
