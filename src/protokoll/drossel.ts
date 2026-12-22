const FENSTER_MS = 1000;

/** Zählt Ereignisse in Ein-Sekunden-Fenstern und meldet, wenn es zu viele werden. */
export class Drossel {
  readonly #hoechstens: number;
  #fensterbeginn = Number.NEGATIVE_INFINITY;
  #anzahl = 0;

  constructor(hoechstens: number) {
    this.#hoechstens = hoechstens;
  }

  erlaubt(jetztMs: number): boolean {
    if (jetztMs - this.#fensterbeginn >= FENSTER_MS) {
      this.#fensterbeginn = jetztMs;
      this.#anzahl = 0;
    }
    this.#anzahl += 1;
    return this.#anzahl <= this.#hoechstens;
  }
}
