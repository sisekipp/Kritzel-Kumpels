import type Phaser from 'phaser';
import { jubelhoehe } from '../kern/publikum.ts';
import type { Platz } from '../kern/publikum.ts';
import { figurNummer, traegtSchrift } from './figurenbogen.ts';
import { Papierfigur } from './papierfigur.ts';

const RAND = 260;

/** Alle Figuren am Wegrand. Was die Kamera nicht zeigt, wird weder verbogen noch gezeichnet. */
export class Publikum {
  readonly #figuren: readonly {
    readonly figur: Papierfigur;
    readonly platz: Platz;
    readonly geradeaus: boolean;
  }[];

  /** Die Figuren ab Nummer `erste` nehmen der Reihe nach die Plätze ein. */
  constructor(szene: Phaser.Scene, plaetze: readonly Platz[], erste: number) {
    this.#figuren = plaetze.map((platz, i) => ({
      figur: new Papierfigur(szene, figurNummer(erste + i), i),
      platz,
      geradeaus: traegtSchrift(figurNummer(erste + i)),
    }));
  }

  zeige(
    { spieler, boden, sicht }: { spieler: number; boden: number; sicht: Phaser.Geom.Rectangle },
    sekunden: number,
    vergangenS: number,
  ): void {
    this.#figuren.forEach(({ figur, platz: { x, dahinter }, geradeaus }, nummer) => {
      const sichtbar = x > sicht.left - RAND && x < sicht.right + RAND;
      figur.setzeSichtbar(sichtbar);
      if (sichtbar) {
        const y = jubelhoehe(x - spieler, sekunden, nummer);
        const blick = spieler < x && !geradeaus ? -1 : 1;
        const stehend = { x, y, blick, amBoden: y === 0, einsatz: false } as const;
        figur.zeige(stehend, { boden: boden - dahinter }, vergangenS);
      }
    });
  }
}
