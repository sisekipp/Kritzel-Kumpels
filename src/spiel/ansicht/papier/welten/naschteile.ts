import { erzeugeZufall } from '../../../kern/zufall.ts';
import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';

export const STREUSEL = ['#e4505a', '#ffd043', '#3d94d6', '#57b95d', '#fffaf0', '#9a62c4'] as const;
export function streue(stift: Stift, { x, y, breite, hoehe }: Rahmen, anzahl: number): void {
  const zufall = erzeugeZufall(Math.round(breite + anzahl));
  for (let i = 0; i < anzahl; i += 1) {
    const [mx, my, winkel] = [x + zufall() * breite, y + zufall() * hoehe, zufall() * 3];
    const [dx, dy] = [Math.cos(winkel) * 7, Math.sin(winkel) * 7];
    const farbe = STREUSEL[i % STREUSEL.length] ?? '#fffaf0';
    strich(stift, [farbe, 5], [mx - dx, my - dy], [mx + dx, my + dy]);
  }
}

interface Naschwerk {
  readonly x: number;
  readonly y: number;
  readonly gross: number;
  readonly farbe: string;
}

export function stelleLolli(stift: Stift, { x, y, gross: hoehe, farbe }: Naschwerk): void {
  const radius = hoehe * 0.27;
  const mitte = y - hoehe + radius + 4;
  strich(stift, ['rgb(80 40 60 / 35%)', 13], [x + 4, y], [x + 4, mitte]);
  strich(stift, ['#fffaf0', 12], [x, y], [x, mitte]);
  klebe(stift, oval([x, mitte], radius, radius), farbe, 6);
  stift.strokeStyle = 'rgb(255 250 240 / 90%)';
  stift.lineWidth = radius * 0.16;
  stift.beginPath();
  for (let i = 0; i < 60; i += 1) {
    const [winkel, weite] = [i * 0.27, (i / 60) * radius * 0.86];
    stift.lineTo(x + Math.cos(winkel) * weite, mitte + Math.sin(winkel) * weite);
  }
  stift.stroke();
}

export function stelleZuckerstange(stift: Stift, x: number, y: number, hoehe: number): void {
  const zug = (farbe: string, breite: number, muster: readonly number[]) => {
    stift.strokeStyle = farbe;
    stift.lineWidth = breite;
    stift.setLineDash([...muster]);
    stift.beginPath();
    stift.moveTo(x, y);
    stift.lineTo(x, y - hoehe * 0.72);
    stift.arc(x + hoehe * 0.16, y - hoehe * 0.72, hoehe * 0.16, Math.PI, 2.1 * Math.PI);
    stift.stroke();
    stift.setLineDash([]);
  };
  zug('rgb(80 40 60 / 40%)', hoehe * 0.13, []);
  zug('#fffaf0', hoehe * 0.11, []);
  zug('#e4505a', hoehe * 0.11, [hoehe * 0.08, hoehe * 0.08]);
}

export function stelleMuffin(stift: Stift, { x, y, gross: mass, farbe }: Naschwerk): void {
  const form = eck(
    [x - 62 * mass, y - 76 * mass],
    [x + 62 * mass, y - 76 * mass],
    [x + 46 * mass, y],
    [x - 46 * mass, y],
  );
  klebe(stift, form, '#d9975a', 4);
  for (let i = -3; i <= 3; i += 1) {
    const oben = [x + i * 17 * mass, y - 72 * mass] as const;
    strich(stift, ['#a86a3c', 4], oben, [x + i * 13 * mass, y - 4]);
  }
  for (const [weit, hoch, radius] of [
    [0, 92, 74],
    [0, 124, 54],
    [0, 150, 32],
  ] as const) {
    klebe(stift, oval([x + weit, y - hoch * mass], radius * mass, 27 * mass), farbe, 4);
  }
  klebe(stift, oval([x, y - 180 * mass], 15 * mass, 15 * mass), '#e4404a', 3);
  const flaeche = { x: x - 46 * mass, y: y - 140 * mass, breite: 92 * mass, hoehe: 52 * mass };
  streue(stift, flaeche, 12);
}

export function stelleLebkuchenhaus(stift: Stift, x: number, y: number): void {
  klebe(stift, block([x - 90, y - 150], 180, 156, 6), '#b8743c', 5);
  klebe(stift, eck([x - 116, y - 140], [x, y - 252], [x + 116, y - 140]), '#fffaf0', 6);
  streue(stift, { x: x - 66, y: y - 184, breite: 132, hoehe: 36 }, 16);
  klebe(stift, kuppel(x, y, 26, 76), '#7a4524', 2);
  punkt(stift, [x + 14, y - 32], 5, '#ffd043');
  for (const seite of [-1, 1]) {
    klebe(stift, block([x + seite * 56 - 18, y - 112], 36, 36, 5), '#ffe9a0', 2);
    strich(stift, ['#e4505a', 5], [x + seite * 56, y - 112], [x + seite * 56, y - 76]);
  }
}

/** Bonbons und Gummischnüre vor der Kamera. */
export function maleBonbons(
  stift: Stift,
  groesse: { breite: number; hoehe: number },
  nummer: number,
) {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe];
  const farben = nummer === 0 ? ['#e4505a', '#ffd043'] : ['#3d94d6', '#f7a8c8'];
  farben.forEach((farbe, i) => {
    const [x, y] = [mitte - 48 + i * 96, unten - 34 - i * 12];
    klebe(stift, eck([x - 66, y - 22], [x - 26, y], [x - 66, y + 22]), farbe, 3);
    klebe(stift, eck([x + 66, y - 22], [x + 26, y], [x + 66, y + 22]), farbe, 3);
    klebe(stift, oval([x, y], 34, 30), farbe, 5);
    strich(stift, ['#fffaf0', 8], [x - 14, y - 24], [x - 4, y + 26]);
    strich(stift, ['#fffaf0', 8], [x + 8, y - 26], [x + 18, y + 22]);
  });
}
