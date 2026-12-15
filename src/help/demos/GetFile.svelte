<script lang="ts">
  // Topic 3: get the instruction file and send it to an AI app.
  import { fade, fly } from 'svelte/transition';
  import Icon from '../../components/Icon.svelte';
  import Status from '../Status.svelte';
  import AiChat from '../AiChat.svelte';
  import { duration } from '../../theme/theme';
  import { t } from '../../i18n/index.svelte';
  import { INSTRUCTIONS_FILE_NAME } from '../../lib/instructions';

  let { step, phase }: { step: number; phase: number } = $props();
  const d = (ms: number) => ({ duration: duration(ms) });
</script>

{#snippet instructions(shareTap?: number, copyTap?: number)}
  <div class="bar"><span class="ib"><Icon name="back" size={14} /></span><span class="grow">{t.instructions.title}</span></div>
  <div class="body">
    <span class="lines"><span class="line"></span><span class="line" style="--w:80%"></span></span>
    <span class="btn primary block" data-tap={shareTap}><Icon name="share" size={12} />{t.instructions.share}</span>
    <span class="row">
      <span class="btn grow" data-tap={copyTap}><Icon name="clipboard" size={12} />{t.common.copy}</span>
      <span class="btn grow"><Icon name="download" size={12} />{t.instructions.download}</span>
    </span>
    <div class="card lines"><span class="line" style="--w:90%"></span><span class="line" style="--w:70%"></span><span class="line" style="--w:80%"></span><span class="line" style="--w:40%"></span></div>
  </div>
{/snippet}

<div class="screen">
  <Status />
  {#if step === 0}
    {#if phase === 0}
      <div class="bar"><span class="ib"><Icon name="back" size={14} /></span><span class="grow">{t.help.title}</span></div>
      <div class="body">
        <span class="lines"><span class="line"></span><span class="line" style="--w:70%"></span></span>
        <span class="btn primary block" data-tap={0}><Icon name="book" size={12} />{t.help.instructionsButton}</span>
        {#each [1, 2, 3, 4] as n (n)}<span class="card row"><span class="ib" style="background:var(--primary);color:var(--on-primary);width:18px;height:18px;font-size:9px">{n}</span><span class="line" style="--w:60%"></span></span>{/each}
      </div>
    {:else}
      <div class="screen" style="top:20px" in:fade={d(200)}>{@render instructions()}</div>
    {/if}
  {:else if step === 1}
    {#if phase < 2}
      {@render instructions(0)}
      {#if phase === 1}
        <div class="scrim" transition:fade={d(150)}></div>
        <div class="sheet" in:fly={{ y: 160, duration: duration(260) }}>
          <span class="grip"></span>
          <span class="b">{t.help.demo.share}</span>
          <span class="chip fname" style="align-self:flex-start"><Icon name="file" size={10} />{INSTRUCTIONS_FILE_NAME}</span>
          <span class="row" style="justify-content:space-around;padding:6px 0">
            <span class="app" data-tap={1}><span class="tile ai"><Icon name="chat" size={20} /></span>{t.help.demo.aiApp}</span>
            {#each [1, 2, 3] as n (n)}<span class="app"><span class="tile"></span><span class="line" style="--w:28px"></span></span>{/each}
          </span>
        </div>
      {/if}
    {:else}
      <div class="screen" style="top:20px" in:fade={d(200)}><AiChat file /></div>
    {/if}
  {:else if step === 2}
    {@render instructions(undefined, 0)}
    {#if phase === 1}<span class="toast" in:fade={d(150)}>{t.common.copied}</span>{/if}
  {:else}
    <div class="body" style="justify-content:center;align-items:center;gap:14px">
      <div class="card pop" style="width:150px;display:flex;flex-direction:column;gap:6px;align-items:center">
        <span style="color:var(--accent)"><Icon name="file" size={34} /></span>
        <span class="chip fname">{INSTRUCTIONS_FILE_NAME}</span>
        <span class="lines" style="width:100%"><span class="line"></span><span class="line" style="--w:80%"></span><span class="line" style="--w:60%"></span></span>
      </div>
      <span class="muted"><Icon name="down" size={22} /></span>
      <span class="app pop"><span class="tile ai"><Icon name="chat" size={22} /></span>{t.help.demo.aiApp}</span>
    </div>
  {/if}
</div>
