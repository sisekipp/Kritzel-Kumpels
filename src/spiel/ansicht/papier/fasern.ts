import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { FEINHEIT } from './zeichenblatt.ts';

/** Kantenlänge des Musters in Welteinheiten; groß genug, dass sich nichts sichtbar wiederholt. */
const KANTE = 420;
const FLAECHE_JE_FASER = 90;
const FARBEN = ['rgb(255 255 255 / 16%)', 'rgb(40 25 10 / 11%)'] as const;

let muster: HTMLCanvasElement | undefined;

/** Jede Faser am Rand liegt auch gegenüber, damit das Muster ohne Naht aneinanderpasst. */
function maleMuster(): HTMLCanvasElement {
  const blatt = document.createElement('canvas');
  blatt.width = KANTE * FEINHEIT;
  blatt.height = KANTE * FEINHEIT;
  const stift = blatt.getContext('2d');
  if (stift === null) {
    throw new Error('Kein Zeichenblatt verfügbar');
  }
  const zufall = erzeugeZufall(17);
  stift.scale(FEINHEIT, FEINHEIT);
  stift.lineWidth = 0.8;
  for (let i = 0; i < KANTE ** 2 / FLAECHE_JE_FASER; i += 1) {
    const [x, y] = [zufall() * KANTE, zufall() * KANTE];
    const [quer, hoch] = [zwischen(zufall, -8, 8), zwischen(zufall, -4, 4)];
    stift.strokeStyle = FARBEN[i % 2] ?? FARBEN[0];
    stift.beginPath();
    for (const versatzX of [0, x < KANTE / 2 ? KANTE : -KANTE]) {
      for (const versatzY of [0, y < KANTE / 2 ? KANTE : -KANTE]) {
        stift.moveTo(x + versatzX, y + versatzY);
        stift.lineTo(x + versatzX + quer, y + versatzY + hoch);
      }
    }
    stift.stroke();
  }
  return blatt;
}

/** Papierfasern als Füllung, um `x` und `y` verschoben. Einzeln gezeichnet dauerte es zehnmal so lang. */
export function holeFasern(stift: CanvasRenderingContext2D, x: number, y: number): CanvasPattern {
  muster ??= maleMuster();
  const fasern = stift.createPattern(muster, 'repeat');
  if (fasern === null) {
    throw new Error('Kein Fasermuster verfügbar');
  }
  fasern.setTransform(new DOMMatrix([1 / FEINHEIT, 0, 0, 1 / FEINHEIT, x, y]));
  return fasern;
}
