export interface Platz {
  readonly x: number;
  /** Abstand hinter dem Weg, auf dem die Spielfigur läuft. */
  readonly dahinter: number;
}

const GRUPPE = 3;
export const GRUPPENABSTAND = 620;
const NACHBARABSTAND = 165;
const JUBELNAEHE = 300;
const JUBELHOEHE = 34;
const JUBELTAKT = 7;

/** Stellt die Figuren in Dreiergruppen auf, damit dazwischen die Landschaft zu sehen ist. */
export function stelleInGruppen(anzahl: number): Platz[] {
  return Array.from({ length: anzahl }, (_, i) => {
    const seite = (i % GRUPPE) - 1;
    return {
      x: (Math.floor(i / GRUPPE) + 1) * GRUPPENABSTAND + seite * NACHBARABSTAND,
      dahinter: 48 - Math.abs(seite) * 14,
    };
  });
}

/** Verteilt alle Figuren dicht und gleichmäßig, wie es die Belastungsszene braucht. */
export function stelleDicht(anzahl: number, weltbreite: number): Platz[] {
  return Array.from({ length: anzahl }, (_, i) => ({
    x: ((i + 0.5) * weltbreite) / anzahl,
    dahinter: 48 - (i % GRUPPE) * 12,
  }));
}

/** Hüpfhöhe einer zuschauenden Figur: Je näher die Spielfigur, desto höher der Jubel. */
export function jubelhoehe(abstand: number, sekunden: number, nummer: number): number {
  const naehe = Math.max(0, 1 - Math.abs(abstand) / JUBELNAEHE);
  return naehe * JUBELHOEHE * Math.max(0, Math.sin(sekunden * JUBELTAKT + nummer * 2));
}
