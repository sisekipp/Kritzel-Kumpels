import type Phaser from 'phaser';
import type { Bauteile, Belag } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import type { Kasten, Punkt } from '../../kern/welt.ts';
import { WINDSTRICH } from '../levelbilder.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { BELAGSTIEFE, TEILBILD } from './bauteilbilder.ts';
import { Stroemungsschau } from './stroemungsschau.ts';
import { Wasserschau } from './wasserschau.ts';

type Bahn = Phaser.GameObjects.TileSprite;

/** Weiter als die Regeln schieben, sähe das Band schneller aus als es ist. */
const BANDTEMPO = 190;
const BELAGSDICKE = 12;
const STRICHE = 3;

interface Windstrich {
  readonly bild: Phaser.GameObjects.Image;
  readonly saeule: Kasten;
  readonly versatz: number;
}

/** Eis, Honig, Laufbänder, Aufwind und Wasser. */
export class Umwelt {
  readonly #szene: Phaser.Scene;
  readonly #baender: readonly Bahn[];
  readonly #striche: readonly Windstrich[];
  readonly #gewaesser: readonly Kasten[];
  readonly #stroemungen: Stroemungsschau;
  #wasser: Wasserschau | undefined;

  constructor(szene: Phaser.Scene, teile: Bauteile, windfarbe: number) {
    this.#szene = szene;
    this.#gewaesser = teile.gewaesser;
    this.#baender = teile.belaege.flatMap((belag) => {
      const bahn = this.#legeBelag(belag);
      return belag.art === 'links' || belag.art === 'rechts' ? [bahn] : [];
    });
    this.#stroemungen = new Stroemungsschau(szene, teile.stroemungen, windfarbe);
    this.#striche = teile.aufwinde.flatMap((saeule) => this.#stelleSaeule(saeule, windfarbe));
  }

  /** Erst nach den Figuren aufrufen: Sie schwimmen hinter der durchscheinenden Wasserfläche. */
  stelleVorneAuf(): void {
    if (this.#gewaesser.length > 0) {
      this.#wasser = new Wasserschau(this.#szene, this.#gewaesser);
    }
  }

  platsche(ort: Punkt, tempo: number): void {
    this.#wasser?.platsche(ort, tempo);
  }

  zeige(sekunden: number, vergangenS: number): void {
    for (const bahn of this.#baender) {
      bahn.tilePositionX = -sekunden * BANDTEMPO * FEINHEIT;
    }
    this.#stroemungen.zeige(sekunden);
    this.#wasser?.zeige(sekunden, vergangenS);
    for (const { bild, saeule, versatz } of this.#striche) {
      const anteil = (sekunden * 0.75 + versatz) % 1;
      bild.y = BODENLINIE - saeule.unten - anteil * (saeule.oben - saeule.unten);
      bild.alpha = Math.sin(anteil * Math.PI) * 0.8;
    }
  }

  /** Der Belag liegt in der Karte ein Stück über dem Boden, gezeichnet wird er in ihm. */
  #legeBelag({ art, flaeche: { links, rechts, oben } }: Belag): Bahn {
    const name = art === 'links' || art === 'rechts' ? TEILBILD.band : TEILBILD[art];
    const bahn = this.#szene.add
      .tileSprite(links, BODENLINIE - oben + BELAGSDICKE, rechts - links, BELAGSTIEFE, name)
      .setOrigin(0)
      .setTileScale(1 / FEINHEIT);
    // Die Pfeile zeigen im Bild nach rechts; das Spiegeln dreht auch die Laufrichtung um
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
