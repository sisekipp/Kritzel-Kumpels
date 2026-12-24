import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Tafelberg aus roten Schichten. */
export function maleTafelberg(stift: Stift): void {
  klebe(
    stift,
    eck([-140, 0], [-104, -96], [-88, -230], [84, -230], [100, -96], [146, 0]),
    '#d87a54',
    6,
  );
  for (const [y, halb, farbe] of [
    [-206, 87, '#f0a070'],
    [-160, 92, '#b85c44'],
    [-112, 99, '#f0a070'],
    [-60, 118, '#b85c44'],
  ] as const) {
    strich(stift, [farbe, 12], [-halb, y], [-halb * 0.3, y + 5], [halb * 0.4, y - 4], [halb, y]);
  }
}

export function maleWasserturm(stift: Stift): void {
  for (const x of [-44, -14, 14, 44]) {
    strich(stift, ['#8a5a34', 8], [x, 0], [x * 0.8, -150]);
  }
  strich(stift, ['#8a5a34', 5], [-42, -20], [38, -120]);
  strich(stift, ['#8a5a34', 5], [42, -20], [-38, -120]);
  klebe(stift, block([-56, -240], 112, 96, 8), '#c8864c', 5);
  for (const y of [-222, -166]) {
    strich(stift, ['#6a7488', 6], [-56, y], [56, y]);
  }
  klebe(stift, eck([-66, -238], [0, -286], [66, -238]), '#8a5a44', 4);
  strich(stift, ['#6a7488', 9], [56, -160], [84, -152], [84, -128]);
  klebe(stift, oval([84, -112], 6, 9), '#7ac8f0', 1);
}

/** Pferd in der Badewanne vor dem Laden: Auch Pferde brauchen mal Pause. */
export function malePferdewanne(stift: Stift): void {
  klebe(stift, eck([-8, -70], [18, -164], [56, -164], [46, -66]), '#a8683c', 4);
  klebe(stift, eck([20, -176], [64, -178], [96, -142], [84, -124], [30, -140]), '#a8683c', 4);
  klebe(stift, eck([24, -172], [24, -202], [40, -178]), '#a8683c', 2);
  for (const [x, y] of [
    [16, -160],
    [8, -136],
    [2, -110],
    [-4, -86],
  ] as const) {
    klebe(stift, oval([x, y], 14, 11, 0.6), '#5a3828', 1);
  }
  auge(stift, 52, -160, 8);
  punkt(stift, [86, -140], 3.5, '#5a3828');
  laechle(stift, 74, -140, 9);
  klebe(stift, kuppel(36, -174, 27, 19), '#7ac8f0', 2);
  klebe(stift, eck([-86, -66], [94, -66], [78, -6], [-70, -6]), '#c8864c', 5);
  strich(stift, ['#6a7488', 6], [-82, -48], [88, -48]);
  strich(stift, ['#6a7488', 6], [-76, -20], [82, -20]);
  for (const [x, radius] of [
    [-64, 15],
    [-38, 19],
    [-8, 14],
    [62, 17],
    [82, 11],
  ] as const) {
    klebe(stift, oval([x, -70], radius, radius), '#ffffff', 1);
  }
}

/** Planwagen; hinten schaut ein Reisender heraus. */
export function malePlanwagen(stift: Stift): void {
  klebe(stift, kuppel(0, -78, 100, 96), '#fff4dc', 5);
  for (const x of [-56, 0, 56]) {
    strich(stift, ['#dcc49c', 5], [x, -80], [x * 0.9, -160]);
  }
  klebe(stift, kuppel(60, -78, 28, 56), '#6a4a4a', 1);
  klebe(stift, oval([60, -96], 18, 18), '#ffd8b0', 2);
  auge(stift, 55, -99, 5);
  auge(stift, 68, -99, 5);
  laechle(stift, 62, -90, 6);
  klebe(stift, block([-104, -82], 208, 36, 4), '#b8703c', 4);
  for (const x of [-62, 62]) {
    klebe(stift, oval([x, -30], 30, 30), '#8a5a34', 4);
    klebe(stift, oval([x, -30], 20, 20), '#e0b070', 0);
    for (let i = 0; i < 3; i += 1) {
      const [quer, hoch] = [Math.cos(i * 1.05) * 24, Math.sin(i * 1.05) * 24];
      strich(stift, ['#8a5a34', 6], [x - quer, -30 - hoch], [x + quer, -30 + hoch]);
    }
  }
}

/** Kleine Dampflok statt der Lore, der Führerstand ist offen zum Mitfahren. */
export function maleDampflok(stift: Stift): void {
  klebe(stift, block([12, 34], 124, 66, 8), '#d8484a', 5);
  klebe(stift, block([4, 20], 140, 18, 7), '#ffd043', 4);
  for (const x of [32, 72, 112]) {
    klebe(stift, block([x - 13, 48], 26, 32, 5), '#b8343c', 1);
  }
  klebe(stift, block([134, 42], 76, 56, 20), '#3f5a80', 5);
  strich(stift, ['#ffd043', 6], [156, 44], [156, 96]);
  strich(stift, ['#ffd043', 6], [180, 44], [180, 96]);
  klebe(stift, block([180, 14], 18, 32, 2), '#3f5a80', 3);
  klebe(stift, eck([172, 16], [206, 16], [212, 2], [166, 2]), '#d8484a', 3);
  klebe(stift, kuppel(154, 44, 12, 14), '#ffd043', 2);
  klebe(stift, oval([206, 68], 14, 24), '#e8eef6', 3);
  auge(stift, 203, 60, 6);
  laechle(stift, 206, 72, 7);
  klebe(stift, eck([196, 96], [226, 122], [186, 122]), '#d8484a', 3);
  klebe(stift, block([20, 96], 182, 14, 5), '#4a4458', 3);
}
