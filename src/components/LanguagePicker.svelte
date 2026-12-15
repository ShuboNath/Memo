<script lang="ts">
  // Language picker: each language is shown in its own name and script, so
  // people can find theirs without reading English. Changes apply on Confirm.
  import { fade, scale } from 'svelte/transition';
  import Icon from './Icon.svelte';
  import { LANGUAGES, lang, t } from '../i18n/index.svelte';
  import { changeSettings, languagePicker } from '../lib/app.svelte';
  import { duration } from '../theme/theme';

  let selected = $state(lang.code);
  let saving = $state(false);

  $effect(() => {
    if (languagePicker.open) selected = lang.code;
  });

  const close = () => (languagePicker.open = false);

  async function confirm() {
    saving = true;
    if (selected !== lang.code) await changeSettings({ language: selected });
    saving = false;
    close();
  }

  function onkey(e: KeyboardEvent) {
    if (e.key === 'Escape' && languagePicker.open) close();
  }
</script>

<svelte:window onkeydown={onkey} />

{#if languagePicker.open}
  <div class="scrim" transition:fade={{ duration: duration(150) }} onclick={close} role="presentation"></div>
  <div class="wrap" role="presentation">
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="lang-title" transition:scale={{ start: 0.95, duration: duration(180) }}>
      <h2 id="lang-title"><Icon name="globe" />{t.language.title}</h2>
      <div class="list" role="radiogroup" aria-labelledby="lang-title">
        {#each LANGUAGES as l (l.code)}
          <button
            class="row"
            role="radio"
            aria-checked={selected === l.code}
            lang={l.code}
            dir={l.dir}
            onclick={() => (selected = l.code)}
          >
            <span class="dot" aria-hidden="true">{#if selected === l.code}<Icon name="check" size={14} stroke={3} />{/if}</span>
            <span class="name">{l.native}</span>
          </button>
        {/each}
      </div>
      <div class="buttons">
        <button class="btn ghost" onclick={close} aria-label={t.common.cancel}><Icon name="close" size={20} />{t.common.cancel}</button>
        <button class="btn primary" disabled={saving} onclick={confirm}><Icon name="check" size={20} />{t.language.confirm}</button>
      </div>
    </div>
  </div>
{/if}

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
    /* Keep clear of the notch and of the phone's own navigation buttons. */
    padding: max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))
      max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    pointer-events: none;
  }
  .sheet {
    pointer-events: auto;
    width: min(420px, 100%);
    max-height: calc(100vh - 32px);
    max-height: 100%;
    min-height: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 22px;
    box-shadow: var(--shadow);
    padding: 20px 16px 16px;
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.15rem;
    padding: 0 6px 12px;
  }
  .list {
    /* The list scrolls so Cancel and Confirm always stay on screen. */
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .row {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 52px;
    padding: 8px 14px;
    border-radius: 14px;
    border: 1.5px solid var(--border);
    background: var(--bg);
    text-align: start;
    font-size: 1.1rem;
    font-weight: 600;
  }
  .row[aria-checked='true'] {
    border-color: var(--accent);
    background: var(--select-bg);
  }
  .dot {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 999px;
    border: 2px solid var(--border);
    color: var(--on-primary);
  }
  .row[aria-checked='true'] .dot {
    background: var(--accent);
    border-color: var(--accent);
  }
  .name {
    flex: 1;
  }
  .buttons {
    flex: none;
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 14px;
  }
</style>
