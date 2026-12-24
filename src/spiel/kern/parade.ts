import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from './antrieb.ts';

/** So viele Schritte läuft jeder Kumpel hinter dem vorigen. */
const ABSTAND = 16;
const HOECHSTENS = 4;
/** Welteinheiten je Schritt, mit denen ein wartender Kumpel zu Boden schwebt. */
const FALLTEMPO = 12;
/** Schneller als jede Bewegung im Spiel, damit auf der Spur niemand zurückfällt. */
const AUFHOLTEMPO = 30;
/** Weiter weg ist die Spur nur, wenn die Figur nach einem Sturz woanders weitermacht. */
const SPRUNGWEITE = 700;

type Bodensuche = (ort: Auftritt) => number;

function naehere(von: Auftritt, ziel: Auftritt): Auftritt {
  const [quer, hoch] = [ziel.x - von.x, ziel.y - von.y];
  const weite = Math.hypot(quer, hoch);
  if (weite <= AUFHOLTEMPO || weite > SPRUNGWEITE) {
    return ziel;
  }
  const anteil = AUFHOLTEMPO / weite;
  const [x, y] = [von.x + quer * anteil, von.y + hoch * anteil];
  return { ...ziel, x, y, amBoden: false, fliegt: false };
}

/** Zuletzt gefundene Kumpel laufen der Spielfigur auf ihrer eigenen Spur hinterher. */
export class Parade {
  readonly #spur: Auftritt[] = [];
  #orte: readonly Auftritt[] = [];
  #kumpel: readonly Figurkennung[] = [];

  /** Neue stellen sich vorne an; ist die Reihe voll, bleibt hinten jemand zurück. */
  schliesseAn(kennung: Figurkennung): void {
    this.#kumpel = [kennung, ...this.#kumpel].slice(0, HOECHSTENS);
    this.#orte = this.#kumpel.flatMap((_, i) => this.#orte[i] ?? this.#spurpunkt(i) ?? []);
  }

  /** `bodenUnter` nennt die Höhe, auf der ein Kumpel von diesem Ort aus landen würde. */
  schreite(vorne: Auftritt, bodenUnter: Bodensuche): void {
    const letzter = this.#spur.at(0);
    // Wer steht, wird nicht eingeholt: Die Reihe hält ihren Abstand
    const steht = letzter?.x === vorne.x && letzter.y === vorne.y && vorne.amBoden;
    if (!steht) {
      this.#spur.unshift(vorne);
      this.#spur.length = Math.min(this.#spur.length, ABSTAND * HOECHSTENS + 1);
    }
    this.#orte = this.#kumpel.map((kennung, i) => {
      const spurpunkt = this.#spurpunkt(i) ?? vorne;
      const ort = { ...(this.#orte[i] ?? spurpunkt), kennung };
      return steht ? this.#warte(ort, vorne, bodenUnter) : naehere(ort, spurpunkt);
    });
  }

  get reihe(): readonly Auftritt[] {
    return this.#orte.map((ort, i) => ({
      ...ort,
      kennung: this.#kumpel[i] ?? ort.kennung,
      einsatz: false,
    }));
  }

  /** Wo der Kumpel an dieser Stelle der Reihe laufen soll. */
  #spurpunkt(stelle: number): Auftritt | undefined {
    return this.#spur[(stelle + 1) * ABSTAND] ?? this.#spur.at(-1);
  }

  /** Während die Spielfigur steht, landet jeder dort, wo er gerade ist. */
  #warte(ort: Auftritt, vorne: Auftritt, bodenUnter: Bodensuche): Auftritt {
    if (ort.sichtbar && ort.schwimmt) {
      return ort;
    }
    const boden = bodenUnter(ort);
    if (!ort.sichtbar || !Number.isFinite(boden)) {
      // Über einem Abgrund geht es weiter bis zur Spielfigur
      return naehere(ort, vorne);
    }
    const y = Math.max(boden, ort.y - FALLTEMPO);
    return { ...ort, y, amBoden: y === boden, fliegt: false };
  }
}
