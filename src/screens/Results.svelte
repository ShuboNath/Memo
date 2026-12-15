<script lang="ts">
  import { untrack, onMount } from 'svelte';
  import { tweened } from 'svelte/motion';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import ProgressRing from '../components/ProgressRing.svelte';
  import Confetti from '../components/Confetti.svelte';
  import { session, review, openAssessment, openReview, startFresh, infoFor } from '../lib/session.svelte';
  import { confirmDialog } from '../lib/app.svelte';
  import { go, href } from '../lib/router.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/index.svelte';

  let { id, attemptId }: { id: string; attemptId: string } = $props();

  let ready = $state(false);
  let filter = $state<'all' | 'correct' | 'wrong' | 'unanswered' | 'flagged'>('all');
  let celebrate = $state(false);
  const shownScore = tweened(0, { duration: duration(800) });

  $effect(() => {
    const [aid, at] = [id, attemptId];
    untrack(async () => {
      ready = false;
      await openAssessment(aid);
      if (!session.parsed || !(await openReview(at))) return go(href('a', aid), { replace: true });
      ready = true;
      const s = review.attempt?.score;
      if (s) {
        shownScore.set(s.correct);
        celebrate = s.total > 0 && s.correct / s.total >= 0.8;
      }
    });
  });

  const score = $derived(review.attempt?.score ?? null);
  const pct = $derived(score && score.total ? score.correct / score.total : 0);
  const message = $derived(pct >= 0.8 ? t.results.great : pct >= 0.5 ? t.results.good : t.results.keepGoing);

  const list = $derived.by(() => {
    if (!score) return [];
    return review.order
      .map((o, i) => ({ ...o, n: i + 1, outcome: score.outcomes[o.questionKey] ?? 'unanswered', flagged: Boolean(review.answers[o.questionKey]?.flagged) }))
      .filter((x) => (filter === 'all' ? true : filter === 'flagged' ? x.flagged : x.outcome === filter));
  });

  function textOf(qk: string): string {
    const info = infoFor(qk, review.order);
    if (!info) return '';
    const q = info.question as { text: string; type: string };
    return q.text.replace(/\{\d+\}/g, '___');
  }

  async function again() {
    if (session.attempt) {
      const ok = await confirmDialog({ title: t.outline.resetTitle, message: t.outline.resetMsg, confirm: t.results.again, danger: true });
      if (!ok) return;
    }
    const first = await startFresh();
    if (first) go(href('a', id, 'q', first), { replace: true });
  }

  const filters = $derived(
    score
      ? ([
          ['all', t.results.all, score.total],
          ['correct', t.results.correct, score.correct],
          ['wrong', t.results.wrong, score.wrong],
          ['unanswered', t.results.unanswered, score.unanswered],
          ['flagged', t.results.flagged, Object.values(review.answers).filter((a) => a.flagged).length]
        ] as const)
      : []
  );

  onMount(() => () => (celebrate = false));
</script>

<TopBar title={t.results.title} backTo={href('a', id)} />

{#if ready && score}
  {#if celebrate}<Confetti />{/if}
  <div class="page">
    <section class="hero">
      <div class="ring">
        <ProgressRing value={pct} size={150} stroke={12} colour={pct >= 0.5 ? 'var(--correct)' : 'var(--accent)'} label="{Math.round(pct * 100)}%" />
        <div class="num"><strong>{Math.round($shownScore)}</strong><span>/ {score.total}</span></div>
      </div>
      <h2>{message}</h2>
      <p class="muted">{t.results.score(score.correct, score.total)} ({Math.round(pct * 100)}%)</p>
      <div class="counts">
        <span class="c ok"><Icon name="check" size={16} stroke={3} />{score.correct}</span>
        <span class="c bad"><Icon name="cross" size={16} stroke={3} />{score.wrong}</span>
        <span class="c">— {score.unanswered}</span>
      </div>
    </section>

    {#if score.sections.length > 1}
      <h3>{t.results.bySection}</h3>
      <div class="bars">
        {#each score.sections as s (s.key)}
          <div class="bar">
            <div class="bar-top"><span>{s.title}</span><strong>{s.correct}/{s.total}</strong></div>
            <div class="track"><div style="transform: scaleX({s.total ? s.correct / s.total : 0})"></div></div>
          </div>
        {/each}
      </div>
    {/if}

    <div class="filters" role="toolbar">
      {#each filters as [key, label, count] (key)}
        <button class="chip" aria-pressed={filter === key} onclick={() => (filter = key)}>{label} <span class="cnt">{count}</span></button>
      {/each}
    </div>

    {#if list.length === 0}<p class="muted">{t.results.none}</p>{/if}
    <ul class="qs">
      {#each list as item (item.questionKey)}
        <li>
          <a href={href('a', id, 'review', attemptId, item.questionKey)}>
            <span class="state-icon {item.outcome === 'correct' ? 'correct' : item.outcome === 'wrong' ? 'wrong' : 'none'}">
              {#if item.outcome === 'correct'}<Icon name="check" size={15} stroke={3} />{:else if item.outcome === 'wrong'}<Icon
                  name="cross"
                  size={15}
                  stroke={3}
                />{:else}–{/if}
            </span>
            <span class="qt"><span class="muted">{item.n}.</span> <span class="content-text">{textOf(item.questionKey)}</span></span>
            {#if item.flagged}<span class="fl"><Icon name="flag" size={16} /></span>{/if}
            <Icon name="next" size={18} />
          </a>
        </li>
      {/each}
    </ul>

    <div class="cta">
      <button class="btn primary block" onclick={again}><Icon name="refresh" size={20} />{t.results.again}</button>
      <a class="btn block" href={href('a', id)}>{t.results.outline}</a>
    </div>
  </div>
{/if}

<style>
  .hero {
    text-align: center;
    padding: 24px 0 8px;
  }
  .ring {
    position: relative;
    display: inline-grid;
    place-items: center;
  }
  .num {
    position: absolute;
    display: flex;
    align-items: baseline;
    gap: 4px;
  }
  .num strong {
    font-size: 2.6rem;
  }
  .num span {
    color: var(--text-2);
    font-weight: 600;
  }
  .hero h2 {
    margin-top: 12px;
    font-size: 1.4rem;
  }
  .hero p {
    margin: 4px 0 10px;
  }
  .counts {
    display: flex;
    justify-content: center;
    gap: 10px;
  }
  .c {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 12px;
    border-radius: 99px;
    background: var(--surface-2);
    font-weight: 700;
  }
  .c.ok {
    background: var(--correct-bg);
    color: var(--correct);
  }
  .c.bad {
    background: var(--wrong-bg);
    color: var(--wrong);
  }
  h3 {
    font-size: 1rem;
    margin: 22px 0 10px;
  }
  .bars {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .bar-top {
    display: flex;
    justify-content: space-between;
    font-size: 0.92rem;
    margin-bottom: 4px;
  }
  .track {
    height: 10px;
    border-radius: 99px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .track div {
    height: 100%;
    background: var(--correct);
    transform-origin: left;
  }
  :global([dir='rtl']) .track div {
    transform-origin: right;
    transition: transform 700ms var(--ease);
  }
  .filters {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding: 20px 0 10px;
    scrollbar-width: none;
  }
  .cnt {
    opacity: 0.7;
  }
  .qs {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .qs a {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 8px 4px;
    border-bottom: 1px solid var(--border);
    color: inherit;
    text-decoration: none;
  }
  .qt {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .state-icon.none {
    background: var(--surface-2);
    color: var(--text-2);
  }
  .fl {
    color: var(--flag);
    display: flex;
  }
  .cta {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 22px;
  }
  .cta a {
    text-decoration: none;
  }
</style>
