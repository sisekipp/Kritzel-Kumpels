import { eck, klebe, oval, punkt, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { KACHELBREITE } from '../kachel.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Zeltplane von innen: Alle Bahnen laufen oben am Mast zusammen. */
export function spannePlane(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#ffe0a8', '#ffeccc', '#fff6e4']);
  const mitte = KACHELBREITE / 2;
  for (let i = -9; i < 9; i += 2) {
    stift.fillStyle = 'rgb(232 128 118 / 62%)';
    stift.beginPath();
    stift.moveTo(mitte + i * 9, -20);
    stift.lineTo(mitte + (i + 1) * 9, -20);
    stift.quadraticCurveTo(mitte + (i + 1) * 60, 210, mitte + (i + 1) * 128, hoehe);
    stift.lineTo(mitte + i * 128, hoehe);
    stift.quadraticCurveTo(mitte + i * 60, 210, mitte + i * 9, -20);
    stift.fill();
  }
  // Zwei Scheinwerfer
  for (const [x, ziel] of [
    [250, 470],
    [1110, 890],
  ] as const) {
    const schein = stift.createLinearGradient(x, 0, ziel, hoehe * 0.8);
    schein.addColorStop(0, 'rgb(255 255 240 / 70%)');
    schein.addColorStop(1, 'rgb(255 255 240 / 0%)');
    stift.fillStyle = schein;
    stift.beginPath();
    stift.moveTo(x - 14, 0);
    stift.lineTo(x + 14, 0);
    stift.lineTo(ziel + 170, hoehe);
    stift.lineTo(ziel - 170, hoehe);
    stift.fill();
  }
}

/** Trapez mit einer Maus, die im Schaukeln Zeitung liest. */
export function haengeTrapez(stift: Stift, x: number, y: number): void {
  for (const weit of [-52, 52]) {
    strich(stift, ['#8a5a34', 5], [x + weit * 0.8, 6], [x + weit, y]);
  }
  strich(stift, ['#ffd043', 10], [x - 66, y], [x + 66, y]);
  strich(stift, ['#8d97a8', 5], [x - 20, y - 8], [x - 44, y + 26], [x - 34, y + 40]);
  klebe(stift, oval([x, y - 22], 23, 24), '#a8b4c8', 3);
  klebe(stift, oval([x - 16, y - 62], 14, 14), '#a8b4c8', 3);
  klebe(stift, oval([x + 16, y - 62], 14, 14), '#a8b4c8', 3);
  klebe(stift, oval([x + 2, y - 48], 21, 18), '#a8b4c8', 3);
  punkt(stift, [x + 2, y - 51], 3.5, '#3a2f45');
  punkt(stift, [x + 14, y - 51], 3.5, '#3a2f45');
  punkt(stift, [x + 22, y - 45], 4, '#ef6f7b');
  klebe(
    stift,
    eck(
      [x + 14, y - 34],
      [x + 34, y - 28],
      [x + 54, y - 38],
      [x + 54, y - 8],
      [x + 34, y + 2],
      [x + 14, y - 4],
    ),
    '#fffaf0',
    2,
  );
  strich(stift, ['#8d97a8', 2], [x + 38, y - 20], [x + 50, y - 26]);
}
