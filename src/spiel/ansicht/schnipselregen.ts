import type Phaser from 'phaser';
import { SCHNIPSEL_JE_STUFE } from '../kern/qualitaet.ts';
import { SCHNIPSEL } from './bilder.ts';

const LEBENSDAUER_MS = 5000;
export const SCHNIPSELFARBEN = [0xd8_43_4e, 0x2f_78_c4, 0xf2_bd_1d, 0x2f_9a_56, 0xe7_7f_a8];

/** Bunte Papierschnipsel, höchstens so viele, wie das Grafikbudget erlaubt. */
export function lasseSchnipselRegnen(
  szene: Phaser.Scene,
  { breite, hoehe, dichte }: { breite: number; hoehe: number; dichte: number },
): Phaser.GameObjects.Particles.ParticleEmitter {
  return szene.add.particles(0, -20, SCHNIPSEL, {
    x: { min: 0, max: breite },
    lifespan: LEBENSDAUER_MS,
    frequency: LEBENSDAUER_MS / (SCHNIPSEL_JE_STUFE[1] * dichte),
    maxAliveParticles: SCHNIPSEL_JE_STUFE[1],
    advance: LEBENSDAUER_MS,
    speedY: { min: hoehe / 7, max: hoehe / 5 },
    speedX: { min: -30, max: 30 },
    rotate: { start: 0, end: 540 },
    scale: { min: 0.35, max: 0.75 },
    tint: SCHNIPSELFARBEN,
  });
}
