import type { Auftritt } from './antrieb.ts';
import { EBEN } from './untergrund.ts';
import type { Untergrund } from './untergrund.ts';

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
  /** Neigung um die Füße: am Hang nach vorne oder hinten, sonst aufrecht. */
  readonly neigung: number;
  /** Im Rohr machen sich alle klein. */
  readonly mass: number;
}

type Lage = Pick<Auftritt, 'amBoden' | 'schwimmt' | 'fliegt'> &
  Partial<Pick<Auftritt, 'rutscht' | 'blick' | 'laeuft'>>;

const KUGELMASS = 0.6;
const ROLLTEMPO = 11;
/** Anteil des Hangs, um den sich der ganze Körper mitneigt. */
const HANGLAGE = 0.7;
const AUSWEICHEN = 0.13;
/** Beim Umdrehen im Lauf stemmt sich die Figur kurz gegen den Schwung. */
const BREMSLAGE = 0.24;
const BREMSDAUER_S = 0.24;
/** So lange zählt der Lauf noch, wenn zwischen zwei Tasten kurz keine gedrückt ist. */
const LAUFPAUSE_S = 0.15;

function findeFluglage({ amBoden, schwimmt, fliegt }: Lage): number {
  if (fliegt) {
    return FLUGLAGE;
  }
  return schwimmt && !amBoden ? SCHWIMMLAGE : 0;
}

/** Am Hang neigt sich der Körper mit, an einer Kante lehnt er sich zurück. */
function findeHanglage({ amBoden, blick = 1 }: Lage, { neigung, amRand }: Untergrund): number {
  if (!amBoden) {
    return 0;
  }
  return amRand ? -AUSWEICHEN : neigung * blick * HANGLAGE;
}

/** Salto, Schwimmlage und Freudenhüpfer. Nur zum Anschauen, die Spielregeln wissen davon nichts. */
export class Akrobatik {
  #salto = 1;
  #jubel = 1;
  #neigung = 0;
  #hang = 0;
  #mass = 1;
  #rolle = 0;
  /** Richtung, in die die Figur zuletzt gelaufen ist, und wie lange das her ist. */
  #lauf = 0;
  #seitLaufS = 0;
  #bremse = 0;

  schlageSalto(): void {
    this.#salto = 0;
  }

  juble(): void {
    this.#jubel = 0;
  }

  folge(lage: Lage, vergangenS: number, untergrund: Untergrund = EBEN): Kunststueck {
    const { amBoden, rutscht = false } = lage;
    // Wer mitten im Salto landet, steht sofort wieder auf den Füßen
    this.#salto = amBoden ? 1 : Math.min(1, this.#salto + vergangenS / SALTODAUER_S);
    this.#jubel = Math.min(1, this.#jubel + vergangenS / JUBELDAUER_S);
    const anteil = Math.min(1, vergangenS / UEBERGANG_S);
    this.#neigung += (findeFluglage(lage) - this.#neigung) * anteil;
    this.#hang += (findeHanglage(lage, untergrund) - this.#hang) * anteil;
    this.#mass += ((rutscht ? KUGELMASS : 1) - this.#mass) * anteil;
    this.#bremse = this.#folgeBremse(lage, vergangenS);
    this.#rolle = rutscht ? this.#rolle + vergangenS * ROLLTEMPO : 0;
    const schwung = (1 - Math.cos(this.#salto * Math.PI)) / 2;
    const huepfer = amBoden ? Math.abs(Math.sin(this.#jubel * 2 * Math.PI)) : 0;
    return {
      drehung: this.#neigung + this.#rolle + (schwung % 1) * VOLLE_DREHUNG,
      hub: huepfer * JUBELHOEHE * (1 - this.#jubel),
      jubelt: this.#jubel < 1,
      neigung: this.#hang + this.#bremse * BREMSLAGE,
      mass: this.#mass,
    };
  }

  /** Gebremst wird nur aus dem Lauf heraus, nicht beim Umdrehen im Stand oder nach einem Neustart. */
  #folgeBremse({ amBoden, blick = 1, laeuft = false }: Lage, vergangenS: number): number {
    if (!amBoden) {
      this.#lauf = 0;
      return 0;
    }
    const rest = Math.max(0, this.#bremse - vergangenS / BREMSDAUER_S);
    if (!laeuft) {
      this.#seitLaufS += vergangenS;
      return rest;
    }
    const dreht = blick * this.#lauf < 0 && this.#seitLaufS < LAUFPAUSE_S;
    this.#lauf = blick;
    this.#seitLaufS = 0;
    return dreht ? 1 : rest;
  }
}
