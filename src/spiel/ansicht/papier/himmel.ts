import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { haengeBallon } from './ballon.ts';
import { haengeSchnur } from './bastelteile.ts';
import { KACHELBREITE, ueberDieNaht } from './kachel.ts';
import { legePappe, rechteck, streueFasern } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Sonne aus einem Pappteller mit angeklebten Strahlen, an einer Schnur. */
export function haengeSonne(stift: Stift, x: number, y: number): void {
  const zufall = erzeugeZufall(4);
  const rahmen = { x: x - 150, y: y - 150, breite: 300, hoehe: 300 };
  haengeSchnur(stift, x, y - 100);
  const strahlen = new Path2D();
  for (let i = 0; i < 28; i += 1) {
    const [winkel, weite] = [(i / 28) * 2 * Math.PI, i % 2 === 0 ? 142 : 98];
    strahlen.lineTo(x + Math.cos(winkel) * weite, y + Math.sin(winkel) * weite);
  }
  strahlen.closePath();
  legePappe(stift, {
    pfad: strahlen,
    rahmen,
    farbe: '#ff9d2e',
    dicke: 5,
    kante: '#c56a14',
    zufall,
  });
  const teller = new Path2D();
  teller.arc(x, y, 88, 0, 2 * Math.PI);
  legePappe(stift, { pfad: teller, rahmen, farbe: '#ffd23e', dicke: 6, kante: '#d99a1c', zufall });
  stift.strokeStyle = 'rgb(190 120 10 / 35%)';
  stift.lineWidth = 2.5;
  for (let i = 0; i < 48; i += 1) {
    const winkel = (i / 48) * 2 * Math.PI;
    stift.beginPath();
    stift.moveTo(x + Math.cos(winkel) * 68, y + Math.sin(winkel) * 68);
    stift.lineTo(x + Math.cos(winkel) * 85, y + Math.sin(winkel) * 85);
    stift.stroke();
  }
  stift.beginPath();
  stift.arc(x, y, 66, 0, 2 * Math.PI);
  stift.stroke();
}

type Himmelstoene = readonly [oben: string, mitte: string, unten: string];

/** Bemalter Fotokarton als Rückwand, wie im Schuhkarton-Theater. */
export function spanneHimmel(stift: Stift, hoehe: number, toene: Himmelstoene): void {
  const wand = { x: -80, y: -80, breite: KACHELBREITE + 160, hoehe: hoehe + 160 };
  const verlauf = stift.createLinearGradient(0, 0, 0, hoehe * 0.8);
  const [oben, mitte, unten] = toene;
  verlauf.addColorStop(0, oben);
  verlauf.addColorStop(0.55, mitte);
  verlauf.addColorStop(1, unten);
  stift.fillStyle = verlauf;
  stift.fillRect(wand.x, wand.y, wand.breite, wand.hoehe);
  streueFasern(stift, rechteck(wand), erzeugeZufall(3), wand);
}

export function maleHimmel(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#4fb0e6', '#a5dcf4', '#fdf1cf']);
  haengeSonne(stift, 1090, 190);
  haengeBallon(stift, 330, 285, 74);
}

/** Wolke aus Wattebäuschen: viele weiche Kugeln, unten bläulich, oben weiß. */
export function klebeWatte(stift: Stift, x: number, y: number, saat: number): void {
  const zufall = erzeugeZufall(saat);
  for (let i = 0; i < 90; i += 1) {
    const vorne = i / 90;
    const quer = zwischen(zufall, -1, 1);
    const huegel = 1 - quer * quer * 0.75;
    const radius = zwischen(zufall, 24, 44) * (0.6 + huegel * 0.45);
    const [mx, my] = [x + quer * 128, y + zwischen(zufall, -36, 26) * huegel - vorne * 14];
    const bausch = stift.createRadialGradient(mx - radius / 3, my - radius / 3, 0, mx, my, radius);
    bausch.addColorStop(0, `rgb(255 255 255 / ${0.5 + vorne * 0.45})`);
    bausch.addColorStop(0.55, `rgb(${236 + vorne * 16} ${242 + vorne * 10} 252 / 55%)`);
    bausch.addColorStop(1, 'rgb(190 208 232 / 0%)');
    stift.fillStyle = bausch;
    stift.fillRect(mx - radius, my - radius, radius * 2, radius * 2);
  }
}

function haengeWatte(stift: Stift, x: number, y: number, saat: number): void {
  haengeSchnur(stift, x - 50, y);
  haengeSchnur(stift, x + 55, y);
  klebeWatte(stift, x, y, saat);
}

export function maleWolken(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    haengeWatte(versetzt, 190, 120, 11);
    haengeWatte(versetzt, 620, 205, 12);
    haengeWatte(versetzt, 1010, 95, 13);
  });
}
