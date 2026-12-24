import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';

const MESSING = ['#e8b04a', '#c87c4c', '#b8bccc', '#d89a3c'] as const;
export const metall = (i: number) => MESSING[i % MESSING.length] ?? MESSING[0];

/** Zahnrad um seine Mitte. */
export function dreheZahnrad(
  stift: Stift,
  [x, y]: readonly [number, number],
  radius: number,
  farbe: string,
): void {
  const zaehne = Math.max(8, Math.round(radius / 7));
  const pfad = new Path2D();
  for (let i = 0; i < zaehne * 4; i += 1) {
    const winkel = ((i + 0.5) / (zaehne * 4)) * 2 * Math.PI;
    const weit = i % 4 < 2 ? radius : radius * 0.82;
    pfad.lineTo(x + Math.cos(winkel) * weit, y + Math.sin(winkel) * weit);
  }
  pfad.closePath();
  const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
  klebe(stift, { pfad, rahmen }, farbe, 5);
  for (let i = 0; i < 5; i += 1) {
    const winkel = (i / 5) * 2 * Math.PI + 0.3;
    const ort = [x + Math.cos(winkel) * radius * 0.5, y + Math.sin(winkel) * radius * 0.5] as const;
    punkt(stift, ort, radius * 0.16, 'rgb(70 40 30 / 55%)');
  }
  klebe(stift, oval([x, y], radius * 0.2, radius * 0.2), '#fff0c8', 2);
}

/** Zifferblatt mit Gesicht. */
export function klebeZifferblatt(stift: Stift, x: number, y: number, radius: number): void {
  klebe(stift, oval([x, y], radius, radius), '#8a5030', 4);
  klebe(stift, oval([x, y], radius * 0.84, radius * 0.84), '#fff8e4', 1);
  for (let i = 0; i < 12; i += 1) {
    const winkel = (i / 12) * 2 * Math.PI;
    punkt(
      stift,
      [x + Math.cos(winkel) * radius * 0.7, y + Math.sin(winkel) * radius * 0.7],
      radius * 0.05,
      '#8a5030',
    );
  }
  auge(stift, x - radius * 0.26, y - radius * 0.1, radius * 0.15);
  auge(stift, x + radius * 0.26, y - radius * 0.1, radius * 0.15);
  // Die Zeiger sind sein Schnurrbart
  strich(
    stift,
    ['#5a3424', radius * 0.09],
    [x - radius * 0.5, y + radius * 0.16],
    [x, y + radius * 0.26],
    [x + radius * 0.42, y + radius * 0.1],
  );
  laechle(stift, x, y + radius * 0.34, radius * 0.18);
}

/** Standuhr; hinter der Scheibe schwingt das Pendel. */
export function stellePendeluhr(stift: Stift): void {
  klebe(stift, block([-66, -26], 132, 28, 5), '#8a4a2c', 5);
  klebe(stift, block([-48, -190], 96, 168, 4), '#b0683c', 5);
  klebe(stift, block([-34, -176], 68, 140, 6), '#4a2c38', 1);
  strich(stift, ['#ffd87a', 5], [0, -176], [14, -78]);
  klebe(stift, oval([15, -68], 20, 20), '#ffc83c', 3);
  klebe(stift, block([-62, -302], 124, 120, 10), '#b0683c', 6);
  klebe(stift, eck([-74, -296], [0, -346], [74, -296]), '#8a4a2c', 5);
  punkt(stift, [0, -316], 9, '#ffc83c');
  klebeZifferblatt(stift, 0, -242, 48);
}

/** Zahnrad auf einem Ständer, an dem eine Socke trocknet. */
export function stelleZahnrad(stift: Stift): void {
  klebe(stift, eck([-60, 0], [-12, -110], [12, -110], [60, 0]), '#7a5040', 5);
  dreheZahnrad(stift, [0, -122], 92, '#e8b04a');
  dreheZahnrad(stift, [72, -52], 48, '#c87c4c');
  strich(stift, ['#fffaf0', 3], [-88, -92], [-60, -88]);
  klebe(
    stift,
    eck([-90, -92], [-70, -90], [-70, -62], [-54, -52], [-56, -42], [-90, -48]),
    '#e4505a',
    2,
  );
}

/** Sanduhr, in der ein kleiner Strand entstanden ist. */
export function stelleSanduhr(stift: Stift): void {
  for (const y of [-20, -216]) {
    klebe(stift, block([-66, y], 132, 20, 6), '#a85c34', 5);
  }
  for (const x of [-54, 54]) {
    strich(stift, ['#8a4a2c', 9], [x, -16], [x, -200]);
  }
  klebe(
    stift,
    eck([-42, -196], [42, -196], [7, -110], [42, -20], [-42, -20], [-7, -110]),
    '#d8f0f4',
    3,
  );
  klebe(stift, eck([-26, -164], [26, -164], [4, -112], [-4, -112]), '#ffc860', 0);
  strich(stift, ['#ffc860', 4], [0, -112], [0, -40]);
  klebe(stift, kuppel(0, -20, 38, 28), '#ffc860', 1);
  strich(stift, ['#fffaf0', 3], [-20, -40], [-20, -72]);
  klebe(stift, kuppel(-20, -68, 17, 13), '#e4505a', 1);
}

/** Uhrenhäuschen mit rauchendem Teekessel obendrauf. */
export function stelleUhrenhaus(stift: Stift): void {
  klebe(stift, block([-80, -176], 160, 178, 4), '#c88850', 6);
  for (const y of [-40, -80, -140]) {
    strich(stift, ['rgb(110 60 30 / 40%)', 4], [-78, y], [78, y]);
  }
  klebe(stift, eck([-104, -168], [0, -262], [104, -168]), '#a8483c', 6);
  klebeZifferblatt(stift, 0, -124, 38);
  klebe(stift, block([-20, -64], 40, 66, 18), '#5a3424', 2);
  punkt(stift, [11, -30], 4, '#ffd043');
  klebe(stift, block([-12, -222], 24, 26, 3), '#4a2c38', 0);
  klebe(stift, oval([0, -206], 9, 9), '#6ab8d8', 1);
  for (const [x, lang] of [
    [-54, 40],
    [54, 64],
  ] as const) {
    strich(stift, ['#7a5040', 3], [x, 0], [x, -4]);
    klebe(stift, oval([x, -lang], 9, 17), '#b0683c', 2);
  }
}

/** Nieten und eingelegte Zahnräder auf Holzkisten. */
export function niete(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let i = 0; i * 34 < hoehe; i += 1) {
    strich(stift, ['rgb(90 50 30 / 26%)', 3], [x, y + 30 + i * 34], [x + breite, y + 30 + i * 34]);
  }
  for (let i = 0; i * 118 < breite - 60; i += 1) {
    for (let j = 0; j * 130 < hoehe - 50; j += 1) {
      const radius = 30 + ((i + j) % 2) * 9;
      dreheZahnrad(
        stift,
        [x + 58 + i * 118 + (j % 2) * 30, y + 66 + j * 130],
        radius,
        metall(i + j),
      );
    }
  }
  for (const [ecke, hoch] of [
    [x + 13, y + 13],
    [x + breite - 13, y + 13],
  ] as const) {
    punkt(stift, [ecke, hoch], 6, '#ffe08a');
  }
}
