import type Phaser from 'phaser';
import type { Hindernis } from '../../kern/faehigkeiten/hindernisse.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import type { Punkt } from '../../kern/welt.ts';
import { stelle } from '../levelbau.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { brueckenbild, HINDERNISBILD, hindernisbild } from './hindernisbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** Abstände der Flammen, aus denen ein Feuer besteht. */
const FLAMMENWEITE = 58;
const FLAMMENHOEHE = 104;
const SCHNARCHTAKT_S = 2.6;

interface Aufbau {
  readonly hindernis: Hindernis;
  readonly bilder: readonly Bild[];
  readonly zeige: (sekunden: number) => void;
}

/** Müll, Feuer, Schlafriesen und Bauplätze samt der Art, wie sie verschwinden. */
export class Hindernisschau {
  readonly #szene: Phaser.Scene;
  readonly #aufbauten = new Map<string, Aufbau>();

  constructor(szene: Phaser.Scene, hindernisse: readonly Hindernis[]) {
    this.#szene = szene;
    for (const hindernis of hindernisse) {
      this.#aufbauten.set(hindernis.id, this.#baueAuf(hindernis));
    }
  }

  zeige(sekunden: number): void {
    for (const { zeige } of this.#aufbauten.values()) {
      zeige(sekunden);
    }
  }

  /** Lässt das Hindernis verschwinden und sagt, wo es war. */
  beseitige(id: string): Punkt | undefined {
    const aufbau = this.#aufbauten.get(id);
    this.#aufbauten.delete(id);
    if (aufbau === undefined) {
      return undefined;
    }
    const { hindernis, bilder } = aufbau;
    this.#verabschiede(hindernis, bilder);
    const { links, rechts, unten, oben } = hindernis.flaeche;
    return { x: (links + rechts) / 2, y: (unten + oben) / 2 };
  }

  #baueAuf(hindernis: Hindernis): Aufbau {
    switch (hindernis.art) {
      case 'feuer':
        return this.#entfache(hindernis);
      case 'schlaefer':
        return this.#legeSchlafen(hindernis);
      default: {
        const bild = stelle(this.#szene, hindernisbild(hindernis), hindernis.flaeche);
        const blinkt = hindernis.art === 'bauplatz';
        const zeige = (sekunden: number) =>
          void bild.setAlpha(blinkt ? 0.7 + Math.sin(sekunden * 3) * 0.25 : 1);
        return { hindernis, bilder: [bild], zeige };
      }
    }
  }

  #entfache(hindernis: Hindernis): Aufbau {
    const { links, rechts, unten, oben } = hindernis.flaeche;
    const spalten = Math.max(1, Math.round((rechts - links) / FLAMMENWEITE));
    const reihen = Math.max(1, Math.round((oben - unten) / FLAMMENHOEHE));
    // Oben zuerst, damit die unteren Flammen davor stehen
    const bilder = Array.from({ length: reihen * spalten }, (_, i) => {
      const [spalte, reihe] = [i % spalten, reihen - 1 - Math.floor(i / spalten)];
      const versetzt = (reihe % 2) * 0.3 + 0.35;
      const x = links + ((spalte + versetzt) / spalten) * (rechts - links);
      const y = BODENLINIE - unten - (reihe / reihen) * (oben - unten) + 6;
      return this.#szene.add.image(x, y, HINDERNISBILD.flamme).setOrigin(0.5, 0.97);
    });
    const zeige = (sekunden: number) =>
      bilder.forEach((bild, i) => {
        const flackern =
          Math.sin(sekunden * 9 + i * 2.1) * 0.14 + Math.sin(sekunden * 23 + i) * 0.05;
        bild
          .setScale(MASS * (1 - flackern * 0.5), MASS * (1 + flackern))
          .setRotation(Math.sin(sekunden * 5 + i * 1.3) * 0.1);
      });
    return { hindernis, bilder, zeige };
  }

  #legeSchlafen(hindernis: Hindernis): Aufbau {
    const { links, rechts, unten, oben } = hindernis.flaeche;
    const riese = this.#szene.add
      .image((links + rechts) / 2, BODENLINIE - unten + 16, hindernisbild(hindernis))
      .setOrigin(0.5, 1);
    const schnarcher = [0, 0.5].map((versatz) => ({
      bild: this.#szene.add.image(0, 0, HINDERNISBILD.schnarcher),
      versatz,
    }));
    const zeige = (sekunden: number) => {
      const atem = Math.sin((sekunden / SCHNARCHTAKT_S) * 2 * Math.PI);
      riese.setScale(MASS * (1 - atem * 0.012), MASS * (1 + atem * 0.024));
      for (const { bild, versatz } of schnarcher) {
        const anteil = (sekunden / SCHNARCHTAKT_S + versatz) % 1;
        bild
          .setPosition(links + 40 - anteil * 70, BODENLINIE - oben + 60 - anteil * 170)
          .setScale(MASS * (0.5 + anteil))
          .setRotation(Math.sin(anteil * 7) * 0.3)
          .setAlpha(Math.sin(anteil * Math.PI));
      }
    };
    return { hindernis, bilder: [riese, ...schnarcher.map(({ bild }) => bild)], zeige };
  }

  #verabschiede(hindernis: Hindernis, bilder: readonly Bild[]): void {
    if (hindernis.art === 'bauplatz') {
      const bruecke = stelle(this.#szene, brueckenbild(hindernis), hindernis.flaeche);
      const { y } = bruecke;
      bruecke.setY(y - 260).setDepth(bilder[0]?.depth ?? 0);
      this.#szene.tweens.add({ targets: bruecke, y, duration: 620, ease: 'Bounce.easeOut' });
    }
    bilder.forEach((bild, i) => {
      this.#szene.tweens.add({
        targets: bild,
        ...this.#abgang(hindernis, bild),
        delay: hindernis.art === 'feuer' ? i * 28 : 0,
        alpha: 0,
        onComplete: () => bild.destroy(),
      });
    });
  }

  /** Müll fliegt in den Sack, Feuer geht aus, der Riese macht einen Satz zur Seite. */
  #abgang({ art }: Hindernis, { x, y, scaleX }: Bild): Record<string, number | string> {
    switch (art) {
      case 'muell':
        return { x: x - 60, scale: 0.05, angle: -40, duration: 420 };
      case 'feuer':
        return { scaleX: scaleX * 0.4, scaleY: 0.02, duration: 300 };
      case 'schlaefer':
        return { y: y - 420, x: x + 90, angle: 16, duration: 900, ease: 'Quad.easeOut' };
      default:
        return { duration: 200 };
    }
  }
}
