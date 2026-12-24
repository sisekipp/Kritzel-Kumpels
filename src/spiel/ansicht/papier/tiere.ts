import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

/** Feld für jedes Tier; es schaut nach rechts und steht mit den Füßen auf dem unteren Rand. */
export const TIERBLATT = { breite: 130, hoehe: 104 } as const;

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

const marienkaefer: Maler = (stift) => {
  strich(stift, [TINTE, 5], [38, 80], [34, 96]);
  strich(stift, [TINTE, 5], [62, 82], [62, 98]);
  strich(stift, [TINTE, 5], [84, 80], [90, 96]);
  strich(stift, [TINTE, 3], [98, 48], [110, 28]);
  klebe(stift, oval([97, 64], 19, 19), TINTE);
  klebe(stift, kuppel(58, 84, 44, 56), '#e4404a', 3);
  strich(stift, [TINTE, 3], [58, 30], [58, 82]);
  for (const [x, y] of [
    [38, 52],
    [44, 72],
    [74, 50],
    [78, 71],
  ] as const) {
    punkt(stift, [x, y], 7, TINTE);
  }
  auge(stift, 102, 59);
};

const schmetterling: Maler = (stift) => {
  for (const [x, y, breit, hoch, winkel, farbe] of [
    [40, 34, 32, 24, 0.5, '#f59b32'],
    [92, 34, 32, 24, -0.5, '#f59b32'],
    [46, 72, 22, 19, -0.4, '#ef6f7b'],
    [86, 72, 22, 19, 0.4, '#ef6f7b'],
  ] as const) {
    klebe(stift, oval([x, y], breit, hoch, winkel), farbe);
    punkt(stift, [x, y], 8, '#fff1b8');
  }
  klebe(stift, oval([66, 56], 8, 34), '#6b4a8a');
  strich(stift, [TINTE, 3], [64, 26], [54, 8]);
  strich(stift, [TINTE, 3], [68, 26], [78, 8]);
  auge(stift, 68, 32, 5);
};

const schnecke: Maler = (stift) => {
  klebe(stift, kuppel(64, 98, 56, 24), '#f2c98a');
  klebe(stift, block([96, 44], 18, 48, 9), '#f2c98a');
  strich(stift, [TINTE, 3], [102, 46], [98, 26]);
  strich(stift, [TINTE, 3], [110, 46], [116, 26]);
  punkt(stift, [98, 24], 5, TINTE);
  punkt(stift, [116, 24], 5, TINTE);
  klebe(stift, oval([52, 54], 35, 34), '#9a62c4', 3);
  klebe(stift, oval([52, 54], 22, 21), '#c79be0');
  klebe(stift, oval([52, 54], 9, 9), '#9a62c4');
  auge(stift, 107, 58, 6);
  laechle(stift, 107, 70, 6);
};

const krabbe: Maler = (stift) => {
  for (const seite of [-1, 1]) {
    const x = 65 + seite * 40;
    strich(stift, ['#c43a2c', 6], [x, 74], [x + seite * 14, 98]);
    strich(stift, ['#c43a2c', 6], [x - seite * 14, 80], [x - seite * 8, 99]);
    strich(stift, ['#c43a2c', 7], [x, 60], [x + seite * 12, 34]);
    klebe(stift, oval([x + seite * 9, 26], 15, 13), '#ef6242');
    klebe(stift, eck([x + seite * 9, 26], [x + seite * 3, 8], [x + seite * 18, 9]), '#bfe6f7', 0);
  }
  klebe(stift, oval([65, 68], 44, 27), '#ef6242', 3);
  auge(stift, 53, 44, 9);
  auge(stift, 78, 44, 9);
  laechle(stift, 66, 68, 11);
};

const moewe: Maler = (stift) => {
  klebe(stift, eck([8, 60], [34, 48], [30, 70]), '#8fa3b5');
  klebe(stift, oval([62, 62], 38, 22), '#ffffff', 3);
  klebe(stift, oval([98, 44], 19, 18), '#ffffff');
  klebe(stift, eck([113, 40], [130, 47], [113, 52]), '#f59b32');
  klebe(stift, eck([78, 56], [24, 4], [40, 58]), '#a9bccd');
  strich(stift, ['#f59b32', 4], [56, 84], [54, 99], [64, 99]);
  strich(stift, ['#f59b32', 4], [72, 84], [70, 99], [80, 99]);
  auge(stift, 102, 40, 6);
};

const fisch: Maler = (stift) => {
  klebe(stift, eck([34, 54], [4, 24], [10, 54], [4, 86]), '#f59b32');
  klebe(stift, eck([52, 32], [74, 6], [90, 34]), '#f59b32');
  klebe(stift, oval([74, 54], 48, 31), '#ffc64a', 3);
  for (const x of [52, 72]) {
    strich(stift, ['#ef6f3a', 8], [x, 32], [x - 6, 54], [x, 76]);
  }
  auge(stift, 98, 46, 9);
  laechle(stift, 108, 60, 7);
};

const qualle: Maler = (stift) => {
  for (const [i, x] of [32, 50, 68, 86, 100].entries()) {
    const farbe = i % 2 === 0 ? '#f0a3cf' : '#c79be0';
    strich(stift, [farbe, 6], [x, 54], [x - 7, 68], [x + 5, 82], [x - 4, 99]);
  }
  klebe(stift, kuppel(65, 60, 48, 48), '#f28bc0', 3);
  punkt(stift, [40, 36], 6, '#ffd6ec');
  punkt(stift, [60, 24], 5, '#ffd6ec');
  auge(stift, 66, 44, 7);
  auge(stift, 88, 44, 7);
  laechle(stift, 77, 50, 6);
};

const taube: Maler = (stift) => {
  klebe(stift, eck([6, 46], [34, 48], [30, 72], [4, 68]), '#7f8da3');
  klebe(stift, oval([60, 62], 38, 24), '#a9b4c6', 3);
  klebe(stift, oval([92, 36], 17, 17), '#8fa0b8');
  strich(stift, ['#6fc3a4', 7], [80, 50], [98, 53]);
  klebe(stift, eck([106, 32], [122, 38], [106, 43]), '#f2a65a');
  klebe(stift, eck([74, 52], [20, 22], [36, 66]), '#c9d1de');
  strich(stift, ['#e4606a', 4], [54, 84], [54, 99], [64, 99]);
  strich(stift, ['#e4606a', 4], [70, 84], [70, 99], [80, 99]);
  auge(stift, 96, 33, 6);
};

export const TIERE_AM_TAG = {
  marienkaefer,
  schmetterling,
  schnecke,
  krabbe,
  moewe,
  fisch,
  qualle,
  taube,
} as const satisfies Record<string, Maler>;
