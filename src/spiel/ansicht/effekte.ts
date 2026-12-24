import Phaser from 'phaser';
import type { Spur } from '../kern/bewegungsspur.ts';
import { BODENLINIE } from '../kern/karte.ts';
import type { Punkt } from '../kern/welt.ts';
import { BAUSCH } from './levelbilder.ts';
import { SCHNIPSEL } from './bilder.ts';
import { SCHNIPSELFARBEN } from './schnipselregen.ts';

/** Anteil der Körperhöhe, in dem Luftblasen entstehen. */
export const MUNDHOEHE = 0.8;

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

/** Luftblasen steigen auf, Sternenstaub sinkt langsam. */
const baueBlaeschen = (szene: Phaser.Scene): Wolke =>
  szene.add.particles(0, 0, BAUSCH, {
    emitting: false,
    maxAliveParticles: 12,
    lifespan: 1300,
    speedX: { min: -30, max: 30 },
    speedY: { min: -170, max: -90 },
    scale: { start: 0.1, end: 0.26 },
    alpha: { start: 0.9, end: 0 },
    tint: 0xe6_fa_ff,
  });

const baueGlitzer = (szene: Phaser.Scene): Wolke =>
  szene.add.particles(0, 0, SCHNIPSEL, {
    emitting: false,
    maxAliveParticles: 26,
    lifespan: 700,
    speedX: { min: -50, max: 50 },
    speedY: { min: -60, max: 40 },
    gravityY: 120,
    rotate: { start: 0, end: 360 },
    scale: { start: 0.9, end: 0 },
    tint: [0xff_e0_6a, 0xff_f6_c8, 0xff_b8_e0, 0xb8_e8_ff],
  });

/** Kurze Wölkchen und Konfetti an einer Stelle im Level. */
export class Effekte {
  readonly #staub: Wolke;
  readonly #pups: Wolke;
  readonly #konfetti: Wolke;
  readonly #tropfen: Wolke;
  readonly #spuren: Readonly<Record<'blaeschen' | 'glitzer', Wolke>>;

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
    this.#spuren = { blaeschen: baueBlaeschen(szene), glitzer: baueGlitzer(szene) };
  }

  spritze({ x, y }: Punkt): void {
    this.#tropfen.emitParticleAt(x, BODENLINIE - y - 90, 12);
  }

  staube({ x, y }: Punkt): void {
    this.#staub.emitParticleAt(x, BODENLINIE - y - 6, 7);
  }

  /** `blick` zeigt nach vorne, `hoehe` ist die Größe der Figur. Staub und Glitzer bleiben zurück. */
  hinterlasse(
    spur: Spur,
    { x, y, blick }: Punkt & { readonly blick: number },
    hoehe: number,
  ): void {
    if (spur === 'laufstaub') {
      this.#staub.emitParticleAt(x - blick * 26, BODENLINIE - y - 6, 2);
    } else if (spur === 'blaeschen') {
      this.#spuren.blaeschen.emitParticleAt(x + blick * 24, BODENLINIE - y - hoehe * MUNDHOEHE, 2);
    } else {
      const ueberBoden = Phaser.Math.Between(hoehe * 0.1, hoehe * 0.8);
      this.#spuren.glitzer.emitParticleAt(x - blick * 22, BODENLINIE - y - ueberBoden, 2);
    }
  }

  pupse({ x, y }: Punkt): void {
    this.#pups.emitParticleAt(x, BODENLINIE - y + 6, 12);
  }

  juble({ x, y }: Punkt, anzahl: number): void {
    this.#konfetti.emitParticleAt(x, BODENLINIE - y, anzahl);
  }
}
