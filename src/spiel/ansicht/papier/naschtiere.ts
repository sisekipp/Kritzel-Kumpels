import { auge, block, eck, klebe, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const gummibaer: Maler = (stift) => {
  for (const x of [46, 84]) {
    klebe(stift, oval([x, 14], 11, 11), '#f0505e');
    klebe(stift, oval([x, 88], 15, 12), '#f0505e');
    klebe(stift, oval([x + (x < 60 ? -10 : 10), 60], 12, 9), '#f0505e');
  }
  klebe(stift, oval([65, 68], 29, 26), '#f0505e', 3);
  klebe(stift, oval([65, 32], 27, 24), '#f0505e', 3);
  // Glanz wie bei echtem Fruchtgummi
  punkt(stift, [50, 22], 6, 'rgb(255 255 255 / 55%)');
  punkt(stift, [52, 62], 8, 'rgb(255 255 255 / 35%)');
  auge(stift, 60, 30, 6);
  auge(stift, 80, 30, 6);
  laechle(stift, 71, 36, 8);
};

const lebkuchen: Maler = (stift) => {
  const teig = '#b8743c';
  for (const seite of [-1, 1]) {
    klebe(stift, oval([65 + seite * 28, 56], 17, 10, seite * -0.4), teig, 3);
    klebe(stift, oval([65 + seite * 14, 86], 11, 16, seite * -0.2), teig, 3);
    strich(
      stift,
      ['#fffaf0', 3],
      [65 + seite * 34, 46],
      [65 + seite * 30, 54],
      [65 + seite * 35, 62],
    );
  }
  klebe(stift, oval([65, 62], 20, 23), teig, 3);
  klebe(stift, oval([65, 26], 24, 23), teig, 3);
  punkt(stift, [65, 56], 4.5, '#e4404a');
  punkt(stift, [65, 70], 4.5, '#57b95d');
  strich(stift, ['#fffaf0', 3], [48, 14], [56, 9], [64, 13], [72, 9], [81, 14]);
  auge(stift, 60, 25, 5);
  auge(stift, 78, 25, 5);
  laechle(stift, 69, 30, 8);
};

/** Quietscheente vom Entenangeln. */
const ente: Maler = (stift) => {
  klebe(stift, eck([10, 46], [44, 58], [30, 84]), '#ffd043');
  klebe(stift, oval([58, 72], 44, 26), '#ffd043', 3);
  klebe(stift, oval([50, 68], 22, 13, 0.2), '#f5b32c');
  klebe(stift, oval([88, 36], 25, 24), '#ffd043', 3);
  klebe(stift, oval([115, 42], 14, 7), '#f0702c');
  auge(stift, 95, 30, 7);
  punkt(stift, [80, 44], 5, '#f59b7a');
};

/** Dackel aus einem langen Luftballon geknotet. */
const ballonhund: Maler = (stift) => {
  const farbe = '#e85fa8';
  for (const x of [30, 44, 84, 98]) {
    klebe(stift, oval([x, 84], 9, 16), farbe);
  }
  klebe(stift, oval([18, 44], 8, 18, -0.5), farbe);
  klebe(stift, oval([64, 62], 38, 14), farbe, 3);
  klebe(stift, oval([94, 44], 9, 16, 0.3), farbe);
  klebe(stift, oval([90, 20], 8, 15, -0.4), farbe);
  klebe(stift, oval([111, 30], 18, 11, 0.2), farbe, 3);
  for (const [x, y] of [
    [52, 57],
    [106, 25],
    [28, 78],
  ] as const) {
    punkt(stift, [x, y], 4, 'rgb(255 255 255 / 70%)');
  }
  klebe(stift, block([124, 28], 5, 6, 2), '#3a2f45', 0);
  auge(stift, 112, 27, 4.5);
};

export const TIERE_VOM_JAHRMARKT = {
  gummibaer,
  lebkuchen,
  ente,
  ballonhund,
} as const satisfies Record<string, Maler>;
