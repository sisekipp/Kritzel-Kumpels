export const SCHRITT_MS = 1000 / 60;
const MAX_SCHRITTE = 5;
const RUNDUNG_MS = 1e-6;

/** Zerlegt beliebige Bildabstände in feste Schritte, damit das Spiel überall gleich schnell läuft. */
export class Zeitschritt {
  #rest = 0;

  /** Anzahl der jetzt fälligen Schritte. Lange Hänger werden gekappt statt nachgeholt. */
  vergangen(deltaMs: number): number {
    this.#rest += deltaMs;
    const faellig = Math.floor((this.#rest + RUNDUNG_MS) / SCHRITT_MS);
    if (faellig > MAX_SCHRITTE) {
      this.#rest = 0;
      return MAX_SCHRITTE;
    }
    this.#rest -= faellig * SCHRITT_MS;
    return faellig;
  }

  /** Anteil des nächsten Schritts, der schon vergangen ist; dient der flüssigen Darstellung. */
  get anteil(): number {
    return Math.min(1, Math.max(0, this.#rest / SCHRITT_MS));
  }
}
