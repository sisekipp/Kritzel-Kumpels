import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { maleAus } from './buntstift.ts';
import { KACHELBREITE, ueberDieNaht } from './kachel.ts';
import { legeAuf, streueFasern } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

const GRASTIEFE = 40;
const RAND = 24;

/** Schnittkante von Wellpappe: zwei Deckbahnen mit einer Welle dazwischen. */
function maleWellpappe(stift: Stift, y: number): void {
  stift.strokeStyle = '#8f6236';
  stift.lineWidth = 3;
  stift.beginPath();
  for (let x = -20; x <= KACHELBREITE + 20; x += 4) {
    stift.lineTo(x, y + Math.sin((x / KACHELBREITE) * 2 * Math.PI * 68) * 9);
  }
  stift.stroke();
  for (const kante of [y - 13, y + 13]) {
    stift.fillStyle = '#a8743f';
    stift.fillRect(0, kante - 1.5, KACHELBREITE, 3);
  }
}

export function maleBoden(stift: Stift, hoehe: number): void {
  const zufall = erzeugeZufall(31);
  const pappe = new Path2D();
  pappe.rect(-40, RAND, KACHELBREITE + 80, hoehe);
  legeAuf(stift, pappe, '#cf9a5f');
  streueFasern(stift, pappe, zufall, { x: 0, y: RAND, breite: KACHELBREITE, hoehe });
  maleWellpappe(stift, RAND + GRASTIEFE + 46);
  const gras = new Path2D();
  gras.rect(-40, RAND, KACHELBREITE + 80, GRASTIEFE);
  legeAuf(stift, gras, '#eef8e4', -10);
  maleAus(stift, gras, zufall, {
    rahmen: { x: 0, y: RAND, breite: KACHELBREITE, hoehe: GRASTIEFE },
    farbe: '#3d9c47',
    abstand: 4,
  });
}

function halmpfad(x: number, hoehe: number, laenge: number, neigung: number): Path2D {
  const halm = new Path2D();
  halm.moveTo(x - 13, hoehe + 20);
  halm.quadraticCurveTo(x - 8, hoehe - laenge * 0.5, x + neigung, hoehe - laenge);
  halm.quadraticCurveTo(x + 14, hoehe - laenge * 0.4, x + 15, hoehe + 20);
  halm.closePath();
  return halm;
}

/** Ausgeschnittene Grasbüschel ganz vorne. */
export function maleVordergrund(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    const zufall = erzeugeZufall(41);
    for (let i = 0; i < 30; i += 1) {
      const x = (i % 3) * 460 + zwischen(zufall, 0, 190);
      const halm = halmpfad(x, hoehe, zwischen(zufall, 45, hoehe - 20), zwischen(zufall, -26, 26));
      legeAuf(versetzt, halm, i % 2 === 0 ? '#2f8a43' : '#4aa957', 8);
    }
  });
}
