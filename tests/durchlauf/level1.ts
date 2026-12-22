import { readFileSync } from 'node:fs';
import { leseKarte } from '../../src/spiel/kern/karte.ts';
import type { Level } from '../../src/spiel/kern/level.ts';

const ORT = new URL('../../karten/level1.json', import.meta.url);

export function karte1(): unknown {
  return JSON.parse(readFileSync(ORT, 'utf8'));
}

export function level1(): Level {
  return leseKarte(karte1());
}
