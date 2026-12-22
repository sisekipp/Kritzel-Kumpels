import type { Figurzustand } from '../../protokoll/nachrichten.ts';

/** Wie eine Papierfigur gerade dasteht. Alle Anteile liegen zwischen 0 und 1. */
export interface Haltung {
  /** Schrittfolge im Bogenmaß; läuft nur weiter, wenn die Figur läuft. */
  readonly schritt: number;
  readonly laufen: number;
  readonly flug: number;
  /** Direkt nach der Landung 1, danach federt die Figur aus. */
  readonly landung: number;
  readonly atem: number;
}

const SCHRITTLAENGE = 26;
const UEBERGANG_S = 0.12;
const FEDERN_S = 0.32;
const ATEM_JE_SEKUNDE = 2.6;

/** Leitet die Haltung allein aus den Orten ab und gilt dadurch auch für die Figur aus dem Netz. */
export class Haltungsspur {
  readonly #versatz: number;
  #vorher: Figurzustand | undefined;
  #zeit = 0;
  #schritt = 0;
  #laufen = 0;
  #flug = 0;
  #landung = 0;

  constructor(versatz = 0) {
    this.#versatz = versatz;
  }

  folge(zustand: Figurzustand, vergangenS: number): Haltung {
    const vorher = this.#vorher ?? zustand;
    const weg = Math.abs(zustand.x - vorher.x);
    const naehere = (wert: number, ziel: number) =>
      wert + (ziel - wert) * Math.min(1, vergangenS / UEBERGANG_S);
    this.#zeit += vergangenS;
    this.#schritt += zustand.y > 0 ? 0 : weg / SCHRITTLAENGE;
    this.#laufen = naehere(this.#laufen, weg > 0 && zustand.y === 0 ? 1 : 0);
    this.#flug = naehere(this.#flug, zustand.y > 0 ? 1 : 0);
    this.#landung =
      vorher.y > 0 && zustand.y === 0 ? 1 : Math.max(0, this.#landung - vergangenS / FEDERN_S);
    this.#vorher = zustand;
    return {
      schritt: this.#schritt,
      laufen: this.#laufen,
      flug: this.#flug,
      landung: this.#landung,
      atem: (Math.sin(this.#zeit * ATEM_JE_SEKUNDE + this.#versatz) + 1) / 2,
    };
  }
}
