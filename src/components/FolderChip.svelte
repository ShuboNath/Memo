<script lang="ts">
  // One coloured folder button. Used by the folder bar and the All folders window.
  import Icon from './Icon.svelte';
  import { longPress } from '../lib/longPress';
  import { colourVar, folderColour } from '../lib/folderColours';
  import { href } from '../lib/router.svelte';
  import type { Folder } from '../storage/repo';

  let { folder, current, onmenu, onopen }: { folder: Folder; current: boolean; onmenu: (f: Folder) => void; onopen?: () => void } = $props();
</script>

<a
  class="chip folder-chip"
  class:coloured={folderColour(folder.colour)}
  style:--fc={colourVar(folder.colour)}
  href={href('folder', folder.id)}
  draggable="false"
  aria-current={current ? 'page' : undefined}
  use:longPress={() => onmenu(folder)}
  onclick={(e) => !e.defaultPrevented && onopen?.()}><Icon name="folder" size={16} />{folder.name}</a
>

<style>
  /* Every folder is a solid fill. The default blue takes the app's own text
     colour for it; the lighter colours take dark text. */
  .folder-chip {
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    text-decoration: none;
    border: 3px solid var(--fc);
    background: var(--fc);
    color: var(--on-primary);
  }
  .coloured {
    color: var(--folder-text);
  }
  /* The open folder: a ring with a gap, visible on every colour. */
  .folder-chip[aria-current] {
    border-color: var(--text);
    box-shadow: inset 0 0 0 2px var(--bg);
  }
</style>
