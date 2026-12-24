import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const BUNT = ['#e4505a', '#ffd043', '#3d94d6', '#57b95d', '#f59b32'] as const;
export const spielfarbe = (i: number) => BUNT[i % BUNT.length] ?? BUNT[0];

/** Zahnrad aus Pappe; die Zähne sitzen auf einem Kranz. */
export function stelleZahnrad(
  stift: Stift,
  [x, y]: readonly [number, number],
  radius: number,
  farbe: string,
): void {
  const zaehne = Math.max(8, Math.round(radius / 6));
  const ecken = Array.from({ length: zaehne * 4 }, (_, i) => {
    const winkel = (i / (zaehne * 4)) * 2 * Math.PI;
    const weit = i % 4 < 2 ? radius : radius * 0.82;
    return [x + Math.cos(winkel) * weit, y + Math.sin(winkel) * weit] as const;
  });
  klebe(stift, eck(...ecken), farbe, 5);
  punkt(stift, [x, y], radius * 0.56, 'rgb(40 40 80 / 20%)');
  for (let i = 0; i < 5; i += 1) {
    const winkel = (i / 5) * 2 * Math.PI + 0.4;
    const ort = [x + Math.cos(winkel) * radius * 0.4, y + Math.sin(winkel) * radius * 0.4] as const;
    punkt(stift, ort, radius * 0.11, 'rgb(255 255 255 / 55%)');
  }
  punkt(stift, [x, y], radius * 0.18, '#fffaf0');
}

/** Buchstabenwürfel, wie sie im Kinderzimmer liegen. */
export function stapleWuerfel(stift: Stift, x: number, y: number, kante: number): void {
  for (const [i, [weit, hoch, zeichen]] of (
    [
      [-0.55, 0, 'A'],
      [0.55, 0, 'B'],
      [0, 1, 'C'],
    ] as const
  ).entries()) {
    const [links, oben] = [x + (weit - 0.5) * kante, y - (hoch + 1) * kante];
    klebe(stift, block([links, oben], kante, kante, 6), spielfarbe(i), 5);
    klebe(
      stift,
      block([links + kante * 0.14, oben + kante * 0.14], kante * 0.72, kante * 0.72, 4),
      '#fff6e2',
      0,
    );
    stift.fillStyle = spielfarbe(i);
    stift.font = `bold ${Math.round(kante * 0.62)}px sans-serif`;
    stift.textAlign = 'center';
    stift.fillText(zeichen, links + kante / 2, oben + kante * 0.72);
  }
}

/** Maschine mit Trichter, Zeigern und Schornstein. */
export function stelleMaschine(stift: Stift, x: number, y: number, farbe: string): void {
  klebe(stift, block([x + 44, y - 262], 34, 130, 5), '#8a94b0', 4);
  klebe(
    stift,
    eck([x - 86, y - 246], [x + 18, y - 246], [x - 10, y - 168], [x - 58, y - 168]),
    '#ffd98a',
    5,
  );
  klebe(stift, block([x - 112, y - 174], 224, 178, 16), farbe, 6);
  klebe(stift, block([x - 88, y - 60], 176, 42, 8), '#3f4668', 0);
  for (let i = 0; i < 4; i += 1) {
    klebe(stift, block([x - 78 + i * 42, y - 54], 30, 30, 5), spielfarbe(i), 2);
  }
  for (const [weit, neigung] of [
    [-62, -0.6],
    [0, 0.5],
    [62, 1.1],
  ] as const) {
    punkt(stift, [x + weit, y - 114], 25, '#3f4668');
    punkt(stift, [x + weit, y - 114], 20, '#fffaf0');
    const spitze = [x + weit + Math.sin(neigung) * 16, y - 114 - Math.cos(neigung) * 16] as const;
    strich(stift, ['#e4505a', 4], [x + weit, y - 114], spitze);
  }
}

/** Rohre, die sich durch die ganze Halle ziehen. */
export function legeRohr(stift: Stift, ...punkte: readonly (readonly [number, number])[]): void {
  stift.save();
  stift.lineJoin = 'round';
  strich(stift, ['#3f5a7a', 34], ...punkte);
  strich(stift, ['#7fb0d8', 27], ...punkte);
  strich(stift, ['rgb(255 255 255 / 45%)', 7], ...punkte.map(([x, y]) => [x - 6, y - 6] as const));
  stift.restore();
  for (const [x, y] of punkte) {
    klebe(stift, oval([x, y], 24, 24), '#ffb04a', 2);
    punkt(stift, [x, y], 7, '#a86a2c');
  }
}

/** Teddy, der auf seine Verpackung wartet. */
export function setzeTeddy(stift: Stift): void {
  for (const x of [66, 154]) {
    klebe(stift, oval([x, 58], 24, 24), '#b8783f', 3);
    klebe(stift, oval([x, 58], 12, 12), '#f0c896', 0);
    klebe(stift, oval([x, 236], 32, 22), '#b8783f', 4);
    klebe(stift, oval([x, 236], 15, 11), '#f0c896', 0);
  }
  klebe(stift, oval([52, 168], 18, 36, 0.6), '#b8783f', 3);
  klebe(stift, oval([168, 168], 18, 36, -0.6), '#b8783f', 3);
  klebe(stift, oval([110, 186], 62, 58), '#c98a4e', 5);
  klebe(stift, oval([110, 192], 36, 38), '#f0c896', 0);
  klebe(stift, oval([110, 92], 58, 52), '#c98a4e', 5);
  klebe(stift, oval([110, 110], 25, 19), '#f0c896', 1);
  klebe(stift, eck([110, 142], [80, 128], [80, 160]), '#e4505a', 2);
  klebe(stift, eck([110, 142], [140, 128], [140, 160]), '#e4505a', 2);
  auge(stift, 88, 84, 8);
  auge(stift, 130, 84, 8);
  punkt(stift, [110, 101], 7, '#4a2f22');
  laechle(stift, 110, 110, 10);
}

/** Bausteine mit Noppen. */
export function noppe(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let hoch = 0; hoch < hoehe; hoch += 48) {
    for (let weit = -(hoch % 96) / 2; weit < breite; weit += 96) {
      const farbe = spielfarbe(Math.round((hoch * 2 + weit + 200) / 48));
      klebe(stift, block([x + weit + 1, y + hoch + 9], 94, 38, 4), farbe, 1);
      for (const noppen of [22, 66]) {
        klebe(stift, block([x + weit + noppen - 13, y + hoch + 2], 28, 9, 3), farbe, 1);
      }
    }
  }
}

export const fabrikrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    stapleWuerfel(stift, x, y + 2, 46);
    return;
  }
  if (nummer % 3 === 1) {
    stelleZahnrad(stift, [x - 20, y - 34], 46, spielfarbe(nummer));
    stelleZahnrad(stift, [x + 46, y - 22], 29, spielfarbe(nummer + 2));
    return;
  }
  klebe(stift, block([x - 40, y - 66], 80, 70, 4), '#d8a468', 5);
  klebe(stift, block([x - 8, y - 66], 16, 70, 1), '#f0d09a', 0);
  klebe(stift, eck([x, y - 66], [x - 28, y - 92], [x - 6, y - 92]), '#e4505a', 2);
  klebe(stift, eck([x, y - 66], [x + 28, y - 92], [x + 6, y - 92]), '#e4505a', 2);
};

export function maleFabrikbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    stelleZahnrad(stift, [mitte - 26, hoehe - 46], 58, '#ffb04a');
    stelleZahnrad(stift, [mitte + 52, hoehe - 28], 38, '#5fb0e0');
    return;
  }
  klebe(stift, kuppel(mitte, hoehe, 64, 92), '#e4505a', 5);
  klebe(stift, kuppel(mitte, hoehe, 34, 92), '#ffd043', 0);
  strich(stift, ['#fffaf0', 6], [mitte - 62, hoehe - 20], [mitte + 62, hoehe - 20]);
}
