<script lang="ts">
  // Mémo's home screen, drawn small. Tap targets are passed in by number.
  import Icon from '../components/Icon.svelte';
  import { t } from '../i18n/index.svelte';

  let {
    install = false,
    quiz = true,
    installTap,
    importTap,
    quizTap,
    bar = true,
    fab = true
  }: { install?: boolean; quiz?: boolean; installTap?: number; importTap?: number; quizTap?: number; bar?: boolean; fab?: boolean } = $props();
</script>

{#if bar}
  <div class="bar">
    <span class="grow">Mémo</span>
    <span class="ib"><Icon name="globe" size={14} /></span>
    <span class="ib"><Icon name="help" size={14} /></span>
    <span class="ib"><Icon name="settings" size={14} /></span>
  </div>
{/if}
<div class="body">
  <div class="url muted"><Icon name="search" size={11} />{t.home.search}</div>
  {#if install}
    <div class="card row">
      <img src="./icons/icon-192.png" alt="" width="28" height="28" style="border-radius:7px" />
      <span class="grow b">{t.home.install}</span>
      <span class="btn primary" data-tap={installTap}><Icon name="install" size={12} />{t.settings.install}</span>
    </div>
  {/if}
  <div class="b">{t.home.title}</div>
  {#if quiz}
    <div class="card row pop" data-tap={quizTap}>
      <span class="ring"></span>
      <span class="grow"><span class="b">{t.help.demo.quizName}</span><br /><span class="muted">{t.home.questions(10)}</span></span>
    </div>
  {/if}
  <div class="card row" style="opacity:.6">
    <span class="ring"></span>
    <span class="grow lines"><span class="line" style="--w:70%"></span><span class="line" style="--w:40%"></span></span>
  </div>
</div>
{#if fab}<span class="btn primary fab" data-tap={importTap}><Icon name="plus" size={13} />{t.home.import}</span>{/if}
