import type Phaser from 'phaser';
import bogenbild from '../../../zeichnungen/bogen/figuren.webp';
import bogenlage from '../../../zeichnungen/bogen/figuren.json';
import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

export const FIGURENBOGEN = 'figuren';

/** Mit Schrift oder Zahl darauf schaut eine Figur immer nach rechts, sonst steht sie verkehrt. */
export function traegtSchrift(kennung: Figurkennung): boolean {
  return kennung === 'taxifahrer' || kennung === 'fussballer';
}

/** Alle Zeichnungen liegen auf einem Bogen, damit sie in einem Aufruf gezeichnet werden. */
export function ladeFigurenbogen(lader: Phaser.Loader.LoaderPlugin): void {
  lader.atlas(FIGURENBOGEN, bogenbild, bogenlage);
}

/** Reihenfolge der Figuren in der Belastungsszene; die Startfigur steht vorne. */
export function figurNummer(nummer: number): Figurkennung {
  return FIGURENKENNUNGEN[nummer % FIGURENKENNUNGEN.length] ?? 'original1';
}

export function figurhoehe(kennung: Figurkennung): number {
  return bogenlage.frames[kennung].frame.h / FEINHEIT;
}
