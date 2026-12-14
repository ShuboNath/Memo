<script lang="ts">
  import { fly } from 'svelte/transition';
  import { toasts, dismissToast } from '../lib/app.svelte';
  import { duration } from '../theme/theme';
</script>

<div class="holder" aria-live="polite">
  {#if toasts.current}
    {#key toasts.current.id}
      <div class="toast" role="status" transition:fly={{ y: 24, duration: duration(200) }}>
        <span>{toasts.current.message}</span>
        {#if toasts.current.action}
          <button
            class="act"
            onclick={() => {
              toasts.current?.onAction?.();
              dismissToast();
            }}>{toasts.current.action}</button
          >
        {/if}
      </div>
    {/key}
  {/if}
</div>

<style>
  .holder {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(92px + env(safe-area-inset-bottom));
    display: flex;
    justify-content: center;
    z-index: 80;
    pointer-events: none;
    padding: 0 16px;
  }
  .toast {
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 16px;
    max-width: 520px;
    padding: 12px 12px 12px 18px;
    border-radius: 14px;
    background: var(--text);
    color: var(--bg);
    box-shadow: var(--shadow);
    font-weight: 500;
  }
  .act {
    border: none;
    background: transparent;
    color: var(--highlight);
    font-weight: 700;
    min-height: 40px;
    padding: 0 10px;
  }
  :global([data-theme='light']) .act {
    color: #7db2ff;
  }
  :global([data-theme='dark']) .act {
    color: #013ea7;
  }
</style>
