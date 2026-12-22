import { leseSpielcode } from '../../protokoll/spielcode.ts';
import { leseSpielstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';

/** Der Teil von `localStorage`, den die Ablage braucht. */
export interface Speicher {
  getItem(schluessel: string): string | null;
  setItem(schluessel: string, wert: string): void;
  removeItem(schluessel: string): void;
}

/** Vergisst alles, sobald die Seite geschlossen wird. */
export class Merkzettel implements Speicher {
  readonly #inhalt = new Map<string, string>();

  getItem(schluessel: string): string | null {
    return this.#inhalt.get(schluessel) ?? null;
  }

  setItem(schluessel: string, wert: string): void {
    this.#inhalt.set(schluessel, wert);
  }

  removeItem(schluessel: string): void {
    this.#inhalt.delete(schluessel);
  }
}

export interface Tonwahl {
  readonly musik: boolean;
  readonly geraeusche: boolean;
}

type Fach = 'spielstand' | 'spielcode' | 'loeschauftrag' | 'gesperrt' | 'musik' | 'geraeusche';

const name = (fach: Fach) => `kritzel-kumpels/${fach}`;

/**
 * Speichert auf dem Gerät. Beschädigtes gilt als nicht vorhanden, und verweigert der Browser das
 * Speichern (privates Fenster, volles Gerät), läuft das Spiel ohne Speichern weiter.
 */
export class Ablage {
  readonly #speicher: Speicher;

  constructor(speicher: Speicher) {
    this.#speicher = speicher;
  }

  get spielstand(): Spielstand | undefined {
    return leseSpielstand(this.#lies('spielstand'));
  }

  set spielstand(stand: Spielstand | undefined) {
    this.#schreibe('spielstand', stand === undefined ? undefined : JSON.stringify(stand));
  }

  get spielcode(): string | undefined {
    return leseSpielcode(this.#lies('spielcode'));
  }

  set spielcode(code: string | undefined) {
    this.#schreibe('spielcode', code);
  }

  /** Code, der online noch gelöscht werden muss. */
  get loeschauftrag(): string | undefined {
    return leseSpielcode(this.#lies('loeschauftrag'));
  }

  set loeschauftrag(code: string | undefined) {
    this.#schreibe('loeschauftrag', code);
  }

  /** Der eigene Code wurde auf einem anderen Gerät gelöscht. */
  get gesperrt(): boolean {
    return this.#lies('gesperrt') === 'ja';
  }

  set gesperrt(gesperrt: boolean) {
    this.#schreibe('gesperrt', gesperrt ? 'ja' : undefined);
  }

  get tonwahl(): Tonwahl {
    return {
      musik: this.#lies('musik') !== 'aus',
      geraeusche: this.#lies('geraeusche') !== 'aus',
    };
  }

  set tonwahl({ musik, geraeusche }: Tonwahl) {
    this.#schreibe('musik', musik ? undefined : 'aus');
    this.#schreibe('geraeusche', geraeusche ? undefined : 'aus');
  }

  #lies(fach: Fach): string {
    try {
      return this.#speicher.getItem(name(fach)) ?? '';
    } catch {
      return '';
    }
  }

  #schreibe(fach: Fach, wert: string | undefined): void {
    try {
      if (wert === undefined) {
        this.#speicher.removeItem(name(fach));
      } else {
        this.#speicher.setItem(name(fach), wert);
      }
    } catch {
      // Ohne Speicher gilt der Fortschritt nur, solange die Seite offen ist
    }
  }
}
