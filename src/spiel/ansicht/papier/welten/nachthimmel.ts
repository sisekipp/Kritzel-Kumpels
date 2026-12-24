import { erzeugeZufall, zwischen } from '../../../kern/zufall.ts';
import { haengeSchnur } from '../bastelteile.ts';
import { klebe, oval, punkt } from '../formen.ts';
import { stern } from '../fundsachen.ts';
import { KACHELBREITE } from '../kachel.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Aufgeklebte Sterne aus Goldpapier und viele kleine Lichtpunkte. */
export function streueSterne(stift: Stift, bis: number, anzahl: number): void {
  const zufall = erzeugeZufall(19);
  for (let i = 0; i < anzahl * 4; i += 1) {
    const ort = [zufall() * KACHELBREITE, zufall() * bis] as const;
    punkt(stift, ort, zwischen(zufall, 1.5, 3.5), 'rgb(255 250 225 / 75%)');
  }
  for (let i = 0; i < anzahl; i += 1) {
    const [x, y] = [zwischen(zufall, 30, KACHELBREITE - 30), zwischen(zufall, 20, bis)];
    const radius = zwischen(zufall, 9, 20);
    const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
    klebe(stift, { pfad: stern(x, y, radius), rahmen }, '#ffdf6b');
  }
}

/** Mond aus einem Pappteller mit Kratern, an einer Schnur. */
export function haengeMond(stift: Stift, x: number, y: number, radius: number): void {
  haengeSchnur(stift, x, y - radius);
  klebe(stift, oval([x, y], radius, radius), '#fff1c4', 6);
  for (const [dx, dy, gross] of [
    [-0.4, -0.2, 0.2],
    [0.3, -0.45, 0.13],
    [0.2, 0.25, 0.24],
    [-0.25, 0.5, 0.12],
  ] as const) {
    klebe(
      stift,
      oval([x + dx * radius, y + dy * radius], gross * radius, gross * radius),
      '#ecd595',
      0,
    );
  }
}
