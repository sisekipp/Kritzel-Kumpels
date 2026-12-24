import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

/** Trägt seine eigene Laterne spazieren. */
const anglerfisch: Maler = (stift) => {
  strich(stift, ['#4a3a78', 5], [58, 30], [70, 8], [100, 6], [112, 18]);
  punkt(stift, [114, 24], 16, 'rgb(255 240 140 / 35%)');
  punkt(stift, [114, 24], 9, '#fff08a');
  klebe(stift, eck([28, 58], [2, 34], [10, 60], [2, 88]), '#a06ad0', 3);
  klebe(stift, eck([44, 32], [58, 14], [76, 32]), '#a06ad0');
  klebe(stift, oval([66, 60], 46, 36), '#6c58b8', 3);
  klebe(stift, eck([44, 66], [26, 84], [54, 82]), '#a06ad0');
  klebe(stift, oval([92, 74], 24, 13, -0.15), '#3a2558', 1);
  for (const [i, x] of [76, 86, 96, 106].entries()) {
    klebe(stift, eck([x - 4, 65 - i], [x + 5, 64 - i], [x, 75 - i]), '#fffaf0', 0);
    klebe(stift, eck([x - 3, 85 - i], [x + 5, 84 - i], [x, 76 - i]), '#fffaf0', 0);
  }
  punkt(stift, [48, 50], 5, '#8a78d8');
  punkt(stift, [40, 64], 4, '#8a78d8');
  auge(stift, 84, 44, 11);
};

/** Tintenklecks mit drei Augen, der aus dem Heft gehüpft ist. */
const klecks: Maler = (stift) => {
  for (const [x, y, radius] of [
    [14, 58, 6],
    [118, 50, 7],
    [24, 34, 5],
    [108, 24, 4],
  ] as const) {
    punkt(stift, [x, y], radius, '#6a4ad0');
  }
  for (const x of [48, 82]) {
    strich(stift, ['#4a30a8', 9], [x, 82], [x, 96], [x + 10, 97]);
  }
  klebe(stift, oval([65, 60], 40, 32), '#6a4ad0', 3);
  klebe(stift, oval([38, 40], 16, 15), '#6a4ad0', 0);
  klebe(stift, oval([92, 42], 15, 14), '#6a4ad0', 0);
  klebe(stift, oval([66, 30], 17, 14), '#6a4ad0', 0);
  punkt(stift, [36, 38], 5, 'rgb(255 255 255 / 50%)');
  auge(stift, 54, 50, 9);
  auge(stift, 76, 44, 10);
  auge(stift, 96, 54, 8);
  strich(stift, [TINTE, 4], [58, 70], [68, 77], [82, 76], [90, 70]);
  klebe(stift, eck([68, 75], [78, 76], [73, 84]), '#fffaf0', 0);
};

const tomate: Maler = (stift) => {
  for (const x of [48, 80]) {
    strich(stift, [TINTE, 6], [x, 80], [x, 97], [x + 10, 97]);
  }
  strich(stift, [TINTE, 5], [24, 60], [10, 46]);
  strich(stift, [TINTE, 5], [106, 58], [120, 44]);
  klebe(stift, oval([65, 58], 44, 35), '#e8453c', 4);
  klebe(stift, oval([42, 46], 9, 14, 0.5), '#ff8a7a', 0);
  for (const [x, y] of [
    [36, 24],
    [52, 38],
    [80, 38],
    [96, 22],
  ] as const) {
    klebe(stift, eck([58, 22], [72, 22], [x, y]), '#4fae4a', 1);
  }
  strich(stift, ['#3a8a3a', 7], [65, 26], [70, 8]);
  punkt(stift, [46, 66], 6, '#ffb0a0');
  punkt(stift, [102, 64], 5, '#ffb0a0');
  auge(stift, 66, 53, 9);
  auge(stift, 90, 53, 9);
  laechle(stift, 78, 64, 10);
};

const salzstreuer: Maler = (stift) => {
  for (const x of [52, 78]) {
    strich(stift, [TINTE, 6], [x, 86], [x, 97], [x + 9, 97]);
  }
  strich(stift, [TINTE, 5], [38, 62], [22, 74]);
  strich(stift, [TINTE, 5], [92, 60], [110, 48]);
  klebe(stift, eck([42, 34], [88, 34], [98, 90], [32, 90]), '#dff2fb', 4);
  klebe(stift, eck([36, 66], [94, 66], [98, 90], [32, 90]), '#ffffff', 0);
  klebe(stift, kuppel(65, 36, 27, 28), '#9aa8bc', 4);
  klebe(stift, block([36, 32], 58, 8, 3), '#7d8aa3');
  for (const [x, y] of [
    [54, 22],
    [66, 16],
    [78, 22],
  ] as const) {
    punkt(stift, [x, y], 3, TINTE);
  }
  for (const [x, y] of [
    [112, 30],
    [120, 42],
    [104, 20],
  ] as const) {
    klebe(stift, block([x, y], 5, 5, 1), '#ffffff', 1);
  }
  auge(stift, 64, 52, 8);
  auge(stift, 84, 52, 8);
  laechle(stift, 74, 63, 8);
};

export const TIERE_AUS_DER_KUECHE = {
  anglerfisch,
  klecks,
  tomate,
  salzstreuer,
} as const satisfies Record<string, Maler>;
