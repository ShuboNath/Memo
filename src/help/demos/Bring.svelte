<script lang="ts">
  // Topic 5: bring the quiz from the AI app into Mémo.
  import { fade, fly } from 'svelte/transition';
  import Icon from '../../components/Icon.svelte';
  import Status from '../Status.svelte';
  import AiChat from '../AiChat.svelte';
  import MiniHome from '../MiniHome.svelte';
  import { duration } from '../../theme/theme';
  import { t } from '../../i18n/index.svelte';

  let { step, phase }: { step: number; phase: number } = $props();
  const d = (ms: number) => ({ duration: duration(ms) });
  const pasted = '@@BEGIN ASSESSMENT\nFORMAT: 1\nTITLE: ...\n@@SECTION\nTYPE: MCQ\nQ: ...';
  const sent = $derived({ photo: true, file: true, text: `${t.instructions.prompt} ${t.help.demo.preference}` });
</script>

{#snippet importer(filled: boolean, pasteTap?: number, saveTap?: number)}
  <div class="bar"><span class="ib"><Icon name="back" size={14} /></span><span class="grow">{t.importer.title}</span></div>
  <div class="body">
    <span class="row"><span class="btn primary grow" style="min-height:22px">{t.importer.paste}</span><span class="btn grow" style="min-height:22px">{t.importer.upload}</span></span>
    <span class="btn block" data-tap={pasteTap}><Icon name="clipboard" size={12} />{t.importer.pasteButton}</span>
    <div class="pastebox">{#if filled}<span class="pop" style="display:block">{pasted}</span>{/if}</div>
    {#if filled}
      <div class="card pop" style="display:flex;flex-direction:column;gap:3px">
        <span class="b">{t.help.demo.quizName}</span>
        <span class="muted">{t.importer.summary(2, 10)}</span>
        <span style="color:var(--correct)"><Icon name="check" size={11} /> {t.importer.noProblems}</span>
      </div>
      <span class="btn primary block" data-tap={saveTap}>{t.importer.save}</span>
    {/if}
  </div>
{/snippet}

<div class="screen">
  <Status />
  {#if step === 0}
    <AiChat {sent} reply="done" copyTap={0} />
    {#if phase === 1}<span class="toast" in:fade={d(150)}>{t.common.copied}</span>{/if}
  {:else if step === 1}
    {#if phase === 0}
      <MiniHome importTap={0} quiz={false} />
    {:else}
      <div class="screen" style="top:20px" in:fade={d(200)}>{@render importer(false)}</div>
    {/if}
  {:else if step === 2}
    {@render importer(phase === 1, 0)}
  {:else if step === 3}
    {#if phase === 0}
      {@render importer(true, undefined, 0)}
    {:else}
      <div class="screen" style="top:20px" in:fade={d(200)}>
        <MiniHome />
        <span class="toast">{t.importer.saved}</span>
      </div>
    {/if}
  {:else if phase < 2}
    <AiChat {sent} reply="done" shareTap={0} />
    {#if phase === 1}
      <div class="scrim" transition:fade={d(150)}></div>
      <div class="sheet" in:fly={{ y: 160, duration: duration(260) }}>
        <span class="grip"></span>
        <span class="b">{t.help.demo.share}</span>
        <span class="row" style="justify-content:space-around;padding:6px 0">
          <span class="app" data-tap={1}><span class="tile"><img src="./icons/icon-192.png" alt="" /></span>Mémo</span>
          {#each [1, 2, 3] as n (n)}<span class="app"><span class="tile"></span><span class="line" style="--w:28px"></span></span>{/each}
        </span>
      </div>
    {/if}
  {:else}
    <div class="screen" style="top:20px" in:fade={d(200)}>{@render importer(true)}</div>
  {/if}
</div>
