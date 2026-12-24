import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import { TIERE_IM_ABENTEUER } from './abenteuertiere.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

const huhn: Maler = (stift) => {
  for (const x of [50, 66]) {
    strich(stift, ['#f59b32', 5], [x, 78], [x, 98], [x + 9, 98]);
  }
  for (const [x, y] of [
    [6, 34],
    [2, 48],
    [10, 60],
  ] as const) {
    klebe(stift, oval([x + 14, y], 18, 9, 0.5), '#e8dccb', 2);
  }
  klebe(stift, oval([56, 62], 40, 27), '#fffaf0', 4);
  klebe(stift, oval([88, 36], 19, 21), '#fffaf0', 3);
  klebe(stift, oval([50, 62], 22, 14, 0.2), '#efe2cf', 2);
  for (const [i, x] of [80, 89, 98].entries()) {
    punkt(stift, [x, 14 - (i % 2) * 5], 7, '#e4404a');
  }
  klebe(stift, eck([104, 32], [124, 39], [104, 46]), '#f59b32', 2);
  klebe(stift, oval([103, 53], 5, 8), '#e4404a', 1);
  auge(stift, 94, 33, 6);
};

const schwein: Maler = (stift) => {
  for (const x of [28, 42, 74, 88]) {
    klebe(stift, block([x, 72], 11, 27, 3), '#ec94a8', 2);
  }
  stift.strokeStyle = '#ec94a8';
  stift.lineWidth = 5;
  stift.beginPath();
  stift.arc(12, 50, 8, 0.4, 5.6);
  stift.stroke();
  klebe(stift, oval([56, 58], 40, 29), '#f9b4c4', 4);
  klebe(stift, eck([78, 34], [80, 10], [96, 26]), '#ec94a8', 2);
  klebe(stift, eck([104, 26], [118, 12], [118, 34]), '#ec94a8', 2);
  klebe(stift, oval([98, 48], 25, 24), '#f9b4c4', 3);
  klebe(stift, oval([112, 54], 13, 11), '#ec94a8', 2);
  punkt(stift, [108, 54], 2.8, '#8a4a5a');
  punkt(stift, [116, 54], 2.8, '#8a4a5a');
  auge(stift, 92, 40, 6);
  auge(stift, 109, 38, 6);
  laechle(stift, 100, 63, 7);
  for (const [x, y] of [
    [38, 76],
    [56, 80],
  ] as const) {
    punkt(stift, [x, y], 7, '#a8785a');
  }
};

const dalmatiner: Maler = (stift) => {
  strich(stift, ['#fffaf0', 7], [18, 56], [6, 32], [12, 18]);
  for (const x of [22, 36, 70, 84]) {
    klebe(stift, block([x, 64], 11, 35, 3), '#fffaf0', 2);
  }
  klebe(stift, block([14, 46], 82, 32, 15), '#fffaf0', 4);
  klebe(stift, oval([98, 40], 22, 20), '#fffaf0', 3);
  klebe(stift, oval([114, 47], 13, 9), '#fffaf0', 2);
  klebe(stift, oval([82, 42], 8, 17, 0.2), TINTE, 2);
  for (const [x, y, radius] of [
    [28, 58, 5],
    [44, 68, 4],
    [54, 54, 6],
    [70, 66, 4.5],
    [28, 82, 3.5],
    [90, 78, 3.5],
  ] as const) {
    punkt(stift, [x, y], radius, TINTE);
  }
  punkt(stift, [124, 43], 5, TINTE);
  auge(stift, 104, 36, 6);
  klebe(stift, kuppel(98, 24, 24, 18), '#e4404a', 3);
  klebe(stift, block([72, 20], 56, 7, 3), '#c83440', 2);
  punkt(stift, [102, 15], 5, '#ffd043');
  strich(stift, ['#e4505a', 7], [86, 58], [102, 62]);
  laechle(stift, 114, 50, 6);
};

const rollbusch: Maler = (stift) => {
  klebe(stift, oval([64, 56], 43, 42), 'rgb(200 150 90 / 55%)', 1);
  for (let i = 0; i < 22; i += 1) {
    const winkel = i * 1.37;
    stift.strokeStyle = ['#a8743c', '#cc9a58', '#8a5a34'][i % 3] ?? '#a8743c';
    stift.lineWidth = 4;
    stift.beginPath();
    const [weit, hoch] = [Math.cos(winkel) * 13, Math.sin(winkel) * 13];
    stift.ellipse(64 + weit, 56 + hoch, 31, 18 + (i % 4) * 4, winkel, 0, 4.8);
    stift.stroke();
  }
  punkt(stift, [58, 50], 13, '#cc9a58');
  punkt(stift, [84, 50], 13, '#cc9a58');
  auge(stift, 58, 50, 9);
  auge(stift, 83, 50, 9);
  laechle(stift, 71, 66, 11);
};

const ratte: Maler = (stift) => {
  strich(stift, ['#f0a0b0', 6], [20, 82], [4, 74], [10, 54], [2, 42]);
  klebe(stift, oval([50, 74], 38, 25), '#8a86a0', 4);
  for (const x of [34, 66]) {
    klebe(stift, oval([x, 97], 11, 5), '#f0a0b0', 1);
  }
  klebe(stift, eck([74, 48], [124, 66], [80, 84]), '#8a86a0', 3);
  klebe(stift, oval([82, 62], 21, 20), '#8a86a0', 0);
  klebe(stift, oval([70, 40], 15, 15), '#8a86a0', 3);
  klebe(stift, oval([70, 40], 8, 8), '#f0a0b0', 0);
  punkt(stift, [123, 66], 6, '#f07a90');
  auge(stift, 92, 58, 7);
  strich(stift, ['#fffaf0', 2], [108, 72], [122, 82]);
  strich(stift, ['#fffaf0', 2], [106, 74], [116, 88]);
  klebe(stift, block([98, 74], 8, 9, 1), '#fffdf6', 1);
  // Sie hat ein Stück Käse stibitzt
  klebe(stift, eck([42, 52], [66, 34], [70, 54]), '#ffd043', 2);
  punkt(stift, [58, 48], 3.5, '#e0a020');
};

export const TIERE_AUF_DEM_HOF = {
  huhn,
  schwein,
  dalmatiner,
  rollbusch,
  ratte,
  ...TIERE_IM_ABENTEUER,
} as const satisfies Record<string, Maler>;
