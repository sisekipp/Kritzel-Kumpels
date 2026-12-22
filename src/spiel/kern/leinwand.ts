export interface Flaeche {
  readonly breite: number;
  readonly hoehe: number;
}

export type Stufe = 1 | 2 | 3 | 4;

/** Höchstzahl der Bildpunkte je Qualitätsstufe, siehe design.md, Entscheidung 2. */
const HOECHSTFLAECHE: Readonly<Record<Stufe, number>> = {
  1: 2048 * 1536,
  2: 2048 * 1536,
  3: 1600 * 1200,
  4: 1366 * 1024,
};

/** Höhe des sichtbaren Weltausschnitts; die Breite folgt dem Bildschirmformat. */
export const WELTHOEHE = 1024;

export interface Leinwand extends Flaeche {
  /** Bildpunkte je Welteinheit. */
  readonly massstab: number;
}

/** Behält das Fensterformat, zeichnet nie feiner als der Bildschirm und nie mehr als die Stufe erlaubt. */
export function berechneLeinwand(fenster: Flaeche, pixeldichte: number, stufe: Stufe): Leinwand {
  const feinste = Math.sqrt(HOECHSTFLAECHE[stufe] / (fenster.breite * fenster.hoehe));
  const faktor = Math.min(pixeldichte, feinste);
  const breite = Math.max(1, Math.floor(fenster.breite * faktor));
  const hoehe = Math.max(1, Math.floor(fenster.hoehe * faktor));
  return { breite, hoehe, massstab: hoehe / WELTHOEHE };
}
