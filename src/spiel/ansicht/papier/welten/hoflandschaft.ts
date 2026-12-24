import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Windmühle mit Flügeln aus Papier. */
export function maleWindmuehle(stift: Stift): void {
  klebe(stift, eck([-46, 0], [-30, -170], [30, -170], [46, 0]), '#fff0d4', 5);
  klebe(stift, kuppel(0, -168, 36, 34), '#e4505a', 4);
  klebe(stift, block([-13, -44], 26, 44, 10), '#8a5a34', 2);
  klebe(stift, oval([0, -104], 12, 14), '#8fc9e8', 2);
  for (let i = 0; i < 4; i += 1) {
    stift.save();
    stift.translate(0, -176);
    stift.rotate(0.45 + (i * Math.PI) / 2);
    strich(stift, ['#8a5a34', 5], [0, 0], [0, -108]);
    klebe(stift, block([2, -108], 26, 82, 2), '#fffdf4', 2);
    strich(stift, ['#d8c4a0', 2], [2, -80], [28, -80]);
    strich(stift, ['#d8c4a0', 2], [2, -54], [28, -54]);
    stift.restore();
  }
  punkt(stift, [0, -176], 9, '#ffd043');
}

export function maleSilo(stift: Stift): void {
  klebe(stift, block([-38, -210], 76, 210, 4), '#c4d0dc', 5);
  klebe(stift, kuppel(0, -208, 40, 36), '#8c9cb4', 4);
  for (const y of [-170, -124, -78, -32]) {
    strich(stift, ['#93a2b8', 4], [-36, y], [36, y]);
  }
  strich(stift, ['#7a889c', 4], [22, -204], [22, 0]);
}

/** Wäscheleine mit der langen Unterhose vom Bauern. */
export function maleWaesche(stift: Stift): void {
  for (const x of [-120, 120]) {
    strich(stift, ['#8a5a34', 9], [x, 0], [x, -128]);
  }
  strich(stift, ['#fffaf0', 3], [-120, -122], [0, -108], [120, -122]);
  klebe(
    stift,
    eck([-92, -114], [-44, -110], [-40, -38], [-58, -38], [-66, -78], [-78, -38], [-96, -38]),
    '#fffdf6',
    3,
  );
  for (const [x, y] of [
    [-80, -98],
    [-58, -94],
    [-86, -64],
    [-50, -56],
  ] as const) {
    punkt(stift, [x, y], 5, '#ef6f7b');
  }
  klebe(stift, block([-18, -109], 44, 54, 3), '#5a9fe0', 3);
  klebe(
    stift,
    eck([46, -112], [66, -114], [66, -66], [86, -62], [84, -48], [46, -52]),
    '#ffd043',
    3,
  );
  for (const x of [-88, -48, -14, 22, 50, 64]) {
    strich(stift, ['#a86a3a', 5], [x, -120], [x, -106]);
  }
}

export function maleApfelbaum(stift: Stift): void {
  strich(stift, ['#8a5a34', 22], [0, 0], [-4, -110]);
  strich(stift, ['#8a5a34', 11], [0, -70], [40, -120]);
  for (const [x, y, radius] of [
    [-46, -146, 50],
    [46, -142, 48],
    [0, -190, 56],
    [0, -138, 48],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.85), x === 0 ? '#79c257' : '#66b04c', 4);
  }
  for (const [x, y] of [
    [-62, -150],
    [-24, -194],
    [22, -166],
    [58, -132],
    [-14, -128],
    [30, -212],
  ] as const) {
    klebe(stift, oval([x, y], 9, 9), '#e4404a', 2);
  }
}

/** Schwein, das in der Wanne statt im Schlamm badet. */
export function maleSchweinebad(stift: Stift): void {
  klebe(stift, oval([-4, -76], 36, 32), '#f7a8b8', 4);
  klebe(stift, eck([-34, -92], [-30, -116], [-12, -102]), '#f090a4', 2);
  klebe(stift, eck([6, -104], [26, -114], [28, -90]), '#f090a4', 2);
  klebe(stift, oval([4, -68], 14, 10), '#f090a4', 2);
  punkt(stift, [-1, -68], 3, '#8a4a5a');
  punkt(stift, [9, -68], 3, '#8a4a5a');
  auge(stift, -12, -84, 6);
  auge(stift, 14, -84, 6);
  laechle(stift, 4, -58, 7);
  klebe(stift, eck([-78, -52], [78, -52], [62, -6], [-62, -6]), '#9ab4cc', 5);
  klebe(stift, block([-84, -60], 168, 14, 7), '#c8d8e6', 3);
  for (const [x, radius] of [
    [-58, 13],
    [-36, 17],
    [36, 16],
    [58, 12],
  ] as const) {
    klebe(stift, oval([x, -62], radius, radius), '#ffffff', 1);
  }
}

/** Traktor ohne Räder; auf der roten Haube und dem Sitzbrett steht man. */
export function maleTraktor(stift: Stift): void {
  klebe(stift, block([60, 176], 210, 36, 8), '#3f7a3c', 4);
  klebe(stift, block([54, 140], 190, 60, 14), '#5cb04a', 6);
  klebe(stift, block([222, 150], 76, 58, 12), '#5cb04a', 5);
  klebe(stift, kuppel(92, 214, 54, 52), '#4a9a3c', 4);
  klebe(stift, kuppel(222, 218, 46, 42), '#4a9a3c', 4);
  klebe(stift, block([48, 136], 200, 16, 7), '#ffd043', 4);
  strich(stift, ['#6a7488', 11], [264, 152], [264, 88]);
  klebe(stift, eck([256, 90], [272, 90], [280, 78], [256, 78]), '#6a7488', 2);
  for (const [x, y, radius] of [
    [276, 62, 11],
    [262, 42, 14],
    [276, 20, 11],
  ] as const) {
    punkt(stift, [x, y], radius, 'rgb(255 255 255 / 75%)');
  }
  for (const x of [128, 148, 168]) {
    strich(stift, ['#357a30', 5], [x, 162], [x, 186]);
  }
  klebe(stift, oval([288, 176], 14, 14), '#fff6c0', 3);
  auge(stift, 262, 170, 9);
  laechle(stift, 272, 188, 11);
  klebe(stift, block([288, 200], 26, 11, 5), '#c8d0dc', 3);
}

/** Traktorrad mit grobem Profil, die Nabe in der Blattmitte. */
export function maleTraktorrad(stift: Stift): void {
  for (let i = 0; i < 12; i += 1) {
    const winkel = (i / 12) * 2 * Math.PI;
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    strich(
      stift,
      ['#3a3848', 7],
      [30 + quer * 22, 45 + hoch * 22],
      [30 + quer * 29, 45 + hoch * 29],
    );
  }
  klebe(stift, oval([30, 45], 25, 25), '#4a4858', 2);
  klebe(stift, oval([30, 45], 15, 15), '#ffd043', 2);
  for (let i = 0; i < 5; i += 1) {
    const winkel = (i / 5) * 2 * Math.PI;
    punkt(stift, [30 + Math.cos(winkel) * 9, 45 + Math.sin(winkel) * 9], 2.6, '#a8781c');
  }
  punkt(stift, [30, 45], 4.5, '#e4505a');
}

/** Distelgestrüpp mit lila Köpfen. */
export function maleDisteln(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(14, 14);
  const anzahl = Math.max(3, Math.round(breite / 26));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const oben = i % 2 === 0 ? 12 : 22;
    strich(stift, ['#3f7a3c', 5], [x, hoehe], [x, oben]);
    for (const seite of [-1, 1]) {
      klebe(
        stift,
        eck([x, hoehe - 4], [x + seite * 15, hoehe * 0.5], [x, hoehe * 0.6]),
        '#5a9a4a',
        1,
      );
    }
    klebe(stift, oval([x, oben + 5], 8, 7), '#4a8a44', 1);
    for (const weit of [-8, -3, 3, 8]) {
      strich(stift, ['#c060d0', 3.5], [x, oben + 2], [x + weit, oben - 10]);
    }
  }
}
