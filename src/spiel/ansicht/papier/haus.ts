import { erzeugeZufall } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import { klebeBand } from './bastelteile.ts';
import { legePappe, rechteck, vieleck } from './papier.ts';
import type { Rahmen } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

export interface Hausfarben {
  readonly wand: string;
  readonly seite: string;
  readonly dach: string;
  readonly band: string;
}

function schneideFenster(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.fillStyle = '#fffaf0';
  stift.fill(rechteck({ x: x - 5, y: y - 5, breite: breite + 10, hoehe: hoehe + 10 }, 3));
  const licht = stift.createLinearGradient(x, y, x, y + hoehe);
  licht.addColorStop(0, '#d98f2b');
  licht.addColorStop(0.25, '#ffd873');
  licht.addColorStop(1, '#ffefb0');
  stift.fillStyle = licht;
  stift.fillRect(x, y, breite, hoehe);
  stift.strokeStyle = 'rgb(60 30 10 / 45%)';
  stift.lineWidth = 3;
  stift.beginPath();
  stift.moveTo(x, y + 1.5);
  stift.lineTo(x + breite, y + 1.5);
  stift.stroke();
  stift.fillStyle = '#fffaf0';
  stift.fillRect(x + breite / 2 - 2.5, y, 5, hoehe);
  stift.fillRect(x, y + hoehe / 2 - 2.5, breite, 5);
}

function klebeTuer(stift: Stift, x: number, boden: number, zufall: Zufall): void {
  const tuer = new Path2D();
  tuer.moveTo(x - 24, boden);
  tuer.lineTo(x - 24, boden - 58);
  tuer.arc(x, boden - 58, 24, Math.PI, 0);
  tuer.lineTo(x + 24, boden);
  tuer.closePath();
  legePappe(stift, {
    pfad: tuer,
    rahmen: { x: x - 24, y: boden - 82, breite: 48, hoehe: 82 },
    farbe: '#7a4a2c',
    dicke: 3,
    zufall,
  });
  stift.fillStyle = '#ffd34f';
  stift.beginPath();
  stift.arc(x + 13, boden - 36, 4.5, 0, 2 * Math.PI);
  stift.fill();
}

interface Falze {
  readonly front: number;
  readonly traufe: number;
  readonly falz: number;
  readonly boden: number;
}

type Klebe = (pfad: Path2D, farbe: string, dicke: number) => void;

function falteSeite(pappe: Klebe, { x, breite }: Rahmen, falze: Falze, farbe: string): void {
  const { front, traufe, falz, boden } = falze;
  const [vorne, hinten] = [x + front, x + breite];
  const wand = [
    [vorne, traufe],
    [hinten, traufe - 14],
    [hinten, boden - 14],
    [vorne, boden],
  ] as const;
  const giebel = [
    [vorne, traufe],
    [hinten, traufe - 14],
    [hinten - 26, falz - 6],
    [vorne - 22, falz],
  ] as const;
  pappe(vieleck(...wand), farbe, 3);
  pappe(vieleck(...giebel), farbe, 2);
}

function falteDach(pappe: Klebe, { x, y, breite }: Rahmen, falze: Falze, farbe: string): void {
  const { front, traufe, falz } = falze;
  const [unten, oben] = [traufe + 5, x + breite - 24];
  pappe(
    vieleck([x - 7, unten], [x + front + 5, unten], [x + front - 22, falz], [x + 22, falz]),
    farbe,
    4,
  );
  pappe(vieleck([x + 20, y], [oben, y - 6], [oben, falz - 4], [x + 20, falz + 4]), farbe, 3);
}

/** Haus aus einer Getränkepackung: Giebel mit Falz, sichtbare Seitenwand, Fenster, Klebeband. */
export function stelleHaus(stift: Stift, rahmen: Rahmen, farben: Hausfarben): void {
  const { x, y, breite, hoehe } = rahmen;
  const zufall = erzeugeZufall(Math.round(breite + hoehe));
  const pappe: Klebe = (pfad, farbe, dicke) =>
    legePappe(stift, { pfad, rahmen, farbe, dicke, zufall });
  const falze = { front: breite * 0.76, traufe: y + hoehe * 0.32, falz: y + 24, boden: y + hoehe };
  const { front, traufe, boden } = falze;
  pappe(rechteck({ x, y: traufe, breite: front, hoehe: boden - traufe }), farben.wand, 2);
  falteSeite(pappe, rahmen, falze, farben.seite);
  falteDach(pappe, rahmen, falze, farben.dach);
  const fenster = front * 0.27;
  for (const links of [x + front * 0.14, x + front * 0.59]) {
    schneideFenster(stift, { x: links, y: traufe + 22, breite: fenster, hoehe: fenster * 1.1 });
  }
  klebeTuer(stift, x + front / 2, boden, zufall);
  const band = { x: x - 4, y: boden - 34, laenge: front + 8, winkel: 0, farbe: farben.band };
  klebeBand(stift, band, zufall);
}
