import { levelstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';
import type { Punkt } from './welt.ts';

/** Ein Halt auf der Weltkarte. `x` und `y` zählen hier wie im Bild von links oben. */
export interface Station extends Punkt {
  readonly art: 'zuhause' | 'level';
  /** Nummer des Levels; das Zuhause hat die 0. */
  readonly nummer: number;
  /** Bögen auf dem Weg von der Station davor bis hierher. */
  readonly ueber?: readonly Punkt[];
}

export const KARTENBREITE = 4960;

/** Von links nach rechts in Spielreihenfolge. */
export const STATIONEN: readonly Station[] = [
  { art: 'zuhause', nummer: 0, x: 270, y: 700 },
  { art: 'level', nummer: 1, x: 660, y: 770, ueber: [{ x: 460, y: 790 }] },
  { art: 'level', nummer: 2, x: 1060, y: 540, ueber: [{ x: 900, y: 720 }] },
  { art: 'level', nummer: 3, x: 1510, y: 740, ueber: [{ x: 1290, y: 560 }] },
  { art: 'level', nummer: 4, x: 1960, y: 530, ueber: [{ x: 1760, y: 730 }] },
  { art: 'level', nummer: 5, x: 2400, y: 690, ueber: [{ x: 2190, y: 540 }] },
  { art: 'level', nummer: 6, x: 2830, y: 540, ueber: [{ x: 2620, y: 710 }] },
  { art: 'level', nummer: 7, x: 3290, y: 740, ueber: [{ x: 3070, y: 560 }] },
  { art: 'level', nummer: 8, x: 3740, y: 530, ueber: [{ x: 3530, y: 740 }] },
  { art: 'level', nummer: 9, x: 4190, y: 700, ueber: [{ x: 3970, y: 540 }] },
  { art: 'level', nummer: 10, x: 4640, y: 540, ueber: [{ x: 4430, y: 720 }] },
];

export function istGeschafft({ art, nummer }: Station, stand: Spielstand): boolean {
  return art === 'zuhause' || levelstand(stand, nummer).geschafft;
}

/** So viele Stationen sind von vorne an erreichbar: alle geschafften und die nächste danach. */
export function zaehleOffene(stationen: readonly Station[], stand: Spielstand): number {
  const naechste = stationen.findIndex((station) => !istGeschafft(station, stand));
  return naechste === -1 ? stationen.length : naechste + 1;
}

const TIPPWEITE = 130;

/** Nummer der Station, die ein Tipp an diesem Ort meint. */
export function findeStation(stationen: readonly Station[], { x, y }: Punkt): number | undefined {
  const weiten = stationen.map((station) => Math.hypot(station.x - x, station.y - y));
  const kleinste = Math.min(...weiten);
  return kleinste < TIPPWEITE ? weiten.indexOf(kleinste) : undefined;
}
