import type Phaser from 'phaser';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import { figurbild, FIGURENBOGEN } from './bilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const GROESSE = 1 / FEINHEIT;
const SCHATTENABSTAND = 9;
const WIPPEN_JE_SEKUNDE = 9;

/** Ausgeschnittene Figur, die als Ganzes wippt wie im Papiertheater. Die Zeichnung bleibt unverändert. */
export class Papierfigur {
  readonly #schatten: Phaser.GameObjects.Image;
  readonly #bild: Phaser.GameObjects.Image;
  readonly #takt: number;

  constructor(szene: Phaser.Scene, nummer: number, takt = 0) {
    const neuesBild = () =>
      szene.add.image(0, 0, FIGURENBOGEN, figurbild(nummer)).setOrigin(0.5, 0.9);
    this.#schatten = neuesBild().setTint(0x1e_28_3c).setAlpha(0.28);
    this.#bild = neuesBild();
    this.#takt = takt;
  }

  /** `bodenY` ist die Höhe des Bodens im Bild, `y` im Zustand zählt von dort nach oben. */
  zeige({ x, y, blick }: Figurzustand, bodenY: number, sekunden: number): void {
    const wippen = Math.sin(sekunden * WIPPEN_JE_SEKUNDE + this.#takt);
    const strecken = y > 0 ? 0.06 : wippen * 0.025;
    for (const [bild, abstand] of [
      [this.#schatten, SCHATTENABSTAND],
      [this.#bild, 0],
    ] as const) {
      bild.setPosition(x + abstand, bodenY - y + abstand * 0.5);
      bild.setScale(GROESSE * blick * (1 - strecken), GROESSE * (1 + strecken));
      bild.setRotation(wippen * 0.06);
    }
  }

  setzeSichtbar(sichtbar: boolean): void {
    this.#schatten.setVisible(sichtbar);
    this.#bild.setVisible(sichtbar);
  }
}
