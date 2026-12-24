import { eck, klebe, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

export function maleRitterbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    strich(stift, ['#8a5a34', 6], [mitte, hoehe], [mitte, hoehe * 0.3]);
    klebe(
      stift,
      eck([mitte, hoehe * 0.3], [mitte + 36, hoehe * 0.42], [mitte, hoehe * 0.56]),
      '#e4505a',
      2,
    );
    return;
  }
  for (let i = -2; i <= 2; i += 1) {
    const ort = [mitte + i * 17, hoehe * (0.5 + Math.abs(i) * 0.1)] as const;
    strich(stift, ['#4f9f45', 5], [mitte + i * 6, hoehe], ort);
    punkt(stift, ort, 9, i % 2 === 0 ? '#fffaf0' : '#a878d0');
    punkt(stift, ort, 4, '#ffd043');
  }
}

const ranke = (x: number, hoehe: number, i: number) =>
  hoehe * 0.58 + Math.sin(x * 0.075 + (i % 2) * Math.PI) * hoehe * 0.32;

/** Dornenranken mit Rosen: Nur eine Rüstung hält das aus. */
export function maleDornen(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(14, 14);
  for (const [i, farbe] of ['#3f6a3c', '#5a8f4a'].entries()) {
    stift.strokeStyle = farbe;
    stift.lineWidth = 8;
    stift.beginPath();
    for (let x = 0; x <= breite; x += 5) {
      stift.lineTo(x, ranke(x, hoehe, i));
    }
    stift.stroke();
  }
  for (let x = 9, i = 0; x < breite; x += 15, i += 1) {
    const y = ranke(x, hoehe, i);
    klebe(stift, eck([x - 6, y - 2], [x + 2, y - 17], [x + 6, y - 2]), '#f4e8d0', 1);
    klebe(stift, eck([x - 4, y + 2], [x + 3, y + 12], [x + 6, y + 2]), '#f4e8d0', 1);
  }
  for (let x = 34, i = 0; x < breite - 10; x += 62, i += 1) {
    const y = hoehe * (i % 2 === 0 ? 0.36 : 0.7);
    klebe(stift, oval([x, y], 12, 11), '#e4404a', 2);
    klebe(stift, oval([x + 1, y - 1], 6, 5), '#ff8f9f', 0);
  }
}
