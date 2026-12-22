export type Aktion = 'links' | 'rechts' | 'springen';

/** Was die Figur im nächsten Zeitschritt tun soll. */
export interface Eingabe {
  readonly laufen: -1 | 0 | 1;
  readonly springt: boolean;
}

/** So viele Schritte (gut eine Achtelsekunde) gilt ein zu früh gedrückter Sprung noch. */
const SPRUNGPUFFER = 8;

const TASTEN = new Map<string, Aktion>([
  ['ArrowLeft', 'links'],
  ['KeyA', 'links'],
  ['ArrowRight', 'rechts'],
  ['KeyD', 'rechts'],
  ['Space', 'springen'],
  ['ArrowUp', 'springen'],
  ['KeyW', 'springen'],
]);

export function aktionZuTaste(taste: string): Aktion | undefined {
  return TASTEN.get(taste);
}

/** Merkt sich je Finger oder Taste, was gerade gehalten wird. So stören sich zwei Daumen nicht. */
export class Tastenstand {
  readonly #gehalten = new Map<string, Aktion>();
  #sprungRest = 0;

  druecke(quelle: string, aktion: Aktion): void {
    if (this.#gehalten.get(quelle) === aktion) {
      return;
    }
    this.#gehalten.delete(quelle);
    this.#gehalten.set(quelle, aktion);
    if (aktion === 'springen') {
      this.#sprungRest = SPRUNGPUFFER;
    }
  }

  lasseLos(quelle: string): void {
    this.#gehalten.delete(quelle);
  }

  lasseAllesLos(): void {
    this.#gehalten.clear();
    this.#sprungRest = 0;
  }

  /** Einmal je Zeitschritt abfragen. Sind beide Richtungen gedrückt, zählt die spätere. */
  naechste(): Eingabe {
    const springt = this.#sprungRest > 0;
    this.#sprungRest = Math.max(0, this.#sprungRest - 1);
    let laufen: Eingabe['laufen'] = 0;
    for (const aktion of this.#gehalten.values()) {
      if (aktion !== 'springen') {
        laufen = aktion === 'links' ? -1 : 1;
      }
    }
    return { laufen, springt };
  }
}
