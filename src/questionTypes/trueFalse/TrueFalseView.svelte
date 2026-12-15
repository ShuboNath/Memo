<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { TrueFalseQuestion, TrueFalseResponse } from './logic';
  import Icon from '../../components/Icon.svelte';
  import { t } from '../../i18n/index.svelte';

  let { question, shuffle, response, locked, showCorrect, onchange }: ViewProps<TrueFalseQuestion, TrueFalseResponse> = $props();

  const order = $derived((shuffle.options ?? ['TRUE', 'FALSE']) as ('TRUE' | 'FALSE')[]);
  const right = $derived(question.answer ? 'TRUE' : 'FALSE');

  function stateOf(v: 'TRUE' | 'FALSE'): string {
    if (showCorrect) {
      if (v === right) return 'correct';
      if (response === v) return 'wrong';
      return '';
    }
    return response === v ? 'selected' : '';
  }
</script>

<p class="qtext">{question.text}</p>
<p class="qhint">{t.question.chooseOne}</p>

<div class="tf" role="radiogroup">
  {#each order as v (v)}
    {@const s = stateOf(v)}
    <button class="opt {s}" role="radio" aria-checked={response === v} disabled={locked} onclick={() => !locked && onchange(v)}>
      <span class="marker">
        {#if s === 'wrong'}<Icon name="cross" size={14} stroke={3} />{:else if response === v || s === 'correct'}<Icon
            name="check"
            size={14}
            stroke={3}
          />{/if}
      </span>
      <span class="label">{v === 'TRUE' ? t.question.trueLabel : t.question.falseLabel}</span>
    </button>
  {/each}
</div>

<style>
  .tf {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .tf .opt {
    min-height: 72px;
    font-size: 1.1rem;
    font-weight: 650;
  }
</style>
