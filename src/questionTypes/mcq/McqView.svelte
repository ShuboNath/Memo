<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { McqQuestion, McqResponse } from './logic';
  import Icon from '../../components/Icon.svelte';
  import { t } from '../../i18n/index.svelte';

  let { question, shuffle, response, locked, showCorrect, onchange }: ViewProps<McqQuestion, McqResponse> = $props();

  const ordered = $derived(
    (shuffle.options ?? question.options.map((o) => o.key)).map((k) => question.options.find((o) => o.key === k)!).filter(Boolean)
  );
  const chosen = $derived(new Set(response ?? []));

  function toggle(key: string) {
    if (locked) return;
    if (question.mode === 'SINGLE') onchange([key]);
    else onchange(chosen.has(key) ? [...chosen].filter((k) => k !== key) : [...chosen, key]);
  }

  function stateOf(o: McqQuestion['options'][number]): string {
    if (showCorrect) {
      if (o.correct) return 'correct';
      if (chosen.has(o.key)) return 'wrong';
      return '';
    }
    return chosen.has(o.key) ? 'selected' : '';
  }
</script>

<p class="qtext">{question.text}</p>
<p class="qhint">{question.mode === 'SINGLE' ? t.question.chooseOne : t.question.chooseMany}</p>

<div class="opts" role={question.mode === 'SINGLE' ? 'radiogroup' : 'group'}>
  {#each ordered as o (o.key)}
    {@const s = stateOf(o)}
    <button
      class="opt {s}"
      role={question.mode === 'SINGLE' ? 'radio' : 'checkbox'}
      aria-checked={chosen.has(o.key)}
      disabled={locked}
      onclick={() => toggle(o.key)}
    >
      <span class="marker" class:square={question.mode === 'MULTIPLE'}>
        {#if s === 'wrong'}<Icon name="cross" size={14} stroke={3} />{:else if chosen.has(o.key) || s === 'correct'}<Icon
            name="check"
            size={14}
            stroke={3}
          />{/if}
      </span>
      <span class="label">{o.text}</span>
    </button>
  {/each}
</div>
