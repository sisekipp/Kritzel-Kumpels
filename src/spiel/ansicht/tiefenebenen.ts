import type Phaser from 'phaser';
import type { Ebene } from './bilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

interface Bahn {
  readonly bild: Phaser.GameObjects.TileSprite;
  readonly tempo: number;
}

/** Landschaftsebenen, die sich unterschiedlich schnell verschieben und so Tiefe erzeugen. */
export class Tiefenebenen {
  readonly #bahnen: readonly Bahn[];

  constructor(szene: Phaser.Scene, ebenen: readonly Ebene[]) {
    this.#bahnen = ebenen.map(({ name, oben, hoehe, tempo }) => {
      const bild = szene.add.tileSprite(0, oben, 1, hoehe, name);
      bild
        .setOrigin(0)
        .setScrollFactor(0)
        .setTileScale(1 / FEINHEIT);
      return { bild, tempo };
    });
  }

  passeAn(sichtbreite: number): void {
    for (const { bild } of this.#bahnen) {
      bild.setSize(sichtbreite, bild.height);
    }
  }

  verschiebe(kameraX: number): void {
    for (const { bild, tempo } of this.#bahnen) {
      bild.tilePositionX = kameraX * tempo * FEINHEIT;
    }
  }
}
