import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

const maus: Maler = (stift) => {
  strich(stift, ['#e79aa8', 5], [30, 86], [10, 80], [6, 56], [18, 44]);
  klebe(stift, kuppel(62, 98, 42, 44), '#9c96a6', 3);
  klebe(stift, oval([72, 42], 17, 18), '#b7b1c0');
  klebe(stift, oval([72, 43], 10, 11), '#f2b6c0', 0);
  klebe(stift, eck([78, 96], [78, 54], [122, 84], [112, 96]), '#9c96a6');
  punkt(stift, [121, 85], 6, '#e4606a');
  strich(stift, [TINTE, 2], [108, 86], [96, 80]);
  strich(stift, [TINTE, 2], [108, 90], [95, 92]);
  auge(stift, 94, 72, 6);
};

const pinguin: Maler = (stift) => {
  klebe(stift, oval([48, 98], 15, 6), '#f59b32');
  klebe(stift, oval([82, 98], 15, 6), '#f59b32');
  klebe(stift, eck([34, 44], [10, 74], [36, 74]), '#2f3b52');
  klebe(stift, oval([65, 54], 35, 46), '#2f3b52', 3);
  klebe(stift, oval([71, 64], 24, 33), '#ffffff', 0);
  klebe(stift, eck([84, 38], [106, 46], [84, 52]), '#f59b32');
  strich(stift, ['#e4505a', 10], [38, 58], [66, 64], [96, 57]);
  auge(stift, 62, 32, 7);
  auge(stift, 82, 32, 7);
};

const eule: Maler = (stift) => {
  klebe(stift, eck([32, 32], [30, 4], [56, 18]), '#8a6242');
  klebe(stift, eck([98, 32], [100, 4], [74, 18]), '#8a6242');
  klebe(stift, oval([65, 58], 41, 42), '#a87d52', 3);
  klebe(stift, oval([65, 74], 25, 23), '#efd7ae', 0);
  klebe(stift, eck([30, 50], [12, 84], [40, 80]), '#8a6242');
  klebe(stift, eck([100, 50], [118, 84], [90, 80]), '#8a6242');
  auge(stift, 49, 40, 14);
  auge(stift, 82, 40, 14);
  klebe(stift, eck([59, 50], [72, 50], [66, 64]), '#f59b32');
};

const geist: Maler = (stift) => {
  const tuch = eck(
    [24, 98],
    [24, 46],
    [34, 20],
    [65, 6],
    [96, 20],
    [106, 46],
    [106, 98],
    [92, 84],
    [79, 98],
    [65, 84],
    [51, 98],
    [38, 84],
  );
  klebe(stift, tuch, '#f4f1ff', 3);
  punkt(stift, [52, 62], 8, '#f7b9c8');
  punkt(stift, [96, 62], 7, '#f7b9c8');
  auge(stift, 62, 44, 9);
  auge(stift, 88, 44, 9);
  laechle(stift, 76, 58, 8);
};

const fledermaus: Maler = (stift) => {
  for (const seite of [-1, 1]) {
    const x = (weit: number) => 65 + seite * weit;
    const fluegel = eck(
      [x(12), 46],
      [x(38), 16],
      [x(63), 40],
      [x(52), 50],
      [x(46), 70],
      [x(34), 58],
      [x(22), 74],
      [x(12), 64],
    );
    klebe(stift, fluegel, '#6b4a8a');
    klebe(stift, eck([x(4), 34], [x(18), 12], [x(20), 40]), '#87629f');
  }
  klebe(stift, oval([65, 56], 24, 27), '#87629f', 3);
  auge(stift, 57, 50, 8);
  auge(stift, 77, 50, 8);
  klebe(stift, eck([59, 68], [66, 68], [62, 77]), '#ffffff', 0);
  klebe(stift, eck([70, 68], [77, 68], [74, 77]), '#ffffff', 0);
};

const mondkalb: Maler = (stift) => {
  for (const x of [34, 52, 74, 90]) {
    klebe(stift, block([x, 72], 11, 27, 4), '#9fd6c4');
  }
  klebe(stift, oval([62, 58], 42, 26), '#b9ecd8', 3);
  punkt(stift, [44, 50], 9, '#7fc4ae');
  punkt(stift, [68, 66], 7, '#7fc4ae');
  strich(stift, ['#7fc4ae', 4], [94, 26], [90, 8]);
  strich(stift, ['#7fc4ae', 4], [108, 26], [114, 8]);
  punkt(stift, [90, 7], 6, '#ffd043');
  punkt(stift, [115, 7], 6, '#ffd043');
  klebe(stift, oval([102, 42], 22, 20), '#b9ecd8');
  auge(stift, 100, 36, 10);
  laechle(stift, 110, 46, 7);
};

const ufo: Maler = (stift) => {
  klebe(stift, kuppel(65, 52, 27, 36), '#bfe6f7');
  klebe(stift, oval([65, 42], 12, 13), '#9bd04c', 0);
  auge(stift, 67, 38, 6);
  klebe(stift, oval([65, 64], 58, 20), '#b3a8d6', 4);
  for (const [i, x] of [22, 44, 66, 88, 108].entries()) {
    punkt(stift, [x, 66 + (i === 2 ? 3 : 0)], 6, i % 2 === 0 ? '#ffd043' : '#ef6f7b');
  }
  klebe(stift, block([40, 82], 10, 14, 3), '#8d80b8');
  klebe(stift, block([82, 82], 10, 14, 3), '#8d80b8');
};

export const TIERE_BEI_NACHT = {
  maus,
  pinguin,
  eule,
  geist,
  fledermaus,
  mondkalb,
  ufo,
} as const satisfies Record<string, Maler>;
