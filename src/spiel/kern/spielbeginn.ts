/** Zusätze in der Adresse, mit denen Messläufe und Tests an einer bestimmten Stelle beginnen. */
export interface Spielbeginn {
  /** Misst im echten Level statt in der Belastungsszene, z. B. `?messung=1&level=1`. */
  readonly imLevel: boolean;
  /** Startet bei dieser x-Koordinate, z. B. `?ort=9600`. */
  readonly ort: number | undefined;
}

export function leseSpielbeginn(adresszusatz: string): Spielbeginn {
  const werte = new URLSearchParams(adresszusatz);
  const ort = Number(werte.get('ort'));
  return { imLevel: werte.get('level') === '1', ort: ort > 0 ? ort : undefined };
}
