// Drag an item of a list up or down by its handle. Works with touch and mouse. The list's children need a `data-id`; the component owns
// the order and changes it when `onmove` asks.

export interface DragSortOptions {
  enabled: boolean;
  /** Selector of the part of an item that starts a drag. */
  handle: string;
  onstart: (id: string) => void;
  onmove: (id: string, toIndex: number) => void;
  onend: () => void;
}

/** Distance from the top or bottom of the screen where the page scrolls by itself. */
const EDGE = 90;

export function dragSort(list: HTMLElement, options: DragSortOptions) {
  let opts = options;
  let frame = 0;
  let id: string | null = null;
  let dragging = false;
  let y = 0;
  /** Where inside the item it was picked up. */
  let grab = 0;

  const items = () => [...list.querySelectorAll<HTMLElement>(':scope > [data-id]')];

  function down(e: PointerEvent) {
    if (!opts.enabled || id || e.button !== 0 || !e.isPrimary) return;
    const target = e.target as Element;
    const item = target.closest<HTMLElement>('[data-id]');
    if (!item || !target.closest(opts.handle)) return;
    id = item.dataset.id!;
    dragging = true;
    y = e.clientY;
    grab = y - item.getBoundingClientRect().top;
    navigator.vibrate?.(30);
    opts.onstart(id);
    frame = requestAnimationFrame(step);
  }

  function move(e: PointerEvent) {
    if (id && e.isPrimary) y = e.clientY;
  }

  /** Once per frame while dragging: scroll near the edges, follow the finger, swap places. */
  function step() {
    // A list that scrolls inside itself does so; otherwise the page scrolls.
    if (getComputedStyle(list).overflowY !== 'visible') {
      const box = list.getBoundingClientRect();
      if (y < box.top + 30) list.scrollTop -= 6;
      else if (y > box.bottom - 30) list.scrollTop += 6;
    } else if (y < EDGE) scrollBy(0, -Math.ceil((EDGE - y) / 6));
    else if (y > innerHeight - EDGE) scrollBy(0, Math.ceil((y - innerHeight + EDGE) / 6));

    const all = items();
    const i = all.findIndex((el) => el.dataset.id === id);
    const el = all[i];
    if (!el) return end();
    // offsetTop ignores transforms, so it is the item's resting place.
    const top = y - grab - list.getBoundingClientRect().top + list.scrollTop;
    el.style.transform = `translateY(${top - el.offsetTop}px)`;
    const centre = top + el.offsetHeight / 2;
    const prev = all[i - 1];
    const next = all[i + 1];
    if (prev && centre < prev.offsetTop + prev.offsetHeight / 2) opts.onmove(id!, i - 1);
    else if (next && centre > next.offsetTop + next.offsetHeight / 2) opts.onmove(id!, i + 1);
    frame = requestAnimationFrame(step);
  }

  function end() {
    cancelAnimationFrame(frame);
    const wasDragging = dragging;
    for (const el of items()) el.style.transform = '';
    id = null;
    dragging = false;
    if (wasDragging) opts.onend();
  }

  // The page must not scroll under a drag, and holding must not open a menu.
  const touchmove = (e: TouchEvent) => dragging && e.cancelable && e.preventDefault();
  const menu = (e: Event) => opts.enabled && e.preventDefault();
  list.addEventListener('pointerdown', down);
  list.addEventListener('contextmenu', menu);
  list.addEventListener('dragstart', menu);
  addEventListener('pointermove', move);
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  addEventListener('touchmove', touchmove, { passive: false });

  return {
    update(next: DragSortOptions) {
      opts = next;
    },
    destroy() {
      end();
      list.removeEventListener('pointerdown', down);
      list.removeEventListener('contextmenu', menu);
      list.removeEventListener('dragstart', menu);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
      removeEventListener('touchmove', touchmove);
    }
  };
}
