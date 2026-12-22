import Phaser from 'phaser';
import { FIGURENBOGEN, SCHNIPSEL } from './bilder.ts';

const ANZAHL = 150;
const LEBENSDAUER_MS = 5000;
const FARBEN = [0xd8_43_4e, 0x2f_78_c4, 0xf2_bd_1d, 0x2f_9a_56, 0xe7_7f_a8];

/** Bunte Papierschnipsel in der Höchstzahl aus dem Grafikbudget. */
export function lasseSchnipselRegnen(szene: Phaser.Scene, weltbreite: number, hoehe: number): void {
  szene.add.particles(0, -20, FIGURENBOGEN, {
    frame: SCHNIPSEL,
    x: { min: 0, max: weltbreite },
    lifespan: LEBENSDAUER_MS,
    frequency: LEBENSDAUER_MS / ANZAHL,
    maxAliveParticles: ANZAHL,
    advance: LEBENSDAUER_MS,
    speedY: { min: hoehe / 7, max: hoehe / 5 },
    speedX: { min: -30, max: 30 },
    rotate: { start: 0, end: 540 },
    scale: { min: 0.35, max: 0.75 },
    tint: FARBEN,
  });
}
