<script lang="ts">
  let {
    value,
    size = 44,
    stroke = 5,
    label = '',
    colour = 'var(--accent)'
  }: { value: number; size?: number; stroke?: number; label?: string; colour?: string } = $props();

  const r = $derived((size - stroke) / 2);
  const c = $derived(2 * Math.PI * r);
  const v = $derived(Math.max(0, Math.min(1, value || 0)));
</script>

<svg width={size} height={size} viewBox="0 0 {size} {size}" role="img" aria-label={label}>
  <circle cx={size / 2} cy={size / 2} {r} fill="none" stroke="var(--surface-2)" stroke-width={stroke} />
  <circle
    cx={size / 2}
    cy={size / 2}
    {r}
    fill="none"
    stroke={colour}
    stroke-width={stroke}
    stroke-linecap="round"
    stroke-dasharray={c}
    stroke-dashoffset={c * (1 - v)}
    transform="rotate(-90 {size / 2} {size / 2})"
    style="transition: stroke-dashoffset 700ms var(--ease)"
  />
</svg>
