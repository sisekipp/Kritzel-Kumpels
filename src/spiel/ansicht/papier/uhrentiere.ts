import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

/** Holzvogel, der noch an seiner Feder hängt. */
const kuckuck: Maler = (stift) => {
  strich(stift, ['#b8bccc', 4], [2, 88], [14, 70], [16, 90], [28, 68], [30, 86], [42, 68]);
  klebe(stift, eck([30, 58], [4, 40], [10, 62], [36, 74]), '#3a88b8', 3);
  for (const x of [58, 74]) {
    strich(stift, ['#f59b32', 5], [x, 80], [x, 98], [x + 10, 98]);
  }
  klebe(stift, oval([64, 62], 36, 26), '#5ab4dc', 4);
  klebe(stift, oval([72, 72], 22, 14), '#fff0d0');
  klebe(stift, eck([34, 52], [70, 50], [50, 78], [38, 74]), '#3a88b8', 2);
  klebe(stift, eck([110, 34], [129, 40], [110, 48]), '#f59b32', 2);
  klebe(stift, eck([90, 14], [88, 0], [98, 10], [104, 0], [106, 16]), '#e4505a', 2);
  klebe(stift, oval([96, 36], 22, 22), '#5ab4dc', 3);
  auge(stift, 101, 32, 8);
  punkt(stift, [92, 46], 4, '#ff9ab0');
};

/** Kleiner Drache mit großem Bauch; ihm entwischt ein Rauchwölkchen. */
const babydrache: Maler = (stift) => {
  klebe(stift, eck([34, 76], [2, 58], [6, 80], [30, 94]), '#5cb870', 3);
  klebe(stift, eck([0, 50], [16, 58], [2, 68]), '#ffb03a', 2);
  klebe(stift, eck([44, 54], [14, 12], [30, 18], [38, 8], [48, 20], [62, 50]), '#ff9a5a', 3);
  for (const x of [42, 66]) {
    klebe(stift, oval([x + 5, 94], 14, 7), '#3f9a58', 2);
  }
  klebe(stift, oval([56, 70], 29, 27), '#5cb870', 4);
  klebe(stift, oval([64, 74], 17, 19), '#ffe9a0', 0);
  klebe(stift, oval([88, 36], 27, 23), '#5cb870', 4);
  klebe(stift, oval([108, 44], 15, 12), '#74cc84', 2);
  klebe(stift, eck([74, 18], [70, 0], [84, 12]), '#ffb03a', 2);
  klebe(stift, eck([92, 14], [96, -2], [104, 16]), '#ffb03a', 2);
  auge(stift, 90, 32, 9);
  punkt(stift, [114, 41], 2.5, '#2f6a40');
  laechle(stift, 106, 49, 8);
  punkt(stift, [82, 46], 5, '#ff9ab0');
  strich(stift, ['#5cb870', 8], [76, 66], [90, 72]);
};

/** Rentier mit leuchtender Nase und Schal. */
const rentier: Maler = (stift) => {
  for (const [i, x] of [26, 40, 66, 80].entries()) {
    klebe(stift, block([x - 4, 66], 9, 33, 3), i % 2 === 0 ? '#8a5a3c' : '#a87048', 1);
    punkt(stift, [x + 1, 97], 5, TINTE);
  }
  klebe(stift, oval([14, 54], 9, 7), '#fffaf0', 2);
  klebe(stift, oval([52, 60], 38, 20), '#b87c50', 4);
  klebe(stift, eck([72, 60], [84, 28], [104, 34], [92, 70]), '#b87c50', 3);
  klebe(stift, eck([76, 48], [100, 54], [97, 66], [72, 60]), '#4fb46a', 2);
  klebe(stift, eck([74, 56], [84, 60], [72, 82], [64, 76]), '#4fb46a', 1);
  for (const [x, weit] of [
    [88, -12],
    [100, 9],
  ] as const) {
    strich(stift, ['#7a5034', 5], [x, 18], [x + weit, 0]);
    strich(stift, ['#7a5034', 4], [x + weit * 0.5, 9], [x + weit * 1.6, 8]);
  }
  klebe(stift, oval([80, 26], 11, 6, 0.4), '#8a5a3c', 1);
  klebe(stift, oval([100, 30], 22, 16, 0.15), '#c88c60', 3);
  punkt(stift, [122, 34], 14, 'rgb(255 110 100 / 30%)');
  klebe(stift, oval([120, 34], 8, 8), '#f0404a', 1);
  auge(stift, 100, 24, 7);
  klebe(stift, kuppel(56, 44, 20, 5), '#e4505a', 0);
};

export const TIERE_IN_DEN_BERGEN = {
  kuckuck,
  babydrache,
  rentier,
} as const satisfies Record<string, Maler>;
