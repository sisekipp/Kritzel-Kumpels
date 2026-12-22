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
  | 'wind';

/** Der Teil des Klangs, den Szenen brauchen. */
export interface Klangquelle {
  spiele(geraeusch: Geraeusch): void;
}
