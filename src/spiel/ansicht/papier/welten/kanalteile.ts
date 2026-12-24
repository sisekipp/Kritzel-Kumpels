import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const SCHLEIM = '#a4e05c';

/** Weites Rohrende: Aus dem Dunkeln schauen Augen, unten tropft Schleim. */
export function maleKanalrohr(stift: Stift): void {
  klebe(stift, block([-104, -36], 208, 36, 6), '#7a8ca8', 5);
  klebe(stift, oval([0, -108], 104, 98), '#a4b4cc', 6);
  klebe(stift, oval([0, -108], 80, 76), '#3c4458', 4);
  for (let i = 0; i < 10; i += 1) {
    const winkel = (i / 10) * 2 * Math.PI;
    punkt(stift, [Math.cos(winkel) * 92, -108 + Math.sin(winkel) * 87], 5.5, '#66788f');
  }
  auge(stift, -24, -128, 12);
  auge(stift, 8, -128, 12);
  auge(stift, 42, -100, 7);
  auge(stift, 58, -100, 7);
  klebe(stift, oval([0, -56], 56, 14), SCHLEIM, 2);
  for (const [x, breit, hoch] of [
    [-42, 22, 50],
    [-10, 26, 58],
    [26, 20, 44],
    [46, 15, 30],
  ] as const) {
    klebe(stift, block([x - breit / 2, -60], breit, hoch, breit / 2), SCHLEIM, 0);
  }
  klebe(stift, kuppel(-4, 2, 84, 17), SCHLEIM, 2);
  punkt(stift, [-12, -28], 4, '#e4ffc0');
}

/** Tonne, in der jemand wohnt: Der Deckel ist sein Hut. */
export function maleTonne(stift: Stift): void {
  klebe(stift, kuppel(0, -118, 38, 46), '#6cb060', 3);
  klebe(stift, block([-46, -120], 92, 120, 9), '#6c9ab0', 5);
  for (const x of [-26, 0, 26]) {
    strich(stift, ['#4f7a90', 6], [x, -96], [x * 0.94, -8]);
  }
  klebe(stift, block([-52, -124], 104, 18, 8), '#88b4c8', 4);
  auge(stift, -13, -140, 9);
  auge(stift, 14, -140, 9);
  for (const seite of [-1, 1]) {
    klebe(stift, oval([seite * 36, -122], 13, 9), '#6cb060', 2);
  }
  stift.save();
  stift.translate(4, -160);
  stift.rotate(0.14);
  klebe(stift, block([-12, -24], 24, 12, 6), '#4f7a90', 2);
  klebe(stift, kuppel(0, 6, 52, 19), '#88b4c8', 4);
  stift.restore();
}

/** Ventil mit großem Handrad und einem Druckmesser, der staunt. */
export function maleVentil(stift: Stift): void {
  klebe(stift, block([-96, -52], 192, 42, 6), '#c8744c', 5);
  for (const x of [-100, 78]) {
    klebe(stift, block([x, -62], 22, 62, 4), '#a85a3a', 4);
  }
  klebe(stift, block([-34, -118], 28, 72, 4), '#a85a3a', 4);
  for (let i = 0; i < 3; i += 1) {
    const [quer, hoch] = [Math.cos(i * 1.05 + 0.3) * 46, Math.sin(i * 1.05 + 0.3) * 46];
    strich(stift, ['#d83c44', 11], [-20 - quer, -142 - hoch], [quer - 20, -142 + hoch]);
  }
  stift.strokeStyle = '#e4505a';
  stift.lineWidth = 15;
  stift.beginPath();
  stift.arc(-20, -142, 48, 0, 2 * Math.PI);
  stift.stroke();
  punkt(stift, [-20, -142], 13, '#ffd043');
  strich(stift, ['#a85a3a', 11], [66, -52], [66, -82]);
  klebe(stift, oval([66, -98], 27, 27), '#fffaf0', 4);
  strich(stift, ['#e4505a', 4], [66, -108], [78, -118]);
  auge(stift, 57, -98, 6);
  auge(stift, 75, -98, 6);
  punkt(stift, [66, -84], 4, '#3a2f45');
}

/** Quietscheente auf großer Fahrt. */
function setzeEnte(stift: Stift, x: number, y: number): void {
  klebe(stift, kuppel(x, y + 6, 62, 18), SCHLEIM, 2);
  klebe(stift, oval([x - 4, y - 22], 35, 22), '#ffd043', 4);
  klebe(stift, oval([x + 18, y - 52], 20, 19), '#ffd043', 3);
  klebe(stift, eck([x + 35, y - 56], [x + 54, y - 50], [x + 35, y - 44]), '#f07a3a', 2);
  auge(stift, x + 23, y - 56, 6);
}

export const kanalrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    klebe(stift, block([x - 60, y - 34], 120, 30, 5), '#7a8ca8', 4);
    klebe(stift, block([x - 22, y - 42], 18, 46, 3), '#5f708c', 3);
    klebe(stift, kuppel(x + 23, y - 88, 15, 13), SCHLEIM, 1);
    klebe(stift, block([x + 8, y - 84], 30, 58, 5), '#7a8ca8', 4);
    klebe(stift, block([x + 2, y - 92], 42, 14, 4), '#5f708c', 3);
    return;
  }
  if (nummer % 3 === 1) {
    for (const [weit, hoch, breit] of [
      [-28, 52, 25],
      [8, 80, 31],
      [40, 42, 21],
    ] as const) {
      klebe(stift, block([x + weit - 7, y - hoch], 14, hoch + 4, 5), '#f0ecd4', 2);
      klebe(stift, kuppel(x + weit, y - hoch + 6, breit, 25), '#9c78c4', 3);
      punkt(stift, [x + weit - 8, y - hoch - 6], 4, '#e4d4f4');
    }
    return;
  }
  setzeEnte(stift, x, y);
};

export function maleKanalbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    klebe(stift, block([mitte - 9, hoehe * 0.5], 18, hoehe * 0.5, 6), '#f0ecd4', 2);
    klebe(stift, kuppel(mitte, hoehe * 0.58, 34, 32), '#9c78c4', 4);
    punkt(stift, [mitte - 12, hoehe * 0.46], 5, '#e4d4f4');
    punkt(stift, [mitte + 11, hoehe * 0.5], 4, '#e4d4f4');
    return;
  }
  klebe(stift, kuppel(mitte, hoehe, 42, 36), SCHLEIM, 3);
  auge(stift, mitte - 10, hoehe - 20, 8);
  auge(stift, mitte + 12, hoehe - 20, 8);
  laechle(stift, mitte + 1, hoehe - 10, 7);
}

/** Blubbernder Giftschleim. */
export function maleGiftschleim(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(14, 14);
  for (let x = 16, i = 0; x < breite - 8; x += 27, i += 1) {
    klebe(stift, kuppel(x, hoehe * 0.7, 16, hoehe * (0.35 + (i % 3) * 0.15)), SCHLEIM, 2);
    punkt(stift, [x - 4, hoehe * 0.5], 3.5, '#efffd0');
  }
  klebe(stift, block([0, hoehe * 0.62], breite, hoehe * 0.38, 8), '#6cb832', 2);
}
