import { block, eck, klebe, kuppel, oval } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import { buntes } from './jahrmarktteile.ts';
import type { Kleinteil } from './nahes.ts';

const ROT = '#e4505a';
const GOLD = '#ffd043';
const CREME = '#fff6e0';

function stellePopcorn(stift: Stift, x: number, y: number): void {
  klebe(stift, eck([x - 38, y - 64], [x + 38, y - 64], [x + 27, y + 4], [x - 27, y + 4]), CREME, 4);
  for (const weit of [-24, 2]) {
    klebe(
      stift,
      eck(
        [x + weit, y - 64],
        [x + weit + 15, y - 64],
        [x + weit + 12, y + 4],
        [x + weit + 3, y + 4],
      ),
      ROT,
      0,
    );
  }
  for (let i = 0; i < 7; i += 1) {
    klebe(stift, oval([x - 32 + i * 11, y - 70 - (i % 3) * 9], 11, 10), '#ffe9a0', 2);
  }
}

/** Zuschauer von hinten und Popcorn vor der Bande. */
export const manegenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 1) {
    stellePopcorn(stift, x, y);
    return;
  }
  klebe(stift, block([x - 78, y - 34], 156, 40, 5), ROT, 5);
  klebe(stift, block([x - 78, y - 42], 156, 14, 5), GOLD, 3);
  for (const weit of [-48, 0, 48]) {
    klebe(stift, kuppel(x + weit, y - 8, 14, 17), CREME, 1);
  }
  for (const [i, weit] of [-44, 8, 50].entries()) {
    const kopf = [x + weit, y - 62 - (i % 2) * 10] as const;
    klebe(
      stift,
      oval(kopf, 19, 20),
      ['#8a5a34', '#ffc23a', '#4a3024'][(i + nummer) % 3] ?? '#8a5a34',
      3,
    );
    if (i === 1) {
      klebe(
        stift,
        eck([kopf[0] - 14, kopf[1] - 14], [kopf[0], kopf[1] - 44], [kopf[0] + 14, kopf[1] - 14]),
        buntes(nummer + 2),
        2,
      );
    }
  }
};
