/** Der Ladebalken darf ruhig etwas ruckeln, wenn dafür mehr gemalt als gewartet wird. */
const MALZEIT_MS = 28;

/** Malt Bild für Bild und gibt dem Browser zwischendurch Zeit, den Fortschritt zu zeigen. */
export class Malschlange {
  readonly #offen: (() => void)[];
  readonly #anzahl: number;

  constructor(auftraege: readonly (() => void)[]) {
    this.#offen = [...auftraege];
    this.#anzahl = auftraege.length;
  }

  /** Einmal je Bild der Anzeige aufrufen. Ergebnis ist der erledigte Anteil, am Ende 1. */
  maleWeiter(): number {
    const ende = performance.now() + MALZEIT_MS;
    while (this.#offen.length > 0 && performance.now() < ende) {
      this.#offen.shift()?.();
    }
    return this.#anzahl === 0 ? 1 : 1 - this.#offen.length / this.#anzahl;
  }
}
