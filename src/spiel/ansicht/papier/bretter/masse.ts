import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Malt ein Brett, auf dessen Oberkante man steht. */
export type Brettmaler = (stift: Stift, groesse: Groesse) => void;

export interface Brettmasse {
  readonly links: number;
  readonly rechts: number;
  readonly oben: number;
  readonly unten: number;
  readonly mitte: number;
  readonly breite: number;
  readonly hoehe: number;
}

export const messe = ({ breite, hoehe }: Groesse): Brettmasse => ({
  links: RAND,
  rechts: RAND + breite,
  oben: RAND,
  unten: RAND + hoehe,
  mitte: RAND + hoehe / 2,
  breite,
  hoehe,
});

/** Verteilt etwas gleichmäßig über die Breite, etwa alle `abstand` Einheiten. */
export function reihe(
  { links, breite }: Brettmasse,
  abstand: number,
  male: (x: number, nummer: number) => void,
): void {
  const anzahl = Math.max(1, Math.round(breite / abstand));
  for (let i = 0; i < anzahl; i += 1) {
    male(links + ((i + 0.5) / anzahl) * breite, i);
  }
}
