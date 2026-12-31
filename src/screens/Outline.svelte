<script lang="ts">
  import { untrack } from 'svelte';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import { session, openAssessment, ensureAttempt, stats, submit, resetCurrent } from '../lib/session.svelte';
  import { confirmDialog } from '../lib/app.svelte';
  import { go, href } from '../lib/router.svelte';
  import { getModule } from '../questionTypes/registry';
  import { t, shortDate } from '../i18n/index.svelte';

  let { id }: { id: string } = $props();
  let flaggedOnly = $state(false);

  $effect(() => {
    const target = id;
    untrack(() => openAssessment(target));
  });

  const s = $derived(stats());
  const ready = $derived(session.id === id && !session.loading && session.parsed);

  function chipState(qk: string): string {
    const a = session.answers[qk];
    if (!a) return '';
    if (a.lastCheck === 'correct') return 'correct';
    if (a.lastCheck === 'wrong') return 'wrong';
    if (a.answered) return 'answered';
    return '';
  }

  function sectionOrder(sectionKey: string) {
    return session.order.filter((o) => o.sectionKey === sectionKey);
  }

  async function open(qk?: string) {
    await ensureAttempt();
    const target = qk ?? session.attempt?.lastQuestionKey ?? session.order[0]?.questionKey;
    if (target) go(href('a', id, 'q', target));
  }

  async function doSubmit() {
    const unanswered = s.remaining;
    const ok = await confirmDialog({
      title: t.question.submitTitle,
      message: unanswered ? t.question.submitUnanswered(unanswered) : t.question.submitAll,
      confirm: t.outline.submit
    });
    if (!ok) return;
    const done = await submit();
    if (done) go(href('a', id, 'results', done.id));
  }

  async function doReset() {
    const ok = await confirmDialog({ title: t.outline.resetTitle, message: t.outline.resetMsg, confirm: t.outline.reset, danger: true });
    if (ok) await resetCurrent();
  }

  const when = (ts: number | null) => shortDate(ts);
</script>

<TopBar title={session.assessment?.label ?? ''} backTo="#/">
  {#snippet actions()}
    {#if ready}
      <a class="icon-btn" href={href('a', id, 'source')} aria-label={t.source.open} title={t.source.open}><Icon name="file" /></a>
    {/if}
    {#if session.attempt}
      <button class="icon-btn" aria-label={t.outline.reset} onclick={doReset}><Icon name="refresh" /></button>
    {/if}
  {/snippet}
</TopBar>

<div class="page">
  {#if session.notFound}
    <p class="muted center">{t.outline.notFound}</p>
  {:else if ready && session.parsed}
    {@const parsed = session.parsed}
    {#if parsed.description}<p class="desc content-text">{parsed.description}</p>{/if}

    <div class="stats">
      <div><strong>{s.answered}</strong><span>{t.outline.answered}</span></div>
      <div><strong>{s.remaining}</strong><span>{t.outline.remaining}</span></div>
      <button class="flagstat" aria-pressed={flaggedOnly} aria-label={t.outline.flaggedOnly} onclick={() => (flaggedOnly = !flaggedOnly)}>
        <strong><Icon name="flag" size={16} /> {s.flagged}</strong><span>{t.outline.flagged}</span>
      </button>
    </div>

    <div class="cta">
      <button class="btn primary block" onclick={() => open()}>{session.attempt ? t.outline.continue : t.outline.start}</button>
      {#if session.attempt}
        <button class="btn block" onclick={doSubmit}>{t.outline.submit}</button>
      {/if}
    </div>

    {#if flaggedOnly && s.flagged === 0}<p class="muted">{t.outline.noneFlagged}</p>{/if}

    {#each parsed.sections as sec (sec.key)}
      {@const items = sectionOrder(sec.key)}
      {@const shown = flaggedOnly ? items.filter((o) => session.answers[o.questionKey]?.flagged) : items}
      {#if !flaggedOnly || shown.length}
        <section class="card sec" class:off={!sec.supported}>
          <p class="eyebrow">{sec.supported ? t.outline.sectionLine(sec.index, t.types[sec.type] ?? getModule(sec.type)?.label ?? sec.type, sec.questions.length) : t.outline.sectionOnly(sec.index)}</p>
          <h2 class="content-text">{sec.title}</h2>
          {#if sec.description}<p class="muted content-text">{sec.description}</p>{/if}
          {#if !sec.supported}
            <p class="muted"><Icon name="info" size={16} /> {t.outline.unsupported}</p>
          {:else}
            <div class="chips">
              {#each shown as o (o.questionKey)}
                {@const n = items.indexOf(o) + 1}
                <button
                  class="q {chipState(o.questionKey)}"
                  aria-label={t.a11y.question(n)}
                  onclick={() => open(o.questionKey)}
                >
                  {n}
                  {#if session.answers[o.questionKey]?.flagged}<span class="flag"><Icon name="flag" size={12} stroke={2.5} /></span>{/if}
                </button>
              {/each}
            </div>
          {/if}
        </section>
      {/if}
    {/each}

    {#if session.history.length}
      <h2 class="hist-title">{t.outline.history}</h2>
      <ul class="hist">
        {#each session.history as at (at.id)}
          <li>
            <a href={href('a', id, 'results', at.id)}>
              <span>{t.outline.attemptLine(at.number, at.score?.correct ?? 0, at.score?.total ?? 0)}</span>
              <span class="muted">{when(at.submittedAt)}</span>
              <Icon name="next" size={18} />
            </a>
          </li>
        {/each}
      </ul>
    {/if}
  {/if}
</div>

<style>
  .center {
    text-align: center;
    margin-top: 40px;
  }
  .desc {
    margin: 16px 0 0;
  }
  .stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin: 16px 0;
  }
  .stats > * {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 4px;
    border-radius: 14px;
    background: var(--surface);
    border: 1px solid var(--border);
  }
  .stats strong {
    font-size: 1.3rem;
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .stats span {
    font-size: 0.82rem;
    color: var(--text-2);
  }
  .flagstat {
    font: inherit;
    color: inherit;
  }
  .flagstat[aria-pressed='true'] {
    border-color: var(--flag);
    background: var(--flag-bg);
  }
  .flagstat strong {
    color: var(--flag);
  }
  .cta {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 18px;
  }
  .sec {
    margin-bottom: 12px;
  }
  .sec.off {
    opacity: 0.7;
  }
  .eyebrow {
    margin: 0 0 4px;
    font-size: 0.8rem;
    font-weight: 700;
    color: var(--accent);
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .sec h2 {
    font-size: 1.1rem;
  }
  .sec p {
    margin: 6px 0 0;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
  }
  .q {
    position: relative;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    border: 1.5px solid var(--border);
    background: var(--bg);
    font-weight: 700;
    transition: transform 120ms var(--ease);
  }
  .q:active {
    transform: scale(0.92);
  }
  .q.answered {
    background: var(--select-bg);
    border-color: var(--accent);
    color: var(--primary);
  }
  .q.correct {
    background: var(--correct-bg);
    border-color: var(--correct);
    color: var(--correct);
  }
  .q.wrong {
    background: var(--wrong-bg);
    border-color: var(--wrong);
    color: var(--wrong);
  }
  .flag {
    position: absolute;
    top: -7px;
    inset-inline-end: -7px;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    border-radius: 99px;
    background: var(--flag);
    color: #fff;
  }
  .hist-title {
    font-size: 1rem;
    margin: 22px 0 8px;
  }
  .hist {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .hist a {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 0 8px;
    border-bottom: 1px solid var(--border);
    color: inherit;
    text-decoration: none;
  }
  .hist a span:first-child {
    flex: 1;
    font-weight: 600;
  }
</style>
