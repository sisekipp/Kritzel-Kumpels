import type { Eingabe } from './eingabe.ts';
import type { Kartenweg } from './kartenweg.ts';

/** Welteinheiten je Zeitschritt. */
const TEMPO = 7;

export interface Kartenereignis {
  readonly art: 'aufbruch' | 'ankunft' | 'betreten' | 'versperrt';
  readonly station: number;
}

/** Läuft auf der Weltkarte von Station zu Station. `offen` zählt die erreichbaren von vorne an. */
export class Kartengang {
  readonly #halte: readonly number[];
  #weite: number;
  #ziel: number;
  #blick: -1 | 1 = 1;
  #gedrueckt: Eingabe['laufen'] = 0;

  constructor({ halte }: Kartenweg, station: number) {
    this.#halte = halte;
    this.#ziel = station;
    this.#weite = this.#haltBei(station);
  }

  get weite(): number {
    return this.#weite;
  }

  get blick(): -1 | 1 {
    return this.#blick;
  }

  /** Station unter den Füßen, unterwegs `undefined`. */
  get station(): number | undefined {
    return this.#weite === this.#haltBei(this.#ziel) ? this.#ziel : undefined;
  }

  /** Geht hin oder betritt die Station, wenn die Figur schon darauf steht. */
  geheZu(station: number, offen: number): Kartenereignis {
    if (station >= offen) {
      return { art: 'versperrt', station };
    }
    if (station === this.station) {
      return { art: 'betreten', station };
    }
    this.#ziel = station;
    return { art: 'aufbruch', station };
  }

  /** Ein Zeitschritt. Jeder Tastendruck führt nur bis zur nächsten Station, auch wenn er andauert. */
  schreite({ laufen, springt }: Eingabe, offen: number): Kartenereignis | undefined {
    const neu = laufen !== this.#gedrueckt;
    this.#gedrueckt = laufen;
    if (springt && this.station !== undefined) {
      return this.geheZu(this.station, offen);
    }
    const nachbar = neu ? this.#nachbar(laufen) : undefined;
    return nachbar === undefined ? this.#laufe() : this.geheZu(nachbar, offen);
  }

  #laufe(): Kartenereignis | undefined {
    const rest = this.#haltBei(this.#ziel) - this.#weite;
    if (rest === 0) {
      return undefined;
    }
    this.#blick = rest < 0 ? -1 : 1;
    if (Math.abs(rest) > TEMPO) {
      this.#weite += this.#blick * TEMPO;
      return undefined;
    }
    this.#weite = this.#haltBei(this.#ziel);
    return { art: 'ankunft', station: this.#ziel };
  }

  #nachbar(laufen: Eingabe['laufen']): number | undefined {
    const gesucht =
      laufen > 0
        ? this.#halte.findIndex((halt) => halt > this.#weite)
        : this.#halte.filter((halt) => halt < this.#weite).length - 1;
    return laufen === 0 || gesucht === -1 ? undefined : gesucht;
  }

  #haltBei(station: number): number {
    return this.#halte[station] ?? 0;
  }
}
