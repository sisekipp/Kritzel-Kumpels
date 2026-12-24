import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Kunststueck } from '../kern/akrobatik.ts';
import { Haltungsspur } from '../kern/haltung.ts';
import type { Bewegungsbild } from '../kern/haltung.ts';
import type { Punkt } from '../kern/welt.ts';
import { BODENSCHATTEN } from './bilder.ts';
import { FIGURENBOGEN } from './figurenbogen.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { baueEcken, bauePunkte, verbiege } from './papiernetz.ts';

const SPRUNGHOEHE = 220;
/** Papierrand unter den Füßen in Welteinheiten. */
const FUSSRAND = 5;
const RUHIG: Kunststueck = { drehung: 0, hub: 0 };

interface Platz {
  /** Bildhöhe, ab der `y` nach oben zählt. */
  readonly boden: number;
  /** Höhe, auf die der Schatten fällt, etwa ein Brett unter der Figur. */
  readonly flaeche?: number;
  /** Verkleinert die Figur. */
  readonly mass?: number;
  readonly kunststueck?: Kunststueck;
}

/** Figur auf einem Papierbogen, der sich beim Laufen, Springen und Atmen verbiegt. */
export class Papierfigur {
  readonly #szene: Phaser.Scene;
  readonly #schatten: Phaser.GameObjects.Image;
  readonly #papier: Phaser.GameObjects.Mesh2D;
  readonly #spur: Haltungsspur;
  #masse = { breite: 0, hoehe: 0 };
  #kennung: Figurkennung | undefined;
  #blass = false;

  /** `takt` versetzt das Atmen, damit nicht alle Figuren im Gleichschritt wippen. */
  constructor(szene: Phaser.Scene, kennung: Figurkennung, takt = 0) {
    this.#szene = szene;
    this.#spur = new Haltungsspur(takt * 1.7);
    this.#schatten = szene.add.image(0, 0, BODENSCHATTEN);
    const ecken = baueEcken();
    this.#papier = szene.add.mesh2d(0, 0, FIGURENBOGEN, [], ecken);
    this.#papier.indicesOrdered = ecken;
    this.#papier.setUseOrderedIndices(true);
    this.setzeFigur(kennung);
  }

  setzeFigur(kennung: Figurkennung): void {
    if (kennung === this.#kennung) {
      return;
    }
    const lage = this.#szene.textures.getFrame(FIGURENBOGEN, kennung);
    if (lage === null) {
      throw new Error(`Die Figur ${kennung} fehlt auf dem Bogen`);
    }
    this.#kennung = kennung;
    this.#masse = { breite: lage.cutWidth / FEINHEIT, hoehe: lage.cutHeight / FEINHEIT };
    this.#papier.vertices = bauePunkte(lage);
  }

  zeige(
    zustand: Bewegungsbild,
    { boden, flaeche = 0, mass = 1, kunststueck = RUHIG }: Platz,
    vergangenS: number,
  ): void {
    const { x, blick } = zustand;
    const y = zustand.y + kunststueck.hub;
    verbiege(this.#papier.vertices, this.#masse, this.#spur.folge(zustand, vergangenS));
    // Gedreht wird um die Körpermitte, der Ursprung des Netzes liegt aber zwischen den Füßen
    const [drehung, halb] = [kunststueck.drehung * blick, (this.#masse.hoehe * mass) / 2];
    this.#papier
      .setPosition(
        x - Math.sin(drehung) * halb,
        boden - y + FUSSRAND * mass - halb + Math.cos(drehung) * halb,
      )
      .setRotation(drehung)
      .setScale(blick * mass, mass);
    this.#wirfSchatten({ x, y: boden - flaeche }, y - flaeche, mass);
  }

  #wirfSchatten({ x, y }: Punkt, abstand: number, mass: number): void {
    const naehe = Math.max(0.35, 1 - abstand / SPRUNGHOEHE);
    this.#schatten
      .setPosition(x + 8 * mass, y + 2)
      .setAlpha(this.#blass || !Number.isFinite(abstand) ? 0 : naehe)
      .setDisplaySize(this.#masse.breite * 0.95 * naehe * mass, 30 * naehe * mass);
  }

  stelleIn(lage: Phaser.GameObjects.Layer): void {
    lage.add([this.#schatten, this.#papier]);
  }

  setzeSichtbar(sichtbar: boolean): void {
    this.#schatten.setVisible(sichtbar);
    this.#papier.setVisible(sichtbar);
  }

  /** Durchscheinend und ohne Schatten: So stehen schon gefundene Figuren im Level. */
  verblasse(): void {
    this.#blass = true;
    this.#papier.setAlpha(0.35);
  }
}
