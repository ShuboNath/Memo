<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { FillQuestion, FillResponse, FillSettings } from './logic';
  import { bankText } from '../common';
  import { matchesAny } from '../../engine/normalise';
  import { autoGrow, oneLine, doneOnEnter } from '../../lib/autoGrow';
  import { t } from '../../i18n/index.svelte';

  let { question, section, sectionShuffle, response, locked, showCorrect, onchange }: ViewProps<FillQuestion, FillResponse> = $props();

  const settings = $derived(section.settings as unknown as FillSettings);
  const bankMode = $derived(settings.mode === 'BANK');
  const words = $derived(
    (sectionShuffle.length ? sectionShuffle : settings.bank.map((w) => w.key)).map((k) => settings.bank.find((w) => w.key === k)!).filter(Boolean)
  );
  const current = $derived<FillResponse>(response ?? {});
  let active = $state<string | null>(null);

  $effect(() => {
    // Select the first empty blank so a tap on a word fills it.
    if (bankMode && !locked && (!active || !question.blanks.some((b) => b.key === active))) {
      active = question.blanks.find((b) => !current[b.key])?.key ?? question.blanks[0]?.key ?? null;
    }
  });

  const blankOf = (key: string) => question.blanks.find((b) => b.key === key)!;
  const usedHere = $derived(new Set(Object.values(current).filter(Boolean)));
  const given = (key: string) => (bankMode ? bankText(section, current[key]) : current[key] ?? '');
  const isRight = (key: string) => matchesAny(given(key), blankOf(key).answers);

  function type(key: string, value: string) {
    if (!locked) onchange({ ...current, [key]: value }, true);
  }

  function pickWord(wordKey: string) {
    if (locked || !active) return;
    const next = { ...current, [active]: wordKey };
    onchange(next);
    active = question.blanks.find((b) => !next[b.key])?.key ?? active;
  }

  function tapSlot(key: string) {
    if (locked) return;
    if (active === key && current[key]) onchange({ ...current, [key]: '' });
    active = key;
  }
</script>

{#if bankMode && !showCorrect}
  <div class="bank" role="group" aria-label={t.a11y.wordBank}>
    {#each words as w (w.key)}
      <button class="word" class:used={usedHere.has(w.key)} disabled={locked} onclick={() => pickWord(w.key)}>{w.text}</button>
    {/each}
  </div>
  <p class="qhint">{t.question.bankHint}</p>
{/if}

<p class="sentence">
  {#each question.segments as seg, i (i)}
    {#if 'text' in seg}{seg.text}{:else}
      {@const k = seg.blank}
      {@const ans = blankOf(k).answers[0]}
      {#if bankMode}
        <button
          class="slot"
          class:active={!showCorrect && active === k}
          class:correct={showCorrect && isRight(k)}
          class:wrong={showCorrect && !isRight(k)}
          disabled={locked}
          aria-label={t.a11y.blank(Number(k.slice(1)))}
          onclick={() => tapSlot(k)}>{given(k) || '   '}</button
        >
      {:else}
        <textarea
          rows="1"
          use:autoGrow={current[k] ?? ''}
          onkeydown={doneOnEnter}
          enterkeyhint="done"
          class="blank-input"
          class:correct={showCorrect && isRight(k)}
          class:wrong={showCorrect && !isRight(k)}
          style="width: {Math.max(6, Math.min(18, ans.length + 2), (current[k]?.length ?? 0) + 3)}ch"
          value={current[k] ?? ''}
          readonly={locked}
          aria-label={t.a11y.blank(Number(k.slice(1)))}
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          oninput={(e) => type(k, oneLine(e.currentTarget.value))}
        ></textarea>
      {/if}
    {/if}
  {/each}
</p>

{#if showCorrect}
  <ul class="answers">
    {#each question.blanks as b (b.key)}
      {#if !isRight(b.key)}
        <li class="answer-note">
          {t.question.correctAnswer} {question.blanks.length > 1 ? `(${b.key.slice(1)})` : ''}: {b.answers[0]}
          {#if !bankMode && b.answers.length > 1}<span class="muted alt">({t.question.accepted}: {b.answers.slice(1).join(', ')})</span>{/if}
        </li>
      {/if}
    {/each}
  </ul>
{/if}

<style>
  .sentence {
    font-size: 1.2rem;
    font-weight: 600;
    line-height: 2.4;
    margin: 0;
  }
  .slot,
  .blank-input {
    display: inline-block;
    min-width: 5ch;
    min-height: 40px;
    margin: 0 4px;
    padding: 2px 10px;
    border: none;
    border-bottom: 2.5px solid var(--accent);
    border-radius: 8px 8px 2px 2px;
    background: var(--select-bg);
    font: inherit;
    font-weight: 700;
    color: var(--primary);
    vertical-align: baseline;
    line-height: 1.6;
    transition:
      background-color 180ms,
      box-shadow 180ms;
  }
  .blank-input {
    text-align: center;
    max-width: calc(100% - 8px);
    max-height: 30dvh;
    vertical-align: middle;
    resize: none;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .blank-input:focus {
    outline: none;
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--highlight) 45%, transparent);
  }
  .slot.active {
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--highlight) 45%, transparent);
  }
  .correct {
    background: var(--correct-bg) !important;
    border-bottom-color: var(--correct) !important;
    color: var(--correct) !important;
  }
  .wrong {
    background: var(--wrong-bg) !important;
    border-bottom-color: var(--wrong) !important;
    color: var(--wrong) !important;
    text-decoration: line-through;
  }
  .answers {
    list-style: none;
    margin: 12px 0 0;
    padding: 0;
  }
  .alt {
    font-weight: 400;
  }
</style>
