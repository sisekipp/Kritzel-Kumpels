import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import { maleAus, zieheNach } from './buntstift.ts';
import { huegelpfad, KACHELBREITE, kammhoehe, ueberDieNaht } from './kachel.ts';
import type { Welle } from './kachel.ts';
import { legeAuf, streueFasern } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

interface Huegel {
  readonly welle: Welle;
  readonly hoehe: number;
  readonly papier: string;
  readonly farbe: string;
  readonly saat: number;
}

function maleHuegel(stift: Stift, { welle, hoehe, papier, farbe, saat }: Huegel): void {
  const zufall = erzeugeZufall(saat);
  const pfad = huegelpfad(welle, hoehe);
  const rahmen = { x: 0, y: 0, breite: KACHELBREITE, hoehe };
  legeAuf(stift, pfad, papier);
  stift.save();
  stift.translate(0, 9);
  maleAus(stift, pfad, zufall, { rahmen, farbe, abstand: 6 });
  streueFasern(stift, pfad, zufall, rahmen);
  stift.restore();
}

function maleKrone(stift: Stift, zufall: Zufall, groesse: number): void {
  stift.beginPath();
  stift.moveTo(0, -groesse * 0.8);
  stift.lineWidth = 9;
  stift.strokeStyle = '#2f9a56';
  for (let i = 1; i < 46; i += 1) {
    const winkel = i * 2.4;
    const weite = (i / 46) * groesse * 0.55 * zwischen(zufall, 0.8, 1.1);
    stift.lineTo(Math.cos(winkel) * weite, -groesse * 0.8 + Math.sin(winkel) * weite);
  }
  stift.stroke();
}

function maleBaum(stift: Stift, x: number, y: number, groesse: number): void {
  const zufall = erzeugeZufall(Math.round(x));
  const stamm = new Path2D();
  stamm.rect(-8, -groesse * 0.6, 16, groesse * 0.66);
  stift.save();
  stift.translate(x, y);
  legeAuf(stift, stamm, '#c98d55', 6);
  zieheNach(stift, stamm, 3);
  maleKrone(stift, zufall, groesse);
  stift.restore();
}

export function maleFerneHuegel(stift: Stift, hoehe: number): void {
  const welle = { mitte: 130, hub: 70, wellen: 2, versatz: 1 };
  maleHuegel(stift, { welle, hoehe, papier: '#f7fbf5', farbe: '#8cc7b0', saat: 21 });
}

export function maleNaheHuegel(stift: Stift, hoehe: number): void {
  const welle = { mitte: 210, hub: 44, wellen: 3, versatz: 2.2 };
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, groesse] of [
      [130, 150],
      [480, 190],
      [810, 130],
      [1180, 170],
    ] as const) {
      maleBaum(versetzt, x, kammhoehe(x, welle) + 14, groesse);
    }
  });
  maleHuegel(stift, { welle, hoehe, papier: '#fbfdf4', farbe: '#63b45c', saat: 22 });
}
