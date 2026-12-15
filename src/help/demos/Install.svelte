<script lang="ts">
  // Topic 2: put Mémo on the home screen (Android and iPhone).
  import { fade, fly } from 'svelte/transition';
  import Icon from '../../components/Icon.svelte';
  import Status from '../Status.svelte';
  import HomeScreen from '../HomeScreen.svelte';
  import MiniHome from '../MiniHome.svelte';
  import { duration } from '../../theme/theme';
  import { t } from '../../i18n/index.svelte';

  let { step, phase }: { step: number; phase: number } = $props();
  const d = (ms: number) => ({ duration: duration(ms) });
</script>

{#snippet browserTop()}
  <div class="bar" style="font-weight:600">
    <span class="url"><Icon name="info" size={10} />Mémo</span>
  </div>
{/snippet}

{#if step === 0}
  {#if phase === 0}
    <HomeScreen browser browserTap={0} />
  {:else}
    <div class="screen" in:fade={d(200)}><Status />{@render browserTop()}<MiniHome bar={false} /></div>
  {/if}
{:else if step === 1}
  {#if phase < 2}
    <div class="screen">
      <Status />{@render browserTop()}<MiniHome bar={false} install installTap={0} />
      {#if phase === 1}
        <div class="scrim" transition:fade={d(150)}></div>
        <div class="dialog" in:fade={d(200)}>
          <span class="row"><img src="./icons/icon-192.png" alt="" width="30" height="30" style="border-radius:8px" /><span class="b" style="font-size:13px">{t.help.demo.installApp}</span></span>
          <span class="muted">Mémo</span>
          <span class="row" style="justify-content:flex-end"><span class="btn">{t.common.cancel}</span><span class="btn primary" data-tap={1}>{t.settings.install}</span></span>
        </div>
      {/if}
    </div>
  {:else}
    <HomeScreen browser memo />
  {/if}
{:else if step === 2}
  {#if phase < 2}
    <div class="screen">
      <Status />
      <div class="body" style="padding:0;position:relative"><MiniHome bar={false} fab={false} /></div>
      <div class="toolbar">
        <Icon name="back" size={16} /><Icon name="next" size={16} />
        <span class="ib" data-tap={0}><Icon name="share" size={16} /></span>
        <Icon name="book" size={16} /><Icon name="list" size={16} />
      </div>
      <div class="bar" style="font-weight:600;border-top:1px solid var(--border)"><span class="url"><Icon name="info" size={10} />Mémo</span></div>
      {#if phase === 1}
        <div class="scrim" transition:fade={d(150)}></div>
        <div class="sheet" in:fly={{ y: 160, duration: duration(260) }}>
          <span class="grip"></span>
          <span class="row" style="justify-content:space-around;padding:4px 0">
            {#each [1, 2, 3, 4] as n (n)}<span class="app"><span class="tile"></span></span>{/each}
          </span>
          <span class="item"><Icon name="clipboard" size={13} /><span class="grow">{t.common.copy}</span></span>
          <span class="item" data-tap={1}><Icon name="plus" size={13} /><span class="grow b">{t.help.demo.addToHome}</span></span>
          <span class="item"><Icon name="book" size={13} /><span class="grow"><span class="line" style="--w:50%"></span></span></span>
        </div>
      {/if}
    </div>
  {:else if phase === 2}
    <div class="screen" in:fade={d(200)}>
      <Status />
      <div class="bar"><span class="grow muted" style="font-weight:600">{t.common.cancel}</span><span class="grow" style="text-align:center">{t.help.demo.addToHome}</span><span class="grow" style="text-align:end;color:var(--accent)"><span data-tap={2}>{t.help.demo.add}</span></span></div>
      <div class="body">
        <div class="card row"><img src="./icons/icon-192.png" alt="" width="40" height="40" style="border-radius:10px" /><span class="b" style="font-size:13px">Mémo</span></div>
      </div>
    </div>
  {:else}
    <HomeScreen browser memo />
  {/if}
{:else if phase === 0}
  <HomeScreen browser memo memoTap={0} />
{:else}
  <div class="screen" in:fade={d(200)}><Status /><MiniHome /></div>
{/if}
