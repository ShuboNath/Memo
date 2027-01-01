<script lang="ts">
  import Icon from './Icon.svelte';
  import { FOLDER_COLOURS, colourVar } from '../lib/folderColours';

  let { label, value, onpick }: { label: string; value: string; onpick: (c: string) => void } = $props();

  let open = $state(false);

  function pick(c: string) {
    open = false;
    onpick(c);
  }
</script>

<div class="picker">
  <button type="button" class="btn block toggle" aria-expanded={open} onclick={() => (open = !open)}>
    <span>{label}</span>
    <span class="swatch" style:background={colourVar(value)}></span>
    <Icon name="down" size={18} />
  </button>
  {#if open}
    <ul>
      {#each FOLDER_COLOURS as c, i (c)}
        <li>
          <button type="button" aria-label="{label} {i + 1}" aria-pressed={value === c} onclick={() => pick(c)}>
            <span class="swatch wide" style:background={colourVar(c)}></span>
            <span class="tick">{#if value === c}<Icon name="check" size={18} />{/if}</span>
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  .picker {
    margin-top: 12px;
  }
  .toggle {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .toggle > span:first-child {
    flex: 1;
    text-align: start;
  }
  .swatch {
    width: 28px;
    height: 20px;
    border-radius: 6px;
  }
  .swatch.wide {
    flex: 1;
  }
  ul {
    list-style: none;
    margin: 6px 0 0;
    padding: 4px;
    max-height: 190px;
    overflow: auto;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  li button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 36px;
    padding: 0 8px;
    border: 0;
    background: none;
    color: var(--text);
  }
  .tick {
    width: 18px;
  }
</style>
