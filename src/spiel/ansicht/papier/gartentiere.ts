import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

const raupe: Maler = (stift) => {
  for (const [i, x] of [16, 36, 56, 76].entries()) {
    const y = 78 - (i % 2) * 8;
    strich(stift, [TINTE, 5], [x, y + 12], [x, 99]);
    klebe(stift, oval([x, y], 17, 17), i % 2 === 0 ? '#8fd05a' : '#c5e86a', 3);
  }
  strich(stift, [TINTE, 3], [94, 40], [88, 18]);
  strich(stift, [TINTE, 3], [106, 40], [114, 18]);
  punkt(stift, [88, 16], 5, '#e4505a');
  punkt(stift, [114, 16], 5, '#e4505a');
  klebe(stift, oval([99, 60], 25, 25), '#8fd05a', 3);
  punkt(stift, [86, 68], 5, '#f59b9b');
  auge(stift, 98, 54, 7);
  auge(stift, 114, 54, 7);
  laechle(stift, 107, 66, 7);
};

const biene: Maler = (stift) => {
  klebe(stift, oval([48, 26], 15, 25, -0.5), '#e2f4ff');
  klebe(stift, oval([72, 24], 15, 25, 0.3), '#f2faff');
  klebe(stift, eck([4, 60], [22, 52], [22, 68]), TINTE, 1);
  klebe(stift, oval([56, 62], 40, 27), '#ffd043', 3);
  for (const x of [36, 56, 74]) {
    strich(stift, [TINTE, 10], [x, 42], [x - 2, 82]);
  }
  klebe(stift, oval([98, 56], 22, 21), '#ffd043', 3);
  strich(stift, [TINTE, 3], [98, 36], [96, 18]);
  strich(stift, [TINTE, 3], [108, 38], [116, 22]);
  auge(stift, 105, 51, 7);
  laechle(stift, 106, 62, 7);
};

const grille: Maler = (stift) => {
  strich(stift, ['#3f8a50', 7], [44, 70], [22, 38], [12, 98]);
  strich(stift, ['#3f8a50', 6], [76, 80], [84, 98]);
  klebe(stift, oval([56, 68], 38, 17, 0.1), '#6fc36a', 3);
  klebe(stift, oval([48, 60], 32, 10, 0.1), '#a8e08a');
  klebe(stift, oval([98, 54], 20, 19), '#6fc36a', 3);
  strich(stift, ['#3f8a50', 3], [100, 36], [88, 6]);
  strich(stift, ['#3f8a50', 3], [108, 38], [124, 10]);
  // Sie geigt auf einem winzigen Instrument
  klebe(stift, oval([84, 82], 15, 9, -0.3), '#b8622c', 2);
  strich(stift, ['#fffaf0', 3], [66, 94], [104, 70]);
  auge(stift, 104, 50, 7);
  laechle(stift, 104, 60, 6);
};

const gluehwurm: Maler = (stift) => {
  for (const [radius, deckt] of [
    [44, 14],
    [32, 22],
    [22, 40],
  ] as const) {
    punkt(stift, [40, 62], radius, `rgb(230 255 120 / ${deckt}%)`);
  }
  klebe(stift, oval([64, 34], 13, 24, -0.4), '#cfd8f0');
  klebe(stift, oval([40, 62], 24, 19), '#e8ff7a', 2);
  klebe(stift, oval([72, 60], 22, 16), '#6a5a9a', 3);
  klebe(stift, oval([98, 54], 18, 17), '#6a5a9a', 3);
  strich(stift, ['#6a5a9a', 3], [102, 40], [112, 22]);
  auge(stift, 103, 50, 7);
  laechle(stift, 104, 60, 6);
};

const einhorn: Maler = (stift) => {
  for (const x of [32, 48, 74, 88]) {
    klebe(stift, block([x - 6, 70], 12, 30, 5), '#fdf4ff');
  }
  klebe(stift, eck([22, 50], [2, 62], [8, 84], [24, 66]), '#c79be0');
  klebe(stift, oval([58, 62], 40, 21), '#fdf4ff', 3);
  klebe(stift, eck([76, 60], [86, 26], [104, 30], [96, 66]), '#fdf4ff', 2);
  klebe(stift, oval([102, 32], 23, 15, 0.2), '#fdf4ff', 3);
  klebe(stift, eck([98, 20], [112, 0], [108, 22]), '#ffd043');
  for (const [x, y, farbe] of [
    [86, 20, '#f28bc0'],
    [80, 34, '#8fc9f0'],
    [76, 48, '#c79be0'],
  ] as const) {
    klebe(stift, oval([x, y], 11, 9), farbe, 1);
  }
  auge(stift, 104, 29, 5.5);
  punkt(stift, [118, 36], 2.5, '#c79be0');
  laechle(stift, 110, 38, 5);
};

const salamander: Maler = (stift) => {
  for (const x of [34, 78]) {
    strich(stift, ['#a8321c', 9], [x, 76], [x - 9, 97], [x + 3, 98]);
  }
  strich(stift, ['#a8321c', 17], [30, 72], [12, 58], [18, 36]);
  strich(stift, ['#f0702c', 12], [30, 72], [12, 58], [18, 36]);
  klebe(stift, oval([58, 68], 38, 18), '#f0702c', 3);
  for (let i = 0; i < 5; i += 1) {
    klebe(stift, eck([28 + i * 14, 54], [36 + i * 14, 34], [44 + i * 14, 54]), '#ffd043', 1);
  }
  klebe(stift, oval([100, 60], 24, 19), '#f0702c', 3);
  punkt(stift, [48, 70], 5, '#ffd043');
  punkt(stift, [68, 74], 4, '#ffd043');
  auge(stift, 104, 52, 7);
  laechle(stift, 108, 64, 8);
};

const maulwurf: Maler = (stift) => {
  klebe(stift, kuppel(60, 98, 46, 68), '#5a4a5e', 4);
  klebe(stift, kuppel(60, 98, 28, 40), '#8a7690', 0);
  for (const x of [24, 96]) {
    klebe(stift, oval([x, 84], 13, 9), '#f0a8a8', 2);
  }
  // Grubenhelm mit Lampe
  klebe(stift, kuppel(62, 46, 36, 30), '#ffd043', 3);
  klebe(stift, block([22, 42], 82, 8, 4), '#f0b02c');
  punkt(stift, [88, 34], 14, 'rgb(255 250 200 / 45%)');
  klebe(stift, oval([88, 34], 8, 8), '#fffbe0', 2);
  auge(stift, 64, 58, 5);
  auge(stift, 82, 58, 5);
  klebe(stift, oval([92, 68], 9, 7), '#f59bb0', 2);
  laechle(stift, 78, 72, 7);
};

export const TIERE_IM_GARTEN = {
  raupe,
  biene,
  grille,
  gluehwurm,
  einhorn,
  salamander,
  maulwurf,
} as const satisfies Record<string, Maler>;
