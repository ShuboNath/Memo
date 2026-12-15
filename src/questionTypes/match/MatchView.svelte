<script lang="ts">
  import type { ViewProps } from '../contract';
  import type { MatchQuestion, MatchResponse } from './logic';
  import Icon from '../../components/Icon.svelte';
  import { normalise } from '../../engine/normalise';
  import { t } from '../../i18n/index.svelte';

  let { question, shuffle, response, locked, showCorrect, onchange }: ViewProps<MatchQuestion, MatchResponse> = $props();

  // Pair colours, readable in light and dark mode.
  const COLOURS = ['#0C65E0', '#C2410C', '#1E8E3E', '#7C3AED', '#DB2777', '#0F766E', '#B45309', '#4F46E5'];

  const left = $derived((shuffle.left ?? question.left.map((x) => x.key)).map((k) => question.left.find((x) => x.key === k)!).filter(Boolean));
  const right = $derived((shuffle.right ?? question.right.map((x) => x.key)).map((k) => question.right.find((x) => x.key === k)!).filter(Boolean));
  const current = $derived<MatchResponse>(response ?? {});
  let active = $state<string | null>(null);

  const numberOf = (leftKey: string) => left.findIndex((l) => l.key === leftKey);
  const leftFor = (rightKey: string) => Object.keys(current).find((lk) => current[lk] === rightKey) ?? null;
  const textOf = (rightKey: string | null | undefined) => question.right.find((r) => r.key === rightKey)?.text ?? '';

  function tapLeft(key: string) {
    // Always select (never toggle off): Mémo pre-selects the next unpaired item,
    // and a tap on it must not deselect it.
    if (!locked) active = key;
  }

  function tapRight(key: string) {
    if (locked) return;
    const owner = leftFor(key);
    if (!active) {
      if (owner) {
        onchange({ ...current, [owner]: null });
        active = owner;
      }
      return;
    }
    const next: MatchResponse = { ...current };
    if (next[active] === key) {
      next[active] = null;
    } else {
      if (owner) next[owner] = null;
      next[active] = key;
    }
    onchange(next);
    active = left.find((l) => !next[l.key] && l.key !== active)?.key ?? null;
  }

  function isRight(leftKey: string): boolean {
    const chosen = current[leftKey];
    if (!chosen) return false;
    return normalise(textOf(chosen)) === normalise(textOf(question.pairs[leftKey]));
  }
</script>

<p class="qtext">{question.text}</p>

{#if showCorrect}
  <ul class="results">
    {#each left as l (l.key)}
      {@const ok = isRight(l.key)}
      <li class:ok class:bad={!ok}>
        <span class="state-icon {ok ? 'correct' : 'wrong'}"><Icon name={ok ? 'check' : 'cross'} size={15} stroke={3} /></span>
        <div>
          <strong>{l.text}</strong>
          <div class="pair">
            → {#if current[l.key]}<span class:strike={!ok}>{textOf(current[l.key])}</span>{:else}<span class="muted">{t.question.noAnswer}</span>{/if}
          </div>
          {#if !ok}<div class="answer-note">→ {textOf(question.pairs[l.key])}</div>{/if}
        </div>
      </li>
    {/each}
  </ul>
{:else}
  <p class="qhint">{t.question.matchHint}</p>
  <div class="cols">
    <div class="col" role="group" aria-label={t.a11y.leftItems}>
      {#each left as l, i (l.key)}
        {@const paired = Boolean(current[l.key])}
        <button
          class="item"
          class:active={active === l.key}
          class:paired
          style="--c:{COLOURS[i % COLOURS.length]}"
          aria-pressed={active === l.key}
          disabled={locked}
          onclick={() => tapLeft(l.key)}
        >
          <span class="badge">{i + 1}</span>
          <span class="txt">{l.text}</span>
        </button>
      {/each}
    </div>
    <div class="col" role="group" aria-label={t.a11y.rightItems}>
      {#each right as r (r.key)}
        {@const owner = leftFor(r.key)}
        {@const n = owner ? numberOf(owner) : -1}
        <button
          class="item right"
          class:paired={owner !== null}
          style="--c:{n >= 0 ? COLOURS[n % COLOURS.length] : 'var(--border)'}"
          disabled={locked}
          aria-label={owner ? t.a11y.matchedWith(r.text, n + 1) : r.text}
          onclick={() => tapRight(r.key)}
        >
          <span class="txt">{r.text}</span>
          {#if owner}<span class="badge">{n + 1}</span>{/if}
        </button>
      {/each}
    </div>
  </div>
{/if}

<style>
  .cols {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .col {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .item {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 52px;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1.5px solid var(--border);
    background: var(--bg);
    text-align: start;
    font-size: 0.95rem;
    transition:
      transform 120ms var(--ease),
      border-color 200ms,
      background-color 200ms,
      box-shadow 200ms;
  }
  .item:active:not(:disabled) {
    transform: scale(0.97);
  }
  .item .txt {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .badge {
    flex: none;
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    border-radius: 999px;
    background: var(--c);
    color: #fff;
    font-size: 0.8rem;
    font-weight: 700;
    animation: pop 250ms var(--ease);
  }
  .item.paired {
    border-color: var(--c);
    background: color-mix(in srgb, var(--c) 10%, var(--bg));
  }
  .item.active {
    border-color: var(--c);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 35%, transparent);
  }
  .results {
    list-style: none;
    padding: 0;
    margin: 12px 0 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .results li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 12px;
    border-radius: 12px;
    border: 1.5px solid var(--border);
  }
  .results li.ok {
    border-color: var(--correct);
    background: var(--correct-bg);
  }
  .results li.bad {
    border-color: var(--wrong);
    background: var(--wrong-bg);
  }
  .pair {
    margin-top: 2px;
  }
  .strike {
    text-decoration: line-through;
  }
</style>
