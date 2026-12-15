<script lang="ts">
  import { slide } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import { AI_APPS, buildMessage, markAwaiting, type AiApp } from '../lib/handoff';
  import { copyText } from '../lib/clipboard';
  import { pasteFromAi } from '../lib/detect.svelte';
  import { toast } from '../lib/app.svelte';
  import { href } from '../lib/router.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/en';

  let wishes = $state('');
  let chosen = $state<AiApp | null>(null);
  let copied = $state(true);
  let message = $state('');

  const site = (url: string) => new URL(url).hostname.replace(/^www\./, '');

  async function start(ai: AiApp) {
    message = buildMessage(wishes);
    copied = await copyText(message);
    chosen = ai;
    markAwaiting();
    if (!copied) toast(t.create.copyFailed, undefined, undefined, 7000);
    // Open the AI straight away. If the browser blocks it, the "Open" button below still works.
    if (copied && ai.url) {
      const w = window.open(ai.url, '_blank');
      if (w) w.opener = null;
    }
  }

  async function copyAgain() {
    copied = await copyText(message);
    toast(copied ? t.common.copied : t.create.copyFailed);
  }
</script>

<TopBar title={t.create.title} backTo="#/" />

<div class="page">
  <p class="lead">{t.create.lead}</p>

  <label class="field">
    <span>{t.create.wishes}</span>
    <input class="input" bind:value={wishes} placeholder={t.create.wishesPlaceholder} maxlength="300" />
  </label>

  <ul class="apps">
    {#each AI_APPS as ai (ai.id)}
      <li>
        <button class="app" class:on={chosen?.id === ai.id} onclick={() => start(ai)}>
          <span class="badge" aria-hidden="true">{ai.url ? ai.name.slice(0, 1) : '+'}</span>
          <span class="txt">
            <strong>{ai.name}</strong>
            <span class="muted">{ai.url ? t.create.opens(site(ai.url)) : t.create.copyOnly}</span>
          </span>
          <Icon name="next" size={20} />
        </button>
      </li>
    {/each}
  </ul>

  {#if chosen}
    <section class="card next" transition:slide={{ duration: duration(220) }}>
      <h2>{chosen.url ? t.create.copiedTitle(chosen.name) : t.create.copiedTitleOther}</h2>
      <ol>
        {#each t.create.steps as s, i (i)}<li>{s}</li>{/each}
      </ol>
      <p class="muted small">{t.create.shareHint}</p>

      {#if !copied}
        <textarea class="input msg" readonly value={message} onfocus={(e) => e.currentTarget.select()}></textarea>
      {/if}

      <div class="actions">
        <button class="btn primary block" onclick={pasteFromAi}><Icon name="clipboard" size={20} />{t.create.paste}</button>
        {#if chosen.url}
          <a class="btn block" href={chosen.url} target="_blank" rel="noopener noreferrer"
            ><Icon name="share" size={20} />{t.create.openAgain(chosen.name)}</a
          >
        {/if}
        <button class="btn ghost block" onclick={copyAgain}>{t.create.copyAgain}</button>
      </div>
    </section>
  {/if}

  <p class="more">
    {t.create.haveOne} <a href={href('import')}>{t.create.importIt}</a><br />
    {t.create.manual} <a href={href('instructions')}>{t.create.manualLink}</a>
  </p>
</div>

<style>
  .lead {
    font-size: 1.05rem;
    margin: 18px 0 4px;
  }
  .apps {
    list-style: none;
    padding: 0;
    margin: 8px 0 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .app {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 64px;
    padding: 10px 14px;
    border-radius: var(--radius);
    border: 1.5px solid var(--border);
    background: var(--surface);
    text-align: left;
    transition:
      transform 120ms var(--ease),
      border-color 150ms;
  }
  .app:active {
    transform: scale(0.98);
  }
  .app.on {
    border-color: var(--accent);
    background: var(--select-bg);
  }
  .badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 800;
    font-size: 1.1rem;
  }
  .txt {
    flex: 1;
    display: flex;
    flex-direction: column;
  }
  .txt .muted {
    font-size: 0.88rem;
  }
  .next {
    margin-top: 16px;
  }
  .next h2 {
    font-size: 1.05rem;
  }
  .next ol {
    margin: 10px 0;
    padding-left: 22px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .small {
    font-size: 0.88rem;
    margin: 0 0 12px;
  }
  .msg {
    min-height: 120px;
    font-size: 0.8rem;
    margin-bottom: 12px;
  }
  .actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .actions a {
    text-decoration: none;
  }
  .more {
    margin-top: 24px;
    color: var(--text-2);
    line-height: 2;
  }
</style>
