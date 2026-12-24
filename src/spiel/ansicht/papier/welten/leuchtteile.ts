import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const LEUCHTEND = ['#5cf0d0', '#ff8ad8', '#ffe05c', '#8ab0ff', '#a8f06a'] as const;
export const leuchtfarbe = (i: number) => LEUCHTEND[i % LEUCHTEND.length] ?? LEUCHTEND[0];

/** Weicher Lichthof hinter allem, was leuchtet. */
export function lassLeuchten(
  stift: Stift,
  [x, y]: readonly [number, number],
  radius: number,
  farbe: string,
): void {
  const schein = stift.createRadialGradient(x, y, 0, x, y, radius);
  schein.addColorStop(0, `${farbe}b0`);
  schein.addColorStop(0.45, `${farbe}48`);
  schein.addColorStop(1, `${farbe}00`);
  stift.fillStyle = schein;
  stift.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Leuchtpilz mit Gesicht, um seinen Fuß gemalt. */
export const pilz =
  (hoehe: number, nummer: number) =>
  (stift: Stift): void => {
    const farbe = leuchtfarbe(nummer);
    const breit = hoehe * 0.42;
    lassLeuchten(stift, [0, -hoehe * 0.7], hoehe * 0.72, farbe);
    klebe(
      stift,
      eck(
        [-breit * 0.34, 0],
        [-breit * 0.22, -hoehe * 0.6],
        [breit * 0.22, -hoehe * 0.6],
        [breit * 0.34, 0],
      ),
      '#fff4dc',
      4,
    );
    klebe(stift, kuppel(0, -hoehe * 0.52, breit, hoehe * 0.46), farbe, 5);
    klebe(stift, oval([0, -hoehe * 0.52], breit * 0.95, hoehe * 0.06), '#fffbe8', 1);
    for (const [weit, hoch, gross] of [
      [-0.5, 0.66, 0.09],
      [0.1, 0.84, 0.12],
      [0.55, 0.64, 0.08],
    ] as const) {
      punkt(stift, [breit * weit, -hoehe * hoch], hoehe * gross * 0.6, '#ffffff');
    }
    auge(stift, -breit * 0.14, -hoehe * 0.34, hoehe * 0.04);
    auge(stift, breit * 0.16, -hoehe * 0.34, hoehe * 0.04);
    laechle(stift, 0, -hoehe * 0.27, hoehe * 0.05);
  };

/** Kristallgruppe, die von innen leuchtet. */
export const kristall =
  (hoehe: number, nummer: number) =>
  (stift: Stift): void => {
    const farbe = leuchtfarbe(nummer);
    lassLeuchten(stift, [0, -hoehe * 0.5], hoehe * 0.7, farbe);
    for (const [weit, anteil, neigt] of [
      [-0.3, 0.62, -0.2],
      [0.3, 0.7, 0.2],
      [0, 1, 0.02],
    ] as const) {
      const [fuss, kopf, hoch] = [hoehe * weit * 0.6, hoehe * (weit + neigt) * 0.7, hoehe * anteil];
      const halb = hoehe * 0.12;
      klebe(
        stift,
        eck(
          [fuss - halb, 0],
          [kopf - halb, -hoch * 0.78],
          [kopf, -hoch],
          [kopf + halb, -hoch * 0.76],
          [fuss + halb, 0],
        ),
        farbe,
        4,
      );
      klebe(
        stift,
        eck(
          [fuss - halb * 0.4, -4],
          [kopf - halb * 0.4, -hoch * 0.8],
          [kopf, -hoch * 0.94],
          [kopf, -hoch * 0.74],
          [fuss + halb * 0.1, -4],
        ),
        'rgb(255 255 255 / 60%)',
        0,
      );
    }
  };

/** Tropfstein aus zwei Hälften; dazwischen haben sich zwei Augen versteckt. */
export function stelleTropfstein(stift: Stift): void {
  klebe(
    stift,
    eck([-64, 0], [-42, -70], [-22, -110], [-8, -226], [10, -230], [26, -120], [44, -74], [66, 0]),
    '#7a6ab8',
    6,
  );
  klebe(stift, eck([10, -230], [26, -120], [44, -74], [66, 0], [22, 0], [8, -110]), '#6054a0', 0);
  for (const [x, y, breit] of [
    [-34, -38, 40],
    [-20, -90, 30],
    [-10, -146, 18],
  ] as const) {
    strich(stift, ['rgb(210 200 255 / 60%)', 5], [x, y], [x + breit, y + 7]);
  }
  klebe(stift, oval([0, -58], 27, 17), '#2c2454', 1);
  auge(stift, -10, -58, 7);
  auge(stift, 10, -58, 7);
}

/** Höhlenhaus in einem Pilz: Hier wohnt jemand, der abends lange liest. */
export function stellePilzhaus(stift: Stift): void {
  lassLeuchten(stift, [0, -90], 190, '#ffe05c');
  klebe(stift, eck([-66, 0], [-52, -140], [52, -140], [66, 0]), '#f0e0d0', 6);
  klebe(stift, kuppel(0, -128, 134, 112), '#b06ae0', 7);
  for (const [x, y, radius] of [
    [-74, -158, 17],
    [-14, -206, 21],
    [60, -170, 19],
    [4, -152, 12],
  ] as const) {
    punkt(stift, [x, y], radius, '#ffe05c');
  }
  klebe(stift, block([-44, -66], 40, 66, 18), '#5a4a9c', 2);
  punkt(stift, [-12, -30], 4, '#ffe05c');
  klebe(stift, oval([28, -76], 23, 23), '#5a4a9c', 3);
  klebe(stift, oval([28, -76], 17, 17), '#ffe88a', 0);
  strich(stift, ['#5a4a9c', 4], [28, -94], [28, -58]);
  klebe(stift, block([72, -28], 38, 7, 2), '#e4505a', 1);
  klebe(stift, block([76, -36], 32, 7, 2), '#5cb8e0', 1);
}

export const hoehlenrand: Kleinteil = (stift, x, y, nummer) => {
  stift.save();
  stift.translate(x, y + 2);
  if (nummer % 2 === 0) {
    pilz(92 + (nummer % 3) * 12, nummer)(stift);
    stift.translate(52, 0);
    pilz(56, nummer + 1)(stift);
  } else {
    klebe(stift, kuppel(0, 2, 66, 34), '#5a4c90', 4);
    kristall(92, nummer)(stift);
  }
  stift.restore();
};

export function maleHoehlenbueschel(
  stift: Stift,
  { breite, hoehe }: Groesse,
  nummer: number,
): void {
  stift.translate(breite / 2, hoehe);
  (nummer === 0 ? pilz : kristall)(Math.min(78, hoehe * 0.9), nummer + 1)(stift);
}

/** Spitze Steine mit glühenden Kanten; auch im Dunkeln gut zu sehen. */
export function spitzeSteine(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  klebe(stift, block([2, hoehe - 16], breite - 4, 16, 6), '#a02c5c', 2);
  const anzahl = Math.max(2, Math.round(breite / 30));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const oben = (i % 2) * hoehe * 0.2;
    klebe(stift, eck([x - 14, hoehe - 12], [x - 2, oben], [x + 14, hoehe - 12]), '#ff4a7a', 3);
    klebe(stift, eck([x - 7, hoehe - 14], [x - 2, oben + 10], [x + 1, hoehe - 14]), '#ffd0dc', 0);
  }
}
