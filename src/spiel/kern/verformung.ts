import type { Haltung } from './haltung.ts';

/** Punkt auf dem Papier: `quer` von 0 links bis 1 rechts, `hoch` von 0 an den Füßen bis 1 oben. */
export interface Papierpunkt {
  readonly quer: number;
  readonly hoch: number;
}

const FUSSHOEHE = 0.3;

/** Beine heben sich abwechselnd: Die linke und die rechte Hälfte sind um einen halben Schritt versetzt. */
function hebeBeine({ quer, hoch }: Papierpunkt, { schritt, laufen }: Haltung): Papierpunkt {
  const naheAmBoden = Math.max(0, 1 - hoch / FUSSHOEHE);
  const takt = schritt + quer * 2 * Math.PI;
  return {
    quer: Math.cos(takt) * 0.05 * naheAmBoden * laufen,
    hoch: Math.max(0, Math.sin(takt)) * 0.09 * naheAmBoden * laufen,
  };
}

/** Oben biegt sich das Papier weiter als unten, wie ein Blatt im Wind. */
function biege({ hoch }: Papierpunkt, haltung: Haltung): number {
  const wiegen = Math.sin(haltung.schritt) * 0.045 * haltung.laufen;
  const ruhe = (haltung.atem - 0.5) * 0.045 * (1 - haltung.laufen);
  return (wiegen + ruhe - 0.05 * haltung.laufen - 0.12 * haltung.flug) * hoch ** 2;
}

/** Was die Figur rechts vor sich hält, wippt auf und ab. */
function winke({ quer, hoch }: Papierpunkt, haltung: Haltung): number {
  const vorne = Math.max(0, quer - 0.5) * 2 * Math.min(1, hoch * 2);
  const wippen = Math.sin(haltung.schritt * 2) * 0.03 * haltung.laufen;
  return (wippen + (haltung.atem - 0.5) * 0.05 + haltung.flug * 0.07) * vorne ** 2;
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
 * Verschiebt einen Punkt der Zeichnung passend zur Haltung. Ergebnis in denselben Anteilen,
 * die Füße bleiben im Stand genau am Boden.
 */
export function verforme(punkt: Papierpunkt, haltung: Haltung): Papierpunkt {
  const beine = hebeBeine(punkt, haltung);
  const flatter = flattere(punkt, haltung);
  const federn = Math.sin(haltung.landung * Math.PI) * 0.2;
  const strecken = 1 + haltung.flug * 0.08 + (haltung.atem - 0.5) * 0.02 - federn;
  return {
    quer:
      0.5 +
      (punkt.quer - 0.5) * (1 + federn * 0.8) +
      beine.quer +
      biege(punkt, haltung) +
      flatter.quer,
    hoch: punkt.hoch * strecken + beine.hoch + winke(punkt, haltung) + flatter.hoch,
  };
}
