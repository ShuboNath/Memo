<script lang="ts">
  // Plays a topic's animated example: a fingertip moves to each tap target,
  // taps it, and the mock screen changes. The step being shown is bound to the
  // Help screen so the matching written step lights up.
  //
  // With full animations it plays by itself. With reduced or no animations it
  // waits for Play and the finger jumps instead of gliding. It pauses when the
  // page is hidden or the example is scrolled out of view.
  import './demo.css';
  import { onMount, tick } from 'svelte';
  import Icon from '../components/Icon.svelte';
  import { t } from '../i18n/index.svelte';
  import { useSlide } from '../theme/theme';
  import type { Demo } from './demos';

  let { demo, step = $bindable(0) }: { demo: Demo; step?: number } = $props();

  const glide = useSlide();
  let phase = $state(0);
  let playing = $state(glide);
  let inView = $state(true);
  let pageShown = $state(typeof document === 'undefined' || !document.hidden);
  let finger = $state({ x: 0, y: 0, show: false, press: false, move: 0 });
  let surface: HTMLDivElement;
  let run = 0;

  class Stopped {}
  function wait(ms: number, token: number): Promise<void> {
    return new Promise((resolve, reject) => setTimeout(() => (token === run ? resolve() : reject(new Stopped())), ms));
  }

  async function aim(tap: number, move: number): Promise<boolean> {
    await tick();
    const el = surface?.querySelector<HTMLElement>(`[data-tap="${tap}"]`);
    if (!el) return (finger.show = false);
    const box = surface.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = r.left - box.left + r.width / 2;
    const y = r.top - box.top + r.height / 2;
    if (!finger.show && move) {
      // Come in from just below the target rather than from wherever it last was.
      finger = { ...finger, x, y: y + 70, show: true, move: 0 };
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    finger = { ...finger, x, y, show: true, move };
    return true;
  }

  async function loop(token: number, from: number): Promise<void> {
    let s = from;
    const move = glide ? 600 : 0;
    try {
      for (;;) {
        step = s;
        phase = 0;
        finger.press = false;
        await wait(250, token);
        if (!demo.taps[s]) finger.show = false;
        await wait(450, token);
        for (let p = 0; p < demo.taps[s]; p++) {
          await aim(p, move);
          await wait(move + 150, token);
          finger.press = true;
          await wait(180, token);
          phase = p + 1;
          await wait(200, token);
          finger.press = false;
          if (p < demo.taps[s] - 1) await wait(650, token);
        }
        await wait(350, token);
        finger.show = false;
        await wait(demo.hold?.[s] ?? 1300, token);
        s = (s + 1) % demo.taps.length;
      }
    } catch (e) {
      if (!(e instanceof Stopped)) throw e;
    }
  }

  /** Shows a still of step `s`, with the finger resting on its first tap. */
  async function still(s: number): Promise<void> {
    step = s;
    phase = 0;
    finger.press = false;
    if (demo.taps[s]) await aim(0, 0);
    else finger.show = false;
  }

  function restart(from: number): void {
    run += 1;
    if (playing && inView && pageShown) void loop(run, from);
    else void still(from);
  }

  /** Called when the student taps a written step. */
  export function goTo(s: number): void {
    restart(s);
  }

  function toggle(): void {
    playing = !playing;
    restart(step);
  }

  onMount(() => {
    const onVis = () => {
      pageShown = !document.hidden;
      restart(step);
    };
    document.addEventListener('visibilitychange', onVis);
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === inView) return;
      inView = entry.isIntersecting;
      restart(step);
    });
    io.observe(surface);
    restart(0);
    return () => {
      run += 1;
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  });

  const View = $derived(demo.view);
</script>

<div class="player">
  <div class="demo"><div class="phone" role="img" aria-label={t.help.demo.label}>
    <div class="screen" bind:this={surface} aria-hidden="true" inert>
      <View {step} {phase} />
      <span
        class="finger"
        class:press={finger.press}
        style="transform: translate({finger.x}px, {finger.y}px); opacity: {finger.show ? 1 : 0}; --move: {finger.move}ms"
      ></span>
    </div>
  </div></div>
  <div class="controls">
    <button class="btn small" onclick={toggle} aria-label={playing ? t.help.demo.pause : t.help.demo.play}>
      <Icon name={playing ? 'pause' : 'play'} size={18} />{playing ? t.help.demo.pause : t.help.demo.play}
    </button>
    <span class="muted hint">{t.help.demo.tapStep}</span>
  </div>
</div>

<style>
  .player {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 6px;
  }
  .controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .hint {
    font-size: 0.85rem;
    text-align: center;
  }
</style>
