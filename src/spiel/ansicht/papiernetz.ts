import type { Haltung } from '../kern/haltung.ts';
import { verforme } from '../kern/verformung.ts';

const SPALTEN = 6;
const REIHEN = 7;
const WERTE_JE_PUNKT = 4;

/** Lage eines Bildes auf seinem Bogen, wie Phaser sie in einem Frame speichert. */
export interface Bogenlage {
  readonly u0: number;
  readonly v0: number;
  readonly u1: number;
  readonly v1: number;
}

/** Ecken je Kästchen: zwei Dreiecke mit gemeinsamer Kante, so zeichnet Phaser sie als ein Viereck. */
export function baueEcken(): number[] {
  const ecken: number[] = [];
  for (let reihe = 0; reihe < REIHEN; reihe += 1) {
    for (let spalte = 0; spalte < SPALTEN; spalte += 1) {
      const a = reihe * (SPALTEN + 1) + spalte;
      const [b, c, d] = [a + 1, a + SPALTEN + 1, a + SPALTEN + 2];
      ecken.push(a, c, b, 0, c, b, d, 0);
    }
  }
  return ecken;
}

/** Punkte des Netzes als fortlaufende Werte: x, y und die Stelle auf dem Bogen. */
export function bauePunkte({ u0, v0, u1, v1 }: Bogenlage): number[] {
  const punkte: number[] = [];
  for (let reihe = 0; reihe <= REIHEN; reihe += 1) {
    for (let spalte = 0; spalte <= SPALTEN; spalte += 1) {
      const [quer, runter] = [spalte / SPALTEN, reihe / REIHEN];
      punkte.push(0, 0, u0 + (u1 - u0) * quer, v0 + (v1 - v0) * runter);
    }
  }
  return punkte;
}

/** Verbiegt das Netz passend zur Haltung. Der Ursprung liegt zwischen den Füßen. */
export function verbiege(
  punkte: number[],
  { breite, hoehe }: { breite: number; hoehe: number },
  haltung: Haltung,
): void {
  for (let i = 0; i * WERTE_JE_PUNKT < punkte.length; i += 1) {
    const quer = (i % (SPALTEN + 1)) / SPALTEN;
    const hoch = 1 - Math.floor(i / (SPALTEN + 1)) / REIHEN;
    const neu = verforme({ quer, hoch }, haltung);
    punkte[i * WERTE_JE_PUNKT] = (neu.quer - 0.5) * breite;
    punkte[i * WERTE_JE_PUNKT + 1] = -neu.hoch * hoehe;
  }
}
