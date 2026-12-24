import type { Kasten } from './welt.ts';

/** Fester Quader, der statt der Figur gegen Spielzeug stößt. Mehr als Fuß bis Hüfte braucht es nicht. */
export const RAMMBOCK = { breite: 60, hoehe: 120 } as const;
/** Tiefer als der schnellste Flug in einem Schritt: So weit dringt nichts ein, was ausweichen kann. */
const TIEF = 24;
/** An einer stehenden Figur ist freies Spielzeug nach wenigen Schritten weiter weg als das. */
const BERUEHRT = 3;
const GEDULD = 10;

/** Wie sehr ein Spielzeug gerade zwischen der Figur und etwas Festem steckt. */
export interface Gedraenge {
  /** Schritte, die es schon an der stehenden Figur klemmt. */
  readonly geklemmt: number;
  /** Geht die Figur gerade durch das Spielzeug hindurch? */
  readonly hindurch: boolean;
}

export const LOCKER: Gedraenge = { geklemmt: 0, hindurch: false };

/** Wie tief zwei Umrisse ineinanderstecken; höchstens null, wenn sie sich nicht berühren. */
const messeTiefe = (einer: Kasten, anderer: Kasten) => ({
  quer: Math.min(einer.rechts, anderer.rechts) - Math.max(einer.links, anderer.links),
  hoch: Math.min(einer.oben, anderer.oben) - Math.max(einer.unten, anderer.unten),
});

/**
 * Kann ein Spielzeug nicht mehr ausweichen, gibt die Figur es frei, bis sich beide nicht mehr
 * berühren. Sonst drückten zwei unbewegliche Körper darauf, und es zitterte oder schösse davon.
 */
export function pruefeGedraenge(
  bisher: Gedraenge,
  figur: Kasten,
  spielzeug: Kasten,
  figurSteht: boolean,
): Gedraenge {
  const { quer, hoch } = messeTiefe(figur, spielzeug);
  if (bisher.hindurch) {
    return quer > 0 && hoch > 0 ? bisher : LOCKER;
  }
  // Worauf die Figur gerade landet, das stößt sie nach unten oder zur Seite weg
  if (hoch <= (spielzeug.oben - spielzeug.unten) / 2) {
    return LOCKER;
  }
  const geklemmt = figurSteht && quer > BERUEHRT ? bisher.geklemmt + 1 : 0;
  return { geklemmt, hindurch: geklemmt >= GEDULD || quer > TIEF };
}
