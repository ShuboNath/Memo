<script lang="ts">
  import { fade, fly } from 'svelte/transition';
  import { duration, useSlide } from '../theme/theme';
  import { lang } from '../i18n/index.svelte';
  import { t } from '../i18n/index.svelte';
  import HelpText from '../components/HelpText.svelte';

  let { onclose }: { onclose: () => void } = $props();
  let step = $state(0);
  const cards = t.welcome.cards;
  const last = $derived(step === cards.length - 1);
</script>

<div class="scrim" transition:fade={{ duration: duration(200) }}></div>
<div class="wrap" role="dialog" aria-modal="true" aria-label={t.appName}>
  <div class="sheet" transition:fly={{ y: 40, duration: duration(260) }}>
    <img src="./icons/logo.png" alt="" width="64" height="64" />
    <div class="stack">
      {#key step}
        <div class="slide" in:fly={{ x: useSlide() ? (lang.dir === 'rtl' ? -60 : 60) : 0, duration: duration(260) }} out:fade={{ duration: duration(120) }}>
          <span class="num">{step + 1}</span>
          <h2>{cards[step].title}</h2>
          <p>{cards[step].body}</p>
          {#if last}<p class="muted small">{t.welcome.sample}</p><p class="muted small"><HelpText text={t.welcome.helpHint} /></p>{/if}
        </div>
      {/key}
    </div>
    <div class="dots" aria-hidden="true">
      {#each cards as _, i (i)}<span class:on={i === step}></span>{/each}
    </div>
    <button class="btn primary block next" onclick={() => (last ? onclose() : step++)}>{last ? t.welcome.start : t.welcome.next}</button>
  </div>
</div>

<style>
  .scrim {
    position: fixed;
    inset: 0;
    background: rgb(5 10 20 / 55%);
    z-index: 60;
  }
  .wrap {
    position: fixed;
    inset: 0;
    z-index: 61;
    display: grid;
    place-items: end center;
    padding: max(16px, env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));
  }
  .sheet {
    /* On short screens the text scrolls and the button stays on screen. */
    display: flex;
    flex-direction: column;
    align-items: center;
    max-height: 100%;
    min-height: 0;
    width: min(460px, 100%);
    background: var(--bg);
    border-radius: 28px;
    padding: 28px 22px 22px;
    text-align: center;
    box-shadow: var(--shadow);
  }
  .stack {
    display: grid;
    width: 100%;
    flex: 1 1 auto;
    min-height: min(190px, 100%);
    overflow-y: auto;
  }
  .slide {
    grid-area: 1 / 1;
  }
  .num {
    display: inline-grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 999px;
    background: var(--select-bg);
    color: var(--primary);
    font-weight: 800;
    margin: 14px 0 8px;
  }
  h2 {
    font-size: 1.35rem;
  }
  p {
    margin: 8px 0 0;
  }
  .small {
    font-size: 0.9rem;
  }
  .sheet img,
  .dots,
  .next {
    flex: none;
  }
  .dots {
    display: flex;
    justify-content: center;
    gap: 6px;
    margin: 14px 0 18px;
  }
  .dots span {
    width: 8px;
    height: 8px;
    border-radius: 99px;
    background: var(--border);
    transition:
      width 200ms var(--ease),
      background-color 200ms;
  }
  .dots span.on {
    width: 22px;
    background: var(--accent);
  }
</style>
