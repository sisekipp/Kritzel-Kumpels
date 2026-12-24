import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

const BUNT = ['#e4505a', '#ffd043', '#3d94d6', '#57b95d', '#f28bc0'] as const;
export const buntes = (i: number) => BUNT[i % BUNT.length] ?? BUNT[0];
/** Lichterkette, die zwischen zwei Punkten durchhängt. */
export function haengeLichter(
  stift: Stift,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  durchhang: number,
): void {
  const punkte = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + durchhang * 4 * t * (1 - t)] as const;
  });
  strich(stift, ['#3a2f5a', 3], ...punkte);
  punkte.forEach(([x, y], i) => {
    punkt(stift, [x, y + 9], 15, 'rgb(255 230 150 / 25%)');
    punkt(stift, [x, y + 9], 7, i % 2 === 0 ? '#fff1b8' : buntes(i));
  });
}

interface Zelt {
  readonly x: number;
  readonly y: number;
  readonly mass: number;
  readonly farbe: string;
}

export function stelleZelt(stift: Stift, { x, y, mass, farbe }: Zelt): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, block([-120, -120], 240, 124, 4), '#fffaf0', 5);
  for (let i = 0; i < 4; i += 1) {
    klebe(stift, block([-120 + i * 64, -118], 32, 120, 1), farbe, 0);
  }
  klebe(stift, kuppel(0, 2, 34, 92), '#4a3560', 2);
  klebe(stift, eck([-150, -112], [0, -240], [150, -112]), '#fffaf0', 6);
  for (const [von, bis] of [
    [-150, -98],
    [-52, -6],
    [46, 92],
  ] as const) {
    klebe(stift, eck([0, -238], [bis, -113], [von, -113]), farbe, 0);
  }
  for (let i = 0; i < 10; i += 1) {
    klebe(
      stift,
      eck([-150 + i * 30, -114], [-120 + i * 30, -114], [-135 + i * 30, -90]),
      i % 2 === 0 ? farbe : '#fffaf0',
      1,
    );
  }
  strich(stift, ['#ffd043', 6], [0, -236], [0, -282]);
  klebe(stift, eck([3, -282], [46, -268], [3, -254]), '#ffd043');
  stift.restore();
}

/** Karussell mit Pferdchen aus Pappe. */
export function stelleKarussell(stift: Stift, x: number, y: number): void {
  klebe(stift, block([x - 116, y - 26], 232, 30, 8), '#e4505a', 5);
  klebe(stift, block([x - 22, y - 176], 44, 152, 4), '#ffd98a', 3);
  for (const [i, weit] of [-88, -44, 44, 88].entries()) {
    const hoch = y - 78 - (i % 2) * 26;
    strich(stift, ['#ffd043', 5], [x + weit, y - 176], [x + weit, y - 26]);
    klebe(stift, oval([x + weit, hoch], 24, 13), i % 2 === 0 ? '#fffaf0' : '#f7b9d0', 3);
    klebe(
      stift,
      eck([x + weit + 12, hoch], [x + weit + 22, hoch - 30], [x + weit + 34, hoch - 18]),
      '#fffaf0',
    );
    strich(stift, ['#8a5a34', 4], [x + weit - 14, hoch + 8], [x + weit - 18, hoch + 26]);
    strich(stift, ['#8a5a34', 4], [x + weit + 14, hoch + 8], [x + weit + 20, hoch + 24]);
  }
  klebe(stift, eck([x - 134, y - 172], [x, y - 252], [x + 134, y - 172]), '#3d94d6', 6);
  klebe(stift, eck([x - 52, y - 172], [x, y - 250], [x + 52, y - 172]), '#fffaf0', 0);
  punkt(stift, [x, y - 256], 11, '#ffd043');
}

/** Schießbude ohne Schießen: Dosen, Stofftiere und eine gestreifte Markise. */
export function stelleLosbude(stift: Stift): void {
  klebe(stift, block([22, 60], 256, 190, 4), '#8a5ab0', 5);
  klebe(stift, block([42, 96], 216, 78, 4), '#3a2550', 0);
  for (let i = 0; i < 6; i += 1) {
    const [x, y] = i < 3 ? [92 + i * 40, 150] : [112 + (i - 3) * 40, 118];
    if (i < 5) {
      klebe(stift, block([x, y], 26, 28, 4), buntes(i), 2);
    }
  }
  klebe(stift, block([14, 176], 272, 22, 6), '#ffd98a', 4);
  for (let i = 0; i < 8; i += 1) {
    const x = 10 + i * 35;
    klebe(stift, block([x, 24], 35, 46, 2), i % 2 === 0 ? '#e4505a' : '#fffaf0', 2);
    klebe(
      stift,
      eck([x, 68], [x + 35, 68], [x + 17.5, 87]),
      i % 2 === 0 ? '#e4505a' : '#fffaf0',
      2,
    );
  }
  [60, 150, 240].forEach((x, i) => klebe(stift, oval([x, 222], 17, 17), buntes(i + 1), 2));
}

export function stelleWimpelmast(stift: Stift): void {
  strich(stift, ['#fffaf0', 12], [40, 380], [40, 14]);
  strich(stift, ['#e4505a', 12], [40, 330], [40, 290], [40, 250]);
  punkt(stift, [40, 14], 13, '#ffd043');
  for (let i = 0; i < 6; i += 1) {
    const [x, y] = [52 + i * 32, 34 + i * 17];
    klebe(stift, eck([x, y], [x + 28, y + 14], [x + 8, y + 42]), buntes(i), 2);
  }
  strich(stift, ['#fffaf0', 4], [42, 26], [246, 136]);
}

/** Zuckerwatte und Popcorn dicht vor der Kamera. */
export function maleNaschwerk(
  stift: Stift,
  groesse: { breite: number; hoehe: number },
  nummer: number,
) {
  const [x, unten] = [groesse.breite / 2, groesse.hoehe];
  if (nummer === 0) {
    klebe(
      stift,
      eck([x - 46, unten - 84], [x + 46, unten - 84], [x + 34, unten], [x - 34, unten]),
      '#fffaf0',
      4,
    );
    [-26, 0, 26].forEach((weit) =>
      strich(stift, ['#e4505a', 11], [x + weit * 1.3, unten - 82], [x + weit, unten]),
    );
    for (let i = 0; i < 9; i += 1) {
      const ort = [x - 40 + (i % 5) * 20, unten - 92 - Math.floor(i / 5) * 16] as const;
      klebe(stift, oval(ort, 14, 12), i % 2 === 0 ? '#fff3cf' : '#ffe29a', 2);
    }
    return;
  }
  strich(stift, ['#fffaf0', 9], [x, unten], [x, unten - 60]);
  for (const [weit, hoch, radius] of [
    [-26, 82, 34],
    [28, 84, 34],
    [0, 108, 38],
  ] as const) {
    klebe(stift, oval([x + weit, unten - hoch], radius, radius * 0.85), '#f7a8d0', 3);
  }
}
