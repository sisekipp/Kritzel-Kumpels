import type Phaser from 'phaser';
import type { Bauteile, Belag } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import type { Kasten } from '../../kern/welt.ts';
import { WINDSTRICH } from '../levelbilder.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { BELAGSTIEFE, TEILBILD } from './bauteilbilder.ts';

type Bahn = Phaser.GameObjects.TileSprite;

const WASSERFARBE = 0x3f_b4_dc;
/** Reicht unter die Laufkante, damit auch der vordere Bodenstreifen nass aussieht. */
const WASSERTIEFE = 46;
/** Weiter als die Regeln schieben, sähe das Band schneller aus als es ist. */
const BANDTEMPO = 190;
const STRICHE = 3;

interface Windstrich {
  readonly bild: Phaser.GameObjects.Image;
  readonly saeule: Kasten;
  readonly versatz: number;
}

/** Eis, Laufbänder, Aufwind und Wasser. */
export class Umwelt {
  readonly #szene: Phaser.Scene;
  readonly #baender: readonly { bahn: Bahn; richtung: number }[];
  readonly #striche: readonly Windstrich[];
  readonly #gewaesser: readonly Kasten[];
  #wellen: readonly Bahn[] = [];

  constructor(szene: Phaser.Scene, teile: Bauteile, windfarbe: number) {
    this.#szene = szene;
    this.#gewaesser = teile.gewaesser;
    this.#baender = teile.belaege.flatMap((belag) => {
      const bahn = this.#legeBelag(belag);
      return belag.art === 'eis' ? [] : [{ bahn, richtung: belag.art === 'rechts' ? 1 : -1 }];
    });
    this.#striche = teile.aufwinde.flatMap((saeule) => this.#stelleSaeule(saeule, windfarbe));
  }

  /** Erst nach den Figuren aufrufen: Sie schwimmen hinter der durchscheinenden Wasserfläche. */
  stelleVorneAuf(): void {
    this.#wellen = this.#gewaesser.map(({ links, rechts, unten, oben }) => {
      const [breite, oberkante] = [rechts - links, BODENLINIE - oben];
      this.#szene.add
        .rectangle(links, oberkante + 14, breite, oben - unten + WASSERTIEFE - 14, WASSERFARBE, 0.4)
        .setOrigin(0);
      return this.#szene.add
        .tileSprite(links, oberkante - 16, breite, 32, TEILBILD.wellen)
        .setOrigin(0)
        .setTileScale(1 / FEINHEIT)
        .setAlpha(0.75);
    });
  }

  zeige(sekunden: number): void {
    for (const { bahn, richtung } of this.#baender) {
      bahn.tilePositionX = -sekunden * BANDTEMPO * FEINHEIT * richtung;
    }
    for (const bahn of this.#wellen) {
      bahn.tilePositionX = sekunden * 40 * FEINHEIT;
    }
    for (const { bild, saeule, versatz } of this.#striche) {
      const anteil = (sekunden * 0.75 + versatz) % 1;
      bild.y = BODENLINIE - saeule.unten - anteil * (saeule.oben - saeule.unten);
      bild.alpha = Math.sin(anteil * Math.PI) * 0.8;
    }
  }

  #legeBelag({ art, flaeche: { links, rechts } }: Belag): Bahn {
    const name = art === 'eis' ? TEILBILD.eis : TEILBILD.band;
    const bahn = this.#szene.add
      .tileSprite(links, BODENLINIE - 8, rechts - links, BELAGSTIEFE, name)
      .setOrigin(0)
      .setTileScale(1 / FEINHEIT);
    // Die Pfeile zeigen im Bild nach rechts
    return bahn.setFlipX(art === 'links');
  }

  #stelleSaeule(saeule: Kasten, farbe: number): Windstrich[] {
    const { links, rechts, unten, oben } = saeule;
    this.#szene.add
      .image(links, BODENLINIE - oben, TEILBILD.saeule)
      .setOrigin(0)
      .setDisplaySize(rechts - links, oben - unten)
      .setTint(farbe);
    return Array.from({ length: STRICHE }, (_, i) => ({
      bild: this.#szene.add
        .image(links + ((i + 1) / (STRICHE + 1)) * (rechts - links), 0, WINDSTRICH)
        .setRotation(-Math.PI / 2)
        .setScale(0.55 / FEINHEIT)
        .setTint(farbe),
      saeule,
      versatz: i / STRICHE,
    }));
  }
}
