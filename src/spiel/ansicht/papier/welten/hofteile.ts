import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const TINTE = '#3a2f45';

function kreuze(stift: Stift, x: number, y: number, [breite, hoehe]: readonly [number, number]) {
  klebe(stift, block([x, y], breite, hoehe, 3), '#b8343c', 3);
  const weiss = ['#fff6e4', 7] as const;
  strich(stift, weiss, [x + 5, y + 5], [x + breite - 5, y + hoehe - 5]);
  strich(stift, weiss, [x + breite - 5, y + 5], [x + 5, y + hoehe - 5]);
  stift.strokeRect(x + 4, y + 4, breite - 8, hoehe - 8);
}

/** Rote Scheune; oben aus dem Heuboden schaut eine Kuh heraus. */
export function maleScheune(stift: Stift): void {
  klebe(stift, block([-130, -170], 260, 170, 3), '#d8484a', 6);
  klebe(stift, eck([-130, -168], [-92, -240], [0, -284], [92, -240], [130, -168]), '#d8484a', 5);
  for (let x = -104; x < 130; x += 26) {
    strich(stift, ['rgb(120 20 30 / 28%)', 3], [x, -166], [x, -4]);
  }
  const dach = ['#7a5a6a', 20] as const;
  strich(stift, dach, [-146, -158], [-98, -244], [0, -292], [98, -244], [146, -158]);
  strich(stift, ['#fff6e4', 5], [-136, -154], [-91, -234], [0, -278], [91, -234], [136, -154]);
  kreuze(stift, -66, -112, [64, 110]);
  kreuze(stift, 2, -112, [64, 110]);
  klebe(stift, oval([0, -196], 42, 40), '#fff6e4', 3);
  klebe(stift, oval([0, -196], 34, 32), '#5a3440', 0);
  maleKuhkopf(stift, 0, -190);
  strich(stift, ['#ffd86a', 6], [-30, -168], [-12, -174], [8, -167], [30, -173]);
}

function maleKuhkopf(stift: Stift, x: number, y: number): void {
  klebe(stift, oval([x - 26, y - 8], 11, 6, 0.4), '#8a6a5a', 2);
  klebe(stift, oval([x + 26, y - 8], 11, 6, -0.4), '#8a6a5a', 2);
  klebe(stift, oval([x, y], 20, 24), '#fffaf0', 3);
  klebe(stift, oval([x + 9, y - 10], 9, 11), '#6a5048', 0);
  klebe(stift, oval([x, y + 13], 17, 11), '#f7b0b4', 2);
  punkt(stift, [x - 6, y + 12], 2.5, TINTE);
  punkt(stift, [x + 6, y + 12], 2.5, TINTE);
  auge(stift, x - 7, y - 6, 5);
  auge(stift, x + 8, y - 6, 5);
}

/** Kuh, die auf einer Blume kaut. */
export function maleKuh(stift: Stift): void {
  for (const x of [-46, -26, 22, 42]) {
    klebe(stift, block([x, -44], 13, 44, 3), '#fffaf0', 2);
    klebe(stift, block([x, -9], 13, 9, 2), TINTE, 0);
  }
  strich(stift, ['#fffaf0', 6], [-56, -84], [-74, -58], [-70, -36]);
  punkt(stift, [-70, -32], 8, '#6a5048');
  klebe(stift, block([-60, -98], 124, 64, 26), '#fffaf0', 4);
  for (const [x, y, breit] of [
    [-30, -80, 18],
    [10, -58, 15],
    [36, -86, 13],
  ] as const) {
    klebe(stift, oval([x, y], breit, breit * 0.7, 0.3), '#6a5048', 0);
  }
  klebe(stift, oval([-14, -34], 16, 11), '#f7b0b4', 2);
  maleKuhkopf(stift, 74, -100);
  strich(stift, ['#4f9f45', 4], [88, -84], [112, -92]);
  punkt(stift, [116, -94], 9, '#ffd043');
  punkt(stift, [116, -94], 4, '#f07a3a');
}

function rolleBallen(stift: Stift, x: number, y: number, radius: number): void {
  klebe(stift, oval([x, y - radius], radius, radius), '#f0c04a', 5);
  for (let i = 1; i < 5; i += 1) {
    stift.strokeStyle = i % 2 === 0 ? '#c8902c' : '#ffe08a';
    stift.lineWidth = 4;
    stift.beginPath();
    stift.arc(x, y - radius, radius * (i / 5), i, i + 4.6);
    stift.stroke();
  }
}

/** Drei Heuballen, obendrauf brütet ein Huhn. */
export function maleHeu(stift: Stift): void {
  rolleBallen(stift, -48, 0, 46);
  rolleBallen(stift, 48, 0, 46);
  rolleBallen(stift, 0, -80, 44);
  klebe(stift, kuppel(0, -166, 27, 22), '#fffaf0', 3);
  klebe(stift, eck([-26, -170], [-42, -192], [-14, -182]), '#fffaf0', 2);
  klebe(stift, oval([20, -192], 13, 13), '#fffaf0', 3);
  klebe(stift, kuppel(20, -202, 8, 9), '#e4505a', 1);
  klebe(stift, eck([31, -196], [44, -190], [31, -186]), '#f59b32', 1);
  auge(stift, 23, -194, 4);
}

/** Vogelscheuche, die niemanden erschreckt: Der Rabe sitzt schon auf ihrem Hut. */
export function maleVogelscheuche(stift: Stift): void {
  strich(stift, ['#8a5a34', 11], [0, 0], [0, -190]);
  strich(stift, ['#8a5a34', 10], [-84, -140], [84, -140]);
  for (const seite of [-1, 1]) {
    for (const hoch of [-14, 0, 14]) {
      strich(stift, ['#f0c04a', 4], [seite * 82, -140], [seite * 102, -140 + hoch]);
    }
  }
  klebe(
    stift,
    eck(
      [-82, -156],
      [82, -156],
      [82, -122],
      [36, -118],
      [42, -48],
      [-42, -48],
      [-36, -118],
      [-82, -122],
    ),
    '#5a8fd0',
    4,
  );
  klebe(stift, block([-26, -96], 24, 24, 3), '#ffd043', 2);
  klebe(stift, block([8, -76], 20, 20, 3), '#ef6f7b', 2);
  klebe(stift, eck([-34, -158], [34, -158], [0, -134]), '#e4505a', 3);
  klebe(stift, oval([0, -186], 32, 31), '#f6dca4', 4);
  auge(stift, -11, -190, 6);
  auge(stift, 12, -190, 6);
  klebe(stift, eck([-4, -184], [22, -178], [-2, -174]), '#f07a3a', 2);
  laechle(stift, 0, -172, 11);
  klebe(stift, oval([0, -212], 50, 9), '#b8843c', 3);
  klebe(stift, block([-27, -246], 54, 36, 8), '#c8944a', 3);
  strich(stift, ['#e4505a', 7], [-26, -218], [26, -218]);
  klebe(stift, kuppel(-2, -244, 24, 21), '#4a4458', 3);
  klebe(stift, oval([18, -268], 12, 12), '#4a4458', 2);
  klebe(stift, eck([28, -272], [44, -266], [28, -262]), '#f59b32', 1);
  auge(stift, 21, -270, 4);
}

export const hofrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    for (const weit of [-52, -4, 44]) {
      klebe(
        stift,
        eck(
          [x + weit - 9, y + 4],
          [x + weit - 9, y - 72],
          [x + weit, y - 84],
          [x + weit + 9, y - 72],
          [x + weit + 9, y + 4],
        ),
        '#fff6e4',
        3,
      );
    }
    strich(stift, ['#fff6e4', 9], [x - 72, y - 52], [x + 64, y - 52]);
    strich(stift, ['#e6d4b4', 9], [x - 72, y - 24], [x + 64, y - 24]);
    return;
  }
  if (nummer % 3 === 1) {
    stelleSonnenblume(stift, x - 24, y, 104);
    stelleSonnenblume(stift, x + 26, y, 80);
    return;
  }
  for (const [i, weit] of [-34, 2, 36].entries()) {
    klebe(stift, oval([x + weit, y - 14], 25 - i * 3, 19), '#f08a34', 3);
    klebe(stift, oval([x + weit, y - 14], 9, 19), '#ffb05a', 0);
    strich(stift, ['#4f8f45', 6], [x + weit, y - 32], [x + weit + 5, y - 44]);
  }
};

function stelleSonnenblume(stift: Stift, x: number, y: number, hoehe: number): void {
  strich(stift, ['#4f9f45', 7], [x, y], [x, y - hoehe]);
  klebe(stift, oval([x + 13, y - hoehe * 0.4], 14, 7, -0.5), '#6cbd4e', 1);
  for (let i = 0; i < 10; i += 1) {
    const winkel = (i / 10) * 2 * Math.PI;
    punkt(stift, [x + Math.cos(winkel) * 16, y - hoehe + Math.sin(winkel) * 16], 9, '#ffc832');
  }
  punkt(stift, [x, y - hoehe], 13, '#7a4a2a');
}

export function maleHofbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    stelleSonnenblume(stift, mitte, hoehe, hoehe * 0.62);
    return;
  }
  for (let i = -3; i <= 3; i += 1) {
    const [weit, hoch] = [mitte + i * 11, hoehe * (0.72 - Math.abs(i) * 0.07)];
    strich(stift, ['#d8a83a', 4], [mitte + i * 5, hoehe], [weit, hoehe - hoch]);
    klebe(stift, oval([weit, hoehe - hoch], 5, 13, i * 0.12), '#f6cc58', 1);
  }
}
