import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { klebeBand, maleWellkante } from './bastelteile.ts';
import { legePappe, rechteck, wirfSchatten } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

/** Freier Rand um jedes Bauteil, damit der Schatten nicht abgeschnitten wird. */
export const RAND = 14;

export interface Groesse {
  readonly breite: number;
  readonly hoehe: number;
}

/** Block aus geschichteter Wellpappe, aus dem Decken, Wände und Dächer bestehen. */
export function maleKarton(stift: Stift, { breite, hoehe }: Groesse): void {
  const zufall = erzeugeZufall(breite + hoehe);
  const rahmen = { x: RAND, y: RAND, breite, hoehe };
  legePappe(stift, {
    pfad: rechteck(rahmen, 4),
    rahmen,
    farbe: '#cf9c60',
    dicke: 5,
    zufall,
  });
  const lagen = breite > 60 ? Math.floor((hoehe - 32) / 62) + 1 : 0;
  for (let lage = 0; lage < lagen; lage += 1) {
    const y = RAND + 14 + lage * 62;
    maleWellkante(stift, { x: RAND + 4, y, breite: breite - 8, hoehe: 16 });
  }
  if (breite > 150) {
    const band = { x: RAND + breite * 0.3, y: RAND + hoehe * 0.45, laenge: 92, winkel: -0.12 };
    klebeBand(stift, { ...band, farbe: '#57b9b0' }, zufall);
  }
}

/** Brett aus zwei Lagen Pappe mit farbigem Belag, auf dem man gut stehen kann. */
export function maleBrett(stift: Stift, { breite, hoehe }: Groesse, farbe: string): void {
  const zufall = erzeugeZufall(breite);
  const holz = { x: RAND, y: RAND + 8, breite, hoehe: hoehe - 8 };
  legePappe(stift, {
    pfad: rechteck(holz, 5),
    rahmen: holz,
    farbe: '#d9a566',
    dicke: 5,
    zufall,
  });
  maleWellkante(stift, { x: RAND + 4, y: RAND + 16, breite: breite - 8, hoehe: hoehe - 20 });
  const belag = new Path2D();
  belag.moveTo(RAND - 4, RAND);
  belag.lineTo(RAND + breite + 4, RAND);
  for (let x = breite + 4; x > -4; x -= 13) {
    belag.lineTo(RAND + x, RAND + zwischen(zufall, 12, 21));
    belag.lineTo(RAND + x - 7, RAND + 9);
  }
  belag.closePath();
  wirfSchatten(stift, belag, 3);
  stift.fillStyle = farbe;
  stift.fill(belag);
  stift.fillStyle = 'rgb(255 255 255 / 40%)';
  stift.fillRect(RAND - 2, RAND + 1, breite + 4, 3);
}

/** Wolke aus Watte, dick genug zum Daraufstehen. */
export function maleWattewolke(stift: Stift, { breite, hoehe }: Groesse): void {
  const zufall = erzeugeZufall(77);
  const [mitteY, bausche] = [RAND + hoehe * 0.45, Math.round(breite / 7)];
  for (const [versatz, farbe] of [
    [9, 'rgb(120 130 165 / 45%)'],
    [0, '#fffdf8'],
  ] as const) {
    for (let i = 0; i < bausche; i += 1) {
      const radius = zwischen(zufall, hoehe * 0.3, hoehe * 0.44);
      const x = RAND + hoehe / 2 + ((breite - hoehe) * i) / (bausche - 1);
      const y = Math.max(RAND + radius, mitteY + zwischen(zufall, -8, 10)) + versatz;
      const watte = stift.createRadialGradient(x - 4, y - 6, 2, x, y, radius);
      watte.addColorStop(0, farbe);
      watte.addColorStop(0.7, farbe);
      watte.addColorStop(1, 'rgb(255 255 255 / 0%)');
      stift.fillStyle = watte;
      stift.beginPath();
      stift.arc(x, y, radius, 0, 2 * Math.PI);
      stift.fill();
    }
  }
}

interface Huegelart {
  /** Höhen über dem Boden in gleichmäßigen Abständen. */
  readonly kamm: readonly { readonly x: number; readonly y: number }[];
  readonly farbe: string;
  readonly weg: string;
}

/** Papphügel mit einem Weg darüber. */
export function maleHuegel(
  stift: Stift,
  { breite, hoehe }: Groesse,
  { kamm, farbe, weg }: Huegelart,
): void {
  const pfad = new Path2D();
  pfad.moveTo(RAND, RAND + hoehe);
  for (const { x, y } of kamm) {
    pfad.lineTo(RAND + x, RAND + hoehe - 26 - y);
  }
  pfad.lineTo(RAND + breite, RAND + hoehe);
  pfad.closePath();
  const rahmen = { x: RAND, y: RAND, breite, hoehe };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 6, zufall: erzeugeZufall(breite) });
  stift.save();
  stift.clip(pfad);
  stift.strokeStyle = weg;
  stift.lineWidth = 22;
  stift.beginPath();
  for (const { x, y } of kamm) {
    stift.lineTo(RAND + x, RAND + hoehe - 12 - y);
  }
  stift.stroke();
  stift.restore();
}

/** Seitliche Schnittkante der Bühne an einem Abgrund. */
export function maleSchnittkante(stift: Stift, { breite, hoehe }: Groesse): void {
  const schatten = stift.createLinearGradient(0, 0, breite, 0);
  schatten.addColorStop(0, 'rgb(60 35 20 / 0%)');
  schatten.addColorStop(1, 'rgb(60 35 20 / 62%)');
  stift.fillStyle = schatten;
  stift.fillRect(0, 0, breite, hoehe);
  stift.fillStyle = '#e6bd8a';
  stift.fillRect(breite - 4, 0, 4, hoehe);
}

/** Schattiger Raum unter der Bühne, der in den Abgründen zu sehen ist. */
export function maleAbgrund(stift: Stift, { breite, hoehe }: Groesse): void {
  const tiefe = stift.createLinearGradient(0, 0, 0, hoehe);
  tiefe.addColorStop(0, 'rgb(66 48 84 / 0%)');
  tiefe.addColorStop(0.25, 'rgb(66 48 84 / 78%)');
  tiefe.addColorStop(1, 'rgb(38 26 52 / 100%)');
  stift.fillStyle = tiefe;
  stift.fillRect(0, 0, breite, hoehe);
}
