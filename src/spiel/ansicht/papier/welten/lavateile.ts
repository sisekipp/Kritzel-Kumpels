import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

/** Vulkan, aus dem dicke Tropfen aus Transparentpapier laufen. */
export function stelleFeuerberg(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [weit, hoch, radius] of [
    [0, 330, 44],
    [-46, 370, 38],
    [40, 392, 50],
    [-6, 420, 34],
  ] as const) {
    klebe(stift, oval([weit, -hoch], radius, radius * 0.8), '#8a6a86', 3);
  }
  klebe(
    stift,
    eck([-190, 4], [-66, -270], [-30, -258], [26, -262], [66, -272], [200, 4]),
    '#7a4a58',
    7,
  );
  klebe(stift, eck([26, -262], [66, -272], [200, 4], [70, 4]), '#663c4c', 0);
  klebe(stift, oval([0, -266], 66, 15), '#ff7a2c', 0);
  for (const [weit, lang, dick] of [
    [-40, 170, 25],
    [2, 236, 31],
    [42, 130, 22],
  ] as const) {
    strich(stift, ['#e8481c', dick], [weit * 0.8, -262], [weit * 1.5, -262 + lang]);
    punkt(stift, [weit * 1.5, -262 + lang], dick * 0.62, '#e8481c');
    strich(stift, ['#ffb03a', dick * 0.44], [weit * 0.8, -260], [weit * 1.4, -270 + lang]);
  }
  for (const [weit, hoch] of [
    [-24, 292],
    [18, 306],
    [34, 288],
  ] as const) {
    klebe(stift, eck([weit - 10, -270], [weit, -hoch], [weit + 10, -270]), '#ffd35a', 1);
  }
  stift.restore();
}

export function stelleBasalt(stift: Stift, x: number, y: number, hoehe: number): void {
  for (const [i, weit] of [-54, -27, 0, 27, 54].entries()) {
    const hoch = hoehe * (0.62 + ((i * 37) % 40) / 100);
    klebe(
      stift,
      block([x + weit - 14, y - hoch], 28, hoch, 3),
      i % 2 === 0 ? '#5a4a62' : '#6d5a74',
      4,
    );
    klebe(
      stift,
      eck(
        [x + weit - 14, y - hoch],
        [x + weit, y - hoch - 9],
        [x + weit + 14, y - hoch],
        [x + weit, y - hoch + 8],
      ),
      '#8f7a96',
      1,
    );
  }
}

/** Fließender Lavastrom, der über eine Kante fällt. */
export function lassLavaFallen(stift: Stift, x: number, y: number, hoehe: number): void {
  klebe(stift, block([x - 34, y - hoehe], 68, hoehe, 12), '#d93c18', 3);
  klebe(stift, block([x - 24, y - hoehe], 26, hoehe, 9), '#ff7a2c', 0);
  klebe(stift, block([x + 8, y - hoehe], 13, hoehe, 6), '#ffb84a', 0);
  for (const weit of [-34, 0, 34]) {
    klebe(stift, oval([x + weit, y], 28, 17), '#ff9a3c', 2);
  }
  klebe(stift, block([x - 48, y - hoehe - 12], 96, 24, 8), '#5a4a62', 4);
}

/** Flämmchen mit Gesicht statt Reißzwecken. */
export function lodere(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  const unten = hoehe;
  klebe(stift, block([2, unten - 13], breite - 4, 13, 6), '#d93c18', 1);
  const anzahl = Math.max(2, Math.round(breite / 30));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const hoch = hoehe * (0.8 + (i % 2) * 0.18);
    for (const [anteil, farbe] of [
      [1, '#f0521c'],
      [0.66, '#ff9a2c'],
      [0.36, '#ffe07a'],
    ] as const) {
      const flamme = new Path2D();
      const [halb, spitze] = [15 * anteil, unten - hoch * anteil];
      flamme.moveTo(x - halb, unten - 4);
      flamme.quadraticCurveTo(x - halb * 1.2, unten - hoch * 0.45 * anteil, x + 2, spitze);
      flamme.quadraticCurveTo(x + halb * 1.3, unten - hoch * 0.42 * anteil, x + halb, unten - 4);
      flamme.closePath();
      stift.fillStyle = farbe;
      stift.fill(flamme);
    }
    punkt(stift, [x - 4, unten - 14], 2.2, '#5a2418');
    punkt(stift, [x + 5, unten - 14], 2.2, '#5a2418');
  }
}

export function stelleFeuerstein(stift: Stift): void {
  klebe(stift, eck([16, 176], [38, 66], [92, 22], [158, 46], [196, 118], [204, 176]), '#6d5a74', 6);
  klebe(stift, eck([92, 22], [158, 46], [196, 118], [140, 96]), '#8f7a96', 1);
  strich(stift, ['#ff7a2c', 9], [52, 170], [70, 128], [58, 98]);
  strich(stift, ['#ffb84a', 4], [52, 170], [70, 128], [58, 98]);
  strich(stift, ['#ff7a2c', 8], [174, 172], [158, 140], [176, 116]);
  auge(stift, 98, 104, 10);
  auge(stift, 136, 106, 10);
  laechle(stift, 116, 122, 13);
}

export function stelleRauchfang(stift: Stift): void {
  klebe(stift, eck([30, 200], [62, 78], [128, 78], [164, 200]), '#5a4a62', 6);
  klebe(stift, oval([95, 78], 34, 11), '#ff7a2c', 2);
  for (const [x, y, radius] of [
    [96, 52, 19],
    [116, 30, 16],
    [92, 14, 12],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.8), '#b8a0b4', 2);
  }
  strich(stift, ['#e8481c', 13], [84, 82], [74, 142]);
  punkt(stift, [74, 144], 8, '#e8481c');
}

export const lavarand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 2) {
    klebe(stift, kuppel(x, y + 4, 84, 32), '#5a4a62', 4);
    klebe(stift, oval([x, y - 24], 56, 11), '#ff7a2c', 1);
    klebe(stift, oval([x - 16, y - 34], 13, 13), '#ffb84a', 1);
    klebe(stift, oval([x + 20, y - 30], 9, 9), '#ffd98a', 1);
    return;
  }
  stelleBasalt(stift, x, y + 4, 92 + (nummer % 2) * 20);
};

export function maleLavabueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    stelleBasalt(stift, mitte, hoehe, hoehe * 0.8);
    return;
  }
  klebe(stift, kuppel(mitte, hoehe, 76, 62), '#6d5a74', 5);
  for (const weit of [-30, 0, 30]) {
    klebe(
      stift,
      eck(
        [mitte + weit - 16, hoehe - 48],
        [mitte + weit, hoehe - 116 + Math.abs(weit)],
        [mitte + weit + 16, hoehe - 48],
      ),
      '#ff8a2c',
      2,
    );
    klebe(
      stift,
      eck(
        [mitte + weit - 8, hoehe - 48],
        [mitte + weit, hoehe - 88 + Math.abs(weit)],
        [mitte + weit + 8, hoehe - 48],
      ),
      '#ffe07a',
      0,
    );
  }
}
