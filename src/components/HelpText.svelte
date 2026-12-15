<script lang="ts" module>
  // Help text can name real buttons and show their icons:
  //   [[question.check]]  -> the button's label in the current language, in bold
  //   {check}             -> the icon that button shows
  // So the manual always matches what students see, in every language.
  export const HELP_TOKEN = /\[\[([\w.]+)\]\]|\{(\w+)\}/g;

  export function labelFor(source: unknown, path: string): string | null {
    let v: unknown = source;
    for (const part of path.split('.')) v = (v as Record<string, unknown> | undefined)?.[part];
    return typeof v === 'string' ? v : null;
  }
</script>

<script lang="ts">
  import Icon from './Icon.svelte';
  import { t } from '../i18n/index.svelte';

  let { text }: { text: string } = $props();

  type Part = { kind: 'text'; value: string } | { kind: 'label'; value: string } | { kind: 'icon'; value: string };

  const parts = $derived.by(() => {
    const out: Part[] = [];
    let last = 0;
    for (const m of text.matchAll(HELP_TOKEN)) {
      if (m.index! > last) out.push({ kind: 'text', value: text.slice(last, m.index) });
      if (m[1]) out.push({ kind: 'label', value: labelFor(t, m[1]) ?? m[1] });
      else out.push({ kind: 'icon', value: m[2] });
      last = m.index! + m[0].length;
    }
    if (last < text.length) out.push({ kind: 'text', value: text.slice(last) });
    return out;
  });
</script>

{#each parts as part, i (i)}{#if part.kind === 'text'}{part.value}{:else if part.kind === 'label'}<strong>{part.value}</strong>{:else}<span
      class="ic"
      aria-hidden="true"><Icon name={part.value} size={16} stroke={2.25} /></span
    >{/if}{/each}

<style>
  .ic {
    display: inline-grid;
    place-items: center;
    width: 26px;
    height: 26px;
    margin: 0 2px;
    border-radius: 8px;
    background: var(--surface-2);
    color: var(--primary);
    vertical-align: middle;
  }
  strong {
    color: var(--primary);
  }
</style>
