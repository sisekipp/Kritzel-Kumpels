import type { Stift } from '../zeichenblatt.ts';
import type { Weltbild } from './weltbild.ts';

type Maler = (stift: Stift) => void;

/** Dekoteil aus einem Bild, das um seinen Fußpunkt herum gemalt ist. */
export const aufgestellt = (
  breite: number,
  hoehe: number,
  male: Maler,
): Weltbild['deko'][string] => ({
  masse: { breite, hoehe },
  male: (stift) => {
    stift.translate(breite / 2, hoehe - 8);
    male(stift);
  },
});

type Platz = readonly [x: number, mass: number, male: Maler];

/** Setzt mehrere Teile auf einen Hügelkamm; `auf` nennt dessen Höhe. */
export function stelleAuf(stift: Stift, auf: (x: number) => number, plaetze: readonly Platz[]) {
  for (const [x, mass, male] of plaetze) {
    stift.save();
    stift.translate(x, auf(x));
    stift.scale(mass, mass);
    male(stift);
    stift.restore();
  }
}
