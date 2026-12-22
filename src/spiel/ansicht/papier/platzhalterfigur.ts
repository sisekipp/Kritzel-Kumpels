import { erzeugeZufall } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import { KONTUR, maleAus, zieheNach } from './buntstift.ts';
import type { Stift } from './zeichenblatt.ts';

/**
 * Neutrale Platzhalter in der Größe der späteren Figuren.
 * Die echten Zeichnungen kommen erst nach Zustimmung ins Repository (Aufgabe 3.5).
 */
export const FIGURMASS = { breite: 130, hoehe: 190 };

const FARBEN = [
  '#d8434e',
  '#2f78c4',
  '#f08a24',
  '#8b4bb0',
  '#2f9a56',
  '#f2bd1d',
  '#e77fa8',
  '#3fa9a6',
];

function koerperpfad(): Path2D {
  const pfad = new Path2D();
  pfad.roundRect(38, 78, 54, 88, 20);
  return pfad;
}

function kopfpfad(): Path2D {
  const pfad = new Path2D();
  pfad.arc(65, 54, 32, 0, 2 * Math.PI);
  return pfad;
}

function malePapierrand(stift: Stift, pfade: readonly Path2D[]): void {
  stift.save();
  stift.strokeStyle = '#ffffff';
  stift.lineWidth = 26;
  for (const pfad of pfade) {
    stift.stroke(pfad);
  }
  stift.restore();
}

function maleGesicht(stift: Stift): void {
  stift.fillStyle = KONTUR;
  for (const x of [54, 76]) {
    stift.beginPath();
    stift.arc(x, 48, 4, 0, 2 * Math.PI);
    stift.fill();
  }
  stift.strokeStyle = KONTUR;
  stift.lineWidth = 4;
  stift.beginPath();
  stift.arc(65, 58, 12, 0.3, Math.PI - 0.3);
  stift.stroke();
}

function maleKleidung(stift: Stift, koerper: Path2D, farbe: string, zufall: Zufall): void {
  maleAus(stift, koerper, zufall, {
    rahmen: { x: 38, y: 78, breite: 54, hoehe: 88 },
    farbe,
    abstand: 3,
  });
}

export function malePlatzhalterfigur(stift: Stift, nummer: number): void {
  const [koerper, kopf] = [koerperpfad(), kopfpfad()];
  malePapierrand(stift, [koerper, kopf]);
  stift.fillStyle = '#ffffff';
  stift.fill(koerper);
  stift.fill(kopf);
  const farbe = FARBEN[nummer % FARBEN.length] ?? KONTUR;
  maleKleidung(stift, koerper, farbe, erzeugeZufall(nummer + 100));
  zieheNach(stift, koerper);
  zieheNach(stift, kopf);
  maleGesicht(stift);
}
