import type { Haltung } from './haltung.ts';

/** Punkt auf dem Papier: `quer` von 0 links bis 1 rechts, `hoch` von 0 an den Füßen bis 1 oben. */
export interface Papierpunkt {
  readonly quer: number;
  readonly hoch: number;
}

/** Oben biegt sich das Papier weiter als unten, wie ein Blatt im Wind. */
function biege({ hoch }: Papierpunkt, haltung: Haltung): number {
  const wiegen = Math.sin(haltung.schritt) * 0.045 * haltung.laufen;
  const ruhe = (haltung.atem - 0.5) * 0.045 * (1 - haltung.laufen);
  return (wiegen + ruhe - 0.05 * haltung.laufen - 0.12 * haltung.flug) * hoch ** 2;
}

/** Beim Einsatz der Fähigkeit flattern die Papierränder und die Figur beugt sich nach vorne. */
function flattere({ quer, hoch }: Papierpunkt, { einsatz, flattern }: Haltung): Papierpunkt {
  const aussen = Math.abs(quer - 0.5) * 2;
  return {
    quer: einsatz * 0.1 * hoch,
    hoch: einsatz * Math.sin(flattern + quer * 6) * 0.07 * aussen * hoch,
  };
}

/**
 * Verschiebt einen Punkt des Rumpfs passend zur Haltung; Arme, Beine und Kopf bewegt das
 * `Gliederspiel`. Ergebnis in denselben Anteilen,
 * die Füße bleiben im Stand genau am Boden.
 */
export function verforme(punkt: Papierpunkt, haltung: Haltung): Papierpunkt {
  const flatter = flattere(punkt, haltung);
  const federn = Math.sin(haltung.landung * Math.PI) * 0.2;
  const strecken = 1 + haltung.flug * 0.08 + (haltung.atem - 0.5) * 0.02 - federn;
  return {
    quer: 0.5 + (punkt.quer - 0.5) * (1 + federn * 0.8) + biege(punkt, haltung) + flatter.quer,
    hoch: punkt.hoch * strecken + flatter.hoch,
  };
}
