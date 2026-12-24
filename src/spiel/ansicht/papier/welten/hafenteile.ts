import { block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

/** Segel, das sich im Wind bläht. */
function hisse(
  stift: Stift,
  [x, y]: readonly [number, number],
  [breit, hoch]: readonly [number, number],
): void {
  const segel = new Path2D();
  segel.moveTo(x - breit / 2, y);
  segel.lineTo(x + breit / 2, y);
  segel.quadraticCurveTo(x + breit * 0.72, y + hoch / 2, x + breit * 0.48, y + hoch);
  segel.quadraticCurveTo(x, y + hoch * 0.82, x - breit * 0.48, y + hoch);
  segel.quadraticCurveTo(x - breit * 0.3, y + hoch / 2, x - breit / 2, y);
  const rahmen = { x: x - breit * 0.6, y, breite: breit * 1.3, hoehe: hoch };
  klebe(stift, { pfad: segel, rahmen }, '#fff6e2', 4);
  stift.save();
  stift.clip(segel);
  for (let i = 0; i < 3; i += 1) {
    stift.fillStyle = 'rgb(228 80 90 / 75%)';
    stift.fillRect(rahmen.x, y + hoch * (0.12 + i * 0.32), rahmen.breite, hoch * 0.13);
  }
  stift.restore();
  strich(stift, ['#7a5234', 9], [x - breit * 0.56, y], [x + breit * 0.56, y]);
}

/** Piratenschiff mit zwei Masten; auf der Flagge lacht ein Smiley. */
export function stelleSchiff(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [mast, hoch] of [
    [-62, 280],
    [64, 330],
  ] as const) {
    strich(stift, ['#6a4830', 14], [mast, -70], [mast, -hoch]);
    hisse(stift, [mast, -hoch + 26], [128, 78]);
    hisse(stift, [mast, -hoch + 116], [152, 86]);
  }
  klebe(stift, eck([66, -334], [130, -320], [122, -292], [66, -284]), '#3a3048', 3);
  punkt(stift, [92, -308], 13, '#ffd043');
  punkt(stift, [88, -311], 2, '#3a3048');
  punkt(stift, [97, -311], 2, '#3a3048');
  laechle(stift, 92, -308, 6);
  klebe(
    stift,
    eck([-176, -118], [-128, -84], [128, -84], [190, -132], [146, 6], [-118, 6]),
    '#a8683c',
    6,
  );
  strich(stift, ['#ffd043', 9], [-132, -72], [150, -72]);
  strich(stift, ['#7f4c2a', 4], [-128, -36], [154, -36]);
  for (const weit of [-84, -28, 28, 84]) {
    klebe(stift, block([weit - 13, -62], 26, 24, 4), '#4a2f22', 0);
    klebe(stift, oval([weit + 4, -49], 9, 9), '#7d8aa3', 1);
  }
  stift.restore();
}

/** Halbe Breite eines Streifens; nach oben wird der Turm schmaler. */
const turmbreite = (anteil: number) => 42 - 16 * anteil;

export function stelleLeuchtturm(stift: Stift, x: number, y: number, hoehe: number): void {
  klebe(
    stift,
    eck([x - 44, y], [x - 28, y - hoehe], [x + 28, y - hoehe], [x + 44, y]),
    '#fffaf0',
    6,
  );
  for (let i = 0; i < 3; i += 1) {
    const [unten, oben] = [0.08 + i * 0.32, 0.24 + i * 0.32];
    klebe(
      stift,
      eck(
        [x - turmbreite(unten), y - hoehe * unten],
        [x - turmbreite(oben), y - hoehe * oben],
        [x + turmbreite(oben), y - hoehe * oben],
        [x + turmbreite(unten), y - hoehe * unten],
      ),
      '#e4505a',
      0,
    );
  }
  for (const radius of [66, 44]) {
    punkt(stift, [x, y - hoehe - 24], radius, 'rgb(255 236 150 / 22%)');
  }
  klebe(stift, block([x - 21, y - hoehe - 42], 42, 44, 4), '#ffe98a', 3);
  klebe(stift, block([x - 36, y - hoehe - 6], 72, 11, 3), '#4b5a7a', 3);
  klebe(stift, kuppel(x, y - hoehe - 40, 28, 26), '#4b5a7a', 3);
}

export function stelleTruhe(stift: Stift): void {
  for (let i = 0; i < 9; i += 1) {
    klebe(
      stift,
      oval([54 + i * 18, 72 - (i % 3) * 9], 14, 12),
      i % 4 === 1 ? '#ff7ab0' : '#ffd043',
      2,
    );
  }
  klebe(stift, eck([24, 60], [34, 8], [204, 8], [214, 60]), '#9a5f34', 5);
  klebe(stift, block([22, 76], 194, 78, 8), '#a8683c', 6);
  for (const x of [48, 176]) {
    klebe(stift, block([x, 76], 15, 78, 2), '#ffc53d', 0);
  }
  klebe(stift, block([104, 82], 30, 34, 6), '#ffd043', 3);
  punkt(stift, [119, 96], 5, '#5a3a22');
}

export function stelleAnker(stift: Stift): void {
  strich(stift, ['#3f4c6a', 24], [110, 50], [110, 214]);
  strich(stift, ['#6d7fa8', 15], [110, 50], [110, 214]);
  strich(stift, ['#6d7fa8', 15], [66, 84], [154, 84]);
  for (const [breit, farbe] of [
    [26, '#3f4c6a'],
    [16, '#6d7fa8'],
  ] as const) {
    stift.strokeStyle = farbe;
    stift.lineWidth = breit;
    stift.beginPath();
    stift.arc(110, 138, 82, 0.1 * Math.PI, 0.9 * Math.PI);
    stift.stroke();
    stift.lineWidth = breit * 0.6;
    stift.beginPath();
    stift.arc(110, 30, 20, 0, 2 * Math.PI);
    stift.stroke();
  }
}

export const hafenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    for (const weit of [-34, 34]) {
      klebe(stift, block([x + weit - 24, y - 64], 48, 70, 12), '#b0743f', 4);
      strich(stift, ['#5a6580', 6], [x + weit - 24, y - 46], [x + weit + 24, y - 46]);
      strich(stift, ['#5a6580', 6], [x + weit - 24, y - 16], [x + weit + 24, y - 16]);
    }
    return;
  }
  if (nummer % 3 === 1) {
    for (let i = 0; i < 4; i += 1) {
      const links = x - 66 + i * 38;
      klebe(stift, block([links, y - 82 + (i % 2) * 10], 20, 90, 5), '#8a5a38', 4);
    }
    strich(
      stift,
      ['#e8d5a8', 8],
      [x - 58, y - 56],
      [x - 20, y - 38],
      [x + 18, y - 56],
      [x + 56, y - 40],
    );
    return;
  }
  for (let i = 0; i < 6; i += 1) {
    const ort = [x - 40 + (i % 3) * 40, y - 14 - Math.floor(i / 3) * 26] as const;
    klebe(stift, oval([ort[0] + Math.floor(i / 3) * 16, ort[1]], 21, 19), '#4b5670', 3);
  }
};

export function maleHafenbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    klebe(stift, oval([mitte, hoehe - 48], 56, 56), '#e4505a', 5);
    for (let i = 0; i < 4; i += 1) {
      const winkel = (i / 4) * 2 * Math.PI + 0.7;
      punkt(
        stift,
        [mitte + Math.cos(winkel) * 42, hoehe - 48 + Math.sin(winkel) * 42],
        14,
        '#fffaf0',
      );
    }
    punkt(stift, [mitte, hoehe - 48], 25, 'rgb(60 50 90 / 85%)');
    return;
  }
  for (let i = 0; i < 4; i += 1) {
    klebe(
      stift,
      oval([mitte, hoehe - 14 - i * 21], 70 - i * 7, 16),
      i % 2 === 0 ? '#e0c48a' : '#cfae70',
      3,
    );
  }
}
