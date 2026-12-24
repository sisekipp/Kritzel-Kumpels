import type { Auftritt } from './antrieb.ts';

const VOLLE_DREHUNG = 2 * Math.PI;
const SALTODAUER_S = 0.62;
const UEBERGANG_S = 0.16;
/** Neigung nach vorne im Wasser und im Flug aus der Kanone. */
const SCHWIMMLAGE = 0.62;
const FLUGLAGE = 1.05;
const JUBELDAUER_S = 1.3;
const JUBELHOEHE = 46;

export interface Kunststueck {
  /** Drehung im Bogenmaß; positiv heißt nach vorne in Blickrichtung. */
  readonly drehung: number;
  /** Zusätzliche Höhe über dem Ort der Figur. */
  readonly hub: number;
  readonly jubelt: boolean;
}

type Lage = Pick<Auftritt, 'amBoden' | 'schwimmt' | 'fliegt'>;

/** Salto, Schwimmlage und Freudenhüpfer. Nur zum Anschauen, die Spielregeln wissen davon nichts. */
export class Akrobatik {
  #salto = 1;
  #jubel = 1;
  #neigung = 0;

  schlageSalto(): void {
    this.#salto = 0;
  }

  juble(): void {
    this.#jubel = 0;
  }

  folge({ amBoden, schwimmt, fliegt }: Lage, vergangenS: number): Kunststueck {
    // Wer mitten im Salto landet, steht sofort wieder auf den Füßen
    this.#salto = amBoden ? 1 : Math.min(1, this.#salto + vergangenS / SALTODAUER_S);
    this.#jubel = Math.min(1, this.#jubel + vergangenS / JUBELDAUER_S);
    const ziel = fliegt ? FLUGLAGE : schwimmt && !amBoden ? SCHWIMMLAGE : 0;
    this.#neigung += (ziel - this.#neigung) * Math.min(1, vergangenS / UEBERGANG_S);
    const schwung = (1 - Math.cos(this.#salto * Math.PI)) / 2;
    const huepfer = amBoden ? Math.abs(Math.sin(this.#jubel * 2 * Math.PI)) : 0;
    return {
      drehung: this.#neigung + (schwung % 1) * VOLLE_DREHUNG,
      hub: huepfer * JUBELHOEHE * (1 - this.#jubel),
      jubelt: this.#jubel < 1,
    };
  }
}
