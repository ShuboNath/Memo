// Press and hold an item in a list, then drag it up or down. Works with
// touch and mouse. The list's children need a `data-id`; the component owns
// the order and changes it when `onmove` asks.

export interface DragSortOptions {
  enabled: boolean;
  /** When set, a drag starts at once from this part of an item, without holding. */
  handle?: string;
  onstart: (id: string) => void;
  onmove: (id: string, toIndex: number) => void;
  onend: () => void;
}

const HOLD_MS = 400;
/** Moving further than this before the hold ends means the student is scrolling. */
const SLOP = 8;
/** Distance from the top or bottom of the screen where the page scrolls by itself. */
const EDGE = 90;

export function dragSort(list: HTMLElement, options: DragSortOptions) {
  let opts = options;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let frame = 0;
  let id: string | null = null;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let y = 0;
  /** Where inside the item it was picked up. */
  let grab = 0;
  let ignoreClick = false;

  const items = () => [...list.querySelectorAll<HTMLElement>(':scope > [data-id]')];

  function down(e: PointerEvent) {
    ignoreClick = false;
    if (!opts.enabled || id || e.button !== 0 || !e.isPrimary) return;
    const target = e.target as Element;
    const item = target.closest<HTMLElement>('[data-id]');
    // Without a handle, buttons such as "more" keep working.
    if (!item || (opts.handle ? !target.closest(opts.handle) : target.closest('button'))) return;
    id = item.dataset.id!;
    startX = e.clientX;
    startY = y = e.clientY;
    const start = () => {
      dragging = true;
      ignoreClick = true;
      grab = startY - item.getBoundingClientRect().top;
      navigator.vibrate?.(30);
      opts.onstart(id!);
      frame = requestAnimationFrame(step);
    };
    if (opts.handle) start();
    else timer = setTimeout(start, HOLD_MS);
  }

  function move(e: PointerEvent) {
    if (!id || !e.isPrimary) return;
    y = e.clientY;
    if (!dragging && Math.hypot(e.clientX - startX, e.clientY - startY) > SLOP) end();
  }

  /** Once per frame while dragging: scroll near the edges, follow the finger, swap places. */
  function step() {
    // A list with a handle scrolls inside itself; otherwise the page scrolls.
    if (opts.handle) {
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
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    const wasDragging = dragging;
    for (const el of items()) el.style.transform = '';
    id = null;
    dragging = false;
    if (wasDragging) opts.onend();
  }

  // The page must not scroll under a drag, and holding a link must not open
  // the browser's own menu or start its own drag.
  const touchmove = (e: TouchEvent) => dragging && e.cancelable && e.preventDefault();
  const menu = (e: Event) => opts.enabled && e.preventDefault();
  const click = (e: Event) => {
    if (!ignoreClick) return;
    e.preventDefault();
    e.stopPropagation();
    ignoreClick = false;
  };

  list.addEventListener('pointerdown', down);
  list.addEventListener('contextmenu', menu);
  list.addEventListener('dragstart', menu);
  list.addEventListener('click', click, true);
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
      list.removeEventListener('click', click, true);
      removeEventListener('pointermove', move);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
      removeEventListener('touchmove', touchmove);
    }
  };
}
