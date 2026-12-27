export type Geraeusch =
  | 'sprung'
  | 'stift'
  | 'fund'
  | 'pups'
  | 'landung'
  | 'aufraeumen'
  | 'sturz'
  | 'wechsel'
  | 'zu-eng'
  | 'faehnchen'
  | 'ziel'
  | 'wind'
  | 'feder'
  | 'kanone'
  | 'stups'
  | 'schalter'
  | 'stern'
  | 'zauber'
  | 'quietsch'
  | 'platsch'
  | 'plopp'
  | 'trommel'
  | 'hammer'
  | 'schild'
  | 'wuff'
  | 'loeschen'
  | 'wecken'
  | 'bauen'
  | 'kueken';

/** Der Teil des Klangs, den Szenen brauchen. */
export interface Klangquelle {
  spiele(geraeusch: Geraeusch): void;
  /** Ein Klavierton; `stufe` zählt die Töne der Tonleiter ab 1. */
  spieleTon(stufe: number): void;
}
