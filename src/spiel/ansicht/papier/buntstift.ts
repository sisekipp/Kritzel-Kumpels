import { zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import type { Stift } from './zeichenblatt.ts';

export const KONTUR = '#2b2b2b';

export interface Rahmen {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

export interface Ausmalen {
  readonly rahmen: Rahmen;
  readonly farbe: string;
  /** Abstand der Striche; kleiner bedeutet dichter. */
  readonly abstand?: number;
}

/** Malt eine Fläche mit schrägen, leicht zittrigen Buntstiftstrichen aus. */
export function maleAus(stift: Stift, pfad: Path2D, zufall: Zufall, ausmalen: Ausmalen): void {
  const { rahmen, farbe, abstand = 5 } = ausmalen;
  stift.save();
  stift.clip(pfad);
  stift.fillStyle = farbe;
  stift.globalAlpha = 0.72;
  stift.fill(pfad);
  stift.strokeStyle = farbe;
  for (let x = rahmen.x - rahmen.hoehe; x < rahmen.x + rahmen.breite; x += abstand) {
    stift.globalAlpha = zwischen(zufall, 0.15, 0.6);
    stift.lineWidth = zwischen(zufall, 1.5, 4);
    stift.beginPath();
    stift.moveTo(x + zwischen(zufall, -3, 3), rahmen.y + rahmen.hoehe);
    stift.lineTo(x + rahmen.hoehe * 0.6 + zwischen(zufall, -6, 6), rahmen.y);
    stift.stroke();
  }
  stift.restore();
}

/** Zieht den Rand zweimal leicht versetzt nach, wie von Hand. */
export function zieheNach(stift: Stift, pfad: Path2D, breite = 5): void {
  stift.save();
  stift.strokeStyle = KONTUR;
  stift.lineWidth = breite;
  stift.globalAlpha = 0.85;
  stift.stroke(pfad);
  stift.translate(1.2, -0.8);
  stift.lineWidth = breite * 0.45;
  stift.stroke(pfad);
  stift.restore();
}
