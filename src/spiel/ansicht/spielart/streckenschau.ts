import type Phaser from 'phaser';
import type { Auftritt } from '../../kern/antrieb.ts';
import { findeStrecke } from '../../kern/bauteile/strecken.ts';
import type { Streckenart, Wunderstrecke } from '../../kern/bauteile/strecken.ts';
import { figurdaten } from '../../kern/figurendaten.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { WINDSTRICH } from '../levelbilder.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { SPIELARTBILD, tafelbild } from './spielartbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** So hoch über dem Boden hängen die Tafeln, unerreichbar für jeden Sprung. */
const TAFELHOEHE = 690;
const FADENFARBE = 0xff_fa_f0;
const STRICHE = 7;
/** Über diese Breite ziehen die Striche an der sausenden Figur vorbei. */
const STRICHWEG = 1500;

interface Tafel {
  readonly bild: Bild;
  readonly faden: Phaser.GameObjects.Rectangle;
}

/** Zeigt, wo andere Regeln gelten: Tafeln an Fäden, Flügel am Rücken und Fahrtwind. */
export class Streckenschau {
  readonly #szene: Phaser.Scene;
  readonly #strecken: readonly Wunderstrecke[];
  readonly #tafeln: readonly Tafel[];
  readonly #fluegel: readonly Bild[];
  readonly #striche: readonly Bild[];
  #wind = 0;
  #schlag = 0;

  /** Vor den Figuren anlegen, damit die Flügel hinter dem Rücken stecken. */
  constructor(szene: Phaser.Scene, strecken: readonly Wunderstrecke[]) {
    this.#szene = szene;
    this.#strecken = strecken;
    const gibt = (gesucht: Streckenart) => strecken.some(({ art }) => art === gesucht);
    this.#tafeln = strecken.flatMap(({ art, flaeche: { links, rechts } }) => [
      this.#haenge(tafelbild(art), links),
      this.#haenge(tafelbild('ende'), rechts),
    ]);
    this.#striche = Array.from({ length: gibt('sausen') ? STRICHE : 0 }, () =>
      szene.add.image(0, 0, WINDSTRICH).setScale(-1.1 * MASS, 0.6 * MASS),
    );
    this.#fluegel = (gibt('fliegen') ? [1, -1] : []).map((seite) =>
      szene.add
        .image(0, 0, SPIELARTBILD.fluegel)
        .setOrigin(seite === 1 ? 0.06 : 0.94, 0.84)
        .setFlipX(seite === -1)
        .setScale(MASS)
        .setVisible(false),
    );
  }

  zeige(figur: Auftritt, sekunden: number, vergangenS: number): void {
    const art = figur.sichtbar ? findeStrecke(this.#strecken, figur.x)?.art : undefined;
    for (const { bild, faden } of this.#tafeln) {
      const winkel = Math.sin(sekunden * 1.1 + bild.x) * 0.05;
      bild.setRotation(winkel);
      faden.setRotation(winkel * 0.4);
    }
    this.#wind = Math.min(1, Math.max(0, this.#wind + (art === 'sausen' ? 3 : -3) * vergangenS));
    this.#zeigeWind(figur, sekunden);
    this.#zeigeFluegel(figur, art === 'fliegen', vergangenS);
  }

  #zeigeWind({ x }: Auftritt, sekunden: number): void {
    for (const [i, strich] of this.#striche.entries()) {
      const anteil = (sekunden * 1.4 + i * 0.618) % 1;
      strich
        .setPosition(x + STRICHWEG * (0.5 - anteil), BODENLINIE - 90 - ((i * 97) % 520))
        .setAlpha(Math.sin(anteil * Math.PI) * 0.7 * this.#wind);
    }
  }

  /** In der Luft schlagen die Flügel schnell, am Boden hängen sie herab. */
  #zeigeFluegel(figur: Auftritt, sichtbar: boolean, vergangenS: number): void {
    this.#schlag += vergangenS * (figur.amBoden ? 3 : 15);
    const { hoehe } = figurdaten(figur.kennung);
    const winkel = figur.amBoden ? 0.55 : Math.sin(this.#schlag) * 0.5;
    for (const [i, fluegel] of this.#fluegel.entries()) {
      const seite = i === 0 ? 1 : -1;
      fluegel
        .setVisible(sichtbar)
        .setPosition(figur.x + seite * 12, BODENLINIE - figur.y - hoehe * 0.5)
        .setRotation(seite * winkel);
    }
  }

  #haenge(name: string, x: number): Tafel {
    const y = BODENLINIE - TAFELHOEHE;
    return {
      faden: this.#szene.add.rectangle(x, 0, 4, y, FADENFARBE).setOrigin(0.5, 0),
      bild: this.#szene.add.image(x, y, name).setScale(MASS),
    };
  }
}
