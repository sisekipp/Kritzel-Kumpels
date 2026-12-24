import { readFileSync } from 'node:fs';
import { LEVELZAHL } from '../../src/protokoll/spielstand.ts';
import { leseKarte } from '../../src/spiel/kern/karte.ts';
import type { Level } from '../../src/spiel/kern/level.ts';

export const NUMMERN: readonly number[] = Array.from({ length: LEVELZAHL }, (_, i) => i + 1);

function karte(nummer: number): unknown {
  const ort = new URL(`../../karten/level${nummer}.json`, import.meta.url);
  return JSON.parse(readFileSync(ort, 'utf8'));
}

export function liesLevel(nummer: number): Level {
  return leseKarte(karte(nummer));
}
