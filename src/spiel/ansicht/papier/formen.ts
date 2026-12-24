import { erzeugeZufall } from '../../kern/zufall.ts';
import { legePappe, rechteck, vieleck } from './papier.ts';
import type { Rahmen } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Ein ausgeschnittenes Teil mit dem Platz, den es einnimmt. */
export interface Form {
  readonly pfad: Path2D;
  readonly rahmen: Rahmen;
}

type Ecke = readonly [x: number, y: number];

export function oval([x, y]: Ecke, breit: number, hoch: number, winkel = 0): Form {
  const pfad = new Path2D();
  pfad.ellipse(x, y, breit, hoch, winkel, 0, 2 * Math.PI);
  const weit = Math.max(breit, hoch);
  return { pfad, rahmen: { x: x - weit, y: y - weit, breite: 2 * weit, hoehe: 2 * weit } };
}

export function block([x, y]: Ecke, breite: number, hoehe: number, rundung = 3): Form {
  const rahmen = { x, y, breite, hoehe };
  return { pfad: rechteck(rahmen, rundung), rahmen };
}

export function eck(...ecken: readonly Ecke[]): Form {
  const [xs, ys] = [ecken.map(([x]) => x), ecken.map(([, y]) => y)];
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  const rahmen = { x, y, breite: Math.max(...xs) - x, hoehe: Math.max(...ys) - y };
  return { pfad: vieleck(...ecken), rahmen };
}

/** Halbkreis mit der flachen Seite nach unten. */
export function kuppel(x: number, y: number, breit: number, hoch: number): Form {
  const pfad = new Path2D();
  pfad.ellipse(x, y, breit, hoch, 0, Math.PI, 2 * Math.PI);
  pfad.closePath();
  return { pfad, rahmen: { x: x - breit, y: y - hoch, breite: 2 * breit, hoehe: hoch } };
}

/** Klebt ein Teil aus Tonpapier auf. */
export function klebe(stift: Stift, { pfad, rahmen }: Form, farbe: string, dicke = 2): void {
  const saat = Math.round(rahmen.x * 7 + rahmen.y * 13 + rahmen.breite);
  const zufall = erzeugeZufall(Math.abs(saat) + 1);
  legePappe(stift, { pfad, rahmen, farbe, dicke, kante: 'rgb(60 40 60 / 55%)', zufall });
}

/** Linie wie mit einem dicken Filzstift. */
export function strich(
  stift: Stift,
  [farbe, breite]: readonly [string, number],
  ...punkte: readonly Ecke[]
): void {
  stift.strokeStyle = farbe;
  stift.lineWidth = breite;
  stift.beginPath();
  punkte.forEach(([x, y]) => stift.lineTo(x, y));
  stift.stroke();
}

export function punkt(stift: Stift, [x, y]: Ecke, radius: number, farbe: string): void {
  stift.fillStyle = farbe;
  stift.beginPath();
  stift.arc(x, y, radius, 0, 2 * Math.PI);
  stift.fill();
}

/** Wackelauge, das nach vorne schaut. */
export function auge(stift: Stift, x: number, y: number, radius = 7): void {
  punkt(stift, [x, y], radius + 1.5, '#3a2f45');
  punkt(stift, [x, y], radius, '#ffffff');
  punkt(stift, [x + radius * 0.35, y], radius * 0.5, '#3a2f45');
}

export function laechle(stift: Stift, x: number, y: number, breite = 8): void {
  stift.strokeStyle = '#3a2f45';
  stift.lineWidth = 2.5;
  stift.beginPath();
  stift.arc(x, y, breite, 0.15 * Math.PI, 0.85 * Math.PI);
  stift.stroke();
}
