<script lang="ts">
  // The window for arranging folders. Nothing is saved until OK.
  import { onMount } from 'svelte';
  import Icon from './Icon.svelte';
  import { dragSort } from '../lib/dragSort';
  import { moveId } from '../lib/order';
  import { colourVar } from '../lib/folderColours';
  import type { Folder } from '../storage/repo';
  import { t } from '../i18n/index.svelte';

  let { folders, onsave, onclose }: { folders: Folder[]; onsave: (ids: string[]) => void; onclose: () => void } = $props();

  // svelte-ignore state_referenced_locally
  let list = $state.raw([...folders]);
  let dragging = $state<string | null>(null);
  let cancel: HTMLButtonElement;

  onMount(() => cancel.focus());

  function move(id: string, to: number) {
    const ids = moveId(list.map((f) => f.id), id, to);
    list = ids.map((x) => list.find((f) => f.id === x)!);
  }

  function onkey(e: KeyboardEvent, id: string, index: number) {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    move(id, index + (e.key === 'ArrowUp' ? -1 : 1));
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="scrim" onclick={onclose} role="presentation"></div>
<div class="wrap">
  <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="arrange-title">
    <h2 id="arrange-title">{t.home.arrangeFolders}</h2>
    <ul use:dragSort={{ enabled: true, handle: '.handle', onstart: (id) => (dragging = id), onmove: move, onend: () => (dragging = null) }}>
      {#each list as f, i (f.id)}
        <li data-id={f.id} class:dragging={dragging === f.id}>
          <button type="button" class="handle" aria-label="{t.home.arrangeFolders}: {f.name}" onkeydown={(e) => onkey(e, f.id, i)}>
            <Icon name="handle" size={22} />
          </button>
          <span class="swatch" style:background={colourVar(f.colour)}></span>
          <span class="name">{f.name}</span>
        </li>
      {/each}
    </ul>
    <div class="buttons">
      <button type="button" class="btn ghost" bind:this={cancel} onclick={onclose}>{t.common.cancel}</button>
      <button type="button" class="btn primary" onclick={() => onsave(list.map((f) => f.id))}>{t.common.ok}</button>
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
  }
  h2 {
    font-size: 1.2rem;
  }
  ul {
    position: relative;
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
    max-height: 55vh;
    overflow-y: auto;
  }
  li {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 48px;
    margin-bottom: 6px;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
  }
  li.dragging {
    position: relative;
    z-index: 5;
    border-color: var(--accent);
    box-shadow: var(--shadow);
  }
  .handle {
    align-self: stretch;
    min-width: 48px;
    border: 0;
    background: none;
    color: var(--text-2);
    display: grid;
    place-items: center;
    cursor: grab;
    touch-action: none;
  }
  .swatch {
    flex: none;
    width: 16px;
    height: 16px;
    border-radius: 5px;
  }
  .name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding-inline-end: 10px;
  }
  .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 12px;
  }
</style>
