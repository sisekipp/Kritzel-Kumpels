import type Phaser from 'phaser';
import { GRUPPENABSTAND } from '../kern/publikum.ts';
import { BODENSCHATTEN, REQUISITEN } from './bilder.ts';
import type { Requisit } from './bilder.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const HINTEN = 56;
const REIHENFOLGE: readonly Requisit[] = ['zaun', 'becher', 'kiste'];

/** Bastelsachen in den Lücken zwischen den Figurengruppen. */
export function stelleKulisseAuf(szene: Phaser.Scene, weltbreite: number, boden: number): void {
  for (let i = 0; (i + 1.5) * GRUPPENABSTAND < weltbreite; i += 1) {
    const name = REIHENFOLGE[i % REIHENFOLGE.length] ?? 'zaun';
    const x = (i + 1.5) * GRUPPENABSTAND;
    const { breite } = REQUISITEN[name];
    szene.add.image(x + 10, boden - HINTEN, BODENSCHATTEN).setDisplaySize(breite * 1.15, 46);
    szene.add
      .image(x, boden - HINTEN + 6, name)
      .setOrigin(0.5, 1)
      .setScale(1 / FEINHEIT);
  }
}
