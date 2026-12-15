<script lang="ts">
  import { untrack, type Component } from 'svelte';
  import { fly, fade } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import {
    session,
    review,
    openAssessment,
    openReview,
    ensureAttempt,
    infoFor,
    setResponse,
    checkQuestion,
    revealAnswer,
    toggleFlag,
    retry,
    rememberPosition,
    stats,
    submit
  } from '../lib/session.svelte';
  import { confirmDialog } from '../lib/app.svelte';
  import { go, href } from '../lib/router.svelte';
  import { duration, useSlide } from '../theme/theme';
  import { lang } from '../i18n/index.svelte';
  import type { McqQuestion } from '../questionTypes/mcq/logic';
  import { t } from '../i18n/index.svelte';

  let {
    id,
    mode,
    attemptId,
    questionKey
  }: { id: string; mode: 'answer' | 'review'; attemptId: string | null; questionKey: string } = $props();

  let ready = $state(false);
  let flipped = $state(false);
  let anim = $state<'' | 'correct' | 'wrong'>('');
  let direction = $state(1);
  let View = $state<Component<any> | null>(null);
  let viewType = $state('');
  const viewCache = new Map<string, Component<any>>();

  // Load the assessment, and the attempt (answer mode) or submitted attempt (review mode).
  $effect(() => {
    const [aid, m, at] = [id, mode, attemptId];
    untrack(async () => {
      ready = false;
      await openAssessment(aid);
      if (!session.parsed) return;
      if (m === 'answer') await ensureAttempt();
      else if (!(at && (await openReview(at)))) return go(href('a', aid), { replace: true });
      ready = true;
    });
  });

  const order = $derived(mode === 'review' ? review.order : session.order);
  const info = $derived(ready ? infoFor(questionKey, order) : null);
  const answers = $derived(mode === 'review' ? review.answers : session.answers);
  const record = $derived(answers[questionKey]);
  const response = $derived(record ? record.response : info ? info.module.emptyResponse(info.question) : null);
  const isReview = $derived(mode === 'review');
  const locked = $derived(isReview || Boolean(record?.locked || record?.revealed));
  const showCorrect = $derived(isReview || Boolean(record?.revealed) || record?.lastCheck === 'correct');
  const answered = $derived(info ? info.module.isAnswered(info.question, response) : false);
  const attempt = $derived(isReview ? review.attempt : session.attempt);
  const shuffle = $derived(attempt?.optionOrders[questionKey] ?? {});
  const bankOrder = $derived(info ? (attempt?.bankOrders[info.section.key] ?? []) : []);
  const prevKey = $derived(info && info.index > 0 ? order[info.index - 1].questionKey : null);
  const nextKey = $derived(info && info.index < order.length - 1 ? order[info.index + 1].questionKey : null);
  const grade = $derived(info && isReview ? info.module.grade(info.question, response, info.section) : null);
  const canExplain = $derived(Boolean(info?.module.hasExplanation(info.question)) && (isReview || Boolean(record?.lastCheck || record?.revealed)));

  // Load the view for this question type on demand.
  $effect(() => {
    const mod = info?.module;
    if (!mod) return;
    const cached = viewCache.get(mod.type);
    if (cached) {
      View = cached;
      viewType = mod.type;
    } else
      mod.loadView().then((c) => {
        viewCache.set(mod.type, c);
        if (info?.module.type === mod.type) {
          View = c;
          viewType = mod.type;
        }
      });
  });

  // Reset per-question UI state and remember where the student is.
  $effect(() => {
    const qk = questionKey;
    untrack(() => {
      flipped = false;
      anim = '';
      if (ready && !isReview) rememberPosition(qk);
    });
  });

  function navigate(target: string | null, dir: number) {
    if (!target) return;
    direction = dir;
    const path = isReview ? href('a', id, 'review', attemptId!, target) : href('a', id, 'q', target);
    go(path, { replace: true });
  }

  async function onCheck() {
    const result = await checkQuestion(questionKey);
    if (result === null) return;
    anim = result ? 'correct' : 'wrong';
    setTimeout(() => (anim = ''), 700);
  }

  async function onSubmit() {
    const left = stats().remaining;
    const ok = await confirmDialog({
      title: t.question.submitTitle,
      message: left ? t.question.submitUnanswered(left) : t.question.submitAll,
      confirm: t.question.submit
    });
    if (!ok) return;
    const done = await submit();
    if (done) go(href('a', id, 'results', done.id), { replace: true });
  }

  // Swipe left/right on the card to move between questions.
  let startX = 0;
  let startY = 0;
  let tracking = false;
  function pointerDown(e: PointerEvent) {
    const el = e.target as HTMLElement;
    tracking = !el.closest('input, textarea, select');
    startX = e.clientX;
    startY = e.clientY;
  }
  function pointerUp(e: PointerEvent) {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 70 && Math.abs(dy) < 50) {
      // In right-to-left languages the next question comes from the left.
      const forward = lang.dir === 'rtl' ? dx > 0 : dx < 0;
      if (forward) navigate(nextKey, 1);
      else navigate(prevKey, -1);
    }
  }

  function keydown(e: KeyboardEvent) {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea')) return;
    const rtl = lang.dir === 'rtl';
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) navigate(nextKey, 1);
    if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) navigate(prevKey, -1);
  }

  const slideX = (d: number) => (useSlide() ? d * 90 * (lang.dir === 'rtl' ? -1 : 1) : 0);
</script>

<svelte:window onkeydown={keydown} />

<TopBar title={info?.section.title ?? ''} backTo={href('a', id)}>
  {#snippet actions()}
    {#if info && !isReview}
      <button
        class="icon-btn flagbtn"
        class:on={record?.flagged}
        aria-pressed={Boolean(record?.flagged)}
        aria-label={record?.flagged ? t.question.unflag : t.question.flag}
        onclick={() => toggleFlag(questionKey)}><Icon name="flag" /></button
      >
    {/if}
    <a class="icon-btn" href={isReview ? href('a', id, 'results', attemptId ?? '') : href('a', id)} aria-label={t.question.outline}
      ><Icon name="list" /></a
    >
  {/snippet}
</TopBar>

<div class="progress" aria-hidden="true">
  <div style="transform: scaleX({info ? (info.index + 1) / order.length : 0})"></div>
</div>

<div class="page qpage">
  {#if info}
    <div class="meta">
      <span>{t.types[info.module.type] ?? info.module.label}</span>
      <span>{t.question.of(info.numberInSection, info.sectionSize)}</span>
    </div>

    <div class="stage" onpointerdown={pointerDown} onpointerup={pointerUp} role="presentation">
      {#key questionKey}
        <div
          class="slot"
          in:fly={{ x: slideX(direction), duration: duration(260), opacity: 0 }}
          out:fly={{ x: slideX(-direction), duration: duration(200), opacity: 0 }}
        >
          <div class="flipper" class:flipped class:noflip={!useSlide()}>
            <article
              class="card face front"
              class:shake={anim === 'wrong'}
              class:glow={anim === 'correct'}
              aria-hidden={flipped}
              inert={flipped}
            >
              {#if isReview && grade}
                {@const outcome = !info.module.isAnswered(info.question, response) ? 'unanswered' : grade.correct ? 'correct' : 'wrong'}
                <p class="badge {outcome}">
                  {#if outcome === 'correct'}<Icon name="check" size={16} stroke={3} />{t.results.correct}{:else if outcome === 'wrong'}<Icon
                      name="cross"
                      size={16}
                      stroke={3}
                    />{t.results.wrong}{:else}{t.results.unanswered}{/if}
                  {#if grade.detail && outcome !== 'unanswered'}<span class="detail">({grade.detail})</span>{/if}
                </p>
              {/if}
              {#if View && viewType === info.module.type}
                <View
                  question={info.question}
                  section={info.section}
                  {shuffle}
                  sectionShuffle={bankOrder}
                  {response}
                  {locked}
                  {showCorrect}
                  onchange={(r: unknown, typing?: boolean) => setResponse(questionKey, r, typing)}
                />
              {/if}
            </article>

            <article class="card face back" aria-hidden={!flipped} inert={!flipped}>
              <p class="eyebrow"><Icon name="bulb" size={18} />{t.question.explanation}</p>
              {#if info.question.explain}<p class="explain">{info.question.explain}</p>{/if}
              {#if info.question.type === 'MCQ'}
                {@const q = info.question as McqQuestion}
                <ul class="whys">
                  {#each q.options.filter((o) => o.why) as o (o.key)}
                    <li class:right={o.correct}>
                      <strong>{o.correct ? '✓' : '✗'} {o.text}</strong>
                      <span>{o.why}</span>
                    </li>
                  {/each}
                </ul>
              {/if}
              <button class="btn small" onclick={() => (flipped = false)}><Icon name="back" size={18} />{t.question.hideExplain}</button>
            </article>
          </div>
        </div>
      {/key}
    </div>

    <div class="feedback" aria-live="polite">
      {#if !isReview && record?.lastCheck === 'correct'}
        <p class="fb ok" in:fade={{ duration: duration(150) }}><span class="state-icon correct"><Icon name="check" size={15} stroke={3} /></span>{t.question.correct}</p>
      {:else if !isReview && record?.lastCheck === 'wrong' && !record?.revealed}
        <p class="fb bad" in:fade={{ duration: duration(150) }}><span class="state-icon wrong"><Icon name="cross" size={15} stroke={3} /></span>{t.question.wrong}</p>
      {:else if !isReview && record?.revealed}
        <p class="fb muted" in:fade={{ duration: duration(150) }}><Icon name="eye" size={18} />{t.question.revealed}</p>
      {/if}
    </div>

    <div class="tools">
      {#if !isReview && !record?.locked && !record?.revealed}
        <button class="btn primary" disabled={!answered || record?.lastCheck === 'wrong'} onclick={onCheck}><Icon name="check" size={20} />{t.question.check}</button>
      {/if}
      {#if !isReview && record?.lastCheck === 'wrong' && !record?.revealed}
        <button class="btn" onclick={() => revealAnswer(questionKey)}><Icon name="eye" size={20} />{t.question.showAnswer}</button>
      {/if}
      {#if canExplain}
        <button class="btn" onclick={() => (flipped = !flipped)}><Icon name="bulb" size={20} />{flipped ? t.question.hideExplain : t.question.explain}</button>
      {/if}
      {#if !isReview && (record?.lastCheck || record?.revealed)}
        <button class="btn ghost" onclick={() => retry(questionKey)}><Icon name="refresh" size={20} />{t.question.retry}</button>
      {/if}
    </div>
  {/if}
</div>

{#if info}
  <nav class="bottom">
    <div class="inner">
      <button class="btn" disabled={!prevKey} onclick={() => navigate(prevKey, -1)} aria-label={t.question.previous}>
        <Icon name="back" />
      </button>
      <span class="pos">{info.index + 1} / {order.length}</span>
      {#if nextKey}
        <button class="btn primary" onclick={() => navigate(nextKey, 1)}>{t.question.next}<Icon name="next" /></button>
      {:else if !isReview}
        <button class="btn primary" onclick={onSubmit}>{t.question.submit}</button>
      {:else}
        <a class="btn primary" href={href('a', id, 'results', attemptId ?? '')}>{t.results.title}</a>
      {/if}
    </div>
  </nav>
{/if}

<style>
  .progress {
    height: 4px;
    background: var(--surface-2);
  }
  .progress div {
    height: 100%;
    background: linear-gradient(90deg, var(--primary), var(--highlight));
    transform-origin: left;
  }
  :global([dir='rtl']) .progress div {
    transform-origin: right;
    transition: transform 300ms var(--ease);
  }
  .qpage {
    padding-bottom: 140px;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    margin: 14px 2px 10px;
    font-size: 0.85rem;
    font-weight: 700;
    color: var(--text-2);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .stage {
    display: grid;
    touch-action: pan-y;
  }
  .slot {
    grid-area: 1 / 1;
    perspective: 1400px;
    min-width: 0;
  }
  .flipper {
    display: grid;
    transition: transform 420ms var(--ease);
    transform-style: preserve-3d;
  }
  .flipper.flipped {
    transform: rotateY(180deg);
  }
  .face {
    grid-area: 1 / 1;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    background: var(--bg);
    box-shadow: var(--shadow);
    border-radius: 22px;
    padding: 20px 18px;
    min-width: 0;
  }
  .back {
    transform: rotateY(180deg);
    background: var(--surface);
  }
  /* Reduced motion: swap faces without the 3D turn. */
  .flipper.noflip {
    transform: none !important;
  }
  .flipper.noflip .back {
    transform: none;
    visibility: hidden;
  }
  .flipper.noflip.flipped .back {
    visibility: visible;
  }
  .flipper.noflip.flipped .front {
    visibility: hidden;
  }
  .shake {
    animation: shake 380ms ease;
  }
  .glow {
    animation: glow 650ms ease-out;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 12px;
    padding: 4px 12px;
    border-radius: 99px;
    font-weight: 700;
    font-size: 0.9rem;
    background: var(--surface-2);
  }
  .badge.correct {
    background: var(--correct-bg);
    color: var(--correct);
  }
  .badge.wrong {
    background: var(--wrong-bg);
    color: var(--wrong);
  }
  .detail {
    font-weight: 500;
  }
  .eyebrow {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 0 0 10px;
    font-weight: 700;
    color: var(--accent);
  }
  .explain {
    font-size: 1.05rem;
    margin: 0 0 12px;
  }
  .whys {
    list-style: none;
    padding: 0;
    margin: 0 0 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .whys li {
    display: flex;
    flex-direction: column;
    padding: 10px 12px;
    border-inline-start: 4px solid var(--wrong);
    background: var(--bg);
    border-radius: 8px;
  }
  .whys li.right {
    border-inline-start-color: var(--correct);
  }
  .feedback {
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .fb {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 10px 0 0;
    font-weight: 700;
  }
  .fb.ok {
    color: var(--correct);
  }
  .fb.bad {
    color: var(--wrong);
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: center;
  }
  .flagbtn.on {
    color: var(--flag);
  }
  .bottom {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 15;
    background: var(--bg);
    border-top: 1px solid var(--border);
    padding-bottom: env(safe-area-inset-bottom);
  }
  .bottom .inner {
    max-width: var(--max);
    margin: 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 16px;
  }
  .bottom a {
    text-decoration: none;
  }
  .pos {
    font-weight: 700;
    color: var(--text-2);
  }
</style>
