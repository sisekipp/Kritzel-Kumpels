import type Phaser from 'phaser';
import { istReise, ortDesGriffs } from '../../kern/bauteile/griffe.ts';
import type { Reise } from '../../kern/bauteile/neuteile.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { ROHRKACHEL } from '../papier/reiseteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { NEUBILD } from './neubilder.ts';

const MASS = 1 / FEINHEIT;
/** Mitte der Röhre über den Füßen; darin sind alle klein zusammengerollt. */
const ROHRMITTE = 72;
/** So weit unter dem Griff liegt die Mitte der Blase: dort, wo der Bauch der Figur ist. */
const BLASENBAUCH = 72;
const PLATZEN_S = 0.22;
const NACHWACHSEN_S = 1.1;

/** Woran sich die Spielfigur gerade festhält und seit wie vielen Schritten. */
export interface Gast {
  readonly griff: string;
  readonly griffzeit: number;
}

interface Schwebendes {
  readonly reise: Reise;
  readonly bild: Phaser.GameObjects.Image;
  besetzt: boolean;
  freiSeit: number;
}

interface Zustand {
  readonly mass: number;
  readonly deckt: number;
}

/** Platzt nach der Reise und wächst danach an ihrem Platz nach. */
function findeZustand(seit: number): Zustand & { readonly amPlatz: boolean } {
  if (seit < PLATZEN_S) {
    const anteil = seit / PLATZEN_S;
    return { mass: 1 + anteil * 0.35, deckt: 1 - anteil, amPlatz: false };
  }
  const anteil = Math.min(1, Math.max(0, (seit - PLATZEN_S) / NACHWACHSEN_S));
  return { mass: 0.2 + 0.8 * anteil, deckt: anteil, amPlatz: true };
}

/** Seifenblasen, Pusteblumen und Glasröhren. */
export class Reiseschau {
  readonly #szene: Phaser.Scene;
  readonly #rohre: readonly Reise[];
  readonly #luftige: readonly Reise[];
  #schwebende: readonly Schwebendes[] = [];

  constructor(szene: Phaser.Scene, { griffe }: Bauteile) {
    this.#szene = szene;
    const reisen = griffe.filter(istReise);
    this.#rohre = reisen.filter(({ art }) => art === 'rohr');
    this.#luftige = reisen.filter(({ art }) => art === 'blase' || art === 'pusteblume');
    this.#rohre.forEach((rohr) => this.#legeRohr(rohr, NEUBILD.rohrwand));
  }

  /** Glas und Seifenhaut liegen vor der Figur. */
  stelleVorneAuf(): void {
    for (const rohr of this.#rohre) {
      this.#legeRohr(rohr, NEUBILD.rohrglanz);
      const winkel = -Math.atan2(rohr.weg.y, rohr.weg.x);
      for (const anteil of [0, 1]) {
        const x = rohr.ort.x + rohr.weg.x * anteil;
        const y = BODENLINIE - rohr.ort.y - rohr.weg.y * anteil - ROHRMITTE;
        this.#szene.add.image(x, y, NEUBILD.rohrmund).setScale(MASS).setRotation(winkel);
      }
    }
    this.#schwebende = this.#luftige.map((reise) => {
      const istBlase = reise.art === 'blase';
      const bild = this.#szene.add
        .image(0, 0, istBlase ? NEUBILD.blase : NEUBILD.pusteblume)
        .setOrigin(0.5, istBlase ? 0.5 : 0.97);
      return { reise, bild, besetzt: false, freiSeit: -Infinity };
    });
  }

  zeige({ griff, griffzeit }: Gast, sekunden: number): void {
    for (const eines of this.#schwebende) {
      const { reise, bild } = eines;
      const besetzt = reise.id === griff;
      if (eines.besetzt && !besetzt) {
        eines.freiSeit = sekunden;
      }
      eines.besetzt = besetzt;
      const wiegt = Math.sin(sekunden * 1.7 + reise.ort.x);
      if (besetzt) {
        this.#setze(eines, ortDesGriffs(reise, 0, griffzeit), { mass: 1, deckt: 1 });
      } else {
        const zustand = findeZustand(sekunden - eines.freiSeit);
        const { x, y } = reise.ort;
        if (zustand.amPlatz) {
          this.#setze(eines, { x, y: y + wiegt * 9 }, zustand);
        } else {
          bild.setScale(MASS * zustand.mass).setAlpha(zustand.deckt);
        }
      }
      bild.setRotation(wiegt * (reise.art === 'blase' ? 0.12 : 0.1));
    }
  }

  #setze(
    { reise, bild }: Schwebendes,
    { x, y }: { x: number; y: number },
    { mass, deckt }: Zustand,
  ): void {
    const tiefer = reise.art === 'blase' ? BLASENBAUCH : 0;
    bild
      .setPosition(x, BODENLINIE - y + tiefer)
      .setScale(MASS * mass)
      .setAlpha(deckt);
  }

  #legeRohr({ ort, weg }: Reise, name: string): void {
    this.#szene.add
      .tileSprite(
        ort.x,
        BODENLINIE - ort.y - ROHRMITTE,
        Math.hypot(weg.x, weg.y),
        ROHRKACHEL.hoehe,
        name,
      )
      .setOrigin(0, 0.5)
      .setTileScale(MASS)
      .setRotation(-Math.atan2(weg.y, weg.x));
  }
}
