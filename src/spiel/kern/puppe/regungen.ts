/** Kleine Regungen, mit denen eine wartende Figur lebendig wirkt. */
export type Regung =
  | 'keine'
  | 'winken'
  | 'umschauen'
  | 'tippeln'
  | 'strecken'
  | 'tanzen'
  | 'nicken'
  | 'hampeln'
  | 'verbeugen'
  | 'salutieren'
  | 'schlafen';

const REIHENFOLGE: readonly Regung[] = [
  'umschauen',
  'winken',
  'tippeln',
  'strecken',
  'tanzen',
  'nicken',
  'hampeln',
  'verbeugen',
  'salutieren',
];
const GEDULD_S = 2.4;
/** Wer so lange wartet, nickt im Stehen ein. */
const MUEDE_S = 32;
const REGUNG_S = 1.7;
const BLINZELABSTAND_S = 3.3;
const BLINZELDAUER_S = 0.13;

export interface Regungsstand {
  readonly regung: Regung;
  /** Verlauf der Regung von 0 bis 1. */
  readonly verlauf: number;
}

const RUHE: Regungsstand = { regung: 'keine', verlauf: 0 };

/** Was eine Figur nach `stehtS` Sekunden Warten tut. `versatz` lässt nicht alle dasselbe tun. */
export function findeRegung(stehtS: number, versatz: number): Regungsstand {
  if (stehtS >= MUEDE_S) {
    return { regung: 'schlafen', verlauf: Math.min(1, (stehtS - MUEDE_S) / REGUNG_S) };
  }
  const runde = GEDULD_S + REGUNG_S;
  const nummer = Math.floor(stehtS / runde);
  const seit = stehtS - nummer * runde - GEDULD_S;
  if (seit < 0) {
    return RUHE;
  }
  const regung = REIHENFOLGE[(nummer + Math.floor(versatz)) % REIHENFOLGE.length] ?? 'keine';
  return { regung, verlauf: seit / REGUNG_S };
}

/** Jedes dritte Mal blinzelt die Figur doppelt. */
export function blinzelt(zeitS: number, versatz: number): boolean {
  const zeit = zeitS + versatz;
  const nummer = Math.floor(zeit / BLINZELABSTAND_S);
  const seit = zeit - nummer * BLINZELABSTAND_S;
  const nochmal = nummer % 3 === 2 && seit > 2 * BLINZELDAUER_S && seit < 3 * BLINZELDAUER_S;
  return seit < BLINZELDAUER_S || nochmal;
}
