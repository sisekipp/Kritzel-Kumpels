/** Was der Browser über Gerät und Fenster verrät. */
export interface Geraetelage {
  /** Nur Safari auf iPad und iPhone kennt `navigator.standalone` und zugleich mehrere Finger. */
  readonly istApple: boolean;
  /** Das Spiel läuft über sein Symbol und hat schon keine Browserleisten mehr. */
  readonly istApp: boolean;
  readonly kannVollbild: boolean;
}

/** Auf dem iPad beendet ein Wisch nach unten das Vollbild; dort beginnt es nur auf Knopfdruck. */
export function fuelltVonSelbst({ istApple, istApp, kannVollbild }: Geraetelage): boolean {
  return kannVollbild && !istApple && !istApp;
}

export type Einrichtung = 'fertig' | 'knopf' | 'apple' | 'browsermenue';

/** Wie Eltern das Spiel auf diesem Gerät als App einrichten. */
export function waehleEinrichtung(
  { istApple, istApp }: Geraetelage,
  bietetAn: boolean,
): Einrichtung {
  if (istApp) {
    return 'fertig';
  }
  if (bietetAn) {
    return 'knopf';
  }
  return istApple ? 'apple' : 'browsermenue';
}
