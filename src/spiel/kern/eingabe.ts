/** Aktionen, die eine Taste halten kann. */
export type Spielaktion = 'links' | 'rechts' | 'springen' | 'einsatz';
export type Aktion = Spielaktion | 'wechseln' | 'pause';

/** Was die Figur im nächsten Zeitschritt tun soll. */
export interface Eingabe {
  readonly laufen: -1 | 0 | 1;
  /** Nur im ersten Schritt nach dem Drücken wahr. */
  readonly springt: boolean;
  /** Die Fähigkeitstaste ist gehalten. */
  readonly einsatz: boolean;
  /** Die Fähigkeitstaste wurde gerade erst gedrückt. */
  readonly einsatzNeu: boolean;
}

export const RUHE: Eingabe = { laufen: 0, springt: false, einsatz: false, einsatzNeu: false };

const TASTEN = new Map<string, Aktion>([
  ['ArrowLeft', 'links'],
  ['KeyA', 'links'],
  ['ArrowRight', 'rechts'],
  ['KeyD', 'rechts'],
  ['Space', 'springen'],
  ['ArrowUp', 'springen'],
  ['KeyW', 'springen'],
  ['Enter', 'springen'],
  ['KeyE', 'einsatz'],
  ['KeyQ', 'wechseln'],
  ['Escape', 'pause'],
]);

export function aktionZuTaste(taste: string): Aktion | undefined {
  return TASTEN.get(taste);
}

/** Merkt sich je Finger oder Taste, was gerade gehalten wird. So stören sich zwei Daumen nicht. */
export class Tastenstand {
  readonly #gehalten = new Map<string, Spielaktion>();
  readonly #neu = new Set<Spielaktion>();

  druecke(quelle: string, aktion: Spielaktion): void {
    if (this.#gehalten.get(quelle) === aktion) {
      return;
    }
    this.#gehalten.delete(quelle);
    this.#gehalten.set(quelle, aktion);
    this.#neu.add(aktion);
  }

  lasseLos(quelle: string): void {
    this.#gehalten.delete(quelle);
  }

  lasseAllesLos(): void {
    this.#gehalten.clear();
    this.#neu.clear();
  }

  /** Einmal je Zeitschritt abfragen. Sind beide Richtungen gedrückt, zählt die spätere. */
  naechste(): Eingabe {
    // Auch ein Druck, der zwischen zwei Abfragen schon wieder vorbei ist, zählt einen Schritt lang
    let laufen = this.#kurzGetippt();
    let einsatz = this.#neu.has('einsatz');
    for (const aktion of this.#gehalten.values()) {
      if (aktion === 'links' || aktion === 'rechts') {
        laufen = aktion === 'links' ? -1 : 1;
      }
      einsatz ||= aktion === 'einsatz';
    }
    const eingabe = {
      laufen,
      springt: this.#neu.has('springen'),
      einsatz,
      einsatzNeu: this.#neu.has('einsatz'),
    };
    this.#neu.clear();
    return eingabe;
  }

  #kurzGetippt(): Eingabe['laufen'] {
    if (this.#neu.has('links')) {
      return -1;
    }
    return this.#neu.has('rechts') ? 1 : 0;
  }
}
