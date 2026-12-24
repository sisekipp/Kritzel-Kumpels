import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from './antrieb.ts';

/** So viele Schritte läuft jeder Kumpel hinter dem vorigen. */
const ABSTAND = 16;
const HOECHSTENS = 4;
/** Welteinheiten je Schritt, mit denen ein wartender Kumpel landet oder wieder aufschließt. */
const FALLTEMPO = 12;

interface Platz {
  /** So viele Schritte hinter der Spielfigur. */
  luecke: number;
  /** So weit steht der Kumpel unter der Spur, weil er schon gelandet ist. */
  tiefer: number;
  gelandet: boolean;
}

/** Zuletzt gefundene Kumpel laufen der Spielfigur auf ihrer eigenen Spur hinterher. */
export class Parade {
  readonly #spur: Auftritt[] = [];
  readonly #plaetze: Platz[] = [];
  #kumpel: readonly Figurkennung[] = [];

  /** Neue stellen sich vorne an; ist die Reihe voll, bleibt hinten jemand zurück. */
  schliesseAn(kennung: Figurkennung): void {
    this.#kumpel = [kennung, ...this.#kumpel].slice(0, HOECHSTENS);
    if (this.#plaetze.length < this.#kumpel.length) {
      this.#plaetze.push({ luecke: this.#kumpel.length * ABSTAND, tiefer: 0, gelandet: false });
    }
  }

  /** `bodenUnter` nennt die Höhe, auf der eine Figur an diesem Ort landen würde. */
  schreite(vorne: Auftritt, bodenUnter: (ort: Auftritt) => number): void {
    const letzter = this.#spur.at(0);
    // Wer steht, wird nicht eingeholt: Die Reihe hält ihren Abstand
    if (letzter?.x === vorne.x && letzter.y === vorne.y && vorne.amBoden) {
      this.#plaetze.forEach((platz) => this.#lande(platz, bodenUnter));
      return;
    }
    this.#spur.unshift(vorne);
    this.#spur.length = Math.min(this.#spur.length, ABSTAND * HOECHSTENS + 1);
    this.#plaetze.forEach((platz, i) => {
      platz.luecke = Math.min(platz.luecke + 1, (i + 1) * ABSTAND);
      platz.tiefer = Math.max(0, platz.tiefer - FALLTEMPO);
      platz.gelandet = false;
    });
  }

  get reihe(): readonly Auftritt[] {
    return this.#kumpel.flatMap((kennung, i) => {
      const { luecke, tiefer, gelandet } = this.#plaetze[i] ?? { luecke: 0, tiefer: 0 };
      const ort = this.#ortBei(luecke);
      return ort === undefined
        ? []
        : [
            {
              ...ort,
              kennung,
              y: ort.y - tiefer,
              amBoden: gelandet || (ort.amBoden && tiefer === 0),
              einsatz: false,
            },
          ];
    });
  }

  #ortBei(luecke: number): Auftritt | undefined {
    return this.#spur[luecke] ?? this.#spur.at(-1);
  }

  /** Niemand bleibt in der Luft hängen, während die Spielfigur steht. */
  #lande(platz: Platz, bodenUnter: (ort: Auftritt) => number): void {
    const ort = this.#ortBei(platz.luecke);
    if (ort === undefined || ort.amBoden || ort.schwimmt) {
      platz.tiefer = Math.max(0, platz.tiefer - FALLTEMPO);
      return;
    }
    const hoehe = ort.y - bodenUnter(ort);
    if (Number.isFinite(hoehe)) {
      platz.tiefer = Math.min(hoehe, platz.tiefer + FALLTEMPO);
      platz.gelandet = platz.tiefer === hoehe;
    } else {
      // Über einem Abgrund fliegt der Kumpel weiter, bis etwas unter ihm ist
      platz.luecke = Math.max(0, Math.min(platz.luecke, this.#spur.length) - 1);
    }
  }
}
