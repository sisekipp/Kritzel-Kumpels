import { auge, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

const EIERFARBEN = ['#7ad0c0', '#ffb05c', '#c89af0', '#ff8a9a'] as const;
const eierfarbe = (i: number) => EIERFARBEN[i % EIERFARBEN.length] ?? EIERFARBEN[0];

/** Geflecktes Ei, um seinen Fuß gemalt. */
export const ei =
  (hoehe: number, nummer: number) =>
  (stift: Stift): void => {
    klebe(stift, oval([0, -hoehe * 0.5], hoehe * 0.38, hoehe * 0.5), eierfarbe(nummer), 5);
    for (const [x, y, radius] of [
      [-0.16, 0.7, 0.07],
      [0.12, 0.8, 0.05],
      [0.2, 0.32, 0.08],
      [-0.18, 0.24, 0.05],
    ] as const) {
      punkt(stift, [hoehe * x, -hoehe * y], hoehe * radius, 'rgb(255 255 255 / 70%)');
    }
  };

/** Drachennest; aus dem mittleren Ei blinzelt schon jemand. */
export function stelleDrachenei(stift: Stift): void {
  for (const [weit, nummer] of [
    [-54, 1],
    [54, 2],
  ] as const) {
    stift.save();
    stift.translate(weit, -14);
    ei(84, nummer)(stift);
    stift.restore();
  }
  ei(130, 0)(stift);
  klebe(
    stift,
    eck([-42, -76], [-28, -60], [-12, -74], [4, -58], [22, -74], [42, -60], [38, -36], [-38, -40]),
    '#3a2f45',
    0,
  );
  auge(stift, -13, -50, 10);
  auge(stift, 14, -50, 10);
  for (let i = 0; i < 8; i += 1) {
    strich(
      stift,
      [i % 2 === 0 ? '#a8744c' : '#c89a68', 8],
      [-104 + i * 26, -6 - (i % 3) * 7],
      [-64 + i * 24, -20 + (i % 2) * 14],
    );
  }
  klebe(stift, eck([-108, -22], [108, -22], [82, 0], [-82, 0]), '#a8744c', 4);
}

/** Schatzhaufen, auf dem ein Drache Mittagsschlaf hält. */
export function stelleSchatz(stift: Stift): void {
  klebe(stift, kuppel(0, 0, 124, 72), '#ffc83c', 5);
  for (let i = 0; i < 26; i += 1) {
    const [x, hoch] = [-104 + ((i * 47) % 208), (i * 29) % 58];
    if (hoch < 62 * (1 - (x / 124) ** 2)) {
      klebe(stift, oval([x, -hoch - 5], 12, 7), i % 2 === 0 ? '#ffe27a' : '#f0a82c', 2);
    }
  }
  klebe(
    stift,
    eck([56, -62], [44, -96], [58, -84], [68, -104], [78, -84], [92, -94], [84, -58]),
    '#ffd84c',
    3,
  );
  punkt(stift, [68, -72], 6, '#e4505a');
  klebe(stift, oval([-30, -84], 54, 27), '#62b87a', 4);
  klebe(
    stift,
    eck([-68, -98], [-60, -128], [-44, -106], [-30, -136], [-18, -106], [0, -126], [4, -96]),
    '#ffa85c',
    3,
  );
  klebe(stift, oval([26, -78], 31, 21), '#62b87a', 4);
  strich(stift, ['#2f5a40', 4], [22, -86], [30, -82], [38, -86]);
  laechle(stift, 38, -74, 8);
  klebe(stift, eck([4, -92], [2, -112], [16, -96]), '#ffd84c', 2);
  strich(stift, ['#62b87a', 13], [-78, -76], [-104, -54], [-96, -28]);
}

/** Fahne mit Drachenwappen. */
export function stelleFahne(stift: Stift): void {
  klebe(stift, kuppel(-40, 0, 40, 26), '#8a6a70', 4);
  strich(stift, ['#7a4c38', 12], [-40, -6], [-40, -240]);
  punkt(stift, [-40, -246], 11, '#ffd043');
  klebe(stift, eck([-34, -232], [86, -222], [62, -172], [90, -118], [-34, -126]), '#d8404c', 4);
  klebe(stift, eck([-26, -222], [70, -214], [48, -172], [72, -128], [-26, -134]), '#f0646a', 0);
  klebe(stift, oval([14, -176], 23, 19), '#ffd84c', 2);
  klebe(stift, eck([-6, -190], [-10, -210], [6, -196]), '#ffd84c', 1);
  klebe(stift, eck([18, -196], [28, -212], [32, -188]), '#ffd84c', 1);
  auge(stift, 18, -180, 6);
  laechle(stift, 24, -168, 6);
}

/** Bergspitze mit offenem Maul: Der Eingang zur Drachenhöhle. */
export function stelleDrachenhoehle(stift: Stift): void {
  klebe(
    stift,
    eck(
      [-170, 0],
      [-120, -130],
      [-70, -180],
      [-30, -262],
      [14, -214],
      [64, -240],
      [116, -120],
      [170, 0],
    ),
    '#8a5a68',
    7,
  );
  klebe(stift, eck([64, -240], [116, -120], [170, 0], [60, 0], [40, -120]), '#74485a', 0);
  klebe(stift, kuppel(-10, 0, 72, 112), '#4a2c40', 3);
  for (const x of [-54, -24, 6, 36]) {
    const oben = x === -54 || x === 36 ? -70 : -100;
    klebe(stift, eck([x - 12, oben], [x + 12, oben], [x, oben + 30]), '#fff4dc', 1);
  }
  for (const x of [-56, 34]) {
    klebe(stift, oval([x, -146], 23, 18), '#ffb84a', 2);
    punkt(stift, [x + 4, -146], 7, '#4a2c40');
  }
  strich(stift, ['#4a2c40', 8], [-86, -176], [-34, -164]);
  strich(stift, ['#4a2c40', 8], [64, -176], [14, -164]);
}

/** Großer Drache, der auf seinem Feuer Stockbrot backt. */
export function stelleGrillmeister(stift: Stift): void {
  klebe(stift, eck([-70, -40], [-140, -8], [-126, -46], [-84, -92]), '#e0707c', 4);
  klebe(
    stift,
    eck([-56, -122], [-132, -226], [-88, -210], [-66, -236], [-42, -200], [-14, -220], [2, -130]),
    '#ffb05c',
    5,
  );
  klebe(stift, oval([-26, -74], 62, 74), '#e0707c', 6);
  klebe(stift, oval([-8, -64], 38, 54), '#ffe0b0', 0);
  for (const x of [-52, 2]) {
    klebe(stift, oval([x, -8], 30, 13), '#c4586a', 3);
  }
  klebe(stift, oval([14, -170], 44, 35), '#e0707c', 5);
  klebe(stift, oval([48, -158], 25, 19), '#ec8a90', 3);
  klebe(stift, eck([-14, -194], [-26, -226], [6, -204]), '#ffd84c', 2);
  klebe(stift, eck([18, -204], [28, -234], [38, -200]), '#ffd84c', 2);
  auge(stift, 20, -178, 11);
  laechle(stift, 46, -154, 13);
  strich(stift, ['#e0707c', 17], [6, -104], [52, -92]);
  strich(stift, ['#8a5a38', 6], [40, -98], [118, -76]);
  klebe(stift, oval([116, -77], 20, 10, 0.3), '#e8b468', 3);
  strich(stift, ['#8a5a38', 10], [92, -4], [140, -14]);
  strich(stift, ['#a8744c', 10], [94, -14], [138, -2]);
  klebe(stift, eck([96, -10], [104, -46], [114, -30], [122, -60], [134, -10]), '#ff8a2c', 1);
  klebe(stift, eck([106, -10], [118, -38], [126, -10]), '#ffe07a', 0);
}
