// Press and hold (or right-click, or the keyboard's menu key) on an element.

export function longPress(node: HTMLElement, callback: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fired = false;
  let x = 0;
  let y = 0;
  const cancel = () => clearTimeout(timer);
  const fire = () => {
    cancel();
    if (fired) return;
    fired = true;
    callback();
  };
  const down = (e: PointerEvent) => {
    fired = false;
    if (e.button !== 0) return;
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
