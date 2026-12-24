import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

const STAHL = '#5a6580';
const WAESCHE = ['#ff8aa8', '#8ad0f0', '#ffe07a', '#a8d878'] as const;

function setzeFenster(stift: Stift, oben: number, hell: number): void {
  for (const x of [-72, -14, 44]) {
    const farbe = (hell + x) % 3 === 0 ? '#ffe07a' : '#6a5668';
    klebe(stift, block([x, oben], 34, 40, 2), farbe, 1);
  }
}

/** Halbfertiges Haus: Unten ist schon jemand eingezogen, oben fehlt noch alles. */
export function stelleRohbau(stift: Stift): void {
  for (const [stock, farbe] of ['#d88a68', '#e09a78', '#d88a68'].entries()) {
    const unten = -stock * 84;
    klebe(stift, block([-100, unten - 74], 200, 76, 2), farbe, 4);
    klebe(stift, block([-108, unten - 84], 216, 13, 2), '#b8b8c4', 3);
    setzeFenster(stift, unten - 60, stock * 2);
  }
  for (const x of [-94, -32, 30, 92]) {
    strich(stift, ['#8a8a9a', 7], [x, -252], [x, -296]);
  }
  for (const [x, farbe] of [
    [-124, '#a87848'],
    [122, '#a87848'],
  ] as const) {
    strich(stift, [farbe, 6], [x, 0], [x, -284]);
  }
  for (const y of [-96, -184]) {
    strich(stift, ['#c89a60', 9], [-132, y], [132, y]);
  }
  // Im Erdgeschoss trocknet schon die Wäsche
  strich(stift, ['#fffaf0', 3], [-72, -64], [80, -58]);
  for (const [i, x] of [-60, -20, 22, 56].entries()) {
    klebe(stift, block([x, -60], 20, 26, 3), WAESCHE[i] ?? '#fffaf0', 1);
  }
}

/** Betonmischer, aus dem Erdbeereis quillt. */
export function stelleMischer(stift: Stift): void {
  klebe(stift, block([-96, -54], 178, 28, 4), STAHL, 4);
  klebe(stift, oval([-18, -92], 66, 44, -0.25), '#fffaf0', 5);
  for (const x of [-52, -18, 16]) {
    strich(stift, ['#e4505a', 11], [x - 10, -58], [x + 14, -126]);
  }
  klebe(stift, eck([-94, -88], [-72, -70], [-84, -40], [-108, -52]), '#ffa8c4', 3);
  punkt(stift, [-98, -34], 10, '#ffa8c4');
  klebe(stift, block([54, -106], 54, 76, 10), '#3fa8d8', 5);
  klebe(stift, block([68, -96], 34, 28, 4), '#d8f2fc', 2);
  for (const x of [-64, -18, 78]) {
    klebe(stift, oval([x, -20], 21, 21), '#4a4a58', 3);
    punkt(stift, [x, -20], 8, '#c8ccd8');
  }
}
