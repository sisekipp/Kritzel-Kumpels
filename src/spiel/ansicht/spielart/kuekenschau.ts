import type Phaser from 'phaser';
import type { Auftritt } from '../../kern/antrieb.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { Kuekenreihe } from '../../kern/kuekenreihe.ts';
import type { Punkt } from '../../kern/welt.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { SPIELARTBILD } from './spielartbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** Noch leere Plätze im Nest sind nur als Schatten zu sehen. */
const SCHATTEN = 0x4a_40_58;
const NESTHOEHE = 230;
const NESTABSTAND = 170;
const PLATZBREITE = 68;

/** Verlaufene Küken, ihr Gänsemarsch und das Nest am Gatter, das zeigt, wie viele noch fehlen. */
export class Kuekenschau {
  readonly #szene: Phaser.Scene;
  readonly #reihe = new Kuekenreihe();
  readonly #kueken = new Map<string, { bild: Bild; ort: Punkt }>();
  readonly #plaetze = new Map<string, Bild>();

  constructor(szene: Phaser.Scene, teile: Pick<Bauteile, 'kueken' | 'tore'>) {
    this.#szene = szene;
    for (const { gruppe, flaeche } of teile.tore) {
      const nest = teile.kueken.filter((kueken) => kueken.gruppe === gruppe);
      if (nest.length > 0) {
        this.#baueNest(
          flaeche.links - NESTABSTAND,
          nest.map(({ id }) => id),
        );
      }
    }
    for (const { id, x, y } of teile.kueken) {
      this.#kueken.set(id, { bild: this.#setze({ x, y }), ort: { x, y } });
    }
  }

  nimm(id: string): Punkt | undefined {
    const kueken = this.#kueken.get(id);
    if (kueken !== undefined) {
      this.#reihe.schliesseAn(id, kueken.ort);
      this.#plaetze.get(id)?.clearTint().setAlpha(1);
    }
    return kueken?.ort;
  }

  schreite(vorne: Auftritt, bodenUnter: (ort: Punkt) => number): void {
    this.#reihe.schreite(vorne, bodenUnter);
  }

  verbirg(): void {
    for (const { id } of this.#reihe.reihe) {
      this.#kueken.get(id)?.bild.setVisible(false);
    }
  }

  /** Wer noch wartet, hüpft auf der Stelle, damit man ihn von weitem sieht. */
  zeige(sekunden: number): void {
    for (const { bild, ort } of this.#kueken.values()) {
      const hub = Math.abs(Math.sin(sekunden * 5 + ort.x)) * 16;
      bild.setPosition(ort.x, BODENLINIE - ort.y - hub);
      bild.setFlipX(Math.sin(sekunden * 0.9 + ort.x) < 0);
    }
    for (const { id, x, y, blick, laeuft } of this.#reihe.reihe) {
      const hub = laeuft ? Math.abs(Math.sin(sekunden * 14 + Number(id))) * 12 : 0;
      this.#kueken
        .get(id)
        ?.bild.setPosition(x, BODENLINIE - y - hub)
        .setFlipX(blick === -1);
    }
  }

  #setze({ x, y }: Punkt): Bild {
    return this.#szene.add
      .image(x, BODENLINIE - y, SPIELARTBILD.kueken)
      .setOrigin(0.5, 0.94)
      .setScale(MASS);
  }

  #baueNest(x: number, ids: readonly string[]): void {
    const y = NESTHOEHE;
    ids.forEach((id, i) => {
      const quer = x + (i - (ids.length - 1) / 2) * PLATZBREITE;
      this.#plaetze.set(id, this.#setze({ x: quer, y }).setTint(SCHATTEN).setAlpha(0.55));
    });
    this.#szene.add
      .image(x, BODENLINIE - y, SPIELARTBILD.nest)
      .setOrigin(0.5, 0.66)
      .setScale(MASS);
  }
}
