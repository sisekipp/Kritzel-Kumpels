import { block, eck, klebe, oval, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';
import { dreheZahnrad, klebeZifferblatt, metall } from './uhrwerkteile.ts';

export const uhrenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    klebe(stift, eck([x - 34, y], [x - 24, y - 20], [x + 24, y - 20], [x + 34, y]), '#8a4a2c', 3);
    klebe(stift, oval([x - 16, y - 78], 17, 12), '#ffc83c', 2);
    klebe(stift, oval([x + 16, y - 78], 17, 12), '#ffc83c', 2);
    klebeZifferblatt(stift, x, y - 44, 32);
    return;
  }
  if (nummer % 3 === 1) {
    dreheZahnrad(stift, [x, y - 18], 52, metall(nummer));
    dreheZahnrad(stift, [x + 60, y - 6], 28, metall(nummer + 1));
    return;
  }
  for (let i = 0; i < 6; i += 1) {
    strich(stift, ['#b8bccc', 7], [x - 24, y - i * 13], [x + 24, y - 8 - i * 13]);
  }
  klebe(stift, oval([x, y - 88], 25, 16), '#e4505a', 3);
};

export function maleUhrenbueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  if (nummer === 0) {
    dreheZahnrad(stift, [breite / 2, hoehe - 20], 36, '#c87c4c');
    return;
  }
  dreheZahnrad(stift, [breite / 2 - 14, hoehe - 24], 30, '#b8bccc');
  dreheZahnrad(stift, [breite / 2 + 24, hoehe - 14], 21, '#e8b04a');
}

/** Hochgebogene Uhrfedern mit spitzen Enden. */
export function spitzeFedern(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  klebe(stift, block([2, hoehe - 14], breite - 4, 14, 4), '#6a3a48', 2);
  const anzahl = Math.max(2, Math.round(breite / 32));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    klebe(
      stift,
      eck(
        [x - 12, hoehe - 12],
        [x - 6, hoehe * 0.4],
        [x + (i % 2 === 0 ? 9 : -9), 0],
        [x + 5, hoehe * 0.45],
        [x + 12, hoehe - 12],
      ),
      i % 2 === 0 ? '#d8dce8' : '#ff8a5a',
      2,
    );
  }
}
