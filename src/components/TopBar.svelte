<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import { back } from '../lib/router.svelte';
  import { t } from '../i18n/en';

  let {
    title,
    backTo,
    actions
  }: { title: string; backTo?: string; actions?: Snippet } = $props();
</script>

<header class="bar">
  <div class="inner">
    {#if backTo !== undefined}
      <button class="icon-btn" onclick={() => back(backTo)} aria-label={t.common.back}>
        <Icon name="back" />
      </button>
    {/if}
    <h1>{title}</h1>
    <div class="actions">
      {@render actions?.()}
    </div>
  </div>
</header>

<style>
  .bar {
    position: sticky;
    top: 0;
    z-index: 20;
    background: color-mix(in srgb, var(--bg) 88%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
    padding-top: env(safe-area-inset-top);
  }
  .inner {
    max-width: var(--max);
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 4px;
    min-height: 60px;
    padding: 0 8px;
  }
  h1 {
    flex: 1;
    font-size: 1.15rem;
    font-weight: 700;
    padding: 0 8px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
  .actions {
    display: flex;
    align-items: center;
  }
</style>
