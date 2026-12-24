import type { Level } from '../kern/level.ts';
import type { Bild } from './bilder.ts';
import { block, eck, klebe, oval, punkt, strich } from './papier/formen.ts';
import type { Stift } from './papier/zeichenblatt.ts';

interface Spielzeugart {
  readonly breite: number;
  readonly hoehe: number;
  readonly rund: boolean;
  readonly dichte: number;
  readonly male: (stift: Stift) => void;
}

/** Freier Rand um das Bild, damit der Schatten hineinpasst. */
const LUFT = 6;

function maleBall(stift: Stift): void {
  klebe(stift, oval([32, 32], 26, 26), '#fffaf0', 3);
  for (const [i, farbe] of ['#e4505a', '#3d94d6', '#ffd043'].entries()) {
    const winkel = (i / 3) * 2 * Math.PI;
    const ecke = (weiter: number) =>
      [32 + Math.cos(winkel + weiter) * 25, 32 + Math.sin(winkel + weiter) * 25] as const;
    klebe(stift, eck([32, 32], ecke(0), ecke(0.35), ecke(0.7), ecke(1.05)), farbe, 0);
  }
  punkt(stift, [32, 32], 6, '#fffaf0');
}

function maleDose(stift: Stift): void {
  klebe(stift, block([LUFT, LUFT], 40, 52, 6), '#d9d4e0', 3);
  klebe(stift, block([LUFT, LUFT + 11], 40, 30, 1), '#e4505a', 0);
  punkt(stift, [LUFT + 20, LUFT + 26], 9, '#ffd043');
  strich(stift, ['rgb(255 255 255 / 60%)', 5], [LUFT + 9, LUFT + 5], [LUFT + 9, LUFT + 47]);
}

function maleKlotz(stift: Stift): void {
  klebe(stift, block([LUFT, LUFT], 52, 52, 7), '#f2c98a', 3);
  klebe(stift, block([LUFT + 7, LUFT + 7], 38, 38, 4), '#3d94d6', 0);
  klebe(stift, eck([32, 17], [47, 45], [17, 45]), '#ffd043', 0);
}

const ARTEN = new Map<string, Spielzeugart>([
  ['ball', { breite: 52, hoehe: 52, rund: true, dichte: 0.0004, male: maleBall }],
  ['dose', { breite: 40, hoehe: 52, rund: false, dichte: 0.0008, male: maleDose }],
  ['klotz', { breite: 52, hoehe: 52, rund: false, dichte: 0.0011, male: maleKlotz }],
]);

export const spielzeugbild = (art: string) => `spielzeug-${art}`;

export function findeSpielzeug(art: string): Spielzeugart {
  const gefunden = ARTEN.get(art);
  if (gefunden === undefined) {
    throw new Error(`Das Spielzeug „${art}“ gibt es nicht`);
  }
  return gefunden;
}

export function spielzeugbilder({ spielzeug }: Level): Bild[] {
  return spielzeug.map(({ bild }) => {
    const { breite, hoehe, male } = findeSpielzeug(bild);
    const masse = { breite: breite + 2 * LUFT, hoehe: hoehe + 2 * LUFT };
    return { name: spielzeugbild(bild), masse, male };
  });
}
