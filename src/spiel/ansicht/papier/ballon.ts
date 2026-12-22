import { erzeugeZufall } from '../../kern/zufall.ts';
import { haengeSchnur, rundung } from './bastelteile.ts';
import { legePappe, vieleck, wirfSchatten } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

const BAHNEN = ['#e4505a', '#ffd043', '#3d94d6', '#ffd043', '#e4505a'] as const;

/** Hülle aus aufgefächerten Papierbahnen: Die äußeren Bahnen sind schmaler als die mittleren. */
function klebeHuelle(stift: Stift, x: number, y: number, radius: number): void {
  const huelle = new Path2D();
  huelle.arc(x, y, radius, Math.PI * 0.86, Math.PI * 0.14);
  huelle.quadraticCurveTo(
    x + radius * 0.55,
    y + radius * 0.95,
    x + radius * 0.24,
    y + radius * 1.3,
  );
  huelle.lineTo(x - radius * 0.24, y + radius * 1.3);
  huelle.quadraticCurveTo(
    x - radius * 0.55,
    y + radius * 0.95,
    x - radius * 0.9,
    y + radius * 0.43,
  );
  huelle.closePath();
  wirfSchatten(stift, huelle, 9);
  stift.save();
  stift.clip(huelle);
  const kante = (i: number) => x - Math.cos((i / BAHNEN.length) * Math.PI) * radius;
  BAHNEN.forEach((farbe, i) => {
    const [links, rechts] = [kante(i), kante(i + 1)];
    const bahn = { x: links, y: y - radius, breite: rechts - links, hoehe: radius * 2.4 };
    stift.fillStyle = farbe;
    stift.fillRect(bahn.x, bahn.y, bahn.breite, bahn.hoehe);
    rundung(stift, bahn);
  });
  rundung(stift, { x: x - radius, y: y - radius, breite: radius * 2, hoehe: radius * 2.4 });
  stift.restore();
}

/** Heißluftballon aus Papierbahnen und einem Pappbecher, an einer Schnur aufgehängt. */
export function haengeBallon(stift: Stift, x: number, y: number, radius: number): void {
  haengeSchnur(stift, x, y - radius);
  const [oben, unten] = [y + radius * 1.6, y + radius * 2.05];
  stift.strokeStyle = '#8b6a45';
  stift.lineWidth = 2;
  for (const seite of [-1, 0, 1]) {
    stift.beginPath();
    stift.moveTo(x + seite * radius * 0.22, y + radius * 1.25);
    stift.lineTo(x + seite * radius * 0.28, oben + 3);
    stift.stroke();
  }
  const korb = { x: x - radius * 0.32, y: oben, breite: radius * 0.64, hoehe: unten - oben };
  legePappe(stift, {
    pfad: vieleck(
      [korb.x, oben],
      [korb.x + korb.breite, oben],
      [x + radius * 0.24, unten],
      [x - radius * 0.24, unten],
    ),
    rahmen: korb,
    farbe: '#c98d4e',
    dicke: 3,
    zufall: erzeugeZufall(61),
  });
  klebeHuelle(stift, x, y, radius);
}
