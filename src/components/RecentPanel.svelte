<script lang="ts">
  // The window listing the assessments opened last.
  import { onMount } from 'svelte';
  import { app, confirmDialog, dialogs } from '../lib/app.svelte';
  import { href } from '../lib/router.svelte';
  import * as repo from '../storage/repo';
  import { t, lang } from '../i18n/index.svelte';

  let { onclose }: { onclose: () => void } = $props();

  let list = $state.raw<repo.Recent[] | null>(null);
  let close: HTMLButtonElement;

  onMount(async () => {
    close.focus();
    list = await repo.listRecent(app.profile!.id);
  });

  async function clear() {
    const ok = await confirmDialog({ title: t.home.recentClearTitle, message: t.home.recentClearMsg, confirm: t.home.recentClear, danger: true });
    if (!ok) return;
    await repo.clearRecent(app.profile!.id);
    list = [];
  }

  const when = (ts: number) => new Date(ts).toLocaleString(lang.code, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
</script>

<!-- Capture: Escape on the confirmation must not close this window too. -->
<svelte:window onkeydowncapture={(e) => e.key === 'Escape' && !dialogs.current && onclose()} />

<div class="scrim" onclick={onclose} role="presentation"></div>
<div class="wrap">
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="recent-title">
    <div class="head">
      <h2 id="recent-title">{t.home.recent}</h2>
      <button type="button" class="btn small ghost" disabled={!list?.length} onclick={clear}>{t.home.recentClear}</button>
    </div>
    {#if list?.length}
      <ul>
        {#each list as r (r.assessment.id)}
          <li>
            <a href={href('a', r.assessment.id)} onclick={onclose}>
              <strong class="content-text">{r.assessment.label}</strong>
              <span class="muted">{when(r.openedAt)}</span>
            </a>
          </li>
        {/each}
      </ul>
    {:else if list}
      <p class="muted">{t.home.recentEmpty}</p>
    {/if}
    <div class="buttons">
      <button type="button" class="btn ghost" bind:this={close} onclick={onclose}>{t.common.close}</button>
    </div>
  </div>
</div>

<style>
  .scrim {
    position: fixed;
    inset: 0;
    background: rgb(5 10 20 / 55%);
    z-index: 90;
  }
  .wrap {
    position: fixed;
    inset: 0;
    z-index: 91;
    display: grid;
    place-items: center;
    padding: 20px;
    pointer-events: none;
  }
  .dialog {
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    width: min(420px, 100%);
    max-height: 80vh;
    max-height: 80dvh;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 22px;
    padding: 22px;
    box-shadow: var(--shadow);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  h2 {
    font-size: 1.2rem;
    margin: 0;
  }
  ul {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    overflow-y: auto;
    min-height: 0;
  }
  li {
    margin-bottom: 6px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
  }
  a {
    display: flex;
    flex-direction: column;
    padding: 10px 14px;
    color: inherit;
    text-decoration: none;
  }
  strong {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  span {
    font-size: 0.88rem;
  }
  .buttons {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
