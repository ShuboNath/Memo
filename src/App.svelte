<script lang="ts">
  import { untrack } from 'svelte';
  import { fade } from 'svelte/transition';
  import { app } from './lib/app.svelte';
  import { detect, pasteFromAi, stopWaiting, checkOnReturn } from './lib/detect.svelte';
  import Icon from './components/Icon.svelte';
  import { route } from './lib/router.svelte';
  import { updates, applyUpdate } from './pwa/update.svelte';
  import { duration } from './theme/theme';
  import { t } from './i18n/en';
  import Dialog from './components/Dialog.svelte';
  import Toast from './components/Toast.svelte';
  import Home from './screens/Home.svelte';
  import Import from './screens/Import.svelte';
  import Create from './screens/Create.svelte';
  import Instructions from './screens/Instructions.svelte';
  import Outline from './screens/Outline.svelte';
  import Question from './screens/Question.svelte';
  import Results from './screens/Results.svelte';
  import Bin from './screens/Bin.svelte';
  import Settings from './screens/Settings.svelte';

  // Screens that show one assessment share the key "a/<id>" so moving between
  // its outline and questions does not re-create the whole screen.
  const p = $derived(route.path);

  // Check the clipboard once the app has started (navigation alone must not re-check).
  $effect(() => {
    if (app.ready) untrack(() => checkOnReturn());
  });
  const screen = $derived.by(() => {
    switch (p[0]) {
      case undefined:
      case 'folder':
        return 'home';
      case 'import':
        return 'import';
      case 'create':
        return 'create';
      case 'instructions':
        return 'instructions';
      case 'bin':
        return 'bin';
      case 'settings':
        return 'settings';
      case 'a':
        if (p[2] === 'q' || p[2] === 'review') return 'question';
        if (p[2] === 'results') return 'results';
        return 'outline';
      default:
        return 'home';
    }
  });
</script>

{#if app.ready}
  {#key screen}
    <main in:fade={{ duration: duration(160) }}>
      {#if screen === 'home'}
        <Home folderId={p[0] === 'folder' ? p[1] : null} />
      {:else if screen === 'import'}
        <Import />
      {:else if screen === 'create'}
        <Create />
      {:else if screen === 'instructions'}
        <Instructions />
      {:else if screen === 'bin'}
        <Bin />
      {:else if screen === 'settings'}
        <Settings />
      {:else if screen === 'outline'}
        <Outline id={p[1]} />
      {:else if screen === 'question'}
        <Question id={p[1]} mode={p[2] === 'review' ? 'review' : 'answer'} attemptId={p[2] === 'review' ? p[3] : null} questionKey={p[2] === 'review' ? p[4] : p[3]} />
      {:else if screen === 'results'}
        <Results id={p[1]} attemptId={p[3]} />
      {/if}
    </main>
  {/key}
{/if}

{#if detect.showBanner && app.ready && screen !== 'import' && screen !== 'create'}
  <div class="return" role="status">
    <span>{t.detect.banner}</span>
    <button class="btn small primary" onclick={pasteFromAi}><Icon name="clipboard" size={18} />{t.detect.paste}</button>
    <button class="icon-btn" aria-label={t.detect.dismiss} onclick={stopWaiting}><Icon name="close" size={20} /></button>
  </div>
{/if}

{#if updates.needRefresh}
  <div class="update" role="status">
    <span>{t.update.ready}</span>
    <button class="btn small primary" onclick={applyUpdate}>{t.update.reload}</button>
  </div>
{/if}

<Dialog />
<Toast />

<style>
  .return {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    top: calc(68px + env(safe-area-inset-top));
    z-index: 30;
    width: min(calc(100% - 24px), 616px);
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 6px 10px 16px;
    border-radius: 16px;
    background: var(--surface);
    border: 1.5px solid var(--accent);
    box-shadow: var(--shadow);
    font-weight: 600;
    font-size: 0.95rem;
  }
  .return span {
    flex: 1;
  }
  .update {
    position: fixed;
    top: calc(8px + env(safe-area-inset-top));
    left: 50%;
    transform: translateX(-50%);
    z-index: 85;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 8px 16px;
    border-radius: 999px;
    background: var(--surface);
    border: 1px solid var(--border);
    box-shadow: var(--shadow);
    font-weight: 600;
    width: max-content;
    max-width: calc(100% - 24px);
  }
</style>
