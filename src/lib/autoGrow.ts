// Makes a textarea as tall as its text. Once CSS `max-height` is reached,
// the text scrolls inside the box instead. Pass the value as the parameter
// so the box is measured again when it changes.

export function autoGrow(box: HTMLTextAreaElement, _value: string) {
  function fit() {
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight + box.offsetHeight - box.clientHeight}px`;
  }
  // After the new value and width are on screen.
  const later = () => requestAnimationFrame(fit);
  later();
  addEventListener('resize', later);
  return {
    update: later,
    destroy: () => removeEventListener('resize', later)
  };
}

/** A typed answer is one line of text, even though the box wraps it. */
export const oneLine = (text: string) => text.replace(/\s*[\r\n]+\s*/g, ' ');

/** Enter closes the keyboard rather than adding a line. */
export function doneOnEnter(e: KeyboardEvent) {
  if (e.key !== 'Enter' || e.isComposing) return;
  e.preventDefault();
  (e.currentTarget as HTMLElement).blur();
}
