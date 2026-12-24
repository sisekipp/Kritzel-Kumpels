import { block, eck, klebe, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import { ei } from './drachenteile.ts';
import type { Kleinteil } from './nahes.ts';

export const drachenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    stift.save();
    stift.translate(x, y + 2);
    ei(84, nummer)(stift);
    stift.translate(50, 0);
    ei(60, nummer + 1)(stift);
    stift.restore();
    return;
  }
  klebe(
    stift,
    eck(
      [x - 64, y + 4],
      [x - 44, y - 46],
      [x - 8, y - 74 - (nummer % 2) * 16],
      [x + 30, y - 48],
      [x + 66, y + 4],
    ),
    nummer % 3 === 1 ? '#96646e' : '#a87478',
    4,
  );
  if (nummer % 3 === 1) {
    strich(stift, ['#7a4c38', 8], [x + 44, y], [x + 44, y - 84]);
    klebe(
      stift,
      eck(
        [x + 32, y - 82],
        [x + 38, y - 110],
        [x + 46, y - 100],
        [x + 52, y - 118],
        [x + 58, y - 82],
      ),
      '#ff9a2c',
      2,
    );
  }
};

export function maleDrachenbueschel(
  stift: Stift,
  { breite, hoehe }: Groesse,
  nummer: number,
): void {
  if (nummer === 0) {
    stift.translate(breite / 2, hoehe);
    ei(Math.min(70, hoehe * 0.9), 1)(stift);
    return;
  }
  for (let i = 0; i < 5; i += 1) {
    const x = breite / 2 + (i - 2) * 13;
    const hoch = Math.min(64, hoehe * 0.8) * (1 - Math.abs(i - 2) * 0.16);
    klebe(
      stift,
      eck([x - 8, hoehe], [x + (i - 2) * 9, hoehe - hoch], [x + 8, hoehe]),
      i % 2 === 0 ? '#e87858' : '#ffb05c',
      2,
    );
  }
}

/** Dornenranken mit dicken Stacheln; dem Ritter macht das nichts. */
export function rankeDornen(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  klebe(stift, block([2, hoehe - 20], breite - 4, 20, 9), '#5a3050', 3);
  const anzahl = Math.max(2, Math.round(breite / 36));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const oben = i % 2 === 0 ? 0 : hoehe * 0.24;
    klebe(
      stift,
      eck([x - 14, hoehe - 14], [x + (i % 2 === 0 ? -5 : 6), oben], [x + 13, hoehe - 14]),
      i % 2 === 0 ? '#a04a78' : '#7c3c68',
      3,
    );
    strich(stift, ['#ffc8dc', 3], [x - 5, hoehe * 0.6], [x - 4, oben + 14]);
  }
}
