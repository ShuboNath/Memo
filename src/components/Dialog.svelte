<script lang="ts">
  import { fade, scale } from 'svelte/transition';
  import { dialogs, closeDialog } from '../lib/app.svelte';
  import { duration } from '../theme/theme';
  import ColourPicker from './ColourPicker.svelte';
  import { t } from '../i18n/index.svelte';

  let value = $state('');
  let colour = $state('');
  let inputEl: HTMLInputElement | undefined = $state();
  let firstButton: HTMLButtonElement | undefined = $state();

  $effect(() => {
    const d = dialogs.current;
    colour = d?.colour?.value ?? '';
    if (d?.input) {
      value = d.input.value;
      queueMicrotask(() => inputEl?.select());
    } else if (d) {
      queueMicrotask(() => firstButton?.focus());
    }
  });

  function submit(e: Event) {
    e.preventDefault();
    const d = dialogs.current;
    if (!d) return;
    if (d.input) {
      if (value.trim()) closeDialog(value.trim());
    } else closeDialog(true);
  }

  function onkey(e: KeyboardEvent) {
    if (e.key === 'Escape' && dialogs.current) closeDialog(null);
  }
</script>

<svelte:window onkeydown={onkey} />

{#if dialogs.current}
  {@const d = dialogs.current}
  <div class="scrim" transition:fade={{ duration: duration(150) }} onclick={() => closeDialog(null)} role="presentation"></div>
  <div class="wrap" role="presentation">
    <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dlg-title" transition:scale={{ start: 0.94, duration: duration(180) }}>
    <form onsubmit={submit}>
      <h2 id="dlg-title">{d.title}</h2>
      {#if d.message}<p class="muted">{d.message}</p>{/if}

      {#if d.input}
        <label class="field">
          <span>{d.input.label}</span>
          <input class="input" bind:this={inputEl} bind:value maxlength="120" />
        </label>
      {/if}

      {#if d.colour}
        {@const field = d.colour}
        <ColourPicker
          label={field.label}
          value={colour}
          onpick={(c) => {
            colour = c;
            field.onpick(c);
          }}
        />
      {/if}

      {#if d.choices}
        <div class="choices">
          {#each d.choices as c, i (c.value)}
            {#if i === 0}
              <button type="button" class="btn block" bind:this={firstButton} onclick={() => closeDialog(c.value)}>{c.label}</button>
            {:else}
              <button type="button" class="btn block" onclick={() => closeDialog(c.value)}>{c.label}</button>
            {/if}
          {/each}
        </div>
        <div class="buttons">
          <button type="button" class="btn ghost" onclick={() => closeDialog(null)}>{t.common.cancel}</button>
        </div>
      {:else}
        <div class="buttons">
          <button type="button" class="btn ghost" bind:this={firstButton} onclick={() => closeDialog(null)}>{d.cancel ?? t.common.cancel}</button>
          <button type="submit" class="btn {d.danger ? 'danger solid' : 'primary'}">{d.confirm}</button>
        </div>
      {/if}
    </form>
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
    padding: max(20px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right))
      max(20px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left));
    pointer-events: none;
  }
  .dialog {
    pointer-events: auto;
    width: min(420px, 100%);
    max-height: 80vh;
    max-height: 80dvh;
    overflow: auto;
    background: var(--bg);
    border-radius: 22px;
    padding: 22px;
    box-shadow: var(--shadow);
    border: 1px solid var(--border);
  }
  /* A dialog can open under a finger that is still holding (folder menu), and
     the phone would then select its text. Typing fields stay selectable. */
  .scrim,
  .dialog {
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .dialog input {
    user-select: text;
    -webkit-user-select: text;
  }
  h2 {
    font-size: 1.2rem;
    margin-bottom: 6px;
  }
  .buttons {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 18px;
    flex-wrap: wrap;
  }
  .choices {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 12px;
  }
</style>
