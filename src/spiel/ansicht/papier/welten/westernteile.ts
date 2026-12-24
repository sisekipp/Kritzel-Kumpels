import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const HOLZ = '#c8864c';
const DUNKEL = '#7a4a2c';

function schreibe(stift: Stift, text: string, [x, y]: readonly [number, number], hoch: number) {
  stift.font = `800 ${hoch}px ui-rounded, system-ui, sans-serif`;
  stift.textAlign = 'center';
  stift.textBaseline = 'middle';
  stift.fillStyle = DUNKEL;
  stift.fillText(text, x, y);
}

function setzeSchwingtuer(stift: Stift): void {
  klebe(stift, block([-36, -132], 72, 132, 3), '#4a3038', 2);
  for (const seite of [-1, 1]) {
    klebe(stift, block([seite * 17 - 16, -94], 32, 58, 5), '#e0a868', 3);
    for (const y of [-82, -70, -58, -46]) {
      strich(stift, [DUNKEL, 3], [seite * 17 - 10, y], [seite * 17 + 10, y]);
    }
  }
}

/** Saloon mit Schwingtür; ausgeschenkt wird nur Limo. */
export function maleSaloon(stift: Stift): void {
  klebe(stift, block([-136, -206], 272, 206, 3), HOLZ, 6);
  for (let y = -188; y < 0; y += 24) {
    strich(stift, ['rgb(110 60 30 / 30%)', 3], [-134, y], [134, y]);
  }
  klebe(
    stift,
    eck(
      [-122, -200],
      [-122, -270],
      [-74, -270],
      [-58, -298],
      [58, -298],
      [74, -270],
      [122, -270],
      [122, -200],
    ),
    '#e0a868',
    5,
  );
  klebe(stift, block([-98, -262], 196, 48, 6), '#fff0d0', 3);
  schreibe(stift, 'SALOON', [0, -237], 38);
  for (const x of [-88, 88]) {
    klebe(stift, block([x - 29, -166], 58, 62, 3), '#fff0d0', 3);
    klebe(stift, block([x - 23, -160], 46, 50, 2), '#ffd86b', 0);
    strich(stift, ['#fff0d0', 4], [x, -160], [x, -110]);
    klebe(stift, eck([x - 24, -160], [x - 4, -160], [x - 24, -126]), '#d8484a', 1);
    klebe(stift, eck([x + 24, -160], [x + 4, -160], [x + 24, -126]), '#d8484a', 1);
  }
  setzeSchwingtuer(stift);
  klebe(stift, block([-150, -188], 300, 15, 4), DUNKEL, 4);
  for (const x of [-140, 140]) {
    strich(stift, [DUNKEL, 10], [x, -174], [x, 0]);
  }
}

/** Kaktus, der gern umarmt werden möchte. */
export function maleKaktusfreund(stift: Stift): void {
  const gruen = '#5cae5e';
  for (const [seite, y, hoch] of [
    [-1, -84, 66],
    [1, -104, 60],
  ] as const) {
    klebe(stift, block([seite > 0 ? 16 : -66, y - 14], 50, 28, 14), gruen, 4);
    klebe(stift, block([seite * 58 - 14, y - hoch], 28, hoch + 14, 14), gruen, 4);
  }
  klebe(stift, block([-31, -208], 62, 208, 31), gruen, 5);
  for (const x of [-15, 0, 15]) {
    strich(stift, ['#3f8a50', 3], [x, -186], [x, -4]);
  }
  auge(stift, -12, -152, 9);
  auge(stift, 14, -152, 9);
  laechle(stift, 1, -134, 13);
  for (const winkel of [0, 1.26, 2.5, 3.77, 5]) {
    punkt(stift, [Math.cos(winkel) * 12, -212 + Math.sin(winkel) * 10], 9, '#ff7f9f');
  }
  punkt(stift, [0, -212], 7, '#ffd043');
}

export function maleWagenrad(stift: Stift): void {
  strich(stift, [DUNKEL, 14], [58, 0], [36, -118]);
  for (let i = 0; i < 8; i += 1) {
    const winkel = (i / 8) * 2 * Math.PI + 0.2;
    strich(stift, [HOLZ, 10], [0, -72], [Math.cos(winkel) * 62, -72 + Math.sin(winkel) * 62]);
  }
  for (const [radius, dick, farbe] of [
    [64, 17, DUNKEL],
    [64, 9, '#d89a5c'],
  ] as const) {
    stift.strokeStyle = farbe;
    stift.lineWidth = dick;
    stift.beginPath();
    stift.arc(0, -72, radius, 0, 2 * Math.PI);
    stift.stroke();
  }
  klebe(stift, oval([0, -72], 15, 15), DUNKEL, 3);
  punkt(stift, [0, -72], 6, '#ffd043');
}

function lehneSteckbrief(stift: Stift, x: number, y: number): void {
  strich(stift, [DUNKEL, 9], [x, y + 4], [x, y - 100]);
  klebe(stift, block([x - 31, y - 104], 62, 74, 2), '#ffeec4', 3);
  schreibe(stift, 'GESUCHT', [x, y - 94], 12);
  // Das Bild hat wohl ein Kind gemalt
  klebe(stift, oval([x, y - 64], 17, 17), '#ffd043', 1);
  auge(stift, x - 6, y - 67, 4);
  auge(stift, x + 7, y - 67, 4);
  laechle(stift, x, y - 58, 6);
  schreibe(stift, '3 Stifte', [x, y - 38], 11);
}

export const westernrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    lehneSteckbrief(stift, x, y);
    return;
  }
  if (nummer % 3 === 1) {
    klebe(stift, block([x - 28, y - 64], 56, 68, 12), HOLZ, 4);
    for (const hoch of [52, 16]) {
      strich(stift, ['#6a7488', 6], [x - 28, y - hoch], [x + 28, y - hoch]);
    }
    klebe(stift, block([x + 34, y - 34], 34, 38, 8), '#d89a5c', 3);
    return;
  }
  klebe(stift, block([x - 13, y - 88], 26, 92, 13), '#6cb868', 3);
  klebe(stift, block([x + 10, y - 58], 30, 15, 7), '#6cb868', 2);
  klebe(stift, block([x + 28, y - 80], 15, 34, 7), '#6cb868', 2);
  punkt(stift, [x, y - 90], 8, '#ff8fa0');
};

export function maleWesternbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    klebe(stift, oval([mitte, hoehe - 24], 34, 28), '#6cb868', 4);
    for (const weit of [-16, 0, 16]) {
      strich(stift, ['#4a9450', 3], [mitte + weit, hoehe - 46], [mitte + weit, hoehe - 4]);
    }
    punkt(stift, [mitte, hoehe - 52], 9, '#ff7f9f');
    return;
  }
  for (let i = -3; i <= 3; i += 1) {
    const spitze = [mitte + i * 15, hoehe * (0.4 + Math.abs(i) * 0.09)] as const;
    strich(stift, [i % 2 === 0 ? '#c8a050' : '#e0c070', 6], [mitte + i * 5, hoehe], spitze);
  }
}

/** Kakteen dicht an dicht, zu stachelig zum Durchlaufen. */
export function maleKakteen(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(14, 14);
  const anzahl = Math.max(2, Math.round(breite / 36));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const hoch = hoehe - (i % 2) * 10;
    klebe(stift, kuppel(x, hoehe, 17, hoch), '#4f9e54', 3);
    for (const [weit, y] of [
      [-13, 0.5],
      [-6, 0.82],
      [6, 0.82],
      [13, 0.5],
    ] as const) {
      const ab = [x + weit, hoehe - hoch * y] as const;
      strich(stift, ['#fff6e0', 3], ab, [x + weit * 1.7, ab[1] - 8]);
    }
    punkt(stift, [x, hoehe - hoch], 5, '#ff7f9f');
  }
}

/** Bretterkiste mit Nägeln. */
export function nagleBretter(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let hoch = 0; hoch < hoehe; hoch += 38) {
    strich(stift, ['#7a4a2c', 4], [x, y + hoch], [x + breite, y + hoch]);
    strich(stift, ['rgb(255 230 180 / 45%)', 3], [x, y + hoch + 5], [x + breite, y + hoch + 5]);
    for (const weit of [22, breite - 22]) {
      punkt(stift, [x + weit, y + hoch + 20], 4, '#5a4a48');
    }
  }
  strich(stift, ['#a06434', 24], [x + 12, y], [x + 12, y + hoehe]);
  strich(stift, ['#a06434', 24], [x + breite - 12, y], [x + breite - 12, y + hoehe]);
}
