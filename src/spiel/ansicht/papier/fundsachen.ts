import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { rundung } from './bastelteile.ts';
import { legePappe, rechteck, vieleck, wirfSchatten } from './papier.ts';
import { RAND } from './pappteile.ts';
import type { Stift } from './zeichenblatt.ts';

export const STIFTFARBEN = [
  '#e4505a',
  '#f59b32',
  '#ffd043',
  '#57b95d',
  '#3d94d6',
  '#9a62c4',
] as const;

/** Kurzer Buntstift mit Spitze nach oben, gemalt in ein Feld von 34 × 74 Einheiten. */
export function maleBuntstift(stift: Stift, farbe: string): void {
  const schaft = { x: 9, y: 26, breite: 16, hoehe: 42 };
  const umriss = vieleck([9, 26], [17, 4], [25, 26], [25, 68], [9, 68]);
  wirfSchatten(stift, umriss, 3);
  stift.fillStyle = '#fffdf5';
  stift.strokeStyle = '#fffdf5';
  stift.lineWidth = 6;
  stift.stroke(umriss);
  stift.fillStyle = '#efcf9f';
  stift.fill(umriss);
  stift.fillStyle = farbe;
  stift.fill(vieleck([14, 12], [17, 4], [20, 12]));
  stift.fill(rechteck(schaft, 1));
  rundung(stift, schaft);
}

const MUELL = ['#8f98a8', '#dfe3ea', '#6d7a56', '#c9ced8', '#a9b2c0'] as const;

/** Turm aus Müllsäcken, Papierknäueln und einer Bananenschale. */
export function maleMuellhaufen(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
): void {
  const zufall = erzeugeZufall(12);
  for (let i = 0; i < 26; i += 1) {
    const hoch = i / 26;
    const radius = zwischen(zufall, 22, 34);
    const x = RAND + radius + zufall() * (breite - 2 * radius);
    const y = RAND + hoehe - radius - hoch * (hoehe - 2 * radius);
    const knaeuel = new Path2D();
    for (let ecke = 0; ecke < 9; ecke += 1) {
      const winkel = (ecke / 9) * 2 * Math.PI;
      const weite = radius * zwischen(zufall, 0.82, 1.05);
      knaeuel.lineTo(x + Math.cos(winkel) * weite, y + Math.sin(winkel) * weite);
    }
    knaeuel.closePath();
    const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
    const farbe = MUELL[i % MUELL.length] ?? MUELL[0];
    legePappe(stift, { pfad: knaeuel, rahmen, farbe, dicke: 2, kante: '#5d6570', zufall });
  }
  stift.strokeStyle = '#ffd84d';
  stift.lineWidth = 9;
  for (const biegung of [-24, 0, 24]) {
    stift.beginPath();
    stift.moveTo(RAND + breite / 2, RAND + hoehe * 0.42);
    stift.quadraticCurveTo(
      RAND + breite / 2 + biegung,
      RAND + hoehe * 0.44,
      RAND + breite / 2 + biegung * 1.3,
      RAND + hoehe * 0.56,
    );
    stift.stroke();
  }
}

/** Reißzwecken mit der Spitze nach oben: gut erkennbar, dass man hier nicht hineintritt. */
export function maleReisszwecken(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.round(breite / 30);
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + (breite * (i + 0.5)) / anzahl;
    const unten = RAND + hoehe;
    const spitze = vieleck([x - 4, unten - 8], [x, RAND], [x + 4, unten - 8]);
    wirfSchatten(stift, spitze, 3);
    stift.fillStyle = '#c3cad4';
    stift.fill(spitze);
    stift.fillStyle = '#d8323f';
    stift.beginPath();
    stift.ellipse(x, unten - 4, 13, 7, 0, 0, 2 * Math.PI);
    stift.fill();
    stift.fillStyle = 'rgb(255 255 255 / 55%)';
    stift.beginPath();
    stift.ellipse(x - 4, unten - 7, 5, 2, 0, 0, 2 * Math.PI);
    stift.fill();
  }
}

/** Fähnchen am Schaschlikspieß: vorher grau und eingerollt, danach bunt mit Stern. */
export function maleFaehnchen(stift: Stift, aktiv: boolean): void {
  const spiess = { x: RAND, y: RAND, breite: 9, hoehe: 200 };
  wirfSchatten(stift, rechteck(spiess, 4), 4);
  stift.fillStyle = '#e2bb84';
  stift.fill(rechteck(spiess, 4));
  rundung(stift, spiess);
  const oben = aktiv ? RAND + 6 : RAND + 96;
  const laenge = aktiv ? 104 : 46;
  const tuch = vieleck(
    [RAND + 8, oben],
    [RAND + laenge, oben + 10],
    [RAND + laenge * 0.8, oben + 34],
    [RAND + laenge, oben + 60],
    [RAND + 8, oben + 68],
  );
  legePappe(stift, {
    pfad: tuch,
    rahmen: { x: RAND, y: oben, breite: laenge, hoehe: 70 },
    farbe: aktiv ? '#e4505a' : '#b9b4ac',
    dicke: 2,
    zufall: erzeugeZufall(3),
  });
  if (aktiv) {
    stift.fillStyle = '#ffe27a';
    stift.fill(stern(RAND + 44, oben + 34, 21));
  }
}

export function stern(x: number, y: number, radius: number): Path2D {
  const pfad = new Path2D();
  for (let i = 0; i < 10; i += 1) {
    const weite = i % 2 === 0 ? radius : radius * 0.45;
    const winkel = (i / 10) * 2 * Math.PI - Math.PI / 2;
    pfad.lineTo(x + Math.cos(winkel) * weite, y + Math.sin(winkel) * weite);
  }
  pfad.closePath();
  return pfad;
}
