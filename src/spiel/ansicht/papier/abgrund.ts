import type { Blattmasse, Stift } from './zeichenblatt.ts';

/** Was unten in den Lücken wogt. Die Farben gehen von der hinteren zur vorderen Welle. */
export interface Grund {
  readonly art: 'wellen' | 'glut' | 'watte';
  readonly farben: readonly [string, string];
  readonly kante: string;
  readonly tiefe: string;
}

/** Wiederholt sich nahtlos, deshalb passen Wellen und Bäusche genau in die Breite. */
export const GRUNDBLATT: Blattmasse = { breite: 480, hoehe: 200 };
const WELLEN = 4;
const HUB = 13;
const KAMM = 30;

const naht = (x: number) =>
  KAMM +
  Math.sin((x / GRUNDBLATT.breite) * 2 * Math.PI * WELLEN) * HUB +
  Math.sin((x / GRUNDBLATT.breite) * 4 * Math.PI) * 4;

function zieheKamm(stift: Stift, tiefer: number): Path2D {
  const pfad = new Path2D();
  for (let x = -10; x <= GRUNDBLATT.breite + 10; x += 6) {
    pfad.lineTo(x, naht(x) + tiefer);
  }
  stift.lineCap = 'round';
  return pfad;
}

function maleWellen(stift: Stift, { kante }: Grund, fuellung: CanvasGradient): void {
  const { breite, hoehe } = GRUNDBLATT;
  const flaeche = zieheKamm(stift, 0);
  flaeche.lineTo(breite + 10, hoehe);
  flaeche.lineTo(-10, hoehe);
  flaeche.closePath();
  stift.fillStyle = fuellung;
  stift.fill(flaeche);
  stift.strokeStyle = kante;
  stift.lineWidth = 6;
  stift.stroke(zieheKamm(stift, 3));
  stift.globalAlpha = 0.35;
  stift.lineWidth = 3;
  stift.setLineDash([breite / 16, breite / 16]);
  stift.stroke(zieheKamm(stift, 24));
  stift.setLineDash([]);
  stift.globalAlpha = 1;
}

/** Glühende Blasen und dunkle Schollen auf der Lava. */
function streueGlut(stift: Stift, kante: string): void {
  for (const [x, y, radius] of [
    [70, 74, 11],
    [205, 92, 7],
    [330, 70, 13],
    [420, 104, 8],
  ] as const) {
    stift.fillStyle = 'rgb(120 30 20 / 45%)';
    stift.beginPath();
    stift.ellipse(x + 44, y + 16, radius * 2.4, radius * 0.8, 0, 0, 7);
    stift.fill();
    stift.fillStyle = kante;
    stift.beginPath();
    stift.arc(x, y, radius, 0, 7);
    stift.fill();
  }
}

function maleWatte(stift: Stift, { kante }: Grund, fuellung: CanvasGradient): void {
  const { breite, hoehe } = GRUNDBLATT;
  const bausch = new Path2D();
  for (let i = -1; i <= 8; i += 1) {
    const x = (i * breite) / 8;
    const radius = i % 2 === 0 ? 46 : 38;
    bausch.moveTo(x + radius, 52);
    bausch.arc(x, 52, radius, 0, 7);
  }
  bausch.rect(-10, 52, breite + 20, hoehe);
  stift.fillStyle = kante;
  stift.fill(bausch);
  stift.translate(0, 6);
  stift.fillStyle = fuellung;
  stift.fill(bausch);
}

/** Eine Schicht des Grundes; `lage` 0 liegt hinten, 1 vorne. */
export function maleGrund(stift: Stift, grund: Grund, lage: 0 | 1): void {
  const fuellung = stift.createLinearGradient(0, KAMM, 0, GRUNDBLATT.hoehe);
  fuellung.addColorStop(0, grund.farben[lage]);
  fuellung.addColorStop(1, grund.tiefe);
  if (grund.art === 'watte') {
    maleWatte(stift, grund, fuellung);
    return;
  }
  maleWellen(stift, grund, fuellung);
  if (grund.art === 'glut') {
    streueGlut(stift, grund.kante);
  }
}
