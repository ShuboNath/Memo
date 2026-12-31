<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { NameQuestion, NameResponse, NameSettings } from './logic';
  import { bankText } from '../common';
  import { matchesAny } from '../../engine/normalise';
  import Icon from '../../components/Icon.svelte';
  import { autoGrow, oneLine, doneOnEnter } from '../../lib/autoGrow';
  import { t } from '../../i18n/index.svelte';

  let { question, section, sectionShuffle, response, locked, showCorrect, onchange }: ViewProps<NameQuestion, NameResponse> = $props();

  const settings = $derived(section.settings as unknown as NameSettings);
  const bankMode = $derived(settings.mode === 'BANK');
  const words = $derived(
    (sectionShuffle.length ? sectionShuffle : settings.bank.map((w) => w.key)).map((k) => settings.bank.find((w) => w.key === k)!).filter(Boolean)
  );
  const given = $derived(bankMode ? bankText(section, response) : response ?? '');
  const right = $derived(matchesAny(given, question.answers));

  function wordState(key: string): string {
    if (showCorrect) {
      if (matchesAny(bankText(section, key), question.answers)) return 'correct';
      if (response === key) return 'wrong';
      return '';
    }
    return response === key ? 'selected' : '';
  }
</script>

<p class="qtext">{question.text}</p>

{#if bankMode}
  <p class="qhint">{t.question.nameBankHint}</p>
  <div class="bank" role="radiogroup">
    {#each words as w (w.key)}
      <button
        class="word {wordState(w.key)}"
        role="radio"
        aria-checked={response === w.key}
        disabled={locked}
        onclick={() => !locked && onchange(response === w.key ? '' : w.key)}>{w.text}</button
      >
    {/each}
  </div>
{:else}
  <label class="typed">
    <span class="sr-only">{t.question.typeAnswer}</span>
    <textarea
      rows="1"
      use:autoGrow={response ?? ''}
      onkeydown={doneOnEnter}
      enterkeyhint="done"
      class="input big"
      class:correct={showCorrect && right}
      class:wrong={showCorrect && !right}
      placeholder={t.question.typeAnswer}
      value={response ?? ''}
      readonly={locked}
      autocomplete="off"
      autocapitalize="off"
      spellcheck="false"
      oninput={(e) => !locked && onchange(oneLine(e.currentTarget.value), true)}
    ></textarea>
    {#if showCorrect}
      <span class="state-icon {right ? 'correct' : 'wrong'}"><Icon name={right ? 'check' : 'cross'} size={15} stroke={3} /></span>
    {/if}
  </label>
{/if}

{#if showCorrect && !right}
  <p class="answer-note">
    {t.question.correctAnswer}: {question.answers[0]}
    {#if !bankMode && question.answers.length > 1}<span class="muted alt">({t.question.accepted}: {question.answers.slice(1).join(', ')})</span>{/if}
  </p>
{/if}

<style>
  .typed {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 8px;
  }
  .big {
    font-size: 1.1rem;
    font-weight: 600;
    min-height: 56px;
    max-height: 35dvh;
    padding-block: 14px;
    line-height: 1.4;
    resize: none;
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .correct {
    border-color: var(--correct);
    background: var(--correct-bg);
  }
  .wrong {
    border-color: var(--wrong);
    background: var(--wrong-bg);
  }
  .alt {
    font-weight: 400;
  }
</style>
