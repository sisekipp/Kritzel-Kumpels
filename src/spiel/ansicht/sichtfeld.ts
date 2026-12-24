import Phaser from 'phaser';

/** So viel Vorsprung, dass auch im Wind Wiegendes nie am Rand auftaucht. */
const RAND = 260;

type Feststehendes = Phaser.GameObjects.Image | Phaser.GameObjects.TileSprite;

/** Der Hintergrund zieht mit der Kamera mit und bleibt immer im Bild. */
const istFest = (teil: Phaser.GameObjects.GameObject): teil is Feststehendes =>
  (teil instanceof Phaser.GameObjects.Image || teil instanceof Phaser.GameObjects.TileSprite) &&
  teil.scrollFactorX === 1;

interface Teil {
  readonly bild: Feststehendes;
  readonly links: number;
  readonly rechts: number;
}

/**
 * Blendet Feststehendes aus, das weit außerhalb des Bildes liegt. Phaser prüft das nicht selbst und
 * reicht sonst ein ganzes Level an die Grafikkarte, obwohl nur ein Zehntel davon zu sehen ist.
 */
export class Sichtfeld {
  readonly #teile: readonly Teil[];
  #zuletzt = { links: -Infinity, sichtbreite: 0 };

  /** Erst alles Feste aufstellen, dann hier aufrufen, dann alles Bewegliche. */
  static allerFesten({ children }: Phaser.Scene): Sichtfeld {
    return new Sichtfeld(children.list.filter((teil) => istFest(teil)));
  }

  private constructor(bilder: readonly Feststehendes[]) {
    this.#teile = bilder.map((bild) => {
      const { left, right } = bild.getBounds();
      return { bild, links: left - RAND, rechts: right + RAND };
    });
  }

  /** Rechnet nur neu, wenn sich die Kamera ein gutes Stück bewegt hat oder das Fenster anders ist. */
  zeige(links: number, sichtbreite: number): void {
    const { links: davor, sichtbreite: breite } = this.#zuletzt;
    if (Math.abs(links - davor) < RAND / 4 && sichtbreite === breite) {
      return;
    }
    this.#zuletzt = { links, sichtbreite };
    const rechts = links + sichtbreite;
    for (const { bild, links: von, rechts: bis } of this.#teile) {
      bild.setVisible(bis > links && von < rechts);
    }
  }
}
