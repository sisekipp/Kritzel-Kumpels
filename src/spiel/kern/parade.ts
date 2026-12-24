import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from './antrieb.ts';

/** So viele Schritte läuft jeder Kumpel hinter dem vorigen. */
const ABSTAND = 16;
const HOECHSTENS = 4;

/** Zuletzt gefundene Kumpel laufen der Spielfigur auf ihrer eigenen Spur hinterher. */
export class Parade {
  readonly #spur: Auftritt[] = [];
  #kumpel: readonly Figurkennung[] = [];

  /** Neue stellen sich vorne an; ist die Reihe voll, bleibt hinten jemand zurück. */
  schliesseAn(kennung: Figurkennung): void {
    this.#kumpel = [kennung, ...this.#kumpel].slice(0, HOECHSTENS);
  }

  schreite(vorne: Auftritt): void {
    const letzter = this.#spur.at(0);
    // Wer steht, wird nicht eingeholt: Die Reihe hält ihren Abstand
    const steht = letzter?.x === vorne.x && letzter.y === vorne.y && vorne.amBoden;
    // Wer noch springt, darf erst landen, sonst bliebe er in der Luft hängen
    if (!steht || this.reihe.some(({ amBoden }) => !amBoden)) {
      this.#spur.unshift(vorne);
      this.#spur.length = Math.min(this.#spur.length, ABSTAND * HOECHSTENS + 1);
    }
  }

  get reihe(): readonly Auftritt[] {
    const hinten = this.#spur.at(-1);
    return this.#kumpel.flatMap((kennung, i) => {
      const platz = this.#spur[(i + 1) * ABSTAND] ?? hinten;
      return platz === undefined ? [] : [{ ...platz, kennung, einsatz: false }];
    });
  }
}
