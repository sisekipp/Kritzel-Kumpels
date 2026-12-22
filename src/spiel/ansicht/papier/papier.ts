import { zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import type { Stift } from './zeichenblatt.ts';

export interface Rahmen {
  readonly x: number;
  readonly y: number;
  readonly breite: number;
  readonly hoehe: number;
}

export interface Papierstueck {
  readonly pfad: Path2D;
  readonly rahmen: Rahmen;
  readonly farbe: string;
  /** Sichtbare Dicke der Pappe in Welteinheiten. */
  readonly dicke?: number;
  readonly kante?: string;
  readonly zufall: Zufall;
}

/** Weicher Schatten nach rechts unten; das Licht kommt überall von links oben. */
export function wirfSchatten(stift: Stift, pfad: Path2D, weite: number): void {
  stift.save();
  stift.shadowColor = 'rgb(35 30 50 / 45%)';
  stift.shadowBlur = weite * 2.4;
  stift.shadowOffsetX = weite * 0.9;
  stift.shadowOffsetY = weite * 0.9;
  stift.fillStyle = '#555';
  stift.fill(pfad);
  stift.restore();
}

/** Feine helle und dunkle Fasern geben glatten Flächen eine Papierstruktur. */
export function streueFasern(stift: Stift, pfad: Path2D, zufall: Zufall, rahmen: Rahmen): void {
  const anzahl = Math.min(4000, Math.round((rahmen.breite * rahmen.hoehe) / 90));
  stift.save();
  stift.clip(pfad);
  stift.lineWidth = 0.8;
  for (let i = 0; i < anzahl; i += 1) {
    const x = rahmen.x + zufall() * rahmen.breite;
    const y = rahmen.y + zufall() * rahmen.hoehe;
    stift.strokeStyle = i % 2 === 0 ? 'rgb(255 255 255 / 16%)' : 'rgb(40 25 10 / 11%)';
    stift.beginPath();
    stift.moveTo(x, y);
    stift.lineTo(x + zwischen(zufall, -8, 8), y + zwischen(zufall, -4, 4));
    stift.stroke();
  }
  stift.restore();
}

/** Breite Flächen wiederholen sich als Kachel, dort darf das Licht nur von oben nach unten laufen. */
function beleuchte(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  const schraeg = breite > 1000 ? 0 : breite * 0.7;
  const licht = stift.createLinearGradient(x, y, x + schraeg, y + hoehe);
  licht.addColorStop(0, 'rgb(255 248 220 / 34%)');
  licht.addColorStop(0.45, 'rgb(255 255 255 / 0%)');
  licht.addColorStop(1, 'rgb(40 25 70 / 26%)');
  stift.fillStyle = licht;
  stift.fillRect(x, y, breite, hoehe);
}

/** Ausgeschnittenes Stück Pappe mit Dicke, Fasern, Licht und heller Schnittkante. */
export function legePappe(stift: Stift, stueck: Papierstueck): void {
  const { pfad, rahmen, farbe, dicke = 5, kante = '#a87d52', zufall } = stueck;
  wirfSchatten(stift, pfad, dicke * 1.6);
  stift.save();
  stift.fillStyle = kante;
  stift.translate(dicke * 0.8, dicke);
  for (let i = 0; i < dicke; i += 1) {
    stift.fill(pfad);
    stift.translate(-0.8, -1);
  }
  stift.restore();
  stift.fillStyle = farbe;
  stift.fill(pfad);
  streueFasern(stift, pfad, zufall, rahmen);
  stift.save();
  stift.clip(pfad);
  beleuchte(stift, rahmen);
  stift.strokeStyle = 'rgb(255 255 255 / 45%)';
  stift.lineWidth = 2.5;
  stift.stroke(pfad);
  stift.restore();
}

export function rechteck({ x, y, breite, hoehe }: Rahmen, rundung = 2): Path2D {
  const pfad = new Path2D();
  pfad.roundRect(x, y, breite, hoehe, rundung);
  return pfad;
}

/** Pfad aus Eckpunkten, für alles, was mit der Schere geschnitten ist. */
export function vieleck(...ecken: readonly (readonly [number, number])[]): Path2D {
  const pfad = new Path2D();
  for (const [x, y] of ecken) {
    pfad.lineTo(x, y);
  }
  pfad.closePath();
  return pfad;
}
