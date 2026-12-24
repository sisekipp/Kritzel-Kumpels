import { zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import type { Rahmen } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Dunkle Ränder und ein heller Streifen lassen eine Fläche rund wirken. */
export function rundung(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const licht = stift.createLinearGradient(x, 0, x + breite, 0);
  licht.addColorStop(0, 'rgb(50 30 20 / 28%)');
  licht.addColorStop(0.28, 'rgb(255 250 235 / 42%)');
  licht.addColorStop(0.6, 'rgb(60 40 40 / 6%)');
  licht.addColorStop(1, 'rgb(40 20 50 / 52%)');
  stift.fillStyle = licht;
  stift.fillRect(x, y, breite, hoehe);
}

/** Papprolle mit offener, dunkler Röhre und schräger Klebenaht. */
export function stelleRolle(stift: Stift, rahmen: Rahmen, farbe = '#c89f72'): void {
  const { x, y, breite, hoehe } = rahmen;
  const oval = breite * 0.14;
  const mantel = new Path2D();
  mantel.ellipse(x + breite / 2, y + hoehe, breite / 2, oval, 0, 0, Math.PI);
  mantel.lineTo(x, y);
  mantel.lineTo(x + breite, y);
  mantel.closePath();
  stift.save();
  stift.fillStyle = farbe;
  stift.fill(mantel);
  stift.clip(mantel);
  stift.strokeStyle = 'rgb(90 55 25 / 38%)';
  stift.lineWidth = 1.6;
  for (let naht = y - breite; naht < y + hoehe + breite; naht += breite * 1.15) {
    stift.beginPath();
    stift.moveTo(x, naht + breite * 0.7);
    stift.lineTo(x + breite, naht);
    stift.stroke();
  }
  rundung(stift, { x, y, breite, hoehe: hoehe + oval });
  stift.restore();
  stift.beginPath();
  stift.ellipse(x + breite / 2, y, breite / 2, oval, 0, 0, 2 * Math.PI);
  stift.fillStyle = '#e4c39b';
  stift.fill();
  stift.beginPath();
  stift.ellipse(
    x + breite / 2,
    y + 1,
    Math.max(0, breite / 2 - 3.5),
    Math.max(0, oval - 2.5),
    0,
    0,
    2 * Math.PI,
  );
  stift.fillStyle = '#5d3f27';
  stift.fill();
}

export interface Klebestreifen {
  readonly x: number;
  readonly y: number;
  readonly laenge: number;
  readonly winkel: number;
  readonly farbe: string;
}

/** Durchscheinendes Schmuckklebeband mit gezackten Enden und Streifen. */
export function klebeBand(stift: Stift, band: Klebestreifen, zufall: Zufall): void {
  const { x, y, laenge, winkel, farbe } = band;
  const breite = 20;
  const pfad = new Path2D();
  for (let i = 0; i <= 5; i += 1) {
    pfad.lineTo(i % 2 === 0 ? 0 : 4, (i / 5) * breite);
  }
  for (let i = 5; i >= 0; i -= 1) {
    pfad.lineTo(laenge - (i % 2 === 0 ? 0 : 4), (i / 5) * breite);
  }
  pfad.closePath();
  stift.save();
  stift.translate(x, y);
  stift.rotate(winkel + zwischen(zufall, -0.03, 0.03));
  stift.shadowColor = 'rgb(30 20 40 / 35%)';
  stift.shadowBlur = 4;
  stift.shadowOffsetY = 2;
  stift.globalAlpha = 0.88;
  stift.fillStyle = farbe;
  stift.fill(pfad);
  stift.shadowColor = 'transparent';
  stift.clip(pfad);
  stift.fillStyle = 'rgb(255 255 255 / 55%)';
  for (let streifen = -breite; streifen < laenge; streifen += 13) {
    stift.beginPath();
    stift.moveTo(streifen, breite);
    stift.lineTo(streifen + breite, 0);
    stift.lineTo(streifen + breite + 5, 0);
    stift.lineTo(streifen + 5, breite);
    stift.fill();
  }
  stift.restore();
}

/** Schnur, an der etwas von der Decke hängt. */
export function haengeSchnur(stift: Stift, x: number, bis: number): void {
  stift.strokeStyle = 'rgb(250 246 235 / 90%)';
  stift.lineWidth = 2.2;
  stift.beginPath();
  stift.moveTo(x, -10);
  stift.lineTo(x, bis);
  stift.stroke();
  stift.strokeStyle = 'rgb(90 80 100 / 45%)';
  stift.lineWidth = 0.8;
  stift.beginPath();
  stift.moveTo(x + 1.2, -10);
  stift.lineTo(x + 1.2, bis);
  stift.stroke();
}

/** Leicht unregelmäßige Welle aus der Schnittkante von Wellpappe. */
export function maleWellkante(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const mitte = y + hoehe / 2;
  stift.fillStyle = '#6f4b2b';
  stift.fillRect(x, y, breite, hoehe);
  stift.strokeStyle = '#d3a673';
  stift.lineWidth = hoehe * 0.2;
  stift.beginPath();
  for (let weg = 0; weg <= breite; weg += 3) {
    stift.lineTo(
      x + weg,
      mitte + Math.sin((weg / breite) * 2 * Math.PI * Math.round(breite / 20)) * hoehe * 0.33,
    );
  }
  stift.stroke();
  stift.fillStyle = '#dfb685';
  stift.fillRect(x, y - 1, breite, hoehe * 0.16);
  stift.fillRect(x, y + hoehe * 0.86, breite, hoehe * 0.16);
}
