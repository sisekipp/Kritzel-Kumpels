import type { Form } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

const TINTE = '#26202e';

/** Mit Wachsstift ausgemalt, nicht ganz bis zum Rand, und schwarz umkrakelt. */
export function kritzle(stift: Stift, { pfad, rahmen }: Form, farbe: string, dick = 5): void {
  const { x, y, breite, hoehe } = rahmen;
  stift.save();
  stift.fillStyle = '#fffdf6';
  stift.fill(pfad);
  stift.clip(pfad);
  stift.globalAlpha = 0.72;
  stift.fillStyle = farbe;
  stift.fillRect(x, y, breite, hoehe);
  stift.globalAlpha = 0.6;
  stift.strokeStyle = farbe;
  stift.lineWidth = 7;
  stift.beginPath();
  for (let weit = -hoehe; weit < breite; weit += 12) {
    stift.moveTo(x + weit, y + hoehe);
    stift.lineTo(x + weit + hoehe * 0.8, y);
  }
  stift.stroke();
  stift.restore();
  umrande(stift, pfad, dick);
}

/** Zwei Linien, die nicht genau aufeinander liegen. */
function umrande(stift: Stift, pfad: Path2D, dick = 5): void {
  stift.save();
  stift.lineJoin = 'round';
  stift.strokeStyle = TINTE;
  stift.lineWidth = dick;
  stift.stroke(pfad);
  stift.translate(1.8, -1.6);
  stift.lineWidth = dick * 0.4;
  stift.stroke(pfad);
  stift.restore();
}

/** Schwarze Linie, die beim Malen ein wenig gewackelt hat. */
export function krakle(
  stift: Stift,
  [farbe, dick]: readonly [string, number],
  ...punkte: readonly (readonly [number, number])[]
): void {
  stift.strokeStyle = farbe;
  stift.lineWidth = dick;
  stift.lineJoin = 'round';
  stift.beginPath();
  punkte.forEach(([x, y], i) => {
    const [vorX, vorY] = punkte[i - 1] ?? [x, y];
    const wackeln = i % 2 === 0 ? 4 : -4;
    stift.quadraticCurveTo((x + vorX) / 2 + wackeln, (y + vorY) / 2 - wackeln, x, y);
  });
  stift.stroke();
}

/** Punktaugen und Strichmund, wie Kinder Gesichter malen. */
export function gesicht(stift: Stift, x: number, y: number, weit = 12): void {
  stift.fillStyle = TINTE;
  for (const seite of [-1, 1]) {
    stift.beginPath();
    stift.arc(x + seite * weit, y, weit * 0.3, 0, 2 * Math.PI);
    stift.fill();
  }
  stift.strokeStyle = TINTE;
  stift.lineWidth = weit * 0.28;
  stift.beginPath();
  stift.arc(x, y + weit * 0.4, weit * 0.9, 0.12 * Math.PI, 0.88 * Math.PI);
  stift.stroke();
}
