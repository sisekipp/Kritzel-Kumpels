import { mische } from './mischen.ts';
import type { Punkt } from './welt.ts';
import type { Station } from './weltkarte.ts';

const TEILE_JE_BOGEN = 16;

interface Wegpunkt extends Punkt {
  /** Zurückgelegter Weg vom Anfang bis hierher. */
  readonly weite: number;
}

/** Glatter Bogen von `b` nach `c`, der die Nachbarn `a` und `d` berücksichtigt (Catmull-Rom). */
function biege([a, b, c, d]: readonly [number, number, number, number], t: number): number {
  return b + (t / 2) * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * b - a - 3 * c + d)));
}

/** Punkte von einer Ecke zur nächsten, ohne den Anfang. */
function baueBogen(davor: Punkt, von: Punkt, bis: Punkt, danach: Punkt): Punkt[] {
  return Array.from({ length: TEILE_JE_BOGEN }, (_, teil) => {
    const t = (teil + 1) / TEILE_JE_BOGEN;
    return {
      x: biege([davor.x, von.x, bis.x, danach.x], t),
      y: biege([davor.y, von.y, bis.y, danach.y], t),
    };
  });
}

/** Der Weg über die Weltkarte. Orte darauf sind durch ihre Weite vom Anfang bestimmt. */
export class Kartenweg {
  readonly #punkte: Wegpunkt[] = [];
  readonly #halte: number[] = [];

  constructor(stationen: readonly Station[]) {
    const ecken = stationen.flatMap(({ x, y, ueber = [] }) => [...ueber, { x, y }]);
    let nummer = 0;
    for (const { ueber = [] } of stationen) {
      for (const ende = nummer + ueber.length; nummer <= ende; nummer += 1) {
        this.#legeBis(nummer, ecken);
      }
      this.#halte.push(this.#punkte.at(-1)?.weite ?? 0);
    }
  }

  get punkte(): readonly Punkt[] {
    return this.#punkte;
  }

  /** Weite jeder Station, in ihrer Reihenfolge. */
  get halte(): readonly number[] {
    return this.#halte;
  }

  ortBei(weite: number): Punkt {
    const i = this.#punkte.findIndex((punkt) => punkt.weite >= weite);
    const [von, bis] = [this.#punkte[i - 1], this.#punkte.at(i)];
    if (bis === undefined || von === undefined) {
      return { x: bis?.x ?? 0, y: bis?.y ?? 0 };
    }
    const anteil = (weite - von.weite) / (bis.weite - von.weite);
    return { x: mische(von.x, bis.x, anteil), y: mische(von.y, bis.y, anteil) };
  }

  #legeBis(nummer: number, ecken: readonly Punkt[]): void {
    const [davor, von, bis, danach] = [-2, -1, 0, 1].map((i) => ecken[nummer + i]);
    if (bis === undefined) {
      return;
    }
    const bogen = von === undefined ? [bis] : baueBogen(davor ?? von, von, bis, danach ?? bis);
    for (const { x, y } of bogen) {
      const letzter = this.#punkte.at(-1) ?? { x, y, weite: 0 };
      const weite = letzter.weite + Math.hypot(x - letzter.x, y - letzter.y);
      this.#punkte.push({ x, y, weite });
    }
  }
}
