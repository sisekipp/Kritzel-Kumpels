import type { Figurkennung } from '../../protokoll/figuren.ts';
import { spuleAb } from './aufzeichnung.ts';
import type { Aufzeichnung } from './aufzeichnung.ts';
import { RUHE } from './eingabe.ts';
import type { Eingabe } from './eingabe.ts';

/** Spielt einen aufgezeichneten Durchgang ab, als säße jemand an den Tasten. */
export class Selbstlauf {
  readonly #schritte: Iterator<Eingabe | Figurkennung>;
  readonly #wechsle: (zu: Figurkennung) => void;

  constructor(aufzeichnung: Aufzeichnung, wechsle: (zu: Figurkennung) => void) {
    this.#schritte = spuleAb(aufzeichnung);
    this.#wechsle = wechsle;
  }

  /** Am Ende der Aufzeichnung bleibt die Figur stehen. */
  naechste(): Eingabe {
    const { done, value } = this.#schritte.next();
    if (done === true) {
      return RUHE;
    }
    if (typeof value === 'string') {
      this.#wechsle(value);
      return this.naechste();
    }
    return value;
  }
}
