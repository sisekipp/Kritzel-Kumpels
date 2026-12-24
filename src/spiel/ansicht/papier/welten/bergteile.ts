import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const EDELSTEINE = ['#5fd8e8', '#ff7ab0', '#a88af0', '#7fe09a', '#ffd35a'] as const;
export const edelfarbe = (i: number) => EDELSTEINE[i % EDELSTEINE.length] ?? EDELSTEINE[0];

/** Gruppe aus geschliffenen Kristallen; die helle Seite zeigt zum Licht. */
export function stelleKristalle(
  stift: Stift,
  { x, y, hoehe, farbe }: { x: number; y: number; hoehe: number; farbe: string },
): void {
  punkt(stift, [x, y - hoehe * 0.4], hoehe * 0.62, 'rgb(255 255 255 / 7%)');
  for (const [weit, anteil, neigung] of [
    [-0.34, 0.62, -0.16],
    [0.36, 0.56, 0.18],
    [0.02, 1, 0.02],
  ] as const) {
    const [unten, spitze] = [x + weit * hoehe * 0.6, y - hoehe * anteil];
    const [dick, kippe] = [hoehe * 0.13, neigung * hoehe];
    const schulter = y - hoehe * anteil * 0.76;
    klebe(
      stift,
      eck(
        [unten - dick, y],
        [unten - dick + kippe * 0.8, schulter],
        [unten + kippe, spitze],
        [unten + dick + kippe * 0.8, schulter],
        [unten + dick, y],
      ),
      farbe,
      4,
    );
    klebe(
      stift,
      eck(
        [unten - dick * 0.8, y - 3],
        [unten - dick * 0.8 + kippe * 0.8, schulter + 2],
        [unten + kippe, spitze + 6],
        [unten - dick * 0.1 + kippe * 0.8, schulter + 5],
        [unten - dick * 0.1, y - 3],
      ),
      'rgb(255 255 255 / 45%)',
      0,
    );
  }
}

/** Stollen, der mit Balken abgestützt ist; drinnen brennt Licht. */
export function stelleStollen(stift: Stift, x: number, y: number): void {
  klebe(stift, kuppel(x, y, 118, 176), '#231c34', 0);
  punkt(stift, [x, y - 70], 58, 'rgb(255 200 110 / 28%)');
  for (const seite of [-1, 1]) {
    klebe(stift, block([x + seite * 104 - 14, y - 186], 28, 190, 4), '#a87848', 5);
  }
  klebe(stift, block([x - 138, y - 206], 276, 32, 5), '#c08a54', 5);
  strich(stift, ['#8a5f38', 4], [x - 120, y - 190], [x + 120, y - 190]);
  strich(stift, ['#4a3a30', 4], [x, y - 176], [x, y - 140]);
  stelleLampe(stift, x, y - 124);
}

export function stelleLampe(stift: Stift, x: number, y: number): void {
  for (const [radius, deckt] of [
    [54, 12],
    [34, 20],
  ] as const) {
    punkt(stift, [x, y], radius, `rgb(255 220 130 / ${deckt}%)`);
  }
  klebe(stift, block([x - 13, y - 20], 26, 8, 3), '#5a6580');
  klebe(stift, block([x - 11, y - 13], 22, 28, 7), '#ffe08a', 2);
  punkt(stift, [x, y + 2], 6, '#fffbe4');
}

/** Hölzernes Schöpfrad mit Eimern. */
export function stelleFoerderrad(stift: Stift, x: number, y: number): void {
  for (const seite of [-1, 1]) {
    strich(stift, ['#6d4a2e', 20], [x, y - 176], [x + seite * 92, y]);
    strich(stift, ['#a87848', 13], [x, y - 176], [x + seite * 92, y]);
  }
  for (const [radius, farbe] of [
    [92, '#6d4a2e'],
    [76, '#d09a5c'],
    [64, '#3a3050'],
  ] as const) {
    punkt(stift, [x, y - 176], radius, farbe);
  }
  for (let i = 0; i < 6; i += 1) {
    const winkel = (i / 6) * 2 * Math.PI;
    const ende = [x + Math.cos(winkel) * 76, y - 176 + Math.sin(winkel) * 76] as const;
    strich(stift, ['#d09a5c', 10], [x, y - 176], ende);
  }
  punkt(stift, [x, y - 176], 17, '#ffd043');
}

export function stelleFuhre(stift: Stift): void {
  for (let i = 0; i < 5; i += 1) {
    const ort = [60 + i * 30, 66 - (i % 2) * 14] as const;
    klebe(stift, eck([ort[0] - 22, 84], ort, [ort[0] + 22, 84]), edelfarbe(i), 2);
  }
  klebe(stift, eck([26, 78], [214, 78], [194, 142], [46, 142]), '#7d8aa3', 6);
  strich(stift, ['#5a6580', 6], [32, 92], [208, 92]);
  for (const x of [76, 164]) {
    klebe(stift, oval([x, 148], 19, 19), '#4b5670', 4);
    punkt(stift, [x, 148], 6, '#ffd043');
  }
}

export const grubenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 2 === 0) {
    stelleKristalle(stift, { x, y: y + 4, hoehe: 96, farbe: edelfarbe(nummer) });
    return;
  }
  klebe(stift, kuppel(x, y + 4, 62, 54), '#5a4f70', 4);
  klebe(stift, kuppel(x + 48, y + 4, 38, 34), '#6a5f82', 3);
  if (nummer % 3 === 0) {
    strich(stift, ['#a87848', 9], [x - 34, y], [x + 18, y - 96]);
    strich(stift, ['#a8b4c8', 12], [x - 16, y - 100], [x + 20, y - 92], [x + 46, y - 70]);
  }
};

export function maleGrubenbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const farbe = nummer === 0 ? '#7fe0f0' : '#d89af8';
  stelleKristalle(stift, { x: breite / 2, y: hoehe, hoehe: hoehe * 0.95, farbe });
}
