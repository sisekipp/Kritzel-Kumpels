import { erzeugeZufall } from '../../kern/zufall.ts';
import { legePappe } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Untergrund rund um ein Level, das nicht auf der Wiese spielt. */
export const GEGENDEN = [
  { x: 1085, y: 600, breit: 215, hoch: 262, farbe: '#f3dba0', kante: '#c99f62' },
  { x: 1510, y: 655, breit: 200, hoch: 235, farbe: '#c3bfcd', kante: '#8a8598' },
  { x: 1950, y: 590, breit: 220, hoch: 250, farbe: '#f3f8ff', kante: '#a9bcdc' },
  { x: 2390, y: 640, breit: 205, hoch: 245, farbe: '#9a8fb8', kante: '#5d5280' },
  { x: 2790, y: 610, breit: 165, hoch: 240, farbe: '#5f5a94', kante: '#38346a' },
  { x: 3270, y: 640, breit: 215, hoch: 250, farbe: '#3f9a56', kante: '#24603a' },
  { x: 3730, y: 600, breit: 215, hoch: 250, farbe: '#f7b9d0', kante: '#c97a98' },
  { x: 4180, y: 640, breit: 210, hoch: 250, farbe: '#8fcf8a', kante: '#4f8a5a' },
  { x: 4610, y: 610, breit: 195, hoch: 245, farbe: '#d6b878', kante: '#96704a' },
  { x: 5170, y: 620, breit: 150, hoch: 190, farbe: '#f6e2b0', kante: '#c99f62' },
  { x: 5720, y: 600, breit: 200, hoch: 250, farbe: '#8a7aa8', kante: '#54466e' },
  { x: 6145, y: 620, breit: 200, hoch: 250, farbe: '#f4f8ff', kante: '#a8b8e0' },
  { x: 6570, y: 600, breit: 200, hoch: 250, farbe: '#d8b07a', kante: '#946440' },
  { x: 6995, y: 620, breit: 200, hoch: 250, farbe: '#a4c0dc', kante: '#5f7fa8' },
  { x: 7420, y: 600, breit: 200, hoch: 250, farbe: '#6fbf52', kante: '#3f8038' },
  { x: 7845, y: 620, breit: 200, hoch: 250, farbe: '#7a5468', kante: '#e0602c' },
  { x: 8270, y: 600, breit: 200, hoch: 250, farbe: '#4a8a84', kante: '#2a5058' },
  { x: 8695, y: 620, breit: 200, hoch: 250, farbe: '#a08cdc', kante: '#5f50a0' },
  { x: 9120, y: 600, breit: 200, hoch: 250, farbe: '#e0c4f8', kante: '#a07cd0' },
] as const;

export function legeGegend(stift: Stift, gegend: (typeof GEGENDEN)[number]): void {
  const { x, y, breit, hoch, farbe, kante } = gegend;
  const pfad = new Path2D();
  for (let i = 0; i < 72; i += 1) {
    const winkel = (i / 72) * 2 * Math.PI;
    const welle = 1 + Math.sin(winkel * 7 + x) * 0.035;
    pfad.lineTo(x + Math.cos(winkel) * breit * welle, y + Math.sin(winkel) * hoch * welle);
  }
  pfad.closePath();
  const rahmen = {
    x: x - breit * 1.05,
    y: y - hoch * 1.05,
    breite: breit * 2.1,
    hoehe: hoch * 2.1,
  };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 4, kante, zufall: erzeugeZufall(x) });
}
