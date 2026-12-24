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
  /** Wie stark die Figur ihre Fähigkeit zeigt. */
  readonly einsatz: number;
  /** Schnelles Flattern im Bogenmaß, sichtbar nur beim Einsatz der Fähigkeit. */
  readonly flattern: number;
}

export interface Bewegungsbild extends Figurzustand {
  readonly amBoden: boolean;
  readonly einsatz: boolean;
  /** Ohne Angabe läuft, wer am Boden vorankommt. */
  readonly laeuft?: boolean;
}

const SCHRITTLAENGE = 26;
const UEBERGANG_S = 0.12;
const FEDERN_S = 0.32;
const ATEM_JE_SEKUNDE = 2.6;
const FLATTERN_JE_SEKUNDE = 24;

const istZuFuss = ({ amBoden, laeuft = true }: Bewegungsbild): boolean => amBoden && laeuft;

/** Leitet die Haltung allein aus dem sichtbaren Zustand ab, egal wer die Figur bewegt. */
export class Haltungsspur {
  readonly #versatz: number;
  #vorher: Bewegungsbild | undefined;
  #zeit = 0;
  #schritt = 0;
  #laufen = 0;
  #flug = 0;
  #landung = 0;
  #einsatz = 0;

  constructor(versatz = 0) {
    this.#versatz = versatz;
  }

  folge(zustand: Bewegungsbild, vergangenS: number): Haltung {
    const vorher = this.#vorher ?? zustand;
    const { amBoden } = zustand;
    const zuFuss = istZuFuss(zustand);
    const weg = Math.abs(zustand.x - vorher.x);
    const naehere = (wert: number, ziel: boolean) =>
      wert + (Number(ziel) - wert) * Math.min(1, vergangenS / UEBERGANG_S);
    this.#zeit += vergangenS;
    this.#schritt += zuFuss ? weg / SCHRITTLAENGE : 0;
    this.#laufen = naehere(this.#laufen, weg > 0 && zuFuss);
    this.#flug = naehere(this.#flug, !amBoden);
    this.#einsatz = naehere(this.#einsatz, zustand.einsatz);
    this.#landung =
      !vorher.amBoden && amBoden ? 1 : Math.max(0, this.#landung - vergangenS / FEDERN_S);
    this.#vorher = zustand;
    return {
      schritt: this.#schritt,
      laufen: this.#laufen,
      flug: this.#flug,
      landung: this.#landung,
      atem: (Math.sin(this.#zeit * ATEM_JE_SEKUNDE + this.#versatz) + 1) / 2,
      einsatz: this.#einsatz,
      flattern: this.#zeit * FLATTERN_JE_SEKUNDE,
    };
  }
}
