import type Phaser from 'phaser';
import type { Antrieb, Auftritt } from '../kern/antrieb.ts';
import { figurdaten } from '../kern/figurendaten.ts';
import { BODENLINIE } from '../kern/karte.ts';
import { mischeZustand } from '../kern/mischen.ts';
import { standhoehe, umriss } from '../kern/welt.ts';
import type { Welt } from '../kern/welt.ts';
import { Papierfigur } from './papierfigur.ts';

/** Weiter kommt keine Figur in einem Schritt; dann wurde sie zurückgesetzt. */
const SPRUNGWEITE = 100;

export interface Schrittpaar {
  readonly vorher: Auftritt;
  readonly jetzt: Auftritt;
}

/** Zeigt eine Figur im Level. Woher ihre Bewegung kommt, weiß nur der Antrieb. */
export class Mitwirkender {
  readonly #antrieb: Antrieb;
  readonly #papier: Papierfigur;
  #vorher: Auftritt;
  #verborgen = false;

  constructor(szene: Phaser.Scene, antrieb: Antrieb) {
    this.#antrieb = antrieb;
    this.#vorher = antrieb.auftritt;
    this.#papier = new Papierfigur(szene, this.#vorher.kennung);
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
    this.#papier.zeige(gezeigt, { boden: BODENLINIE, flaeche }, vergangenS);
    return gezeigt;
  }
}
