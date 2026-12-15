<script lang="ts">
  // Topic 6: open a quiz and answer the questions.
  import { fade, fly } from 'svelte/transition';
  import Icon from '../../components/Icon.svelte';
  import Status from '../Status.svelte';
  import MiniHome from '../MiniHome.svelte';
  import Question from '../Question.svelte';
  import { duration, useSlide } from '../../theme/theme';
  import { lang, t } from '../../i18n/index.svelte';

  let { step, phase }: { step: number; phase: number } = $props();
  const d = (ms: number) => ({ duration: duration(ms) });
  const slideIn = () => ({ x: useSlide() ? (lang.dir === 'rtl' ? -200 : 200) : 0, duration: duration(260) });
</script>

<div class="screen">
  <Status />
  {#if step === 0 && phase === 0}
    <MiniHome quizTap={0} />
  {:else if step < 2 && !(step === 1 && phase === 1)}
    <div class="screen" style="top:20px" in:fade={d(200)}>
      <div class="bar"><span class="ib"><Icon name="back" size={14} /></span><span class="grow">{t.help.demo.quizName}</span></div>
      <div class="body">
        {#each [1, 2] as n (n)}
          <div class="card" style="display:flex;flex-direction:column;gap:5px">
            <span class="b">{t.outline.sectionOnly(n)}</span>
            <span class="row">{#each [1, 2, 3, 4, 5] as q (q)}<span class="ring" style="width:18px;height:18px"></span>{/each}</span>
          </div>
        {/each}
      </div>
      <div class="foot"><span class="btn primary block" data-tap={step === 1 ? 0 : undefined}>{t.outline.start}</span></div>
    </div>
  {:else if step === 3 && phase === 1}
    {#key 'q2'}<div class="screen" style="top:20px" in:fly={slideIn()}><Question n={2} blank /></div>{/key}
  {:else}
    <div class="screen" style="top:20px" in:fade={d(200)}>
      <Question
        sel={(step === 2 && phase === 1) || step >= 3 ? 0 : null}
        optTap={step === 2 ? { 0: 0 } : {}}
        nextTap={step === 3 ? 0 : undefined}
        banner={step === 4 ? 'saved' : null}
      />
    </div>
  {/if}
</div>
