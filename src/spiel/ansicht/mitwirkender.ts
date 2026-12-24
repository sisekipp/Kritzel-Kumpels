import type Phaser from 'phaser';
import { Akrobatik } from '../kern/akrobatik.ts';
import type { Antrieb, Auftritt } from '../kern/antrieb.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { BODENLINIE } from '../kern/karte.ts';
import { mischeZustand } from '../kern/mischen.ts';
import { EBEN, fuehleUntergrund } from '../kern/untergrund.ts';
import { standhoehe, umriss } from '../kern/welt.ts';
import type { Welt } from '../kern/welt.ts';
import { Papierfigur } from './papierfigur.ts';

/** Weiter kommt keine Figur in einem Schritt; dann wurde sie zurückgesetzt. */
const SPRUNGWEITE = 100;

export interface Schrittpaar {
  readonly vorher: Auftritt;
  readonly jetzt: Auftritt;
}

interface Stellung {
  readonly mass?: number;
  /** Versetzt Atmen, Blinzeln und Winken gegen die anderen Figuren. */
  readonly takt?: number;
  /** Ebene, in der die Figur steht; ohne Angabe ganz vorne. */
  readonly lage?: Phaser.GameObjects.Layer;
}

/** Zeigt eine Figur im Level. Woher ihre Bewegung kommt, weiß nur der Antrieb. */
export class Mitwirkender {
  readonly akrobatik = new Akrobatik();
  readonly #antrieb: Pick<Antrieb, 'auftritt'>;
  readonly #papier: Papierfigur;
  readonly #mass: number;
  #vorher: Auftritt;
  #verborgen = false;

  constructor(
    szene: Phaser.Scene,
    antrieb: Pick<Antrieb, 'auftritt'>,
    { mass = 1, takt = 0, lage }: Stellung = {},
  ) {
    this.#mass = mass;
    this.#antrieb = antrieb;
    this.#vorher = antrieb.auftritt;
    this.#papier = new Papierfigur(szene, this.#vorher.kennung, takt);
    if (lage !== undefined) {
      this.#papier.stelleIn(lage);
    }
  }

  /** Vor jedem Zeitschritt aufrufen, damit dazwischen gemischt werden kann. */
  merke(): void {
    this.#vorher = this.#antrieb.auftritt;
  }

  get schritt(): Schrittpaar {
    return { vorher: this.#vorher, jetzt: this.#antrieb.auftritt };
  }

  verbirg(): void {
    this.#verborgen = true;
  }

  /** `anteil` ist der Anteil des laufenden Zeitschritts. Ergebnis ist der gezeichnete Ort. */
  zeige(welt: Welt, anteil: number, vergangenS: number): Auftritt {
    const { vorher, jetzt } = this.schritt;
    const versetzt = Math.abs(jetzt.x - vorher.x) > SPRUNGWEITE;
    const gezeigt = versetzt ? jetzt : mischeZustand(vorher, jetzt, anteil);
    const flaeche = standhoehe(welt, umriss(gezeigt, figurdaten(gezeigt.kennung)));
    this.#papier.setzeFigur(gezeigt.kennung);
    this.#papier.setzeSichtbar(gezeigt.sichtbar && !this.#verborgen);
    const untergrund = gezeigt.amBoden ? fuehleUntergrund(welt, gezeigt) : EBEN;
    const kunststueck = this.akrobatik.folge(gezeigt, vergangenS, untergrund);
    const mass = this.#mass * kunststueck.mass;
    const platz = {
      boden: BODENLINIE,
      flaeche,
      mass,
      kunststueck,
      balanciert: untergrund.amRand,
    };
    this.#papier.zeige(gezeigt, platz, vergangenS);
    return gezeigt;
  }
}
