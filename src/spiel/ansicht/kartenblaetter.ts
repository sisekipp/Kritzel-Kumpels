import type Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { findeFerne, waehleBlaetter } from '../kern/weltkarte.ts';
import { KARTENWEG } from './kartenbilder.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { BLATTZAHL, maleLandkarte } from './papier/landkarte.ts';
import { bemale, FEINHEIT } from './papier/zeichenblatt.ts';

const BLATT = { breite: KACHELBREITE, hoehe: WELTHOEHE } as const;
/** So viele Bilder der Anzeige liegen zwischen zwei Blättern. */
const PAUSE = 12;
const blattbild = (nummer: number) => `landkarte-${nummer}`;

/**
 * Die Landschaft der Weltkarte. Sie belegt mehr Grafikspeicher als ein ganzes Level, deshalb gibt es
 * sie nur, solange die Karte offen ist. Gemalt wird nur, was die Kamera zeigt oder bald erreicht, und
 * was weit hinter ihr liegt, verschwindet wieder.
 */
export class Kartenblaetter {
  readonly #szene: Phaser.Scene;
  readonly #gemalt = new Map<number, Phaser.GameObjects.Image>();
  #pause = 0;
  readonly #fehlend = new Set(Array.from({ length: BLATTZAHL }, (_, nummer) => nummer));

  constructor(szene: Phaser.Scene) {
    this.#szene = szene;
  }

  /** Einmal je Bild. Zwischen zwei Blättern liegt etwas Zeit, damit die Figur flüssig läuft. */
  deckeAuf(links: number, sichtbreite: number): void {
    const sicht = { links, rechts: links + sichtbreite };
    this.#raeumeAuf(findeFerne(this.#gemalt.keys(), KACHELBREITE, sicht));
    const { nummern, eilig } = waehleBlaetter(this.#fehlend, KACHELBREITE, sicht);
    this.#pause -= 1;
    if (this.#pause > 0 && !eilig) {
      return;
    }
    this.#pause = PAUSE;
    for (const nummer of nummern) {
      this.#fehlend.delete(nummer);
      const male = (stift: CanvasRenderingContext2D) =>
        maleLandkarte(stift, nummer, KARTENWEG.punkte);
      bemale(this.#szene.textures, blattbild(nummer), BLATT, male);
      const bild = this.#szene.add
        .image(nummer * KACHELBREITE, 0, blattbild(nummer))
        .setOrigin(0)
        .setScale(1 / FEINHEIT)
        .setDepth(-1);
      this.#gemalt.set(nummer, bild);
    }
  }

  #raeumeAuf(nummern: readonly number[]): void {
    for (const nummer of nummern) {
      this.#gemalt.get(nummer)?.destroy();
      this.#gemalt.delete(nummer);
      this.#szene.textures.remove(blattbild(nummer));
      this.#fehlend.add(nummer);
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
