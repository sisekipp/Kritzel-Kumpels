import type Phaser from 'phaser';
import { BODENLINIE } from '../kern/karte.ts';
import type { Punkt } from '../kern/welt.ts';
import { BAUSCH } from './levelbilder.ts';
import { SCHNIPSEL } from './bilder.ts';
import { SCHNIPSELFARBEN } from './schnipselregen.ts';

type Wolke = Phaser.GameObjects.Particles.ParticleEmitter;

const baueTropfen = (szene: Phaser.Scene): Wolke => {
  return szene.add.particles(0, 0, BAUSCH, {
    emitting: false,
    maxAliveParticles: 20,
    lifespan: 600,
    speedX: { min: -190, max: 190 },
    speedY: { min: -420, max: -160 },
    gravityY: 1100,
    scale: { start: 0.24, end: 0.1 },
    alpha: { start: 0.95, end: 0.2 },
    tint: 0xc8_f2_ff,
  });
};

/** Kurze Wölkchen und Konfetti an einer Stelle im Level. */
export class Effekte {
  readonly #staub: Wolke;
  readonly #pups: Wolke;
  readonly #konfetti: Wolke;
  readonly #tropfen: Wolke;

  constructor(szene: Phaser.Scene) {
    this.#staub = szene.add.particles(0, 0, BAUSCH, {
      emitting: false,
      maxAliveParticles: 16,
      lifespan: 420,
      speedX: { min: -150, max: 150 },
      speedY: { min: -70, max: -10 },
      scale: { start: 0.25, end: 0.6 },
      alpha: { start: 0.75, end: 0 },
      tint: 0xf4_e6_cf,
    });
    this.#pups = szene.add.particles(0, 0, BAUSCH, {
      emitting: false,
      maxAliveParticles: 14,
      lifespan: 750,
      speedX: { min: -130, max: 130 },
      speedY: { min: 20, max: 150 },
      scale: { start: 0.5, end: 1.3 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x9b_d0_4c, 0xb9_dc_62, 0x7d_b8_44],
    });
    this.#konfetti = szene.add.particles(0, 0, SCHNIPSEL, {
      emitting: false,
      maxAliveParticles: 40,
      lifespan: 900,
      speed: { min: 180, max: 480 },
      gravityY: 700,
      rotate: { start: 0, end: 720 },
      scale: { start: 1.1, end: 0.3 },
      tint: SCHNIPSELFARBEN,
    });
    this.#tropfen = baueTropfen(szene);
  }

  spritze({ x, y }: Punkt): void {
    this.#tropfen.emitParticleAt(x, BODENLINIE - y - 90, 12);
  }

  staube({ x, y }: Punkt): void {
    this.#staub.emitParticleAt(x, BODENLINIE - y - 6, 7);
  }

  pupse({ x, y }: Punkt): void {
    this.#pups.emitParticleAt(x, BODENLINIE - y + 6, 12);
  }

  juble({ x, y }: Punkt, anzahl: number): void {
    this.#konfetti.emitParticleAt(x, BODENLINIE - y, anzahl);
  }
}
