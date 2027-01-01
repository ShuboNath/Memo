// Folder colours. '' is the default look. The shades are in theme/tokens.css.

export const FOLDER_COLOURS = ['', 'red', 'orange', 'green', 'teal', 'purple', 'pink'];

export const isFolderColour = (v: unknown): v is string => typeof v === 'string' && FOLDER_COLOURS.includes(v);

export const colourVar = (c?: string) => (c && isFolderColour(c) ? `var(--folder-${c})` : 'var(--primary)');
