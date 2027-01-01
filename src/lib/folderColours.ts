// Folder colours. '' is the default look. The shades are in theme/tokens.css.
// They differ in lightness as well as hue, so they stay apart with colour blindness.

export const FOLDER_COLOURS = ['', 'red', 'yellow', 'green', 'purple', 'grey'];

/** Colours from an earlier set, and the closest one now. */
const OLD: Record<string, string> = { orange: 'yellow', teal: 'green', pink: 'purple' };

/** A current colour name, or '' for the default and anything unknown. */
export const folderColour = (v: unknown): string => {
  if (typeof v !== 'string') return '';
  const c = OLD[v] ?? v;
  return FOLDER_COLOURS.includes(c) ? c : '';
};

export const colourVar = (v?: string) => {
  const c = folderColour(v);
  return c ? `var(--folder-${c})` : 'var(--primary)';
};
