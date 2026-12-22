import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { maleAus, zieheNach } from './buntstift.ts';
import { KACHELBREITE, ueberDieNaht } from './kachel.ts';
import { legeAuf } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

function maleSonne(stift: Stift): void {
  const zufall = erzeugeZufall(4);
  const scheibe = new Path2D();
  scheibe.arc(1130, 170, 74, 0, 2 * Math.PI);
  stift.strokeStyle = '#f08a24';
  stift.lineWidth = 11;
  for (let strahl = 0; strahl < 12; strahl += 1) {
    const winkel = (strahl / 12) * 2 * Math.PI;
    stift.beginPath();
    stift.moveTo(1130 + Math.cos(winkel) * 96, 170 + Math.sin(winkel) * 96);
    stift.lineTo(1130 + Math.cos(winkel) * 134, 170 + Math.sin(winkel) * 134);
    stift.stroke();
  }
  legeAuf(stift, scheibe, '#fff3c4', 10);
  maleAus(stift, scheibe, zufall, {
    rahmen: { x: 1056, y: 96, breite: 148, hoehe: 148 },
    farbe: '#fbc52d',
    abstand: 4,
  });
  zieheNach(stift, scheibe);
}

export function maleHimmel(stift: Stift, hoehe: number): void {
  const flaeche = new Path2D();
  flaeche.rect(0, 0, KACHELBREITE, hoehe);
  stift.fillStyle = '#e8f6fd';
  stift.fill(flaeche);
  maleAus(stift, flaeche, erzeugeZufall(3), {
    rahmen: { x: 0, y: 0, breite: KACHELBREITE, hoehe },
    farbe: '#8fcbea',
    abstand: 4,
  });
  maleSonne(stift);
}

function maleWolke(stift: Stift, x: number, y: number, saat: number): void {
  const zufall = erzeugeZufall(saat);
  const watte = new Path2D();
  for (let i = 0; i < 9; i += 1) {
    const radius = zwischen(zufall, 28, 52);
    const mitteX = x + (i - 4) * 27;
    const mitteY = y + zwischen(zufall, -16, 16) - (i > 2 && i < 6 ? 24 : 0);
    watte.moveTo(mitteX + radius, mitteY);
    watte.arc(mitteX, mitteY, radius, 0, 2 * Math.PI);
  }
  legeAuf(stift, watte, '#ffffff', -16);
  stift.save();
  stift.clip(watte);
  for (let i = 0; i < 90; i += 1) {
    stift.strokeStyle = i % 3 === 0 ? 'rgb(150 180 205 / 35%)' : 'rgb(255 255 255 / 80%)';
    stift.lineWidth = zwischen(zufall, 1, 3);
    stift.beginPath();
    stift.arc(
      x + zwischen(zufall, -140, 140),
      y + zwischen(zufall, -60, 60),
      zwischen(zufall, 6, 20),
      zufall() * 6,
      zufall() * 6 + 2,
    );
    stift.stroke();
  }
  stift.restore();
}

export function maleWolken(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    maleWolke(versetzt, 200, 120, 11);
    maleWolke(versetzt, 660, 200, 12);
    maleWolke(versetzt, 1120, 110, 13);
  });
}
