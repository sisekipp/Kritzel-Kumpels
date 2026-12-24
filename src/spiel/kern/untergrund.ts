import { standhoehe } from './welt.ts';
import type { Punkt, Welt } from './welt.ts';

/** Worauf eine Figur steht: davon hängt ihre Körperhaltung ab, nicht ihre Bewegung. */
export interface Untergrund {
  /** Winkel im Bogenmaß; positiv heißt, nach rechts geht es bergab. */
  readonly neigung: number;
  /** Vorne oder hinten hängen die Zehen in der Luft. */
  readonly amRand: boolean;
}

export const EBEN: Untergrund = { neigung: 0, amRand: false };

/** So weit links und rechts der Mitte wird gefühlt. */
const FUEHLER = 30;
/** Breite, auf der ein Fuß steht. */
const FUSS = 2;
/** Was tiefer liegt, ist kein Hang mehr, sondern eine Kante. */
const KANTE = 26;

export function fuehleUntergrund(welt: Welt, { x, y }: Punkt): Untergrund {
  const hoehe = (stelle: number) => {
    // Bergauf liegt der Boden vor den Füßen höher als eine Stufe
    const unten = y + KANTE / 2;
    return standhoehe(welt, { links: stelle - FUSS, rechts: stelle + FUSS, unten, oben: y + 60 });
  };
  const [links, mitte, rechts] = [hoehe(x - FUEHLER), hoehe(x), hoehe(x + FUEHLER)];
  const [linksWeg, rechtsWeg] = [y - links > KANTE, y - rechts > KANTE];
  if (linksWeg || rechtsWeg || Math.abs(mitte - y) > KANTE) {
    return { neigung: 0, amRand: linksWeg !== rechtsWeg && y - mitte > KANTE };
  }
  return { neigung: Math.atan2(links - rechts, 2 * FUEHLER), amRand: false };
}
