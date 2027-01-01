// Press and hold (or right-click, or the keyboard's menu key) on an element.

export function longPress(node: HTMLElement, callback: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fired = false;
  let holding = false;
  let x = 0;
  let y = 0;
  const cancel = () => clearTimeout(timer);
  // Lifting the finger can count as a tap on whatever has just opened beneath
  // it, closing it or pressing one of its buttons. Ignore that one tap.
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    unswallow();
  };
  const unswallow = () => {
    removeEventListener('click', swallow, true);
    removeEventListener('pointerdown', unswallow, true);
  };

  const fire = () => {
    cancel();
    if (fired) return;
    fired = true;
    if (holding) {
      addEventListener('click', swallow, true);
      addEventListener('pointerdown', unswallow, true);
    }
    getSelection()?.removeAllRanges(); // in case the phone had started selecting
    callback();
  };
  const down = (e: PointerEvent) => {
    fired = false;
    if (e.button !== 0) return;
    holding = true;
    const release = () => {
      holding = false;
      removeEventListener('pointerup', release, true);
      removeEventListener('pointercancel', release, true);
    };
    addEventListener('pointerup', release, true);
    addEventListener('pointercancel', release, true);
    [x, y] = [e.clientX, e.clientY];
    timer = setTimeout(fire, 500);
  };
  // A finger that moves is scrolling the folder bar, not holding.
  const move = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - x, e.clientY - y) > 10) cancel();
  };
  const menu = (e: Event) => {
    e.preventDefault();
    fire();
  };
  // The tap that ends a long press must not also open the folder.
  const click = (e: Event) => {
    if (fired) e.preventDefault();
    fired = false;
  };
  const key = () => (fired = false);
  const events = { pointerdown: down, pointermove: move, pointerup: cancel, pointercancel: cancel, pointerleave: cancel, contextmenu: menu, click, keydown: key } as unknown as Record<string, EventListener>;
  for (const [name, fn] of Object.entries(events)) node.addEventListener(name, fn);
  return {
    update: (next: () => void) => (callback = next),
    destroy() {
      cancel();
      for (const [name, fn] of Object.entries(events)) node.removeEventListener(name, fn);
    }
  };
}
