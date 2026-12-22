import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import { mischeZustand } from './mischen.ts';

const VERZUG_MS = 150;
const GEMERKT = 16;

interface Eintrag {
  readonly zeit: number;
  readonly zustand: Figurzustand;
}

/**
 * Zeigt die Figur vom anderen Gerät leicht verzögert und fließend,
 * obwohl nur einige Zustände je Sekunde eintreffen.
 */
export class Zustandspuffer {
  #eintraege: Eintrag[] = [];

  empfange(zustand: Figurzustand, zeit: number): void {
    this.#eintraege.push({ zustand, zeit });
    if (this.#eintraege.length > GEMERKT) {
      this.#eintraege.shift();
    }
  }

  leere(): void {
    this.#eintraege = [];
  }

  lies(jetzt: number): Figurzustand | undefined {
    const gesucht = jetzt - VERZUG_MS;
    const danach = this.#eintraege.findIndex(({ zeit }) => zeit > gesucht);
    if (danach === -1) {
      return this.#eintraege.at(-1)?.zustand;
    }
    const spaeter = this.#eintraege[danach];
    const frueher = this.#eintraege[danach - 1];
    if (spaeter === undefined || frueher === undefined) {
      return spaeter?.zustand;
    }
    const anteil = (gesucht - frueher.zeit) / (spaeter.zeit - frueher.zeit);
    return mischeZustand(frueher.zustand, spaeter.zustand, anteil);
  }
}
