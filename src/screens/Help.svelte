<script lang="ts">
  import { slide } from 'svelte/transition';
  import TopBar from '../components/TopBar.svelte';
  import Icon from '../components/Icon.svelte';
  import HelpText from '../components/HelpText.svelte';
  import { href } from '../lib/router.svelte';
  import { duration } from '../theme/theme';
  import { t } from '../i18n/index.svelte';
  import DemoPlayer from '../help/DemoPlayer.svelte';
  import { DEMOS } from '../help/demos';

  // The first topic starts open so a new user sees how the manual works.
  let open = $state<number | null>(0);
  // The step the animated example is showing, so its written step lights up.
  let demoStep = $state(0);
  let player = $state<{ goTo: (s: number) => void } | undefined>();
  const toggle = (i: number) => {
    open = open === i ? null : i;
    demoStep = 0;
  };
</script>

{#snippet stepText(step: string)}
  <!-- A step can end with a short list: lines after the first that start with "- ". -->
  {@const [first, ...rest] = step.split('\n- ')}
  <HelpText text={first} />
  {#if rest.length}
    <ul class="sub">
      {#each rest as item, k (k)}<li><HelpText text={item} /></li>{/each}
    </ul>
  {/if}
{/snippet}

<TopBar title={t.help.title} backTo="#/" />

<div class="page">
  <p class="lead">{t.help.lead}</p>

  <a class="btn primary block" href={href('instructions')}><Icon name="book" size={20} />{t.help.instructionsButton}</a>

  <p class="legend muted">{t.help.howToRead}</p>

  <ol class="topics">
    {#each t.help.topics as topic, i (i)}
      <li class="topic" class:open={open === i}>
        <button class="head" aria-expanded={open === i} aria-controls="topic-{i}" onclick={() => toggle(i)}>
          <span class="num">{i + 1}</span>
          <span class="name">{topic.title}</span>
          <span class="chev" aria-hidden="true"><Icon name="next" size={20} /></span>
        </button>
        {#if open === i}
          <div id="topic-{i}" transition:slide={{ duration: duration(200) }}>
            {#if DEMOS[i]}
              <DemoPlayer demo={DEMOS[i]} bind:step={demoStep} bind:this={player} />
            {/if}
            <ol class="steps">
              {#each topic.steps as step, s (s)}
                {#if DEMOS[i]}
                  <li class:now={demoStep === s}>
                    <button class="steprow" onclick={() => player?.goTo(s)}>
                      <span class="snum">{s + 1}</span><span class="stext">{@render stepText(step)}</span>
                    </button>
                  </li>
                {:else}
                  <li><span class="snum">{s + 1}</span><span class="stext">{@render stepText(step)}</span></li>
                {/if}
              {/each}
            </ol>
          </div>
        {/if}
      </li>
    {/each}
  </ol>
</div>

<style>
  .lead {
    font-size: 1.05rem;
    margin: 18px 0 14px;
  }
  .legend {
    font-size: 0.92rem;
    margin: 14px 0;
  }
  .topics {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .topic {
    border: 1.5px solid var(--border);
    border-radius: var(--radius);
    background: var(--surface);
    overflow: hidden;
  }
  .topic.open {
    border-color: var(--accent);
  }
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 60px;
    padding: 10px 14px;
    border: none;
    background: transparent;
    text-align: start;
    font-weight: 700;
    font-size: 1.05rem;
  }
  .num {
    flex: none;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 999px;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: 800;
  }
  .name {
    flex: 1;
  }
  .chev {
    display: flex;
    transition: transform 200ms var(--ease);
  }
  .open .chev {
    transform: rotate(90deg);
  }
  .steps {
    list-style: none;
    margin: 0;
    padding: 4px 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .steps li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    line-height: 1.6;
  }
  .steprow {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    width: 100%;
    margin: -6px -8px;
    padding: 6px 8px;
    box-sizing: content-box;
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    text-align: start;
    line-height: 1.6;
    transition: background 200ms;
  }
  .now .steprow {
    background: var(--select-bg);
  }
  .now .snum {
    background: var(--primary);
    color: var(--on-primary);
  }
  .snum {
    flex: none;
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    margin-top: 1px;
    border-radius: 999px;
    background: var(--select-bg);
    color: var(--primary);
    font-weight: 800;
    font-size: 0.9rem;
  }
  .stext {
    flex: 1;
  }
  .sub {
    margin: 6px 0 0;
    padding-inline-start: 20px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .steps .sub li {
    display: list-item;
  }
</style>
