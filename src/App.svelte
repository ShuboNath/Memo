<script lang="ts">
  import { fade } from 'svelte/transition';
  import { app } from './lib/app.svelte';
  import { recordOpened } from './storage/repo';
  import { route } from './lib/router.svelte';
  import { updates, applyUpdate } from './pwa/update.svelte';
  import { duration } from './theme/theme';
  import { t } from './i18n/index.svelte';
  import Dialog from './components/Dialog.svelte';
  import Toast from './components/Toast.svelte';
  import LanguagePicker from './components/LanguagePicker.svelte';
  import Home from './screens/Home.svelte';
  import Import from './screens/Import.svelte';
  import Instructions from './screens/Instructions.svelte';
  import Help from './screens/Help.svelte';
  import Outline from './screens/Outline.svelte';
  import Question from './screens/Question.svelte';
  import Source from './screens/Source.svelte';
  import Results from './screens/Results.svelte';
  import Bin from './screens/Bin.svelte';
  import Settings from './screens/Settings.svelte';

  // Screens that show one assessment share the key "a/<id>" so moving between
  // its outline and questions does not re-create the whole screen.
  const p = $derived(route.path);

  // Remember each visit to an assessment, for the Recent list. Moving between
  // its own screens does not count as opening it again.
  const openId = $derived(p[0] === 'a' ? p[1] : null);
  $effect(() => {
    if (app.ready && openId) recordOpened(app.profile!.id, openId);
  });
  const screen = $derived.by(() => {
    switch (p[0]) {
      case undefined:
      case 'folder':
        return 'home';
      case 'import':
        return 'import';
      case 'instructions':
        return 'instructions';
      case 'help':
        return 'help';
      case 'bin':
        return 'bin';
      case 'settings':
        return 'settings';
      case 'a':
        if (p[2] === 'q' || p[2] === 'review') return 'question';
        if (p[2] === 'source') return 'source';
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
      {:else if screen === 'instructions'}
        <Instructions />
      {:else if screen === 'help'}
        <Help />
      {:else if screen === 'bin'}
        <Bin />
      {:else if screen === 'settings'}
        <Settings />
      {:else if screen === 'outline'}
        <Outline id={p[1]} />
      {:else if screen === 'question'}
        <Question id={p[1]} mode={p[2] === 'review' ? 'review' : 'answer'} attemptId={p[2] === 'review' ? p[3] : null} questionKey={p[2] === 'review' ? p[4] : p[3]} />
      {:else if screen === 'source'}
        <Source id={p[1]} />
      {:else if screen === 'results'}
        <Results id={p[1]} attemptId={p[3]} />
      {/if}
    </main>
  {/key}
{/if}

{#if updates.needRefresh}
  <div class="update" role="status">
    <span>{t.update.ready}</span>
    <button class="btn small primary" onclick={applyUpdate}>{t.update.reload}</button>
  </div>
{/if}

<LanguagePicker />
<Dialog />
<Toast />

<style>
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
