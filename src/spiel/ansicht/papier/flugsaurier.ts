import { auge, eck, klebe, oval, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

export const SAURIERBLATT = { breite: 340, hoehe: 230 } as const;

const HAUT = '#e8874a';
const FLUEGEL = '#d66a3a';
const KNOCHEN = '#a94a28';

function breiteFluegelAus(stift: Stift, seite: -1 | 1): void {
  const x = (weit: number) => 170 + seite * weit;
  const haut = eck(
    [x(10), 92],
    [x(70), 44],
    [x(162), 62],
    [x(118), 86],
    [x(108), 118],
    [x(72), 106],
    [x(52), 138],
    [x(18), 126],
  );
  klebe(stift, haut, FLUEGEL, 5);
  strich(stift, [KNOCHEN, 7], [x(14), 92], [x(70), 48], [x(154), 62]);
  strich(stift, ['rgb(120 50 30 / 35%)', 4], [x(70), 50], [x(108), 112]);
  strich(stift, ['rgb(120 50 30 / 35%)', 4], [x(70), 50], [x(54), 130]);
}

/** Segelnder Flugsaurier, wie man ihn in der Kulisse sieht. */
export function maleFlugsaurier(stift: Stift): void {
  breiteFluegelAus(stift, -1);
  breiteFluegelAus(stift, 1);
  klebe(stift, oval([170, 118], 27, 40), HAUT, 5);
  klebe(stift, oval([170, 128], 15, 24), '#ffd9a0', 0);
  klebe(stift, eck([160, 66], [104, 22], [170, 44]), KNOCHEN, 3);
  klebe(stift, oval([176, 68], 30, 25), HAUT, 5);
  klebe(stift, eck([198, 54], [262, 80], [196, 88]), '#ffd98a', 4);
  strich(stift, [KNOCHEN, 3], [200, 73], [246, 79]);
  auge(stift, 184, 60, 9);
}

/** Derselbe mit Haltestange; ihre Mitte liegt unten in der Mitte des Blatts. */
export function maleSaurierMitStange(stift: Stift): void {
  strich(stift, [KNOCHEN, 9], [156, 146], [148, 186], [138, 218]);
  strich(stift, [KNOCHEN, 9], [184, 146], [192, 186], [202, 218]);
  strich(stift, ['#8a6a48', 13], [122, 220], [218, 220]);
  maleFlugsaurier(stift);
}
