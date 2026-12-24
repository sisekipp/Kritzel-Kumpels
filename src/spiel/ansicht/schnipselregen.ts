import type Phaser from 'phaser';
import { SCHNIPSEL_JE_STUFE } from '../kern/qualitaet.ts';
import type { Wetter } from './papier/welten/weltbild.ts';

const LEBENSDAUER_MS = 5000;
export const SCHNIPSELFARBEN = [0xd8_43_4e, 0x2f_78_c4, 0xf2_bd_1d, 0x2f_9a_56, 0xe7_7f_a8];

/** Bunte Papierschnipsel wie auf der Belastungsszene. */
export const KONFETTI: Wetter = {
  bild: 'schnipsel',
  farben: SCHNIPSELFARBEN,
  groesse: 1,
  fall: 1,
  dichte: 1,
};

/** Was durch die Luft fliegt, höchstens so viel, wie das Grafikbudget erlaubt. */
export function lasseSchnipselRegnen(
  szene: Phaser.Scene,
  { breite, hoehe, wetter }: { breite: number; hoehe: number; wetter: Wetter },
): Phaser.GameObjects.Particles.ParticleEmitter {
  const { bild, farben, groesse, fall, dichte } = wetter;
  // Langsames verteilt sich über das ganze Bild, sonst sammelte es sich am oberen Rand
  const start = Math.abs(fall) < 0.5 ? { min: 0, max: hoehe } : fall < 0 ? hoehe : -20;
  return szene.add.particles(0, 0, bild, {
    x: { min: 0, max: breite },
    y: start,
    lifespan: LEBENSDAUER_MS,
    frequency: LEBENSDAUER_MS / (SCHNIPSEL_JE_STUFE[1] * dichte),
    maxAliveParticles: SCHNIPSEL_JE_STUFE[1],
    advance: LEBENSDAUER_MS,
    speedY: { min: (hoehe / 7) * fall, max: (hoehe / 5) * fall },
    speedX: { min: -30, max: 30 },
    rotate: { start: 0, end: 540 },
    scale: { min: 0.35 * groesse, max: 0.75 * groesse },
    tint: [...farben],
  });
}
