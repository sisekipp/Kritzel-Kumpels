import type { Punkt } from './welt.ts';

/** Fester Quader, der statt der Figur gegen Spielzeug stößt. Mehr als Fuß bis Hüfte braucht es nicht. */
export const RAMMBOCK = { breite: 60, hoehe: 120 } as const;
/** Halbe Größe des größten Spielzeugs, auch wenn es schräg liegt. */
const REICHWEITE = 37;
/** So tief dringt nichts ein, was noch ausweichen kann. */
const EINGEDRUECKT = 0.55;

/**
 * Ob die Figur durch ein Spielzeug hindurchgeht. Kann es zwischen ihr und einem Hindernis nicht
 * mehr ausweichen, gibt sie es frei, bis sich beide nicht mehr berühren.
 */
export function gehtHindurch(bisher: boolean, figur: Punkt, spielzeug: Punkt): boolean {
  const [quer, hoch] = [Math.abs(spielzeug.x - figur.x), Math.abs(spielzeug.y - figur.y)];
  const anteil = bisher ? 1 : EINGEDRUECKT;
  return (
    quer < (RAMMBOCK.breite / 2 + REICHWEITE) * anteil &&
    hoch < RAMMBOCK.hoehe / 2 + REICHWEITE * (bisher ? 1 : 0)
  );
}
