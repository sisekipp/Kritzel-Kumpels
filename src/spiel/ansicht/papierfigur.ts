import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from '../kern/antrieb.ts';
import type { Kunststueck } from '../kern/akrobatik.ts';
import { Haltungsspur } from '../kern/haltung.ts';
import type { Bewegungsbild } from '../kern/haltung.ts';
import { Gliederspiel } from '../kern/puppe/gliederspiel.ts';
import type { Punkt } from '../kern/welt.ts';
import { BODENSCHATTEN } from './bilder.ts';
import { findeGliederplan, GLIEDERBOGEN } from './figur/gliederbogen.ts';
import { Puppe } from './figur/puppe.ts';

const SPRUNGHOEHE = 220;
/** Weiter kommt keine Figur in einem Bild; dann wurde sie versetzt. */
const SPRUNGWEITE = 100;
/** Papierrand unter den Füßen in Welteinheiten. */
const FUSSRAND = 5;
const RUHIG: Kunststueck = { drehung: 0, hub: 0, jubelt: false };

interface Platz {
  /** Bildhöhe, ab der `y` nach oben zählt. */
  readonly boden: number;
  /** Höhe, auf die der Schatten fällt, etwa ein Brett unter der Figur. */
  readonly flaeche?: number;
  /** Verkleinert die Figur. */
  readonly mass?: number;
  readonly kunststueck?: Kunststueck;
}

/** Was die Glieder außer der Bewegung wissen müssen; ohne Angabe steht die Figur einfach da. */
type Figurbild = Bewegungsbild & Partial<Pick<Auftritt, 'schwimmt' | 'fliegt' | 'haengt'>>;

/** Hampelmann aus Papier: Arme, Beine und Kopf hängen an Gelenken und schwingen nach. */
export class Papierfigur {
  readonly #schatten: Phaser.GameObjects.Image;
  readonly #papier: Phaser.GameObjects.Mesh2D;
  readonly #spur: Haltungsspur;
  readonly #glieder: Gliederspiel;
  #puppe: Puppe;
  #kennung: Figurkennung;
  #vorher: Bewegungsbild | undefined;
  #weg = 0;
  #blass = false;

  /** `takt` versetzt das Atmen, damit nicht alle Figuren im Gleichschritt wippen. */
  constructor(szene: Phaser.Scene, kennung: Figurkennung, takt = 0) {
    this.#spur = new Haltungsspur(takt * 1.7);
    this.#glieder = new Gliederspiel(takt);
    this.#schatten = szene.add.image(0, 0, BODENSCHATTEN);
    this.#kennung = kennung;
    this.#puppe = new Puppe(findeGliederplan(kennung));
    this.#papier = szene.add.mesh2d(0, 0, GLIEDERBOGEN, [], []);
    this.#papier.setUseOrderedIndices(true);
    this.#zieheAn();
  }

  setzeFigur(kennung: Figurkennung): void {
    if (kennung !== this.#kennung) {
      this.#kennung = kennung;
      this.#puppe = new Puppe(findeGliederplan(kennung));
      this.#zieheAn();
    }
  }

  #zieheAn(): void {
    this.#papier.vertices = this.#puppe.punkte;
    this.#papier.indices = this.#puppe.ecken;
    this.#papier.indicesOrdered = this.#puppe.ecken;
  }

  zeige(
    zustand: Figurbild,
    { boden, flaeche = 0, mass = 1, kunststueck = RUHIG }: Platz,
    vergangenS: number,
  ): void {
    const { x, blick } = zustand;
    const y = zustand.y + kunststueck.hub;
    this.#bewegeGlieder(zustand, kunststueck.jubelt, vergangenS);
    // Gedreht wird um die Körpermitte, der Ursprung des Netzes liegt aber zwischen den Füßen
    const [drehung, halb] = [kunststueck.drehung * blick, (this.#puppe.plan.hoehe * mass) / 2];
    this.#papier
      .setPosition(
        x - Math.sin(drehung) * halb,
        boden - y + FUSSRAND * mass - halb + Math.cos(drehung) * halb,
      )
      .setRotation(drehung)
      .setScale(blick * mass, mass);
    this.#wirfSchatten({ x, y: boden - flaeche }, y - flaeche, mass);
  }

  #bewegeGlieder(zustand: Figurbild, jubelt: boolean, vergangenS: number): void {
    const { schwimmt = false, fliegt = false, haengt = false } = zustand;
    const vorher = this.#vorher ?? zustand;
    const schritt = Math.abs(zustand.x - vorher.x);
    this.#weg += schritt < SPRUNGWEITE ? schritt : 0;
    this.#vorher = zustand;
    const steigen = vergangenS > 0 ? (zustand.y - vorher.y) / vergangenS : 0;
    const haltung = this.#spur.folge(zustand, vergangenS);
    const lage = { haltung, steigen, schwimmt, fliegt, haengt, jubelt, weg: this.#weg };
    this.#puppe.stelle(haltung, this.#glieder.folge(lage, vergangenS));
  }

  #wirfSchatten({ x, y }: Punkt, abstand: number, mass: number): void {
    const naehe = Math.max(0.35, 1 - abstand / SPRUNGHOEHE);
    this.#schatten
      .setPosition(x + 8 * mass, y + 2)
      .setAlpha(this.#blass || !Number.isFinite(abstand) ? 0 : naehe)
      .setDisplaySize(this.#puppe.plan.breite * 0.95 * naehe * mass, 30 * naehe * mass);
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
