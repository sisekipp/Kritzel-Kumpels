import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { klebeBand, maleWellkante } from './bastelteile.ts';
import { KACHELBREITE, ueberDieNaht } from './kachel.ts';
import { legePappe, rechteck, streueFasern, wirfSchatten } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Höhe der sichtbaren Rasenfläche; dahinter beginnt die Vorderkante der Bühne. */
const RASENTIEFE = 118;
const RAND = 14;

function legeRasen(stift: Stift): void {
  const rasen = { x: -80, y: RAND, breite: KACHELBREITE + 160, hoehe: RASENTIEFE };
  const verlauf = stift.createLinearGradient(0, RAND, 0, RAND + RASENTIEFE);
  verlauf.addColorStop(0, '#4f9f45');
  verlauf.addColorStop(0.35, '#6cbd4e');
  verlauf.addColorStop(1, '#93d85f');
  stift.fillStyle = verlauf;
  stift.fillRect(rasen.x, rasen.y, rasen.breite, rasen.hoehe);
  streueFasern(stift, rechteck(rasen), erzeugeZufall(31), rasen);
}

function schlaengle(x: number, hub: number): number {
  return Math.sin((x / KACHELBREITE) * 2 * Math.PI * 5) * hub;
}

/** Heller Weg aus Packpapier, auf dem die Figuren laufen. */
function klebeWeg(stift: Stift): void {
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
    farbe: '#e9c98f',
    dicke: 2,
    zufall: erzeugeZufall(32),
  });
}

/** Mit der Schere eingeschnittene Fransen hängen über die Vorderkante. */
function haengeFransen(stift: Stift): void {
  const zufall = erzeugeZufall(33);
  const oben = RAND + RASENTIEFE - 3;
  const fransen = new Path2D();
  fransen.moveTo(-80, oben);
  const laengen = Array.from({ length: 85 }, () => zwischen(zufall, 17, 32));
  for (let i = -5; i <= 90; i += 1) {
    const laenge = laengen[(i + 85) % 85] ?? 20;
    fransen.lineTo(i * 16 + 4, oben + laenge);
    fransen.lineTo(i * 16 + 13, oben + laenge * 0.94);
    fransen.lineTo(i * 16 + 16, oben + 5);
  }
  fransen.lineTo(KACHELBREITE + 80, oben);
  fransen.closePath();
  wirfSchatten(stift, fransen, 5);
  stift.fillStyle = '#7cc653';
  stift.fill(fransen);
  stift.strokeStyle = 'rgb(225 255 180 / 60%)';
  stift.lineWidth = 2;
  stift.beginPath();
  stift.moveTo(-80, oben + 1);
  stift.lineTo(KACHELBREITE + 80, oben + 1);
  stift.stroke();
}

/** Bühne aus gestapelter Wellpappe, von schräg oben gesehen. */
export function maleBoden(stift: Stift, hoehe: number): void {
  const zufall = erzeugeZufall(34);
  const vorne = { x: -80, y: RAND + RASENTIEFE, breite: KACHELBREITE + 160, hoehe };
  legePappe(stift, { pfad: rechteck(vorne), rahmen: vorne, farbe: '#c48d53', dicke: 2, zufall });
  for (const oben of [RAND + RASENTIEFE + 42, RAND + RASENTIEFE + 86]) {
    maleWellkante(stift, { x: 0, y: oben, breite: KACHELBREITE, hoehe: 24 });
  }
  ueberDieNaht(stift, (versetzt) => {
    klebeBand(
      versetzt,
      { x: 250, y: RAND + RASENTIEFE + 60, laenge: 120, winkel: -0.35, farbe: '#ef6f7b' },
      zufall,
    );
    klebeBand(
      versetzt,
      { x: 930, y: RAND + RASENTIEFE + 40, laenge: 140, winkel: 0.28, farbe: '#4fb3d9' },
      zufall,
    );
  });
  legeRasen(stift);
  klebeWeg(stift);
  haengeFransen(stift);
}
