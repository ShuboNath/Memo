<script lang="ts">
  // A Mémo question card, drawn small.
  import Icon from '../components/Icon.svelte';
  import { t } from '../i18n/index.svelte';

  type Banner = 'ok' | 'bad' | 'revealed' | 'saved' | null;
  let {
    n = 1,
    sel = null,
    ok = [],
    bad = [],
    banner = null,
    flipped = false,
    blank = false,
    optTap = {},
    checkTap,
    showTap,
    explainTap,
    retryTap,
    hideTap,
    nextTap
  }: {
    n?: number;
    sel?: number | null;
    ok?: number[];
    bad?: number[];
    banner?: Banner;
    flipped?: boolean;
    blank?: boolean;
    optTap?: Record<number, number>;
    checkTap?: number;
    showTap?: number;
    explainTap?: number;
    retryTap?: number;
    hideTap?: number;
    nextTap?: number;
  } = $props();
</script>

<div class="bar">
  <span class="ib"><Icon name="back" size={14} /></span>
  <span class="grow">{t.question.of(n, 10)}</span>
  <span class="ib"><Icon name="flag" size={14} /></span>
  <span class="ib"><Icon name="list" size={14} /></span>
</div>
<div class="body">
  {#if flipped}
    <div class="qcard pop">
      <span class="b"><Icon name="bulb" size={12} /> {t.question.explanation}</span>
      <span>{t.help.demo.why}</span>
      <span class="btn" data-tap={hideTap}>{t.question.hideExplain}</span>
    </div>
  {:else}
    <div class="qcard">
      <span class="muted">{t.question.chooseOne}</span>
      {#if blank}
        <span class="lines"><span class="line" style="--w:90%"></span><span class="line" style="--w:60%"></span></span>
        {#each [70, 50, 60] as w (w)}<span class="opt"><span class="dot"></span><span class="line" style="--w:{w}%"></span></span>{/each}
      {:else}
        <span class="b">{t.help.demo.question}</span>
        {#each t.help.demo.options as option, i (i)}
          <span class="opt" class:sel={sel === i} class:ok={ok.includes(i)} class:bad={bad.includes(i)} data-tap={optTap[i]}>
            <span class="dot"></span><span class="grow">{option}</span>
            {#if ok.includes(i)}<Icon name="check" size={12} />{:else if bad.includes(i)}<Icon name="cross" size={12} />{/if}
          </span>
        {/each}
      {/if}
      {#if banner === 'ok'}<span class="banner ok pop"><Icon name="check" size={12} />{t.question.correct}</span>{/if}
      {#if banner === 'bad'}<span class="banner bad pop"><Icon name="cross" size={12} />{t.question.wrong}</span>{/if}
      {#if banner === 'revealed'}<span class="banner info pop"><Icon name="eye" size={12} />{t.question.revealed}</span>{/if}
      {#if banner === 'saved'}<span class="banner info pop"><Icon name="check" size={12} />{t.help.demo.saved}</span>{/if}
    </div>
    <div class="actions">
      <span class="btn" data-tap={checkTap}><Icon name="check" size={11} />{t.question.check}</span>
      <span class="btn" data-tap={showTap}><Icon name="eye" size={11} />{t.question.showAnswer}</span>
      <span class="btn" data-tap={explainTap}><Icon name="bulb" size={11} />{t.question.explain}</span>
      <span class="btn" data-tap={retryTap}><Icon name="refresh" size={11} />{t.question.retry}</span>
    </div>
  {/if}
</div>
<div class="foot">
  <span class="btn"><Icon name="back" size={12} /></span>
  <span class="btn primary" data-tap={nextTap}>{t.question.next}<Icon name="next" size={12} /></span>
</div>
