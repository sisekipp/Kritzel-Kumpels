import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from '../kern/antrieb.ts';
import type { Kunststueck } from '../kern/akrobatik.ts';
import { Haltungsspur } from '../kern/haltung.ts';
import type { Bewegungsbild } from '../kern/haltung.ts';
import { Gliederspiel } from '../kern/puppe/gliederspiel.ts';
import type { Regungslage } from '../kern/puppe/gliederspiel.ts';
import type { Punkt } from '../kern/welt.ts';
import { BODENSCHATTEN } from './bilder.ts';
import { findeGliederplan, GLIEDERBOGEN } from './figur/gliederbogen.ts';
import { FIGURENBOGEN } from './figurenbogen.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { Puppe } from './figur/puppe.ts';

const SPRUNGHOEHE = 220;
/** Weiter kommt keine Figur in einem Bild; dann wurde sie versetzt. */
const SPRUNGWEITE = 100;
/** Papierrand unter den Füßen in Welteinheiten. */
const FUSSRAND = 5;
const RUHIG: Kunststueck = { drehung: 0, hub: 0, jubelt: false, neigung: 0, mass: 1 };

interface Platz {
  /** Bildhöhe, ab der `y` nach oben zählt. */
  readonly boden: number;
  /** Höhe, auf die der Schatten fällt, etwa ein Brett unter der Figur. */
  readonly flaeche?: number;
  /** Verkleinert die Figur. */
  readonly mass?: number;
  readonly kunststueck?: Kunststueck;
  /** Steht mit einem Fuß über einer Kante. */
  readonly balanciert?: boolean;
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
  #geist: Phaser.GameObjects.Image | undefined;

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

  zeige(zustand: Figurbild, platz: Platz, vergangenS: number): void {
    const { boden, flaeche = 0, mass = 1, kunststueck = RUHIG, balanciert = false } = platz;
    const { x, blick } = zustand;
    this.#geist?.setPosition(x, boden - zustand.y + FUSSRAND);
    if (this.#geist !== undefined) {
      return;
    }
    const y = zustand.y + kunststueck.hub;
    const { jubelt } = kunststueck;
    this.#bewegeGlieder(zustand, { jubelt, balanciert }, vergangenS);
    // Gedreht wird um die Körpermitte, der Ursprung des Netzes liegt aber zwischen den Füßen
    const halb = (this.#puppe.plan.hoehe * mass) / 2;
    const neigung = kunststueck.neigung * blick;
    const drehung = neigung + kunststueck.drehung * blick;
    this.#papier
      .setPosition(
        x + (Math.sin(neigung) - Math.sin(drehung)) * halb,
        boden - y + FUSSRAND * mass + (Math.cos(drehung) - Math.cos(neigung)) * halb,
      )
      .setRotation(drehung)
      .setScale(blick * mass, mass);
    this.#wirfSchatten({ x, y: boden - flaeche }, y - flaeche, mass);
  }

  #bewegeGlieder(
    zustand: Figurbild,
    laune: Pick<Regungslage, 'jubelt' | 'balanciert'>,
    vergangenS: number,
  ): void {
    const { schwimmt = false, fliegt = false, haengt = false } = zustand;
    const vorher = this.#vorher ?? zustand;
    const schritt = Math.abs(zustand.x - vorher.x);
    this.#weg += schritt < SPRUNGWEITE ? schritt : 0;
    this.#vorher = zustand;
    const steigen = vergangenS > 0 ? (zustand.y - vorher.y) / vergangenS : 0;
    const haltung = this.#spur.folge(zustand, vergangenS);
    const paddelt = schwimmt && !zustand.amBoden;
    const tut = { schwimmt: paddelt, fliegt, haengt, ...laune };
    const lage = { haltung, steigen, weg: this.#weg, ...tut };
    this.#puppe.stelle(haltung, this.#glieder.folge(lage, vergangenS));
  }

  #wirfSchatten({ x, y }: Punkt, abstand: number, mass: number): void {
    const naehe = Math.max(0.35, 1 - abstand / SPRUNGHOEHE);
    this.#schatten
      .setPosition(x + 8 * mass, y + 2)
      .setAlpha(!Number.isFinite(abstand) ? 0 : naehe)
      .setDisplaySize(this.#puppe.plan.breite * 0.95 * naehe * mass, 30 * naehe * mass);
  }

  stelleIn(lage: Phaser.GameObjects.Layer): void {
    lage.add([this.#schatten, this.#papier]);
  }

  setzeSichtbar(sichtbar: boolean): void {
    this.#schatten.setVisible(sichtbar && this.#geist === undefined);
    this.#papier.setVisible(sichtbar && this.#geist === undefined);
    this.#geist?.setVisible(sichtbar);
  }

  /**
   * Durchscheinend und ohne Schatten: So stehen schon gefundene Figuren im Level. Durch
   * einzelne Glieder sähe man die Gelenke, deshalb steht dort die ganze Zeichnung.
   */
  verblasse(): void {
    const { scene, visible, x, y } = this.#papier;
    this.#geist ??= scene.add
      .image(x, y, FIGURENBOGEN, this.#kennung)
      .setOrigin(0.5, 1)
      .setScale(1 / FEINHEIT)
      .setAlpha(0.35);
    // `moveAbove` ließe es ganz vorne, denn dort liegt es nach dem Hinzufügen schon darüber
    scene.children.moveTo(this.#geist, scene.children.getIndex(this.#papier) + 1);
    this.setzeSichtbar(visible);
  }
}
