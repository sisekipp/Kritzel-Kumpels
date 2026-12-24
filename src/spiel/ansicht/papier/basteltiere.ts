import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import { drohne, gummiente, spielzeugauto } from './spielfahrzeuge.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#26202e';

/** Schnell hingekritzelter Vogel mit zerzaustem Schopf. */
const krikelvogel: Maler = (stift) => {
  strich(stift, [TINTE, 4], [54, 78], [48, 98], [60, 98]);
  strich(stift, [TINTE, 4], [68, 78], [70, 98], [82, 98]);
  klebe(stift, eck([4, 40], [36, 54], [8, 62], [14, 52]), '#3d94d6', 3);
  klebe(stift, oval([60, 58], 38, 27), '#57b9f0', 3);
  // Der Flügel ist nur eine einzige Krakellinie
  strich(stift, [TINTE, 4], [34, 56], [42, 74], [48, 56], [56, 76], [62, 56], [70, 74], [74, 58]);
  klebe(stift, eck([104, 32], [127, 42], [104, 50]), '#ff9d2e', 3);
  klebe(stift, oval([90, 38], 22, 21), '#57b9f0', 3);
  strich(stift, ['#e4505a', 5], [84, 20], [76, 4]);
  strich(stift, ['#ffd043', 5], [90, 18], [90, 2]);
  strich(stift, ['#57b95d', 5], [96, 20], [104, 6]);
  strich(stift, [TINTE, 3], [24, 50], [32, 40], [52, 32], [68, 34]);
  auge(stift, 96, 36, 8);
};

/** Halb Hund, halb Tisch: so malt man eben, wenn man vier ist. */
const strichtier: Maler = (stift) => {
  for (const [x, schraeg] of [
    [24, -5],
    [40, 3],
    [66, -3],
    [80, 5],
  ] as const) {
    strich(stift, [TINTE, 6], [x, 66], [x + schraeg, 97]);
    strich(stift, [TINTE, 6], [x + schraeg - 2, 97], [x + schraeg + 9, 97]);
  }
  strich(stift, [TINTE, 6], [16, 52], [6, 40], [14, 30], [4, 20]);
  klebe(stift, block([12, 40], 78, 32, 13), '#ff8ac0', 4);
  for (const x of [28, 48, 68]) {
    punkt(stift, [x, 56], 7, '#b05ad0');
  }
  klebe(stift, oval([98, 36], 27, 25), '#ff8ac0', 4);
  klebe(stift, oval([78, 22], 9, 17, 0.5), '#b05ad0', 3);
  strich(stift, [TINTE, 4], [104, 12], [110, 2]);
  auge(stift, 94, 32, 9);
  auge(stift, 112, 32, 7);
  punkt(stift, [122, 42], 5, TINTE);
  laechle(stift, 108, 46, 8);
};

const skorpion: Maler = (stift) => {
  for (const x of [34, 48, 62, 76]) {
    strich(stift, ['#8a4a24', 5], [x, 78], [x - 5, 88], [x - 9, 98]);
  }
  for (const [x, y, radius] of [
    [22, 70, 14],
    [12, 50, 12],
    [16, 31, 11],
    [32, 19, 10],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius), '#d8783a', 3);
  }
  klebe(stift, eck([36, 8], [58, 20], [36, 27]), '#e4505a', 3);
  klebe(stift, oval([54, 74], 34, 18), '#e88a44', 4);
  strich(stift, ['#b85c28', 4], [44, 58], [42, 90]);
  strich(stift, ['#b85c28', 4], [60, 57], [60, 91]);
  strich(stift, ['#d8783a', 8], [86, 78], [104, 86], [110, 74]);
  klebe(stift, oval([114, 64], 13, 15, 0.4), '#d8783a', 3);
  klebe(stift, eck([112, 46], [120, 62], [127, 48]), '#ffe0a0', 0);
  klebe(stift, oval([88, 66], 20, 18), '#e88a44', 4);
  auge(stift, 86, 60, 7);
  auge(stift, 100, 60, 7);
  laechle(stift, 94, 72, 6);
};

/** Balanciert natürlich einen Ball. */
const seehund: Maler = (stift) => {
  klebe(stift, eck([2, 78], [30, 82], [26, 98], [4, 99], [12, 90]), '#5f7090', 3);
  klebe(stift, eck([20, 98], [38, 66], [72, 40], [104, 52], [92, 98]), '#7d92b4', 4);
  klebe(stift, kuppel(58, 98, 42, 34), '#7d92b4', 0);
  klebe(stift, oval([80, 80], 15, 19), '#c8d6ea', 0);
  klebe(stift, eck([62, 82], [48, 99], [76, 99]), '#5f7090', 3);
  klebe(stift, oval([90, 48], 24, 21), '#7d92b4', 4);
  klebe(stift, oval([106, 54], 13, 10), '#c8d6ea', 2);
  punkt(stift, [114, 48], 5, TINTE);
  strich(stift, [TINTE, 2], [104, 58], [90, 66]);
  strich(stift, [TINTE, 2], [108, 60], [102, 70]);
  auge(stift, 92, 42, 7);
  klebe(stift, oval([112, 23], 17, 17), '#e4505a', 3);
  klebe(stift, oval([112, 23], 6, 17), '#fffaf0', 0);
  punkt(stift, [106, 15], 4, 'rgb(255 255 255 / 80%)');
  klebe(stift, eck([74, 26], [80, 8], [94, 22]), '#ffd043', 2);
};

export const TIERE_AUS_DEM_KINDERZIMMER = {
  krikelvogel,
  strichtier,
  skorpion,
  spielzeugauto,
  gummiente,
  drohne,
  seehund,
} as const satisfies Record<string, Maler>;
