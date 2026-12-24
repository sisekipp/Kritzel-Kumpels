import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { figurdaten, STARTFIGUR } from './figurendaten.ts';
import type { Koerper } from './koerperzustand.ts';
import { istFrei, umriss } from './welt.ts';
import type { Welt } from './welt.ts';

const RUECKEN = 10;

/** Startfigur und gefundene Figuren mit Fähigkeit, immer in derselben Reihenfolge. */
export function spielbareFiguren(funde: ReadonlySet<Figurkennung>): Figurkennung[] {
  return FIGURENKENNUNGEN.filter(
    (kennung) =>
      kennung === STARTFIGUR ||
      (funde.has(kennung) && figurdaten(kennung).faehigkeit !== undefined),
  );
}

export function naechsteFigur(
  aktuelle: Figurkennung,
  funde: ReadonlySet<Figurkennung>,
): Figurkennung {
  const auswahl = spielbareFiguren(funde);
  return auswahl[(auswahl.indexOf(aktuelle) + 1) % auswahl.length] ?? aktuelle;
}

/**
 * Tauscht die Figur an derselben Stelle. Steht sie dicht an einer Wand, rückt die neue so weit wie
 * nötig zur Seite. Passt sie nirgends hin, ist das Ergebnis `undefined`.
 */
export function wechsle(koerper: Koerper, zu: Figurkennung, welt: Welt): Koerper | undefined {
  const masse = figurdaten(zu);
  const weiteste = masse.breite / 2;
  for (let abstand = 0; abstand <= weiteste; abstand += RUECKEN) {
    for (const x of [koerper.x - abstand, koerper.x + abstand]) {
      if (istFrei(welt, umriss({ x, y: koerper.y }, masse))) {
        return { ...koerper, kennung: zu, x, einsatz: false };
      }
    }
  }
  return undefined;
}
