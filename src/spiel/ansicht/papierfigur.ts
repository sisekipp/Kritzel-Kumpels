import type Phaser from 'phaser';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import { Haltungsspur } from '../kern/haltung.ts';
import { BODENSCHATTEN } from './bilder.ts';
import { figurbild, FIGURENBOGEN } from './figurenbogen.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { baueEcken, bauePunkte, verbiege } from './papiernetz.ts';

const SPRUNGHOEHE = 220;
/** Papierrand unter den Füßen in Welteinheiten. */
const FUSSRAND = 5;

/** Figur auf einem Papierbogen, der sich beim Laufen, Springen und Atmen verbiegt. */
export class Papierfigur {
  readonly #schatten: Phaser.GameObjects.Image;
  readonly #papier: Phaser.GameObjects.Mesh2D;
  readonly #masse: { readonly breite: number; readonly hoehe: number };
  readonly #spur: Haltungsspur;

  constructor(szene: Phaser.Scene, nummer: number) {
    const lage = szene.textures.getFrame(FIGURENBOGEN, figurbild(nummer));
    if (lage === null) {
      throw new Error(`Figur ${nummer} fehlt auf dem Bogen`);
    }
    this.#masse = { breite: lage.cutWidth / FEINHEIT, hoehe: lage.cutHeight / FEINHEIT };
    this.#spur = new Haltungsspur(nummer * 1.7);
    this.#schatten = szene.add.image(0, 0, BODENSCHATTEN);
    const ecken = baueEcken();
    this.#papier = szene.add.mesh2d(0, 0, FIGURENBOGEN, bauePunkte(lage), ecken);
    this.#papier.indicesOrdered = ecken;
    this.#papier.setUseOrderedIndices(true);
  }

  /** `bodenY` ist die Höhe des Bodens im Bild, `y` im Zustand zählt von dort nach oben. */
  zeige(zustand: Figurzustand, bodenY: number, vergangenS: number): void {
    const { x, y, blick } = zustand;
    verbiege(this.#papier.vertices, this.#masse, this.#spur.folge(zustand, vergangenS));
    this.#papier.setPosition(x, bodenY - y + FUSSRAND).setScale(blick, 1);
    const naehe = Math.max(0.35, 1 - y / SPRUNGHOEHE);
    this.#schatten
      .setPosition(x + 8, bodenY + 2)
      .setAlpha(naehe)
      .setDisplaySize(this.#masse.breite * 0.95 * naehe, 30 * naehe);
  }

  setzeSichtbar(sichtbar: boolean): void {
    this.#schatten.setVisible(sichtbar);
    this.#papier.setVisible(sichtbar);
  }
}
