<script lang="ts">
  // The window showing every folder at once, side by side and wrapping.
  import { onMount } from 'svelte';
  import FolderChip from './FolderChip.svelte';
  import Icon from './Icon.svelte';
  import type { Folder } from '../storage/repo';
  import { t } from '../i18n/index.svelte';

  let { folders, currentId, onmenu, onarrange, onclose }: { folders: Folder[]; currentId: string | null; onmenu: (f: Folder) => void; onarrange: () => void; onclose: () => void } = $props();

  let close: HTMLButtonElement;

  onMount(() => close.focus());
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="scrim" onclick={onclose} role="presentation"></div>
<div class="wrap">
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="picker-title">
    <div class="head">
      <h2 id="picker-title">{t.home.allFolders}</h2>
      <button type="button" class="icon-btn" aria-label={t.home.arrangeFolders} title={t.home.arrangeFolders} onclick={onarrange}><Icon name="more" /></button>
    </div>
    <div class="grid">
      {#each folders as f (f.id)}
        <FolderChip folder={f} current={f.id === currentId} {onmenu} onopen={onclose} />
      {/each}
    </div>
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
    width: min(420px, 100%);
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 22px;
    padding: 22px;
    box-shadow: var(--shadow);
    user-select: none;
    -webkit-user-select: none;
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
  .grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
    max-height: 55vh;
    overflow-y: auto;
  }
  .grid :global(.chip) {
    max-width: 100%;
  }
  .buttons {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
