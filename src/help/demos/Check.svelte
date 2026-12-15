<script lang="ts">
  // Topic 7: check an answer, see the answer, read the explanation, retry.
  import Status from '../Status.svelte';
  import Question from '../Question.svelte';

  let { step, phase }: { step: number; phase: number } = $props();

  type View = { sel: number | null; ok: number[]; bad: number[]; banner: 'ok' | 'bad' | 'revealed' | null; flipped: boolean };
  const view = $derived.by<View>(() => {
    const v: View = { sel: null, ok: [], bad: [], banner: null, flipped: false };
    if (step === 0) {
      v.sel = 0;
      if (phase === 1) Object.assign(v, { ok: [0], banner: 'ok' });
    } else if (step === 1) {
      v.sel = phase >= 2 ? 0 : 2;
      if (phase === 1) Object.assign(v, { bad: [2], banner: 'bad' });
      if (phase === 3) Object.assign(v, { ok: [0], banner: 'ok' });
    } else if (step === 2) {
      if (phase === 1) Object.assign(v, { ok: [0], banner: 'revealed' });
    } else if (step === 3) {
      Object.assign(v, { sel: 0, ok: [0], banner: 'ok', flipped: phase === 1 });
    } else if (phase === 0) Object.assign(v, { sel: 0, ok: [0], banner: 'ok' });
    return v;
  });
</script>

<div class="screen">
  <Status />
  <Question
    {...view}
    checkTap={step === 0 ? 0 : step === 1 ? (phase === 0 ? 0 : 2) : undefined}
    optTap={step === 1 && phase === 1 ? { 0: 1 } : {}}
    showTap={step === 2 ? 0 : undefined}
    explainTap={step === 3 ? 0 : undefined}
    hideTap={step === 3 ? 1 : undefined}
    retryTap={step === 4 ? 0 : undefined}
  />
</div>
