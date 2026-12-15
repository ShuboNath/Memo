// The animated examples in Help, by topic number (0 = the first topic).
// `taps` is how many taps each step shows, one entry per step of the topic;
// the view marks each tap target with data-tap="0", "1", ... in order.
// `hold` is how long to stay on a step after its last tap, in ms.

import type { Component } from 'svelte';
import Install from './Install.svelte';
import GetFile from './GetFile.svelte';
import AskAi from './AskAi.svelte';
import Bring from './Bring.svelte';
import Answer from './Answer.svelte';
import Check from './Check.svelte';

export type Demo = {
  view: Component<{ step: number; phase: number }>;
  taps: number[];
  hold?: number[];
};

export const DEMOS: Record<number, Demo> = {
  1: { view: Install, taps: [1, 2, 3, 1] },
  2: { view: GetFile, taps: [1, 2, 1, 0], hold: [1300, 1500, 1300, 2600] },
  3: { view: AskAi, taps: [2, 3, 2, 1, 1, 1], hold: [1300, 1300, 1300, 2800, 2200, 3000] },
  4: { view: Bring, taps: [1, 1, 1, 1, 2] },
  5: { view: Answer, taps: [1, 1, 1, 1, 0], hold: [1300, 1300, 1300, 1300, 2400] },
  6: { view: Check, taps: [1, 3, 1, 2, 1] }
};
