/** Sammelt Messwerte in vorab angelegtem Speicher, damit das Messen selbst nicht ruckelt. */
export class Messreihe {
  readonly #werte: Float32Array;
  #anzahl = 0;

  constructor(platz: number) {
    this.#werte = new Float32Array(platz);
  }

  merke(wert: number): void {
    if (this.#anzahl < this.#werte.length) {
      this.#werte[this.#anzahl] = wert;
      this.#anzahl += 1;
    }
  }

  get anzahl(): number {
    return this.#anzahl;
  }

  sortiert(): Float32Array {
    return this.#werte.slice(0, this.#anzahl).sort();
  }
}

export function mittelwert(werte: Float32Array): number {
  let summe = 0;
  for (const wert of werte) {
    summe += wert;
  }
  return werte.length === 0 ? 0 : summe / werte.length;
}

/** Kleinster Wert, den mindestens der angegebene Anteil der sortierten Werte nicht übersteigt. */
export function quantil(sortiert: Float32Array, anteil: number): number {
  const stelle = Math.max(0, Math.ceil(sortiert.length * anteil) - 1);
  return sortiert[stelle] ?? 0;
}

export function anteilUeber(werte: Float32Array, grenze: number): number {
  let darueber = 0;
  for (const wert of werte) {
    darueber += wert > grenze ? 1 : 0;
  }
  return werte.length === 0 ? 0 : darueber / werte.length;
}
