import { auge, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const LEUCHTEN = ['#7ff0d8', '#d8a0ff', '#8fc8ff', '#ff9ad8'] as const;
export const leuchtfarbe = (i: number) => LEUCHTEN[i % LEUCHTEN.length] ?? LEUCHTEN[0];

/** Weicher Schein um etwas, das leuchtet. */
function scheine(stift: Stift, x: number, y: number, radius: number): void {
  const schein = stift.createRadialGradient(x, y, 0, x, y, radius);
  schein.addColorStop(0, 'rgb(220 255 245 / 42%)');
  schein.addColorStop(1, 'rgb(220 255 245 / 0%)');
  stift.fillStyle = schein;
  stift.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function stelleLeuchtpilz(
  stift: Stift,
  { x, y, hoehe, farbe }: { x: number; y: number; hoehe: number; farbe: string },
): void {
  const [halb, kappe] = [hoehe * 0.42, y - hoehe * 0.62];
  scheine(stift, x, kappe, hoehe * 0.85);
  klebe(
    stift,
    eck(
      [x - hoehe * 0.1, kappe],
      [x + hoehe * 0.1, kappe],
      [x + hoehe * 0.14, y],
      [x - hoehe * 0.14, y],
    ),
    '#f0e8ff',
    4,
  );
  klebe(stift, oval([x, kappe], halb * 0.9, hoehe * 0.07), '#fff6ff', 1);
  klebe(stift, kuppel(x, kappe, halb, hoehe * 0.42), farbe, 5);
  for (const [weit, hoch, radius] of [
    [-0.5, 0.12, 0.06],
    [0.1, 0.27, 0.075],
    [0.55, 0.12, 0.05],
    [-0.12, 0.1, 0.045],
  ] as const) {
    punkt(stift, [x + weit * halb, kappe - hoch * hoehe], radius * hoehe, 'rgb(255 255 255 / 80%)');
  }
}

function haengeLichtchen(stift: Stift, x: number, y: number, h: number): void {
  for (let i = 0; i < 7; i += 1) {
    const ort = [x + Math.sin(i * 2.4) * h * 0.34, y - h * (0.72 + ((i * 17) % 30) / 100)] as const;
    punkt(stift, ort, 9, 'rgb(255 250 170 / 30%)');
    punkt(stift, ort, 4, '#fff8b0');
  }
}

/** Alter Baum mit Gesicht und geschwungenen Ästen. */
export function stelleZauberbaum(stift: Stift, x: number, y: number, hoehe: number): void {
  const h = hoehe;
  for (const [weit, hoch, radius, farbe] of [
    [-0.3, 0.72, 0.2, '#3f7a8a'],
    [0.32, 0.76, 0.2, '#4a6aa0'],
    [0, 0.92, 0.25, '#4f8a98'],
    [-0.14, 0.82, 0.16, '#6aa8b0'],
    [0.16, 0.9, 0.14, '#7a8ad0'],
  ] as const) {
    klebe(stift, oval([x + weit * h, y - hoch * h], radius * h, radius * h * 0.84), farbe, 5);
  }
  for (const seite of [-1, 1]) {
    strich(
      stift,
      ['#4a3a5a', h * 0.05],
      [x, y - h * 0.4],
      [x + seite * h * 0.16, y - h * 0.56],
      [x + seite * h * 0.26, y - h * 0.62],
    );
  }
  klebe(
    stift,
    eck(
      [x - h * 0.17, y],
      [x - h * 0.08, y - h * 0.3],
      [x - h * 0.09, y - h * 0.62],
      [x + h * 0.09, y - h * 0.62],
      [x + h * 0.08, y - h * 0.3],
      [x + h * 0.18, y],
    ),
    '#6a5478',
    6,
  );
  auge(stift, x - h * 0.035, y - h * 0.36, h * 0.024);
  auge(stift, x + h * 0.045, y - h * 0.36, h * 0.024);
  laechle(stift, x, y - h * 0.31, h * 0.035);
  haengeLichtchen(stift, x, y, hoehe);
}

/** Kringel und Funken, wie von einem Zauberstab hingemalt. */
export function streueFunken(stift: Stift, x: number, y: number, farbe: string): void {
  for (let i = 0; i < 6; i += 1) {
    const [fx, fy] = [x + ((i * 61) % 150), y + ((i * 43) % 110)];
    const weit = 7 + (i % 3) * 5;
    const stern = eck(
      [fx, fy - weit],
      [fx + weit * 0.25, fy - weit * 0.25],
      [fx + weit, fy],
      [fx + weit * 0.25, fy + weit * 0.25],
      [fx, fy + weit],
      [fx - weit * 0.25, fy + weit * 0.25],
      [fx - weit, fy],
      [fx - weit * 0.25, fy - weit * 0.25],
    );
    klebe(stift, stern, i % 2 === 0 ? farbe : '#fff8c8', 0);
  }
}

/** Haus in einem Pilz mit rundem Fenster. */
export function stellePilzhaus(stift: Stift): void {
  klebe(stift, eck([92, 130], [228, 130], [248, 306], [72, 306]), '#fff0dc', 6);
  klebe(stift, kuppel(160, 146, 148, 128), '#c06ad0', 6);
  for (const [x, y, radius] of [
    [84, 104, 17],
    [150, 52, 22],
    [222, 96, 19],
    [168, 118, 13],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.86), '#fff4ff', 1);
  }
  klebe(stift, kuppel(160, 306, 33, 92), '#7a5438', 3);
  punkt(stift, [180, 262], 5, '#ffd043');
  for (const x of [108, 212]) {
    klebe(stift, oval([x, 204], 19, 19), '#7a5438', 2);
    klebe(stift, oval([x, 204], 14, 14), '#ffe98a', 0);
    strich(stift, ['#7a5438', 3], [x - 14, 204], [x + 14, 204]);
    strich(stift, ['#7a5438', 3], [x, 190], [x, 218]);
  }
}

export function stelleKessel(stift: Stift): void {
  for (const [x, winkel] of [
    [74, 0.5],
    [146, -0.5],
  ] as const) {
    klebe(stift, oval([x, 186], 40, 9, winkel * 0.5), '#8a5f38', 2);
  }
  scheine(stift, 110, 84, 84);
  klebe(stift, oval([110, 126], 78, 58), '#4a4468', 6);
  klebe(stift, oval([110, 82], 68, 18), '#6a648c', 3);
  klebe(stift, oval([110, 82], 56, 12), '#7ff0a8', 0);
  for (const [x, y, radius] of [
    [86, 64, 11],
    [120, 52, 15],
    [142, 70, 8],
    [102, 32, 8],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius), '#a8ffc8', 1);
  }
  strich(stift, ['rgb(255 255 255 / 30%)', 8], [54, 112], [58, 144]);
}

export const waldrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 2 === 0) {
    stelleLeuchtpilz(stift, { x: x - 26, y: y + 4, hoehe: 106, farbe: leuchtfarbe(nummer) });
    stelleLeuchtpilz(stift, { x: x + 38, y: y + 4, hoehe: 66, farbe: leuchtfarbe(nummer + 1) });
    return;
  }
  for (let i = 0; i < 7; i += 1) {
    const weit = (i - 3) * 15;
    const spitze = [x + weit * 1.9, y - 88 + Math.abs(weit) * 0.8] as const;
    strich(
      stift,
      [i % 2 === 0 ? '#3f7a80' : '#5fa098', 9],
      [x + weit * 0.5, y],
      [x + weit * 1.4, y - 58],
      spitze,
    );
  }
  punkt(stift, [x + 8, y - 104], 5, '#fff8b0');
};

export function maleWaldbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const farbe = nummer === 0 ? '#b88af8' : '#5fd8c8';
  stelleLeuchtpilz(stift, { x: breite / 2 - 18, y: hoehe, hoehe: hoehe * 0.92, farbe });
  stelleLeuchtpilz(stift, { x: breite / 2 + 56, y: hoehe, hoehe: hoehe * 0.5, farbe: '#ff9ad8' });
}
