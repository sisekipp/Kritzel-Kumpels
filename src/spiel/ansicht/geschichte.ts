import Phaser from 'phaser';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import type { Anhalter } from './anhalter.ts';
import { HINTERGRUND } from './bilder.ts';
import { Buehne } from './buehne.ts';
import { FIGURENBOGEN } from './figurenbogen.ts';
import type { Klangquelle } from './geraeusch.ts';
import { kaertchenmass, platzAufKaertchen } from './heimkehr.ts';
import { KAERTCHENBILD, WINDSTRICH } from './levelbilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { meldeBereit } from './testspuren.ts';

const WIND_MS = 2200;
const ENDE_MS = 7600;

interface Erzaehlung {
  readonly level: Level;
  readonly klang: Klangquelle;
  readonly anhalter: Anhalter;
}

/** Erzählt ohne Worte: Ein Windstoß pustet die Figuren vom Kärtchen, die mit der Mütze bleibt da. */
export class Geschichte extends Phaser.Scene {
  readonly #erzaehlung: Erzaehlung;
  #kaertchen: Phaser.GameObjects.Image | undefined;
  #mitte = 0;

  constructor(erzaehlung: Erzaehlung) {
    super('geschichte');
    this.#erzaehlung = erzaehlung;
  }

  create(): void {
    const { level, klang, anhalter } = this.#erzaehlung;
    const buehne = new Buehne(this, level.welt.breite, HINTERGRUND);
    this.#mitte = buehne.sichtbreite / 2;
    this.#kaertchen = this.add
      .image(this.#mitte, BODENLINIE, KAERTCHENBILD)
      .setOrigin(0.5, 1)
      .setScale(1 / FEINHEIT);
    level.verstecke.forEach(({ kennung }, i) => {
      this.#pusteWeg(this.#klebeAuf(kennung, i + 1), i);
    });
    this.#springeAb(this.#klebeAuf(STARTFIGUR, 0));
    buehne.stelleVorneAuf(2);
    this.#lasseWindWehen(buehne.sichtbreite);
    this.time.delayedCall(WIND_MS - 500, () => klang.spiele('wind'));
    this.time.delayedCall(ENDE_MS, () => this.#beginneLevel());
    this.#hoereAufUeberspringen();
    meldeBereit('geschichte');
    anhalter.begleite(this);
  }

  #klebeAuf(kennung: Parameters<typeof kaertchenmass>[0], nummer: number) {
    const platz = platzAufKaertchen(nummer);
    return this.add
      .image(this.#mitte + platz.x, BODENLINIE + platz.y, FIGURENBOGEN, kennung)
      .setScale(kaertchenmass(kennung, platz.hoehe));
  }

  #pusteWeg(bild: Phaser.GameObjects.Image, nummer: number): void {
    this.tweens.add({ targets: bild, rotation: 0.07, yoyo: true, repeat: 5, duration: 180 });
    this.tweens.add({
      targets: bild,
      x: this.#mitte * 2 + 400,
      y: 120 + ((nummer * 137) % 420),
      rotation: 9 + (nummer % 3) * 3,
      scale: bild.scale * 1.5,
      delay: WIND_MS + nummer * 210,
      duration: 1700,
      ease: 'Quad.easeIn',
    });
  }

  /** Die Startfigur fällt vom Kärtchen, landet und schaut den anderen nach. */
  #springeAb(bild: Phaser.GameObjects.Image): void {
    const groesse = 1 / FEINHEIT;
    const boden = BODENLINIE - (bild.height * groesse) / 2 + 5;
    this.tweens.chain({
      targets: bild,
      tweens: [
        { rotation: -0.25, duration: 300, delay: WIND_MS + 1500, yoyo: true, repeat: 1 },
        {
          x: this.#mitte - 330,
          y: boden,
          scale: groesse,
          rotation: 0,
          duration: 700,
          ease: 'Bounce.easeOut',
        },
        { y: boden - 60, duration: 200, yoyo: true, repeat: 2, ease: 'Quad.easeOut' },
      ],
    });
    this.tweens.add({
      targets: this.#kaertchen,
      rotation: 0.05,
      delay: WIND_MS - 300,
      duration: 240,
      yoyo: true,
      repeat: 6,
    });
  }

  #lasseWindWehen(sichtbreite: number): void {
    for (let i = 0; i < 7; i += 1) {
      const strich = this.add
        .image(-400, 210 + ((i * 173) % 560), WINDSTRICH)
        .setScale(1 / FEINHEIT);
      this.tweens.add({
        targets: strich,
        x: sichtbreite + 400,
        delay: WIND_MS - 400 + i * 260,
        duration: 1100,
        ease: 'Sine.easeInOut',
      });
    }
  }

  #hoereAufUeberspringen(): void {
    const ueberspringe = () => {
      if (!this.#erzaehlung.anhalter.haelt) {
        this.#beginneLevel();
      }
    };
    addEventListener('pointerdown', ueberspringe);
    addEventListener('keydown', ueberspringe);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      removeEventListener('pointerdown', ueberspringe);
      removeEventListener('keydown', ueberspringe);
    });
  }

  #beginneLevel(): void {
    this.scene.start('level');
  }
}
