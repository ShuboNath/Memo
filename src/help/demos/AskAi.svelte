<script lang="ts">
  // Topic 4: ask an AI app to make the quiz.
  import { fade, fly } from 'svelte/transition';
  import Icon from '../../components/Icon.svelte';
  import Status from '../Status.svelte';
  import HomeScreen from '../HomeScreen.svelte';
  import AiChat from '../AiChat.svelte';
  import { duration, useSlide } from '../../theme/theme';
  import { t } from '../../i18n/index.svelte';

  let { step, phase }: { step: number; phase: number } = $props();
  const d = (ms: number) => ({ duration: duration(ms) });

  // Step 4 types the message out letter by letter, step 5 adds what the student
  // wants, and step 6 sends it and shows the AI "thinking".
  let typed = $state(0);
  let replied = $state(false);
  const prompt = $derived(t.instructions.prompt);
  const withPreference = $derived(`${prompt} ${t.help.demo.preference}`);
  $effect(() => {
    if ((step !== 3 && step !== 4) || phase < 1) return void (typed = 0);
    const from = step === 3 ? 0 : prompt.length;
    const full = step === 3 ? prompt.length : withPreference.length;
    if (!useSlide()) return void (typed = full);
    typed = from;
    const id = setInterval(() => (typed < full ? (typed += 1) : clearInterval(id)), 32);
    return () => clearInterval(id);
  });
  $effect(() => {
    replied = false;
    if (step !== 5 || phase < 1) return;
    const id = setTimeout(() => (replied = true), useSlide() ? 1100 : 0);
    return () => clearTimeout(id);
  });
</script>

{#if step === 0 && phase === 0}
  <HomeScreen ai aiTap={0} />
{:else}
  <div class="screen" in:fade={d(200)}>
    <Status />
    {#if step === 0}
      <AiChat history={phase === 1} newChatTap={1} />
    {:else if step === 1}
      <AiChat plusTap={0} photo={phase === 3} />
      {#if phase === 1 || phase === 2}
        <div class="scrim" transition:fade={d(150)}></div>
        <div class="sheet" in:fly={{ y: 160, duration: duration(260) }}>
          <span class="grip"></span>
          {#if phase === 1}
            <span class="item" data-tap={1}><Icon name="image" size={14} /><span class="grow b">{t.help.demo.photos}</span></span>
            <span class="item"><Icon name="file" size={14} /><span class="grow">{t.help.demo.files}</span></span>
          {:else}
            <span class="b">{t.help.demo.photos}</span>
            <span style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px">
              {#each [0, 1, 2, 3, 4, 5] as n (n)}<span class="thumb" style="width:100%;height:48px" data-tap={n === 0 ? 2 : undefined}></span>{/each}
            </span>
          {/if}
        </div>
      {/if}
    {:else if step === 2}
      <AiChat photo file={phase === 2} fieldTap={0} />
      {#if phase === 1}
        <span class="toast" style="inset-inline:auto;inset-inline-start:58px;inset-block-end:52px;padding:5px 14px" in:fade={d(150)} data-tap={1}>{t.importer.paste}</span>
      {/if}
    {:else if step === 3}
      <AiChat photo file fieldTap={0} text={prompt.slice(0, typed)} caret={phase === 1 && typed < prompt.length} />
    {:else if step === 4}
      <AiChat
        photo
        file
        fieldTap={0}
        text={phase === 0 ? prompt : withPreference.slice(0, typed)}
        caret={phase === 1 && typed < withPreference.length}
      />
    {:else}
      <AiChat
        photo={phase === 0}
        file={phase === 0}
        text={phase === 0 ? withPreference : ''}
        sendTap={0}
        sent={phase >= 1 ? { photo: true, file: true, text: withPreference } : null}
        reply={phase < 1 ? 'none' : replied ? 'done' : 'typing'}
      />
    {/if}
  </div>
{/if}
