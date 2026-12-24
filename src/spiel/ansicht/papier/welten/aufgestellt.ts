import type { Stift } from '../zeichenblatt.ts';
import type { Weltbild } from './weltbild.ts';

/** Dekoteil, das um seinen Fußpunkt herum gemalt ist. */
export const aufgestellt = (
  breite: number,
  hoehe: number,
  male: (stift: Stift) => void,
): Weltbild['deko'][string] => ({
  masse: { breite, hoehe },
  male: (stift) => {
    stift.translate(breite / 2, hoehe - 6);
    male(stift);
  },
});
