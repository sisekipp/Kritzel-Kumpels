import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Stufe } from '../kern/leinwand.ts';
import { BUESCHEL } from './bilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const TEMPO = 1.45;
const ABSTAND = 680;
/** So viele Büschel reichen auch für das längste Handy. */
const ANZAHL = 5;

/** Halme und Blumen vor der Kamera. Auf Stufe 2 und 3 nur noch halb so viele, auf Stufe 4 keine. */
export class Vordergrund {
  readonly #bueschel: readonly Phaser.GameObjects.Image[];
  #jedes: number | undefined = 1;

  constructor(szene: Phaser.Scene, stufe: Stufe) {
    this.#bueschel = Array.from({ length: ANZAHL }, (_, i) =>
      szene.add
        .image(0, WELTHOEHE, BUESCHEL.namen[i % 2] ?? '')
        .setOrigin(0.5, 1)
        .setScale(1 / FEINHEIT)
        .setScrollFactor(0),
    );
    this.setzeStufe(stufe);
  }

  setzeStufe(stufe: Stufe): void {
    this.#jedes = { 1: 1, 2: 2, 3: 2, 4: undefined }[stufe];
  }

  verschiebe(kameraX: number): void {
    const weg = kameraX * TEMPO;
    const erstes = Math.floor((weg - BUESCHEL.breite) / ABSTAND);
    this.#bueschel.forEach((bild, i) => {
      const nummer = erstes + i;
      bild
        .setTexture(BUESCHEL.namen[Math.abs(nummer) % 2] ?? '')
        .setX(nummer * ABSTAND + 110 - weg)
        .setVisible(this.#jedes !== undefined && nummer % this.#jedes === 0);
    });
  }
}
