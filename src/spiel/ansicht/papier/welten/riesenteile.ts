import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

/** Eine Blume, so hoch wie ein Haus. */
export function stelleRiesenblume(
  stift: Stift,
  { x, y, hoehe, farbe }: { x: number; y: number; hoehe: number; farbe: string },
): void {
  strich(stift, ['#2f7a3a', 21], [x, y], [x + 8, y - hoehe * 0.5], [x, y - hoehe]);
  strich(stift, ['#5fb84f', 13], [x, y], [x + 8, y - hoehe * 0.5], [x, y - hoehe]);
  klebe(stift, oval([x - 36, y - hoehe * 0.34], 40, 15, 0.5), '#6fc45a', 3);
  klebe(stift, oval([x + 44, y - hoehe * 0.46], 40, 15, -0.5), '#57ad4a', 3);
  const radius = Math.min(58, hoehe * 0.24);
  for (let i = 0; i < 9; i += 1) {
    const winkel = (i / 9) * 2 * Math.PI;
    const ort = [x + Math.cos(winkel) * radius, y - hoehe + Math.sin(winkel) * radius] as const;
    klebe(stift, oval(ort, radius * 0.66, radius * 0.36, winkel), farbe, 3);
  }
  klebe(stift, oval([x, y - hoehe], radius * 0.62, radius * 0.62), '#ffd043', 3);
  auge(stift, x - radius * 0.2, y - hoehe - 3, radius * 0.12);
  auge(stift, x + radius * 0.24, y - hoehe - 3, radius * 0.12);
  laechle(stift, x, y - hoehe + 4, radius * 0.24);
}

/** Tontopf, in dem ein Mensch wohnen könnte. */
export function stelleTopf(
  stift: Stift,
  x: number,
  y: number,
  [breit, farbe]: readonly [number, string],
): void {
  const hoch = breit * 0.92;
  klebe(
    stift,
    eck(
      [x - breit * 0.46, y - hoch],
      [x + breit * 0.46, y - hoch],
      [x + breit * 0.34, y],
      [x - breit * 0.34, y],
    ),
    farbe,
    6,
  );
  klebe(stift, block([x - breit / 2, y - hoch - breit * 0.1], breit, breit * 0.22, 5), farbe, 6);
  strich(
    stift,
    ['rgb(255 255 255 / 40%)', 6],
    [x - breit * 0.32, y - hoch * 0.7],
    [x - breit * 0.25, y - hoch * 0.2],
  );
  for (let i = 0; i < 5; i += 1) {
    const weit = x + (i - 2) * breit * 0.17;
    klebe(
      stift,
      eck([weit - 9, y - hoch * 0.4], [weit, y - hoch * 0.58], [weit + 9, y - hoch * 0.4]),
      '#fff0d0',
      1,
    );
  }
}

export function stelleKanne(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  stift.strokeStyle = '#2f7f9a';
  stift.lineWidth = 17;
  stift.beginPath();
  stift.arc(76, -84, 50, -0.5 * Math.PI, 0.5 * Math.PI);
  stift.stroke();
  klebe(stift, eck([-70, -60], [-168, -146], [-152, -164], [-66, -96]), '#4fb0c8', 4);
  klebe(stift, eck([-186, -146], [-150, -184], [-140, -160], [-164, -134]), '#3f98b0', 3);
  klebe(stift, block([-76, -146], 152, 150, 16), '#4fb0c8', 6);
  klebe(stift, block([-82, -152], 164, 20, 7), '#7fd0e0', 4);
  klebe(stift, oval([0, -72], 30, 30), '#ffd043', 3);
  auge(stift, -9, -76, 6);
  auge(stift, 13, -76, 6);
  laechle(stift, 2, -68, 9);
  stift.restore();
}

/** Gartenzaun aus Buntstiften. */
export function baueZaun(
  stift: Stift,
  [von, bis]: readonly [number, number],
  y: number,
  hoehe: number,
): void {
  const farben = ['#ef8a7a', '#f6c85a', '#8fc97a', '#7fb8e0', '#c79be0'];
  for (const hoch of [0.3, 0.72]) {
    klebe(stift, block([von, y - hoehe * hoch], bis - von, 15, 3), '#e8d0a4', 3);
  }
  for (let x = von + 6, i = 0; x < bis - 30; x += 58, i += 1) {
    const farbe = farben[i % farben.length] ?? '#ef8a7a';
    klebe(stift, block([x, y - hoehe], 36, hoehe, 2), farbe, 4);
    klebe(
      stift,
      eck([x, y - hoehe + 2], [x + 18, y - hoehe - 42], [x + 36, y - hoehe + 2]),
      '#f3dcb4',
      3,
    );
    klebe(
      stift,
      eck([x + 11, y - hoehe - 24], [x + 18, y - hoehe - 42], [x + 25, y - hoehe - 24]),
      farbe,
      0,
    );
  }
}

export function legeErdbeere(stift: Stift): void {
  klebe(
    stift,
    eck([34, 70], [176, 60], [186, 110], [120, 196], [84, 194], [26, 116]),
    '#e8404f',
    6,
  );
  for (let i = 0; i < 15; i += 1) {
    const [reihe, spalte] = [Math.floor(i / 5), i % 5];
    const ort = [58 + spalte * 24 + reihe * 7, 94 + reihe * 27] as const;
    klebe(stift, oval(ort, 3.5, 5.5), '#ffe08a', 0);
  }
  for (let i = 0; i < 6; i += 1) {
    klebe(stift, oval([48 + i * 23, 62 - (i % 2) * 9], 25, 12, (i - 2.5) * 0.35), '#5fb84f', 2);
  }
  strich(stift, ['#3f8f3f', 11], [106, 54], [118, 16]);
  auge(stift, 84, 122, 8);
  auge(stift, 124, 119, 8);
  laechle(stift, 104, 134, 12);
}

export const gartenrand: Kleinteil = (stift, x, y, nummer) => {
  klebe(stift, kuppel(x, y + 4, 88, 40), '#6ab84f', 4);
  if (nummer % 2 === 0) {
    for (const [weit, hoch] of [
      [-40, 78],
      [6, 108],
      [46, 70],
    ] as const) {
      strich(stift, ['#4f9a42', 7], [x + weit, y], [x + weit, y - hoch]);
      klebe(stift, kuppel(x + weit, y - hoch + 6, 27, 24), '#e4505a', 3);
      punkt(stift, [x + weit - 9, y - hoch - 6], 4.5, '#fffaf0');
      punkt(stift, [x + weit + 8, y - hoch - 9], 4.5, '#fffaf0');
    }
    return;
  }
  for (let i = 0; i < 9; i += 1) {
    const weit = (i - 4) * 16;
    klebe(
      stift,
      eck([x + weit - 8, y], [x + weit * 1.5, y - 96 + ((i * 17) % 34)], [x + weit + 8, y]),
      i % 2 === 0 ? '#4f9f42' : '#8fd05f',
      2,
    );
  }
};

export function maleGartenbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  for (const [i, weit] of [-52, -26, 0, 26, 52].entries()) {
    const hoch = 72 + ((i * 31) % 42);
    klebe(
      stift,
      eck(
        [mitte + weit - 16, hoehe],
        [mitte + weit * 1.4, hoehe - hoch],
        [mitte + weit + 16, hoehe],
      ),
      i % 2 === 0 ? '#3f9a45' : '#7fc85a',
      3,
    );
  }
  if (nummer === 0) {
    klebe(stift, oval([mitte + 12, hoehe - 34], 32, 28), '#e4505a', 4);
    strich(stift, ['#3a2f45', 5], [mitte + 12, hoehe - 62], [mitte + 12, hoehe - 8]);
    punkt(stift, [mitte - 24, hoehe - 34], 14, '#3a2f45');
    for (const [px, py] of [
      [0, 46],
      [28, 44],
      [26, 24],
    ] as const) {
      punkt(stift, [mitte + px, hoehe - py], 5, '#3a2f45');
    }
  }
}
