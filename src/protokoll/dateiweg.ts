/**
 * Woher der Service Worker eine Antwort nimmt: die Seite zuerst aus dem Netz, damit jeder Start die
 * neueste Fassung bekommt, Spieldateien zuerst vom Gerät. Alles andere, vor allem Spielstände,
 * fasst er nicht an.
 */
export type Dateiweg = 'seite' | 'datei' | 'unberuehrt';

interface Anfrage {
  readonly method: string;
  readonly mode: string;
  readonly origin: string;
  readonly pathname: string;
}

export function waehleDateiweg(
  { method, mode, origin, pathname }: Anfrage,
  herkunft: string,
  dateien: readonly string[],
): Dateiweg {
  if (method !== 'GET' || origin !== herkunft || !dateien.includes(pathname)) {
    return 'unberuehrt';
  }
  return mode === 'navigate' ? 'seite' : 'datei';
}
