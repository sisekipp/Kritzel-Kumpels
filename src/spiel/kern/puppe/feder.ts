/** Kleinere Schritte halten die Feder auch bei langsamen Bildern ruhig. */
const FEINSCHRITT_S = 1 / 120;

/**
 * Gedämpfte Feder: läuft einem Ziel nach, schwingt darüber hinaus und kommt zur Ruhe.
 * So schlenkern Arm und Kopf von allein nach, ohne dass jede Bewegung gezeichnet wäre.
 */
export class Feder {
  readonly #steife: number;
  readonly #daempfung: number;
  #wert = 0;
  #tempo = 0;

  /** `schwingung` in Hertz; `daempfung` 1 kommt ohne Nachschwingen an, darunter wippt es nach. */
  constructor(schwingung: number, daempfung: number) {
    const kreis = schwingung * 2 * Math.PI;
    this.#steife = kreis ** 2;
    this.#daempfung = 2 * daempfung * kreis;
  }

  stosse(tempo: number): void {
    this.#tempo += tempo;
  }

  folge(ziel: number, vergangenS: number): number {
    const schritte = Math.ceil(vergangenS / FEINSCHRITT_S);
    for (let i = 0; i < schritte; i += 1) {
      const dauer = vergangenS / schritte;
      this.#tempo += ((ziel - this.#wert) * this.#steife - this.#tempo * this.#daempfung) * dauer;
      this.#wert += this.#tempo * dauer;
    }
    return this.#wert;
  }
}
