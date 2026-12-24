import type Phaser from 'phaser';
import { KEHRT_UM, laeuftMit } from '../../kern/bauteile/reittiere.ts';
import type { Ritte } from '../../kern/bauteile/reittiere.ts';
import type { Reittier } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { DINOBLATT } from '../papier/fahrgeschaefte.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { DINO, FAHRBILD } from './fahrbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** Beine von hinten nach vorne: Platz neben der Mitte und Versatz im Schritt. */
const BEINE = [
  { weit: -62, takt: 0 },
  { weit: 52, takt: Math.PI },
  { weit: -28, takt: Math.PI },
  { weit: 84, takt: 0 },
] as const;
/** Fahrzeuge haben stattdessen zwei Räder. */
const RAEDER = [
  { weit: -58, takt: 0 },
  { weit: 72, takt: 0.6 },
] as const;
const ACHSHOEHE = 32;
const RADUMFANG = 36;
const HUEFTHOEHE = 66;
/** Mitte des Rückens im gemalten Bild. */
const DINOMITTE = 149;
const SCHRITTWEITE = 42;

interface Tierbild {
  readonly tier: Reittier;
  readonly rumpf: Bild;
  readonly beine: readonly Bild[];
}

interface Reitlage {
  readonly sekunden: number;
  readonly ritte: Ritte;
  /** Wo die Spielfigur gerade gezeichnet wird. */
  readonly figurX: number;
}

interface Stelle {
  readonly x: number;
  readonly boden: number;
  readonly weg: number;
}

function schreite(bein: Bild, nummer: number, { x, boden, weg }: Stelle): void {
  const { weit, takt } = BEINE[nummer] ?? BEINE[0];
  const phase = weg / SCHRITTWEITE + takt;
  bein
    .setPosition(x + weit - 8, boden - HUEFTHOEHE - Math.max(0, Math.cos(phase)) * 7)
    .setRotation(Math.sin(phase) * 0.42);
}

function rolle(rad: Bild, nummer: number, { x, boden, weg }: Stelle): void {
  const { weit, takt } = RAEDER[nummer] ?? RAEDER[0];
  rad.setPosition(x + weit, boden - ACHSHOEHE).setRotation(weg / RADUMFANG + takt);
}

/** Tiere und Fahrzeuge, auf deren Rücken es ein Stück mitgeht. */
export class Reittierschau {
  readonly #tiere: readonly Tierbild[];
  readonly #rollt: boolean;

  constructor(
    szene: Phaser.Scene,
    reittiere: readonly Reittier[],
    { reittier: { rollt = false } = DINO }: Weltbild,
  ) {
    this.#rollt = rollt;
    this.#tiere = reittiere
      .filter(({ gleis }) => gleis === undefined)
      .map((tier) => ({
        tier,
        beine: (rollt ? RAEDER : BEINE).map(({ weit }) =>
          szene.add
            .image(0, 0, FAHRBILD.bein)
            .setOrigin(0.5, rollt ? 0.5 : 0.1)
            .setScale(MASS)
            .setTint(!rollt && Math.abs(weit) > 60 ? 0xc8_c8_d8 : 0xff_ff_ff),
        ),
        rumpf: szene.add
          .image(0, 0, FAHRBILD.dino)
          .setOrigin(DINOMITTE / DINOBLATT.breite, 1)
          .setScale(MASS),
      }));
  }

  zeige(lage: Reitlage): void {
    this.#tiere.forEach((tier) => this.#zeige(tier, lage));
  }

  #zeige({ tier, rumpf, beine }: Tierbild, { sekunden, ritte, figurX }: Reitlage): void {
    const ritt = ritte.get(tier.id) ?? { weg: 0, leer: 0 };
    // Unter der gezeichneten Figur, sonst zitterte das Tier gegen ihre gemischte Bewegung
    const getragen = ritte.has(tier.id) && laeuftMit(ritt);
    const weg = getragen ? Math.min(tier.laenge, Math.max(0, figurX - tier.ort.x)) : ritt.weg;
    const x = tier.ort.x + weg;
    const boden = BODENLINIE - tier.ort.y;
    const sichtbar = Math.min(1, (KEHRT_UM - ritt.leer) / 30);
    const atmet = Math.sin(sekunden * 2.4) * 0.012;
    rumpf
      .setPosition(x, boden)
      .setScale(MASS * (1 - atmet), MASS)
      .setAlpha(sichtbar);
    const stelle = { x, boden, weg };
    beine.forEach((bein, i) => {
      (this.#rollt ? rolle : schreite)(bein, i, stelle);
      bein.setAlpha(sichtbar);
    });
  }
}
