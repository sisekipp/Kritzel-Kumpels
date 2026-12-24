import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { klebeBand, maleWellkante } from './bastelteile.ts';
import { KACHELBREITE, ueberDieNaht } from './kachel.ts';
import { legePappe, rechteck, streueFasern, wirfSchatten } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Höhe der sichtbaren Rasenfläche; dahinter beginnt die Vorderkante der Bühne. */
const RASENTIEFE = 118;
const RAND = 14;

export interface Bodenfarben {
  readonly flaeche: readonly [hinten: string, mitte: string, vorne: string];
  readonly weg: string;
  readonly saum: string;
  readonly saumlicht: string;
  readonly pappe: string;
  /** Fransen wie Gras, Tropfen wie Sand und Schnee oder Blöcke wie Stein. */
  readonly saumart: 'fransen' | 'tropfen' | 'bloecke';
  readonly baender: readonly [string, string];
}

export const WIESENBODEN: Bodenfarben = {
  flaeche: ['#4f9f45', '#6cbd4e', '#93d85f'],
  weg: '#e9c98f',
  saum: '#7cc653',
  saumlicht: 'rgb(225 255 180 / 60%)',
  pappe: '#c48d53',
  saumart: 'fransen',
  baender: ['#ef6f7b', '#4fb3d9'],
};

function legeFlaeche(stift: Stift, farben: Bodenfarben): void {
  const flaeche = { x: -80, y: RAND, breite: KACHELBREITE + 160, hoehe: RASENTIEFE };
  const verlauf = stift.createLinearGradient(0, RAND, 0, RAND + RASENTIEFE);
  const [hinten, mitte, vorne] = farben.flaeche;
  verlauf.addColorStop(0, hinten);
  verlauf.addColorStop(0.35, mitte);
  verlauf.addColorStop(1, vorne);
  stift.fillStyle = verlauf;
  stift.fillRect(flaeche.x, flaeche.y, flaeche.breite, flaeche.hoehe);
  streueFasern(stift, rechteck(flaeche), erzeugeZufall(31), flaeche);
}

function schlaengle(x: number, hub: number): number {
  return Math.sin((x / KACHELBREITE) * 2 * Math.PI * 5) * hub;
}

/** Heller Weg aus Packpapier, auf dem die Figuren laufen. */
function klebeWeg(stift: Stift, farbe: string): void {
  const weg = new Path2D();
  for (let x = -80; x <= KACHELBREITE + 80; x += 10) {
    weg.lineTo(x, RAND + 56 + schlaengle(x, 4));
  }
  for (let x = KACHELBREITE + 80; x >= -80; x -= 10) {
    weg.lineTo(x, RAND + 100 + schlaengle(x + 150, 3));
  }
  weg.closePath();
  legePappe(stift, {
    pfad: weg,
    rahmen: { x: -80, y: RAND + 40, breite: KACHELBREITE + 160, hoehe: 66 },
    farbe,
    dicke: 2,
    zufall: erzeugeZufall(32),
  });
}

/** Ein Stück Saum ab `x`, 16 Einheiten breit und `laenge` tief. */
function schneideSaum(pfad: Path2D, art: Bodenfarben['saumart'], x: number, laenge: number): void {
  const oben = RAND + RASENTIEFE - 3;
  switch (art) {
    case 'fransen':
      pfad.lineTo(x + 4, oben + laenge);
      pfad.lineTo(x + 13, oben + laenge * 0.94);
      pfad.lineTo(x + 16, oben + 5);
      break;
    case 'tropfen':
      pfad.bezierCurveTo(x + 2, oben + laenge, x + 14, oben + laenge, x + 16, oben + 9);
      break;
    default:
      pfad.lineTo(x + 1, oben + 20);
      pfad.lineTo(x + 15, oben + 20);
      pfad.lineTo(x + 16, oben + 14);
  }
}

/** Mit der Schere eingeschnittener Saum hängt über die Vorderkante. */
function haengeSaum(stift: Stift, { saum, saumlicht, saumart }: Bodenfarben): void {
  const zufall = erzeugeZufall(33);
  const oben = RAND + RASENTIEFE - 3;
  const pfad = new Path2D();
  pfad.moveTo(-80, oben);
  const laengen = Array.from({ length: 85 }, () => zwischen(zufall, 17, 32));
  for (let i = -5; i <= 90; i += 1) {
    schneideSaum(pfad, saumart, i * 16, laengen[(i + 85) % 85] ?? 20);
  }
  pfad.lineTo(KACHELBREITE + 80, oben);
  pfad.closePath();
  wirfSchatten(stift, pfad, 5);
  stift.fillStyle = saum;
  stift.fill(pfad);
  stift.strokeStyle = saumlicht;
  stift.lineWidth = 2;
  stift.beginPath();
  stift.moveTo(-80, oben + 1);
  stift.lineTo(KACHELBREITE + 80, oben + 1);
  stift.stroke();
}

/** Bühne aus gestapelter Wellpappe, von schräg oben gesehen. */
export function maleBoden(stift: Stift, hoehe: number, farben: Bodenfarben): void {
  const zufall = erzeugeZufall(34);
  const vorne = { x: -80, y: RAND + RASENTIEFE, breite: KACHELBREITE + 160, hoehe };
  legePappe(stift, { pfad: rechteck(vorne), rahmen: vorne, farbe: farben.pappe, dicke: 2, zufall });
  for (const oben of [RAND + RASENTIEFE + 42, RAND + RASENTIEFE + 86]) {
    maleWellkante(stift, { x: 0, y: oben, breite: KACHELBREITE, hoehe: 24 });
  }
  ueberDieNaht(stift, (versetzt) => {
    klebeBand(
      versetzt,
      { x: 250, y: RAND + RASENTIEFE + 60, laenge: 120, winkel: -0.35, farbe: farben.baender[0] },
      zufall,
    );
    klebeBand(
      versetzt,
      { x: 930, y: RAND + RASENTIEFE + 40, laenge: 140, winkel: 0.28, farbe: farben.baender[1] },
      zufall,
    );
  });
  legeFlaeche(stift, farben);
  klebeWeg(stift, farben.weg);
  haengeSaum(stift, farben);
}
