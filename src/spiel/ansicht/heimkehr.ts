import type Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { BODENLINIE } from '../kern/karte.ts';
import { FIGURENBOGEN, figurhoehe } from './figurenbogen.ts';
import { KAERTCHEN } from './papier/kaertchen.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const SPALTEN = 3;
const REIHEN = 3;
const PLATZHOEHE = 128;
const FLUGDAUER_MS = 650;
const ABSTAND_MS = 260;

/** Wohin eine Figur auf dem Kärtchen gehört, gemessen von der Mitte seiner Unterkante. */
export function platzAufKaertchen(nummer: number): { x: number; y: number; hoehe: number } {
  const spalte = nummer % SPALTEN;
  const reihe = Math.floor(nummer / SPALTEN) % REIHEN;
  return {
    x: ((spalte + 0.5) / SPALTEN - 0.5) * (KAERTCHEN.breite - 60),
    y: -KAERTCHEN.hoehe + 155 + reihe * (PLATZHOEHE + 8),
    hoehe: PLATZHOEHE - 12,
  };
}

export const kaertchenmass = (kennung: Figurkennung, hoehe: number) =>
  hoehe / figurhoehe(kennung) / FEINHEIT;

/** Lässt alle gefundenen Figuren nacheinander aufs Kärtchen fliegen. Ergebnis ist die Dauer in ms. */
export function stelleAufsKaertchen(
  szene: Phaser.Scene,
  { level, spieler, zustand }: Durchgang,
): number {
  const funde = level.verstecke.map(({ kennung }) => kennung).filter((k) => zustand.funde.has(k));
  const { x, y } = spieler.auftritt;
  [STARTFIGUR, ...funde].forEach((kennung, nummer) => {
    const platz = platzAufKaertchen(nummer);
    const mass = kaertchenmass(kennung, platz.hoehe);
    const bild = szene.add
      .image(x, BODENLINIE - y - 90, FIGURENBOGEN, kennung)
      .setScale(0.05)
      .setDepth(1);
    szene.tweens.add({
      targets: bild,
      x: level.ziel.x + platz.x,
      y: BODENLINIE - level.ziel.y - 24 + platz.y,
      scale: mass,
      rotation: (nummer % 2 === 0 ? 1 : -1) * 0.06,
      delay: nummer * ABSTAND_MS,
      duration: FLUGDAUER_MS,
      ease: 'Back.easeOut',
    });
  });
  return funde.length * ABSTAND_MS + FLUGDAUER_MS;
}
