import { LIEDER } from './lieder.ts';
import type { Spielort } from './lieder.ts';
import type { Stueck } from './stueck.ts';

/** So oft erklingt ein Lied, bevor das nächste an der Reihe ist. */
const RUNDEN = 3;

/** Die Lieder eines Ortes der Reihe nach, immer wieder von vorne. */
export class Playlist {
  #ort: Spielort = 'karte';
  #nummer = 0;
  #gespielt = 0;

  get ort(): Spielort {
    return this.#ort;
  }

  get aktuelles(): Stueck {
    const lieder = LIEDER[this.#ort];
    return lieder[this.#nummer % lieder.length] ?? lieder[0];
  }

  /** `true`, wenn dadurch andere Musik an der Reihe ist. */
  geheNach(ort: Spielort): boolean {
    if (ort === this.#ort) {
      return false;
    }
    this.#ort = ort;
    this.#nummer = 0;
    this.#gespielt = 0;
    return true;
  }

  ueberspringe(): void {
    this.#nummer += 1;
    this.#gespielt = 0;
  }

  /** Zählt eine gespielte Runde und wechselt nach der letzten. */
  naechsteRunde(): Stueck {
    if (this.#gespielt === RUNDEN) {
      this.ueberspringe();
    }
    this.#gespielt += 1;
    return this.aktuelles;
  }
}
