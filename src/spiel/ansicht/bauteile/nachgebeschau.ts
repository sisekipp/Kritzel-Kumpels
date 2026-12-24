import type Phaser from 'phaser';
import { kippwinkel } from '../../kern/bauteile/lagen.ts';
import type { Lagen } from '../../kern/bauteile/lagen.ts';
import type { Klangtaste, Sinkbrett, Wippe } from '../../kern/bauteile/neuteile.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { stelle } from '../levelbau.ts';
import { NOTENBILD } from '../levelbilder.ts';
import { RAND } from '../papier/pappteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { bockbild, sinkbild, tastenbild, wippbild } from './neubilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
const TASTENHUB = 9;
const KLINGT_S = 0.4;
const NOTENFARBEN = [0xff_6a_78, 0xff_c2_4a, 0x8f_e0_6e, 0x5c_c4_f0, 0xb8_90_f0];

/** Wippen, sinkende Bretter und Klaviertasten: alles, was unter den Füßen nachgibt. */
export class Nachgebeschau {
  readonly #szene: Phaser.Scene;
  readonly #wippen: readonly { wippe: Wippe; bild: Bild }[];
  readonly #sinkbretter: readonly { brett: Sinkbrett; bild: Bild }[];
  readonly #tasten: readonly { taste: Klangtaste; bild: Bild }[];
  readonly #angeschlagen = new Map<string, number>();

  constructor(szene: Phaser.Scene, { wippen, sinkbretter, klangtasten }: Bauteile) {
    this.#szene = szene;
    this.#wippen = wippen.map((wippe) => ({ wippe, bild: this.#baueWippe(wippe) }));
    this.#sinkbretter = sinkbretter.map((brett) => ({
      brett,
      bild: stelle(szene, sinkbild(brett.rechts - brett.links), brett),
    }));
    this.#tasten = klangtasten.map((taste) => ({
      taste,
      bild: stelle(szene, tastenbild(taste.rechts - taste.links, taste.ton), taste),
    }));
  }

  zeige(lagen: Lagen, sekunden: number): void {
    for (const { wippe, bild } of this.#wippen) {
      const winkel = kippwinkel(lagen.get(wippe.id) ?? 0);
      // Schräg wäre das Brett kürzer als die Linie, auf der man steht
      bild.setRotation(winkel).setScale(MASS / Math.cos(winkel), MASS);
    }
    for (const { brett, bild } of this.#sinkbretter) {
      const wiegt = Math.sin(sekunden * 1.8 + brett.links) * 1.5;
      bild.y = BODENLINIE - brett.oben - RAND + (lagen.get(brett.id) ?? 0) + wiegt;
    }
    this.#zeigeTasten(sekunden);
  }

  #zeigeTasten(sekunden: number): void {
    for (const { taste, bild } of this.#tasten) {
      const seit = sekunden - (this.#angeschlagen.get(taste.id) ?? -Infinity);
      const druck = seit < KLINGT_S ? Math.sin((seit / KLINGT_S) * Math.PI) : 0;
      bild.y = BODENLINIE - taste.oben - RAND + druck * TASTENHUB;
      bild.setTint(druck > 0 ? 0xff_f4_c0 : 0xff_ff_ff);
    }
  }

  schlageAn(id: string, sekunden: number): void {
    const taste = this.#tasten.find((eine) => eine.taste.id === id)?.taste;
    if (taste === undefined) {
      return;
    }
    this.#angeschlagen.set(id, sekunden);
    const note = this.#szene.add
      .image((taste.links + taste.rechts) / 2, BODENLINIE - taste.oben - 30, NOTENBILD)
      .setScale(MASS)
      .setTint(NOTENFARBEN[taste.ton % NOTENFARBEN.length] ?? 0xff_ff_ff);
    this.#szene.tweens.add({
      targets: note,
      y: note.y - 190,
      x: note.x + (taste.ton % 2 === 0 ? 34 : -34),
      rotation: 0.4,
      alpha: 0,
      duration: 1100,
      ease: 'Quad.easeOut',
      onComplete: () => note.destroy(),
    });
  }

  #baueWippe({ drehpunkt, breite }: Wippe): Bild {
    const { x, y } = drehpunkt;
    this.#szene.add
      .image(x, BODENLINIE + RAND + 4, bockbild(y))
      .setOrigin(0.5, 1)
      .setScale(MASS);
    const bild = this.#szene.add.image(x, BODENLINIE - y, wippbild(breite));
    // Gedreht wird um die Oberkante, auf der die Figur steht
    return bild.setOrigin(0.5, (RAND * FEINHEIT) / bild.height).setScale(MASS);
  }
}
