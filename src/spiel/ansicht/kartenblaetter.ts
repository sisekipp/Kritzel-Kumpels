import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { waehleBlaetter } from '../kern/weltkarte.ts';
import { KARTENWEG } from './kartenbilder.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { BLATTZAHL, maleLandkarte } from './papier/landkarte.ts';
import { bemale, FEINHEIT } from './papier/zeichenblatt.ts';

const BLATT = { breite: KACHELBREITE, hoehe: WELTHOEHE } as const;
const blattbild = (nummer: number) => `landkarte-${nummer}`;

/**
 * Die Landschaft der Weltkarte. Sie belegt mehr Grafikspeicher als ein ganzes Level, deshalb gibt es
 * sie nur, solange die Karte offen ist, und gemalt wird zuerst, was die Kamera gerade zeigt.
 */
export class Kartenblaetter {
  readonly #szene: Phaser.Scene;
  readonly #fehlend = new Set(Array.from({ length: BLATTZAHL }, (_, nummer) => nummer));

  constructor(szene: Phaser.Scene) {
    this.#szene = szene;
  }

  /** Einmal je Bild: malt alles Sichtbare sofort, vom Rest immer nur das nächstgelegene Blatt. */
  deckeAuf(links: number, sichtbreite: number): void {
    const sicht = { links, rechts: links + sichtbreite };
    for (const nummer of waehleBlaetter(this.#fehlend, KACHELBREITE, sicht)) {
      this.#fehlend.delete(nummer);
      const male = (stift: CanvasRenderingContext2D) =>
        maleLandkarte(stift, nummer, KARTENWEG.punkte);
      bemale(this.#szene.textures, blattbild(nummer), BLATT, male);
      this.#szene.add
        .image(nummer * KACHELBREITE, 0, blattbild(nummer))
        .setOrigin(0)
        .setScale(1 / FEINHEIT)
        .setDepth(-1);
    }
  }
}

/** Macht vor einem Level Platz. Erst aufrufen, wenn die Karte nicht mehr zu sehen ist. */
export function raeumeKarte(texturen: Phaser.Textures.TextureManager): void {
  for (let nummer = 0; nummer < BLATTZAHL; nummer += 1) {
    if (texturen.exists(blattbild(nummer))) {
      texturen.remove(blattbild(nummer));
    }
  }
}
