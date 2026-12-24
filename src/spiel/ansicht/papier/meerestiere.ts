import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const seepferdchen: Maler = (stift) => {
  const gelb = '#ffb43c';
  strich(stift, ['#a8601c', 15], [62, 72], [54, 90], [66, 98], [78, 92]);
  strich(stift, [gelb, 11], [62, 72], [54, 90], [66, 98], [78, 92]);
  klebe(stift, eck([44, 40], [22, 50], [30, 66], [46, 66]), '#f28bc0');
  klebe(stift, oval([62, 56], 20, 28), gelb, 3);
  klebe(stift, oval([68, 24], 22, 19), gelb, 3);
  klebe(stift, block([82, 22], 34, 13, 6), gelb);
  for (const [x, y] of [
    [50, 8],
    [62, 3],
    [44, 20],
  ] as const) {
    klebe(stift, eck([x, y], [x + 12, y + 14], [x - 3, y + 14]), '#f28bc0', 1);
  }
  for (const y of [44, 55, 66]) {
    strich(stift, ['#d98a1c', 3], [54, y], [76, y]);
  }
  auge(stift, 74, 20, 7);
};

const oktopus: Maler = (stift) => {
  for (const [i, x] of [22, 42, 62, 82, 102].entries()) {
    const schwung = i % 2 === 0 ? 9 : -9;
    strich(stift, ['#7a3f9e', 15], [66, 58], [x, 78], [x + schwung, 97]);
    strich(stift, ['#b06ad8', 11], [66, 58], [x, 78], [x + schwung, 97]);
    punkt(stift, [x + 1, 80], 2.5, '#f0d0ff');
  }
  klebe(stift, oval([64, 40], 42, 36), '#b06ad8', 3);
  punkt(stift, [38, 24], 7, 'rgb(255 255 255 / 45%)');
  punkt(stift, [48, 56], 6, '#ef9ac8');
  punkt(stift, [96, 56], 6, '#ef9ac8');
  auge(stift, 62, 40, 9);
  auge(stift, 86, 40, 9);
  laechle(stift, 74, 52, 8);
};

const schildkroete: Maler = (stift) => {
  for (const [x, winkel] of [
    [32, 0.5],
    [84, -0.5],
  ] as const) {
    klebe(stift, oval([x, 84], 10, 18, winkel), '#8fce6a');
  }
  klebe(stift, eck([4, 74], [22, 66], [22, 80]), '#8fce6a');
  klebe(stift, oval([106, 54], 19, 17), '#8fce6a', 3);
  klebe(stift, kuppel(58, 80, 46, 50), '#3f9a6a', 4);
  for (const [x, y] of [
    [58, 48],
    [34, 64],
    [82, 64],
    [58, 70],
  ] as const) {
    klebe(stift, oval([x, y], 11, 8), '#7fd0a0', 0);
  }
  klebe(stift, block([10, 76], 96, 10, 5), '#d8efa0');
  auge(stift, 111, 49, 6);
  laechle(stift, 112, 58, 6);
};

export const WALBLATT = { breite: 330, hoehe: 200 } as const;

/** Schwimmt weit hinten durch das Riff. */
export function maleWal(stift: Stift): void {
  klebe(stift, eck([44, 110], [4, 60], [40, 74], [58, 48], [70, 112]), '#4a7ab8', 3);
  klebe(stift, oval([190, 116], 130, 66), '#5a8fd0', 5);
  klebe(stift, oval([206, 146], 104, 32), '#cfe4f8', 0);
  for (let i = 0; i < 6; i += 1) {
    strich(stift, ['#9fc0e4', 3], [140 + i * 24, 128], [134 + i * 24, 168]);
  }
  klebe(stift, oval([170, 160], 38, 15, 0.5), '#4a7ab8', 3);
  auge(stift, 268, 100, 9);
  laechle(stift, 282, 112, 16);
  for (const [x, y] of [
    [226, 30],
    [206, 18],
    [246, 18],
  ] as const) {
    klebe(stift, oval([x, y], 7, 11), '#dff2ff', 1);
  }
}

export const TIERE_IM_MEER = {
  seepferdchen,
  oktopus,
  schildkroete,
} as const satisfies Record<string, Maler>;
