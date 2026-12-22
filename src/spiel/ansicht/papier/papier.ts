import { zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import type { Rahmen } from './buntstift.ts';
import type { Stift } from './zeichenblatt.ts';

/** Fläche mit weichem Schatten, als läge ein Stück Pappe auf dem anderen. */
export function legeAuf(stift: Stift, pfad: Path2D, farbe: string, tiefe = 14): void {
  stift.save();
  stift.shadowColor = 'rgb(30 40 60 / 38%)';
  stift.shadowBlur = tiefe * 1.5;
  stift.shadowOffsetY = tiefe * -0.35;
  stift.fillStyle = farbe;
  stift.fill(pfad);
  stift.restore();
}

/** Feine helle und dunkle Fasern geben glatten Flächen eine Papierstruktur. */
export function streueFasern(stift: Stift, pfad: Path2D, zufall: Zufall, rahmen: Rahmen): void {
  const anzahl = Math.round((rahmen.breite * rahmen.hoehe) / 260);
  stift.save();
  stift.clip(pfad);
  stift.lineWidth = 0.9;
  for (let i = 0; i < anzahl; i += 1) {
    const x = rahmen.x + zufall() * rahmen.breite;
    const y = rahmen.y + zufall() * rahmen.hoehe;
    stift.strokeStyle = i % 2 === 0 ? 'rgb(255 255 255 / 22%)' : 'rgb(50 40 20 / 10%)';
    stift.beginPath();
    stift.moveTo(x, y);
    stift.lineTo(x + zwischen(zufall, -7, 7), y + zwischen(zufall, -4, 4));
    stift.stroke();
  }
  stift.restore();
}
