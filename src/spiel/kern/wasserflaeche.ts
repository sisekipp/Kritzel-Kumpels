/** Abstand der Säulen, aus denen die Oberfläche besteht. */
export const SAEULENBREITE = 30;
const STEIFE = 34;
const DAEMPFUNG = 1.7;
/** Anteil des Höhenunterschieds, der je Sekunde zur Nachbarsäule wandert. */
const AUSBREITUNG = 260;
const FEINSCHRITT_S = 1 / 90;
const LAENGSTENS_S = 0.05;
const HOECHSTE_WELLE = 46;

interface Saeule {
  hoehe: number;
  tempo: number;
}

/** Wasseroberfläche aus nebeneinander stehenden Federn, die sich gegenseitig mitziehen. */
export class Wasserflaeche {
  readonly #links: number;
  readonly #saeulen: readonly Saeule[];

  constructor(links: number, rechts: number) {
    this.#links = links;
    const anzahl = Math.ceil((rechts - links) / SAEULENBREITE) + 1;
    this.#saeulen = Array.from({ length: anzahl }, () => ({ hoehe: 0, tempo: 0 }));
  }

  /** Jemand springt bei `x` hinein (`tempo` negativ) oder heraus. */
  stosse(x: number, tempo: number): void {
    const mitte = Math.round((x - this.#links) / SAEULENBREITE);
    for (const [weit, anteil] of [
      [-1, 0.6],
      [0, 1],
      [1, 0.6],
    ] as const) {
      const saeule = this.#saeulen[mitte + weit];
      if (saeule !== undefined) {
        saeule.tempo += tempo * anteil;
      }
    }
  }

  schwinge(vergangenS: number): void {
    const dauer = Math.min(vergangenS, LAENGSTENS_S);
    const schritte = Math.ceil(dauer / FEINSCHRITT_S);
    for (let i = 0; i < schritte; i += 1) {
      this.#rechne(dauer / schritte);
    }
  }

  /** Höhe über dem ruhigen Wasserspiegel an einer Säule, samt leichtem Seegang. */
  hoehe(nummer: number, sekunden: number): number {
    const seegang = Math.sin(nummer * 0.55 + sekunden * 1.9) * 4;
    const welle = this.#saeulen[nummer]?.hoehe ?? 0;
    return seegang + Math.max(-HOECHSTE_WELLE, Math.min(HOECHSTE_WELLE, welle));
  }

  get anzahl(): number {
    return this.#saeulen.length;
  }

  #rechne(dauer: number): void {
    const hoehen = this.#saeulen.map(({ hoehe }) => hoehe);
    this.#saeulen.forEach((saeule, i) => {
      const nachbarn = (hoehen[i - 1] ?? saeule.hoehe) + (hoehen[i + 1] ?? saeule.hoehe);
      const zug = (nachbarn - 2 * saeule.hoehe) * AUSBREITUNG;
      saeule.tempo += (zug - saeule.hoehe * STEIFE - saeule.tempo * DAEMPFUNG) * dauer;
    });
    for (const saeule of this.#saeulen) {
      saeule.hoehe += saeule.tempo * dauer;
    }
  }
}
