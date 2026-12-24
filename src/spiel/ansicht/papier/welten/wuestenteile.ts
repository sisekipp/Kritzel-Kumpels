import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

/** Stufenpyramide mit Schattenseite; `x` ist die Mitte. */
export function stellePyramide(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, eck([-190, 0], [0, -250], [190, 0]), '#f0c878', 7);
  klebe(stift, eck([0, -250], [190, 0], [58, 0]), '#cf9a4e', 0);
  stift.strokeStyle = 'rgb(140 90 40 / 45%)';
  stift.lineWidth = 3;
  stift.beginPath();
  for (let reihe = 1; reihe < 8; reihe += 1) {
    const halb = 190 * (reihe / 8);
    const hoch = -250 + reihe * 31;
    stift.moveTo(-halb, hoch);
    stift.lineTo(halb, hoch);
    for (let i = -3; i < 4; i += 1) {
      const stein = i * 46 + (reihe % 2) * 23;
      if (Math.abs(stein) < halb - 8) {
        stift.moveTo(stein, hoch);
        stift.lineTo(stein, hoch + 31);
      }
    }
  }
  stift.stroke();
  klebe(stift, eck([-24, -219], [0, -250], [24, -219]), '#ffe07a', 2);
  klebe(stift, block([-44, -58], 42, 58, 4), '#5a3a2a', 2);
  stift.restore();
}

/** Mumie, die hinter der Tür Verstecken spielt. */
export function winkeMumie(stift: Stift, x: number, y: number): void {
  strich(stift, ['#f4ecd8', 11], [x + 14, y - 44], [x + 34, y - 74]);
  klebe(stift, block([x - 18, y - 88], 36, 90, 16), '#fff8e6', 3);
  for (let i = 0; i < 6; i += 1) {
    const hoch = y - 76 + i * 14;
    strich(stift, ['#c8b890', 2.5], [x - 17, hoch], [x + 17, hoch - 5 + (i % 2) * 8]);
  }
  klebe(stift, block([x - 15, y - 74], 30, 13, 4), '#4a3a40', 0);
  auge(stift, x - 6, y - 67, 5);
  auge(stift, x + 7, y - 67, 5);
}

export function stelleWuestenpalme(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, eck([-15, 0], [-2, -110], [8, -216], [26, -212], [18, -100], [17, 0]), '#b07a44', 5);
  for (let i = 0; i < 7; i += 1) {
    strich(stift, ['#7d5230', 4], [-12 + i * 2.6, -20 - i * 28], [18 + i * 1.2, -28 - i * 27]);
  }
  for (const [weit, hoch, farbe] of [
    [-110, -150, '#2f8f5a'],
    [118, -160, '#2f8f5a'],
    [-96, -236, '#4cb46a'],
    [104, -244, '#4cb46a'],
    [-40, -300, '#6cd07c'],
    [54, -304, '#6cd07c'],
  ] as const) {
    const [bauchX, bauchY] = [weit * 0.55 + 8, hoch - 34];
    klebe(stift, eck([16, -220], [bauchX, bauchY], [weit, hoch], [bauchX, bauchY + 32]), farbe, 4);
    strich(stift, ['rgb(255 255 255 / 35%)', 3], [16, -218], [bauchX, bauchY + 12], [weit, hoch]);
  }
  for (const [weit, hoch] of [
    [2, -206],
    [28, -204],
    [15, -190],
  ] as const) {
    klebe(stift, oval([weit, hoch], 12, 14), '#8a4a24', 2);
  }
  stift.restore();
}

/** Beduinenzelt mit Streifen, Teppich und Teekanne. */
export function stelleKamelzelt(stift: Stift, farbe = '#d8485a'): void {
  strich(stift, ['#8a5a34', 7], [150, 40], [150, 6]);
  klebe(stift, eck([150, 6], [194, 16], [150, 28]), '#ffd043', 2);
  klebe(stift, eck([16, 220], [58, 100], [150, 34], [242, 100], [284, 220]), farbe, 6);
  for (const [oben, links, rechts] of [
    [124, 52, 82],
    [176, 104, 134],
    [218, 166, 196],
  ] as const) {
    klebe(stift, eck([150, 38], [links, 220], [rechts, 220]), '#fff0c8', 0);
    punkt(stift, [oben, 98], 5, '#ffd043');
  }
  klebe(stift, eck([150, 74], [106, 220], [194, 220]), '#4a2c40', 3);
  klebe(stift, eck([150, 74], [106, 220], [128, 220]), '#ffd98a', 2);
  klebe(stift, eck([150, 74], [194, 220], [172, 220]), '#ffd98a', 2);
  klebe(stift, eck([96, 226], [204, 226], [222, 238], [78, 238]), '#3a8ac0', 2);
  klebe(stift, oval([244, 212], 21, 20), '#d8a838', 3);
  strich(stift, ['#d8a838', 7], [262, 212], [276, 196]);
  punkt(stift, [244, 190], 5, '#fff0c8');
}

/** Sandstein mit eingeritzten Bildern. */
export function ritzeZeichen(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.strokeStyle = '#a06a34';
  stift.lineWidth = 4;
  for (let hoch = 0, reihe = 0; hoch < hoehe; hoch += 58, reihe += 1) {
    stift.strokeRect(x - 4, y + hoch, breite + 8, 58);
    for (let weit = 30, i = 0; weit < breite - 10; weit += 52, i += 1) {
      const [mx, my] = [x + weit, y + hoch + 29];
      if ((i + reihe) % 3 === 0) {
        klebe(stift, oval([mx, my], 17, 9), '#fff0c8', 0);
        punkt(stift, [mx, my], 6, '#3a6a9c');
      } else if ((i + reihe) % 3 === 1) {
        strich(
          stift,
          ['#b8543a', 5],
          [mx - 16, my],
          [mx - 5, my - 11],
          [mx + 5, my],
          [mx + 16, my - 11],
        );
        strich(
          stift,
          ['#b8543a', 5],
          [mx - 16, my + 13],
          [mx - 5, my + 2],
          [mx + 5, my + 13],
          [mx + 16, my + 2],
        );
      } else {
        klebe(stift, eck([mx - 14, my + 14], [mx, my - 14], [mx + 14, my + 14]), '#d8963a', 0);
      }
    }
  }
}

/** Kaktusstachel an Kaktusstachel. */
export function setzeKakteen(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 40));
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    const hoch = hoehe * (0.86 + (i % 2) * 0.12);
    const unten = RAND + hoehe;
    klebe(
      stift,
      block([x - 14, unten - hoch], 28, hoch, 14),
      i % 2 === 0 ? '#4cae5a' : '#3a9450',
      3,
    );
    for (const [seite, anteil] of [
      [-1, 0.75],
      [1, 0.55],
      [-1, 0.3],
      [1, 0.85],
    ] as const) {
      const spitze = unten - hoch * anteil;
      strich(stift, ['#fffbe0', 3], [x + seite * 6, spitze], [x + seite * 19, spitze - 6]);
    }
    punkt(stift, [x, unten - hoch], 6, '#ff6f9a');
  }
}

export const wuestenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 1) {
    klebe(stift, kuppel(x, y + 4, 92, 30), '#f0c878', 4);
    klebe(stift, kuppel(x - 6, y - 16, 34, 30), '#fff4dc', 3);
    punkt(stift, [x - 18, y - 28], 7, '#4a3a40');
    punkt(stift, [x + 4, y - 28], 7, '#4a3a40');
    laechle(stift, x - 6, y - 26, 9);
    return;
  }
  klebe(stift, kuppel(x, y + 4, 78, 26), '#e8b860', 4);
  klebe(stift, block([x - 16, y - 88], 32, 92, 16), '#4cae5a', 4);
  strich(stift, ['#4cae5a', 17], [x + 14, y - 34], [x + 40, y - 38], [x + 40, y - 66]);
  strich(stift, ['#4cae5a', 15], [x - 14, y - 22], [x - 36, y - 26], [x - 36, y - 48]);
  punkt(stift, [x, y - 90], 9, '#ff6f9a');
  punkt(stift, [x + 40, y - 70], 7, '#ff6f9a');
};
