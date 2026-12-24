import { KARTENBREITE } from '../../kern/weltkarte.ts';
import type { Punkt } from '../../kern/welt.ts';
import { WELTHOEHE } from '../../kern/leinwand.ts';
import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { INSELTEILE } from './inselteile.ts';
import { KACHELBREITE } from './kachel.ts';
import { legePappe, rechteck, streueFasern, wirfSchatten } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Das Bild der Insel ist zu breit für eine Textur und besteht deshalb aus gleich breiten Blättern. */
export const BLATTZAHL = Math.ceil(KARTENBREITE / KACHELBREITE);

const GANZ = { x: 0, y: 0, breite: KARTENBREITE, hoehe: WELTHOEHE } as const;
/** Weiter ragt kein Bastelteil zur Seite hinaus. */
const REICHWEITE = 260;

/** Inselrand mit Buchten; `weiter` schiebt ihn für den Strand nach außen. */
function schneideInsel(weiter: number): Path2D {
  const pfad = new Path2D();
  const [mitteX, mitteY] = [KARTENBREITE / 2, 622];
  for (let i = 0; i < 240; i += 1) {
    const winkel = (i / 240) * 2 * Math.PI;
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    const bucht = Math.sin(winkel * 9) * 13 + Math.sin(winkel * 14 + 1) * 9;
    // Hochzahl unter 1 macht aus der Ellipse ein Rechteck mit runden Ecken
    const x = Math.sign(quer) * Math.abs(quer) ** 0.42 * (KARTENBREITE / 2 - 120 + weiter + bucht);
    const y = Math.sign(hoch) * Math.abs(hoch) ** 0.42 * (306 + weiter + bucht);
    pfad.lineTo(mitteX + x, mitteY + y);
  }
  pfad.closePath();
  return pfad;
}

function legeMeer(stift: Stift): void {
  const zufall = erzeugeZufall(81);
  const meer = stift.createLinearGradient(0, 0, 0, WELTHOEHE);
  meer.addColorStop(0, '#9ad8ee');
  meer.addColorStop(1, '#4a9fd0');
  stift.fillStyle = meer;
  stift.fillRect(0, 0, KARTENBREITE, WELTHOEHE);
  streueFasern(stift, rechteck(GANZ), zufall, GANZ);
  stift.strokeStyle = 'rgb(255 255 255 / 55%)';
  stift.lineWidth = 5;
  for (let i = 0; i < 90; i += 1) {
    const [x, y] = [zufall() * KARTENBREITE, zufall() * WELTHOEHE];
    stift.beginPath();
    stift.arc(x, y, 17, Math.PI * 1.15, Math.PI * 1.85);
    stift.arc(x + 30, y, 17, Math.PI * 1.15, Math.PI * 1.85);
    stift.stroke();
  }
}

function legeInsel(stift: Stift): void {
  const pappe = (weiter: number, farbe: string, kante: string, saat: number) => {
    const pfad = schneideInsel(weiter);
    const zufall = erzeugeZufall(saat);
    legePappe(stift, { pfad, rahmen: GANZ, farbe, dicke: 11, kante, zufall });
  };
  pappe(44, '#f2dba5', '#b88a55', 82);
  pappe(0, '#84cb5a', '#4c8f3f', 83);
}

/** Untergrund rund um ein Level, das nicht auf der Wiese spielt. */
const GEGENDEN = [
  { x: 1085, y: 600, breit: 215, hoch: 262, farbe: '#f3dba0', kante: '#c99f62' },
  { x: 1510, y: 655, breit: 200, hoch: 235, farbe: '#c3bfcd', kante: '#8a8598' },
  { x: 1950, y: 590, breit: 220, hoch: 250, farbe: '#f3f8ff', kante: '#a9bcdc' },
  { x: 2390, y: 640, breit: 205, hoch: 245, farbe: '#9a8fb8', kante: '#5d5280' },
  { x: 2790, y: 610, breit: 165, hoch: 240, farbe: '#5f5a94', kante: '#38346a' },
  { x: 3270, y: 640, breit: 215, hoch: 250, farbe: '#3f9a56', kante: '#24603a' },
  { x: 3730, y: 600, breit: 215, hoch: 250, farbe: '#f7b9d0', kante: '#c97a98' },
  { x: 4180, y: 640, breit: 210, hoch: 250, farbe: '#8fcf8a', kante: '#4f8a5a' },
  { x: 4610, y: 610, breit: 195, hoch: 245, farbe: '#d6b878', kante: '#96704a' },
] as const;

function legeGegend(stift: Stift, gegend: (typeof GEGENDEN)[number]): void {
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

function legeTeich(stift: Stift, x: number, y: number): void {
  const pfad = new Path2D();
  pfad.ellipse(x, y, 112, 46, -0.08, 0, 2 * Math.PI);
  const rahmen = { x: x - 120, y: y - 55, breite: 240, hoehe: 110 };
  const zufall = erzeugeZufall(84);
  legePappe(stift, { pfad, rahmen, farbe: '#5db4e0', dicke: 4, kante: '#f2dba5', zufall });
}

/** Weg aus Packpapier mit Schatten und heller Kante, wie auf dem Boden der Level. */
function klebeWeg(stift: Stift, punkte: readonly Punkt[]): void {
  const linie = new Path2D();
  punkte.forEach(({ x, y }) => linie.lineTo(x, y));
  stift.save();
  for (const [breite, farbe, tiefer] of [
    [78, 'rgb(35 60 30 / 28%)', 9],
    [72, '#a87d52', 4],
    [72, '#f7e0ae', 0],
    [64, '#e9c98f', 1],
  ] as const) {
    stift.lineWidth = breite;
    stift.strokeStyle = farbe;
    stift.translate(0, tiefer);
    stift.stroke(linie);
    stift.translate(0, -tiefer);
  }
  stift.restore();
}

/** Kleine Papierblumen, damit die Wiese nicht leer wirkt. */
function streueBlumen(stift: Stift): void {
  const zufall = erzeugeZufall(85);
  const farben = ['#fffaf0', '#ffd043', '#ef6f7b', '#c79be0'];
  for (let i = 0; i < 150; i += 1) {
    const x = zwischen(zufall, 170, KARTENBREITE - 170);
    const y = zwischen(zufall, 370, 890);
    const bluete = new Path2D();
    for (let blatt = 0; blatt < 5; blatt += 1) {
      const winkel = (blatt / 5) * 2 * Math.PI;
      bluete.moveTo(x, y);
      bluete.arc(x + Math.cos(winkel) * 5, y + Math.sin(winkel) * 4, 4, 0, 2 * Math.PI);
    }
    wirfSchatten(stift, bluete, 1.5);
    stift.fillStyle = farben[i % farben.length] ?? '#fffaf0';
    stift.fill(bluete);
    stift.fillStyle = '#f59b32';
    stift.fillRect(x - 2, y - 2, 4, 4);
  }
}

/** Ein Blatt der Insel von oben. Alle Blätter zusammen ergeben ein Bild ohne sichtbare Naht. */
export function maleLandkarte(stift: Stift, blatt: number, weg: readonly Punkt[]): void {
  const links = blatt * KACHELBREITE;
  stift.translate(-links, 0);
  legeMeer(stift);
  legeInsel(stift);
  streueBlumen(stift);
  GEGENDEN.forEach((gegend) => legeGegend(stift, gegend));
  legeTeich(stift, 1130, 800);
  klebeWeg(stift, weg);
  for (const { x, y, stelle } of INSELTEILE) {
    if (x > links - REICHWEITE && x < links + KACHELBREITE + REICHWEITE) {
      stelle(stift, x, y);
    }
  }
}
