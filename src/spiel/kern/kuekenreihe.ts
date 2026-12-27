import type { Auftritt } from './antrieb.ts';
import type { Punkt } from './welt.ts';

/** So viele Schritte trippelt jedes Küken hinter dem vorigen. */
const ABSTAND = 9;
const VORLAUF = 12;
/** Schneller als die Spielfigur auf der Sausestrecke, damit keines zurückbleibt. */
const TEMPO = 24;
const FALLTEMPO = 9;
/** Nach einem Sturz geht es woanders weiter; so weit flattert kein Küken. */
const FLATTERWEITE = 1500;

/** Ein gefundenes Küken und wo es gerade ist. */
export interface Laufkueken extends Punkt {
  readonly id: string;
  readonly blick: -1 | 1;
  readonly laeuft: boolean;
}

function laufeZu(kueken: Laufkueken, ziel: Punkt): Laufkueken {
  const [quer, hoch] = [ziel.x - kueken.x, ziel.y - kueken.y];
  const weite = Math.hypot(quer, hoch);
  const blick = Math.abs(quer) < 1 ? kueken.blick : quer < 0 ? -1 : 1;
  const anteil = weite <= TEMPO || weite > FLATTERWEITE ? 1 : TEMPO / weite;
  const [x, y] = [kueken.x + quer * anteil, kueken.y + hoch * anteil];
  return { ...kueken, x, y, blick, laeuft: weite > 1 };
}

/** Gefundene Küken trippeln der Spielfigur auf ihrer Spur hinterher. */
export class Kuekenreihe {
  readonly #spur: Punkt[] = [];
  #reihe: readonly Laufkueken[] = [];

  get reihe(): readonly Laufkueken[] {
    return this.#reihe;
  }

  schliesseAn(id: string, { x, y }: Punkt): void {
    this.#reihe = [...this.#reihe, { id, x, y, blick: 1, laeuft: false }];
  }

  /** `bodenUnter` nennt die Höhe, auf der ein Küken von diesem Ort aus landen würde. */
  schreite({ x, y, sichtbar }: Auftritt, bodenUnter: (ort: Punkt) => number): void {
    const letzter = this.#spur[0];
    const steht = !sichtbar || (letzter?.x === x && letzter.y === y);
    if (!steht) {
      this.#spur.unshift({ x, y });
      this.#spur.length = Math.min(this.#spur.length, VORLAUF + ABSTAND * this.#reihe.length + 1);
    }
    this.#reihe = this.#reihe.map((kueken, i) => {
      if (steht) {
        const boden = bodenUnter(kueken);
        const unten = Number.isFinite(boden) ? Math.max(boden, kueken.y - FALLTEMPO) : kueken.y;
        return { ...kueken, y: unten, laeuft: false };
      }
      return laufeZu(kueken, this.#spur[VORLAUF + i * ABSTAND] ?? kueken);
    });
  }
}
