import type { Hoehenlinie } from '../welt.ts';
import type { Taktbrett } from './neuteile.ts';

/** So viele Schritte vor dem Verschwinden flackert das Brett. */
const WARNUNG = 40;

/** Wie viele Schritte das Brett noch trägt; 0, solange es fort ist. */
function restzeit({ dauer, versatz }: Taktbrett, uhr: number): number {
  const seit = (uhr + versatz) % dauer;
  return Math.max(0, dauer / 2 - seit);
}

export type Taktlage = 'da' | 'flackert' | 'fort';

export function findeTaktlage(brett: Taktbrett, uhr: number): Taktlage {
  const rest = restzeit(brett, uhr);
  if (rest === 0) {
    return 'fort';
  }
  return rest < WARNUNG ? 'flackert' : 'da';
}

/** Bretter, die in diesem Augenblick tragen. */
export const taktlinien = (bretter: readonly Taktbrett[], uhr: number): Hoehenlinie[] =>
  bretter
    .filter((brett) => findeTaktlage(brett, uhr) !== 'fort')
    .map(({ links, rechts, oben }) => [
      { x: links, y: oben },
      { x: rechts, y: oben },
    ]);
