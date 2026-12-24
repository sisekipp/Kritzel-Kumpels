import { KARTENBREITE } from '../../kern/weltkarte.ts';
import type { Punkt } from '../../kern/welt.ts';
import { WELTHOEHE } from '../../kern/leinwand.ts';
import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { GEGENDEN, legeGegend } from './gegenden.ts';
import { INSELTEILE } from './inselteile.ts';
import { KACHELBREITE } from './kachel.ts';
import { legePappe, rechteck, streueFasern, wirfSchatten } from './papier.ts';
import type { Rahmen } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Das Bild der Insel ist zu breit für eine Textur und besteht deshalb aus gleich breiten Blättern. */
export const BLATTZAHL = Math.ceil(KARTENBREITE / KACHELBREITE);

/** Weiter ragt kein Bastelteil zur Seite hinaus. */
const REICHWEITE = 260;

/** Linker und rechter Rand der Inseln; hinter der ersten liegt das Riff im Meer. */
const INSELN = [
  [0, 4960],
  [5330, 9400],
  [9400, 13_785],
  [13_785, KARTENBREITE],
] as const;

/** Inselrand mit Buchten; `weiter` schiebt ihn für den Strand nach außen. */
function schneideInsel([links, rechts]: readonly [number, number], weiter: number): Path2D {
  const pfad = new Path2D();
  const [mitteX, mitteY] = [(links + rechts) / 2, 622];
  for (let i = 0; i < 240; i += 1) {
    const winkel = (i / 240) * 2 * Math.PI;
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    const bucht = Math.sin(winkel * 9) * 13 + Math.sin(winkel * 14 + 1) * 9;
    // Hochzahl unter 1 macht aus der Ellipse ein Rechteck mit runden Ecken
    const halb = (rechts - links) / 2 - 120 + weiter + bucht;
    const x = Math.sign(quer) * Math.abs(quer) ** 0.42 * halb;
    const y = Math.sign(hoch) * Math.abs(hoch) ** 0.42 * (306 + weiter + bucht);
    pfad.lineTo(mitteX + x, mitteY + y);
  }
  pfad.closePath();
  return pfad;
}

function legeMeer(stift: Stift, blatt: Rahmen): void {
  const zufall = erzeugeZufall(81);
  const meer = stift.createLinearGradient(0, 0, 0, WELTHOEHE);
  meer.addColorStop(0, '#9ad8ee');
  meer.addColorStop(1, '#4a9fd0');
  stift.fillStyle = meer;
  stift.fillRect(0, 0, KARTENBREITE, WELTHOEHE);
  streueFasern(stift, rechteck(blatt), erzeugeZufall(90 + blatt.x), blatt);
  stift.strokeStyle = 'rgb(255 255 255 / 55%)';
  stift.lineWidth = 5;
  for (let i = 0; i < 330; i += 1) {
    const [x, y] = [zufall() * KARTENBREITE, zufall() * WELTHOEHE];
    stift.beginPath();
    stift.arc(x, y, 17, Math.PI * 1.15, Math.PI * 1.85);
    stift.arc(x + 30, y, 17, Math.PI * 1.15, Math.PI * 1.85);
    stift.stroke();
  }
}

function legeInseln(stift: Stift, blatt: Rahmen): void {
  const inseln = INSELN.filter(
    ([links, rechts]) => links < blatt.x + blatt.breite && rechts > blatt.x,
  );
  const pappe = (weiter: number, farbe: string, kante: string, saat: number) => {
    for (const insel of inseln) {
      const pfad = schneideInsel(insel, weiter);
      const zufall = erzeugeZufall(saat + blatt.x);
      legePappe(stift, { pfad, rahmen: blatt, farbe, dicke: 11, kante, zufall });
    }
  };
  pappe(44, '#f2dba5', '#b88a55', 82);
  pappe(0, '#84cb5a', '#4c8f3f', 83);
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
  for (let i = 0; i < 560; i += 1) {
    const x = zwischen(zufall, 170, KARTENBREITE - 170);
    const y = zwischen(zufall, 370, 890);
    if (INSELN.every(([links, rechts]) => x < links + 200 || x > rechts - 200)) {
      continue;
    }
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
  const istZuSehen = (x: number) => x > links - REICHWEITE && x < links + KACHELBREITE + REICHWEITE;
  const rahmen = { x: links, y: 0, breite: KACHELBREITE, hoehe: WELTHOEHE };
  stift.translate(-links, 0);
  legeMeer(stift, rahmen);
  legeInseln(stift, rahmen);
  streueBlumen(stift);
  GEGENDEN.filter(({ x }) => istZuSehen(x)).forEach((gegend) => legeGegend(stift, gegend));
  legeTeich(stift, 1130, 800);
  klebeWeg(stift, weg);
  for (const { x, y, stelle } of INSELTEILE) {
    if (istZuSehen(x)) {
      stelle(stift, x, y);
    }
  }
}
