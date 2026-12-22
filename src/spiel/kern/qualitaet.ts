import type { Stufe } from './leinwand.ts';

const MINDESTBILDRATE = 57;
/** Drei Sekunden, in Abschnitte geteilt, damit ein einzelner Hänger nichts auslöst. */
const ABSCHNITT_MS = 500;
const ZU_LANGSAME = 6;
/** Länger wartet kein laufendes Spiel auf ein Bild, da war die Seite im Hintergrund. */
const UNTERBRECHUNG_MS = 1000;

const NIEDRIGER: Readonly<Record<Stufe, Stufe>> = { 1: 2, 2: 3, 3: 4, 4: 4 };

/** Schaltet bei anhaltend niedriger Bildrate herunter, erst den Schmuck, dann die Auflösung. */
export class Qualitaetswaechter {
  #stufe: Stufe;
  #dauer = 0;
  #bilder = 0;
  #langsame = 0;

  constructor(stufe: Stufe) {
    this.#stufe = stufe;
  }

  get stufe(): Stufe {
    return this.#stufe;
  }

  /** Einmal je Bild aufrufen. Hochgeschaltet wird nie, damit die Qualität nicht pendelt. */
  merke(abstandMs: number): Stufe {
    if (abstandMs > UNTERBRECHUNG_MS) {
      this.#beginneNeu();
      return this.#stufe;
    }
    this.#dauer += abstandMs;
    this.#bilder += 1;
    if (this.#dauer >= ABSCHNITT_MS) {
      this.#werteAus();
    }
    return this.#stufe;
  }

  #werteAus(): void {
    const zuLangsam = (this.#bilder * 1000) / this.#dauer < MINDESTBILDRATE;
    this.#langsame = zuLangsam ? this.#langsame + 1 : 0;
    this.#dauer = 0;
    this.#bilder = 0;
    if (this.#langsame === ZU_LANGSAME) {
      this.#stufe = NIEDRIGER[this.#stufe];
      this.#langsame = 0;
    }
  }

  #beginneNeu(): void {
    this.#dauer = 0;
    this.#bilder = 0;
    this.#langsame = 0;
  }
}

/** Höchstzahl der Schnipsel je Stufe. Ganz ohne Schmuck wird es erst auf der untersten. */
export const SCHNIPSEL_JE_STUFE: Readonly<Record<Stufe, number>> = { 1: 150, 2: 40, 3: 20, 4: 0 };
