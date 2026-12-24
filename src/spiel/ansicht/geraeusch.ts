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
  | 'trommel';

/** Der Teil des Klangs, den Szenen brauchen. */
export interface Klangquelle {
  spiele(geraeusch: Geraeusch): void;
}
