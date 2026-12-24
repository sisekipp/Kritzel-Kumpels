import type Phaser from 'phaser';
import { findeLebenslage } from '../kern/kulissenleben.ts';
import type { Lebewesen } from '../kern/kulissenleben.ts';
import { tierbild } from './bauteile/tierbilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

/** Schaukelnde hängen am oberen Rand, Springende stehen, alle anderen schweben. */
const URSPRUNG = { zieht: 0.5, steigt: 0.5, springt: 1, schaukelt: 0 } as const;
const FLIEGER = new Set([
  'papagei',
  'schmetterling',
  'moewe',
  'taube',
  'fledermaus',
  'saurier',
  'biene',
  'eule',
  'drache',
]);

/** Unterhalb davon liegt der Boden der Bühne. */
const AB_HIER_WEG = 890;

/** Vögel, Ballons und hüpfende Zuschauer weit hinten, die dem Level Leben einhauchen. */
export class Belebung {
  readonly #alle: readonly { leben: Lebewesen; bild: Phaser.GameObjects.Image }[];

  constructor(szene: Phaser.Scene, leben: readonly Lebewesen[]) {
    this.#alle = leben.map((eines) => ({
      leben: eines,
      bild: szene.add
        .image(0, 0, tierbild(eines.bild))
        .setOrigin(0.5, URSPRUNG[eines.art])
        .setScrollFactor(0),
    }));
  }

  zeige(sekunden: number, kameraX: number, sichtbreite: number): void {
    this.#alle.forEach(({ leben, bild }, nummer) => {
      const lage = findeLebenslage(leben, nummer, { sekunden, kameraX, sichtbreite });
      const mass = leben.mass / FEINHEIT;
      const schlag = FLIEGER.has(leben.bild) ? 0.86 + Math.sin(sekunden * 11 + nummer) * 0.16 : 1;
      bild
        .setPosition(lage.x, lage.y)
        .setRotation(lage.drehung)
        // Hinter dem Boden darf nichts auftauchen, auch nicht in einem Abgrund
        .setAlpha(Math.min(1, Math.max(0, (AB_HIER_WEG - lage.y) / 130)))
        .setScale(mass, mass * schlag);
    });
  }
}
