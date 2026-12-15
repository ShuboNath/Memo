<script lang="ts">
  // The phone's own home screen with a few app icons.
  import Icon from '../components/Icon.svelte';
  import { t } from '../i18n/index.svelte';

  let {
    browser = false,
    ai = false,
    memo = false,
    browserTap,
    aiTap,
    memoTap
  }: { browser?: boolean; ai?: boolean; memo?: boolean; browserTap?: number; aiTap?: number; memoTap?: number } = $props();
</script>

<div class="screen homebg">
  <div class="apps">
    {#if browser}
      <span class="app" data-tap={browserTap}><span class="tile web"><Icon name="compass" size={22} /></span>{t.help.demo.browser}</span>
    {/if}
    {#if ai}
      <span class="app" data-tap={aiTap}><span class="tile ai"><Icon name="chat" size={22} /></span>{t.help.demo.aiApp}</span>
    {/if}
    {#each [1, 2, 3, 4, 5] as n (n)}
      <span class="app"><span class="tile"></span><span class="line" style="--w:30px"></span></span>
    {/each}
    {#if memo}
      <span class="app pop" data-tap={memoTap}><span class="tile"><img src="./icons/icon-192.png" alt="" /></span>Mémo</span>
    {/if}
  </div>
</div>
