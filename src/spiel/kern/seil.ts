import type { Punkt } from './welt.ts';

/** Welteinheiten je Sekunde im Quadrat; Seile hängen schwerer durch, als Figuren fallen. */
const SCHWERKRAFT = 2600;
const FEINSCHRITT_S = 1 / 120;
/** Laengster Zeitsprung, damit ein Seil nach einer Pause nicht ausschlägt. */
const LAENGSTENS_S = 0.05;
const LUFTREIBUNG = 0.985;
const NACHZIEHEN = 6;

interface Knoten {
  readonly ort: { x: number; y: number };
  readonly vorher: { x: number; y: number };
}

/** Knoten, der festgehalten wird, und der Ort, an dem er bleibt. */
interface Halt {
  readonly nummer: number;
  readonly ort: Punkt;
}

/**
 * Weiches Seil nach Verlet: Jeder Knoten merkt sich nur seinen letzten Ort, danach ziehen
 * gleich lange Glieder die Kette wieder zusammen. Höhen zählen wie im Level nach oben.
 */
export class Seil {
  readonly #knoten: readonly Knoten[];
  readonly #gliedlaenge: number;

  constructor(oben: Punkt, laenge: number, glieder: number) {
    this.#gliedlaenge = laenge / glieder;
    this.#knoten = Array.from({ length: glieder + 1 }, (_, i) => {
      const ort = { x: oben.x, y: oben.y - i * this.#gliedlaenge };
      return { ort, vorher: { ...ort } };
    });
  }

  get punkte(): readonly Punkt[] {
    return this.#knoten.map(({ ort }) => ort);
  }

  schwinge(vergangenS: number, halte: readonly Halt[]): void {
    const dauer = Math.min(vergangenS, LAENGSTENS_S);
    const schritte = Math.ceil(dauer / FEINSCHRITT_S);
    for (let i = 0; i < schritte; i += 1) {
      this.#falle(dauer / schritte);
      for (let runde = 0; runde < NACHZIEHEN; runde += 1) {
        this.#halteFest(halte);
        this.#zieheZusammen();
      }
      this.#halteFest(halte);
    }
  }

  #falle(dauer: number): void {
    for (const { ort, vorher } of this.#knoten) {
      const [dx, dy] = [(ort.x - vorher.x) * LUFTREIBUNG, (ort.y - vorher.y) * LUFTREIBUNG];
      Object.assign(vorher, ort);
      ort.x += dx;
      ort.y += dy - SCHWERKRAFT * dauer ** 2;
    }
  }

  #halteFest(halte: readonly Halt[]): void {
    for (const { nummer, ort } of halte) {
      Object.assign(this.#knoten[nummer]?.ort ?? {}, { x: ort.x, y: ort.y });
    }
  }

  #zieheZusammen(): void {
    this.#knoten.slice(1).forEach(({ ort: unten }, i) => {
      const oben = this.#knoten[i]?.ort ?? unten;
      const [dx, dy] = [unten.x - oben.x, unten.y - oben.y];
      const abstand = Math.hypot(dx, dy) || 1;
      const zuviel = (abstand - this.#gliedlaenge) / abstand / 2;
      oben.x += dx * zuviel;
      oben.y += dy * zuviel;
      unten.x -= dx * zuviel;
      unten.y -= dy * zuviel;
    });
  }
}
