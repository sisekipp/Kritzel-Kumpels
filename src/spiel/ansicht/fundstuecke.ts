import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level, Levelzustand } from '../kern/level.ts';
import type { Punkt } from '../kern/welt.ts';
import { stelle } from './levelbau.ts';
import { FAEHNCHEN, groesseVon, muellbild, stiftbild } from './levelbilder.ts';
import { RAND } from './papier/pappteile.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';
import { Papierfigur } from './papierfigur.ts';

type Bild = Phaser.GameObjects.Image;

/** Außerhalb dieses Rands um die Kamera wird nichts bewegt. */
const SICHTRAND = 200;

/** Alles im Level, was sich beim Spielen ändert: Stifte, Fähnchen, Müll und versteckte Figuren. */
export class Fundstuecke {
  readonly #szene: Phaser.Scene;
  readonly #stifte = new Map<string, { bild: Bild; ort: Punkt }>();
  readonly #faehnchen = new Map<string, Bild>();
  readonly #muell = new Map<string, Bild>();
  readonly #figuren = new Map<Figurkennung, { figur: Papierfigur; ort: Punkt }>();

  constructor(szene: Phaser.Scene, level: Level, { funde }: Levelzustand) {
    this.#szene = szene;
    for (const { id, ...ort } of level.ruecksetzpunkte) {
      const bild = szene.add.image(ort.x - RAND, BODENLINIE - ort.y + RAND, FAEHNCHEN.aus);
      this.#faehnchen.set(id, bild.setOrigin(0, 1).setScale(1 / FEINHEIT));
    }
    for (const { id, flaeche } of level.hindernisse) {
      this.#muell.set(id, stelle(szene, muellbild(groesseVon(flaeche)), flaeche));
    }
    level.stifte.forEach(({ id, ...ort }, nummer) => {
      const bild = szene.add.image(ort.x, BODENLINIE - ort.y, stiftbild(nummer));
      this.#stifte.set(id, { bild: bild.setScale(1 / FEINHEIT), ort });
    });
    level.verstecke.forEach(({ kennung, ...ort }, nummer) => {
      const figur = new Papierfigur(szene, kennung, nummer);
      if (funde.has(kennung)) {
        figur.verblasse();
      }
      this.#figuren.set(kennung, { figur, ort });
    });
  }

  /** Lässt sichtbare Stifte schaukeln und versteckte Figuren atmen. */
  zeige(sicht: Phaser.Geom.Rectangle, sekunden: number, vergangenS: number): void {
    const imBild = (x: number) => x > sicht.left - SICHTRAND && x < sicht.right + SICHTRAND;
    for (const { bild, ort } of this.#stifte.values()) {
      bild.visible = imBild(ort.x);
      if (bild.visible) {
        bild.y = BODENLINIE - ort.y + Math.sin(sekunden * 3 + ort.x / 90) * 6;
        bild.rotation = Math.sin(sekunden * 2 + ort.x / 70) * 0.12;
      }
    }
    for (const { figur, ort } of this.#figuren.values()) {
      const sichtbar = imBild(ort.x);
      figur.setzeSichtbar(sichtbar);
      if (sichtbar) {
        const stehend = { ...ort, blick: 1, amBoden: true, einsatz: false } as const;
        figur.zeige(stehend, { boden: BODENLINIE, flaeche: ort.y }, vergangenS);
      }
    }
  }

  nimmStift(id: string): Punkt | undefined {
    const stift = this.#stifte.get(id);
    this.#stifte.delete(id);
    if (stift !== undefined) {
      this.#lasseVerschwinden(stift.bild, { y: stift.bild.y - 90, scale: 1.1, duration: 260 });
    }
    return stift?.ort;
  }

  nimmFigur(kennung: Figurkennung): Punkt | undefined {
    const fund = this.#figuren.get(kennung);
    fund?.figur.verblasse();
    return fund?.ort;
  }

  raeume(id: string): void {
    const haufen = this.#muell.get(id);
    this.#muell.delete(id);
    if (haufen !== undefined) {
      this.#lasseVerschwinden(haufen, { x: haufen.x - 60, scale: 0.05, angle: -40, duration: 420 });
    }
  }

  hisse(id: string): void {
    this.#faehnchen.get(id)?.setTexture(FAEHNCHEN.an);
  }

  #lasseVerschwinden(bild: Bild, ziel: Record<string, number>): void {
    this.#szene.tweens.add({
      targets: bild,
      ...ziel,
      alpha: 0,
      onComplete: () => bild.destroy(),
    });
  }
}
