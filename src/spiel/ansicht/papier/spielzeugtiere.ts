import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

/** Aufziehmaus mit Schlüssel auf dem Rücken. */
const aufziehmaus: Maler = (stift) => {
  strich(stift, ['#e88aa8', 5], [22, 82], [6, 70], [12, 52]);
  klebe(stift, eck([18, 90], [30, 46], [74, 34], [122, 82], [116, 92]), '#9aa8c4', 4);
  strich(stift, ['#d99a2c', 7], [56, 40], [56, 22]);
  klebe(stift, oval([44, 14], 12, 9), '#ffd043', 2);
  klebe(stift, oval([68, 14], 12, 9), '#ffd043', 2);
  klebe(stift, oval([80, 42], 15, 16), '#f0a8c0', 2);
  for (const x of [40, 92]) {
    klebe(stift, oval([x, 91], 11, 10), '#4b5670', 2);
    punkt(stift, [x, 91], 4, '#ffd043');
  }
  auge(stift, 98, 62, 6);
  punkt(stift, [122, 82], 6, '#e4505a');
};

/** Blechroboter mit Lämpchen; er wackelt beim Laufen. */
const blechling: Maler = (stift) => {
  for (const x of [46, 80]) {
    klebe(stift, block([x - 9, 80], 18, 18, 4), '#5a6580');
  }
  strich(stift, ['#7d8aa3', 8], [30, 62], [14, 74]);
  strich(stift, ['#7d8aa3', 8], [98, 62], [116, 52]);
  klebe(stift, block([32, 46], 64, 40, 8), '#3fb6a8', 4);
  klebe(stift, block([38, 10], 54, 36, 9), '#8fdcd0', 4);
  strich(stift, ['#7d8aa3', 4], [64, 10], [64, 0]);
  punkt(stift, [64, 3], 6, '#e4505a');
  for (const [i, x] of [48, 64, 80].entries()) {
    punkt(stift, [x, 60], 5, ['#e4505a', '#ffd043', '#7fce5e'][i] ?? '#ffffff');
  }
  strich(stift, ['#d4f4ee', 5], [44, 75], [84, 75]);
  auge(stift, 58, 26, 7);
  auge(stift, 80, 26, 7);
  laechle(stift, 69, 32, 8);
};

const wolkenschaf: Maler = (stift) => {
  for (const x of [38, 54, 76, 90]) {
    klebe(stift, block([x - 4, 72], 8, 26, 3), '#4a4560');
  }
  for (const [x, y, radius] of [
    [28, 56, 20],
    [48, 42, 22],
    [72, 42, 22],
    [88, 58, 19],
    [60, 66, 26],
    [36, 70, 17],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.9), '#ffffff', 2);
  }
  klebe(stift, oval([104, 46], 17, 21, 0.2), '#4a4560', 3);
  klebe(stift, oval([90, 38], 12, 6, 0.6), '#4a4560');
  klebe(stift, oval([100, 26], 13, 9), '#ffffff', 1);
  auge(stift, 109, 42, 6);
  punkt(stift, [100, 58], 4, '#f59bb0');
};

/** Springt an einer Feder aus seiner Kiste. */
const kistenkasper: Maler = (stift) => {
  strich(stift, ['#7d8aa3', 5], [65, 66], [52, 60], [78, 54], [54, 48], [72, 44]);
  klebe(stift, oval([66, 30], 21, 19), '#ffdcb8', 3);
  klebe(stift, eck([46, 20], [60, -2], [88, 18]), '#9a62c4', 2);
  punkt(stift, [60, 3], 6, '#ffd043');
  punkt(stift, [84, 34], 6, '#e4505a');
  auge(stift, 72, 26, 6);
  laechle(stift, 72, 38, 7);
  klebe(stift, block([30, 62], 70, 38, 6), '#e4505a', 4);
  klebe(stift, eck([65, 68], [74, 80], [65, 94], [56, 80]), '#ffd043', 0);
  klebe(stift, eck([30, 62], [16, 46], [24, 42], [40, 62]), '#c23a4a', 2);
};

export const DRACHENBLATT = { breite: 260, hoehe: 200 } as const;

/** Freundlicher Papierdrache, der über den Himmel zieht. */
export function maleDrache(stift: Stift): void {
  strich(stift, ['#3f8a6a', 20], [70, 120], [30, 130], [12, 100]);
  strich(stift, ['#5fc39a', 14], [70, 120], [30, 130], [12, 100]);
  klebe(stift, eck([12, 104], [0, 78], [28, 84]), '#ffd043');
  klebe(stift, eck([96, 96], [60, 10], [100, 30], [120, 6], [146, 40], [140, 100]), '#f59b32', 4);
  klebe(stift, oval([112, 122], 56, 32), '#5fc39a', 5);
  klebe(stift, oval([118, 136], 40, 16), '#e4f7c8', 0);
  klebe(stift, eck([146, 118], [176, 60], [204, 72], [170, 138]), '#5fc39a', 3);
  klebe(stift, oval([204, 62], 38, 25), '#5fc39a', 5);
  klebe(stift, eck([178, 42], [170, 18], [192, 36]), '#ffd043');
  klebe(stift, eck([198, 38], [196, 14], [212, 36]), '#ffd043');
  auge(stift, 208, 54, 9);
  laechle(stift, 220, 66, 12);
  punkt(stift, [236, 56], 3, '#2f5a3a');
}

export const ZEPPELINBLATT = { breite: 280, hoehe: 170 } as const;

export function maleZeppelin(stift: Stift): void {
  klebe(stift, eck([34, 70], [4, 30], [40, 34]), '#e4505a', 3);
  klebe(stift, eck([34, 78], [4, 118], [40, 114]), '#e4505a', 3);
  klebe(stift, oval([146, 74], 120, 54), '#ffd98a', 6);
  klebe(stift, oval([146, 74], 120, 20), '#e4505a', 0);
  klebe(stift, block([104, 134], 88, 28, 10), '#8a5a34', 4);
  for (const x of [122, 148, 174]) {
    klebe(stift, kuppel(x, 156, 8, 14), '#cfeeff', 0);
  }
  strich(stift, ['#8a5a34', 4], [112, 124], [116, 136]);
  strich(stift, ['#8a5a34', 4], [184, 124], [180, 136]);
}

export const TIERE_AUS_DER_SPIELKISTE = {
  aufziehmaus,
  blechling,
  wolkenschaf,
  kistenkasper,
} as const satisfies Record<string, Maler>;
