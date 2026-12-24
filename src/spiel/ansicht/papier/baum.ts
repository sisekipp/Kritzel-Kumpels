import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import type { Zufall } from '../../kern/zufall.ts';
import { stelleRolle } from './bastelteile.ts';
import { legePappe, vieleck } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

type Farbtoene = readonly [dunkel: string, mittel: string, hell: string];

export const LAUBGRUEN: Farbtoene = ['#23743f', '#45a84f', '#8fd05f'];
export const HERBST: Farbtoene = ['#b4442a', '#ee7f34', '#ffc04a'];

/** Ein kleiner Papierschnipsel mit Schattenrand, geknickt in der Mitte. */
function klebeBlatt(stift: Stift, zufall: Zufall, farbe: string): void {
  const [lang, breit] = [zwischen(zufall, 15, 23), zwischen(zufall, 7, 11)];
  const blatt = new Path2D();
  blatt.moveTo(-lang, 0);
  blatt.quadraticCurveTo(0, -breit * 1.6, lang, 0);
  blatt.quadraticCurveTo(0, breit * 1.6, -lang, 0);
  stift.save();
  stift.translate(2.5, 3.5);
  stift.fillStyle = 'rgb(15 45 35 / 30%)';
  stift.fill(blatt);
  stift.restore();
  stift.fillStyle = farbe;
  stift.fill(blatt);
  stift.fillStyle = 'rgb(255 255 255 / 20%)';
  stift.beginPath();
  stift.moveTo(-lang, 0);
  stift.quadraticCurveTo(0, -breit * 1.6, lang, 0);
  stift.fill();
}

/** Krone aus vielen aufgeklebten Schnipseln, außen dunkel und zum Licht hin hell. */
function klebeKrone(stift: Stift, radius: number, toene: Farbtoene, zufall: Zufall): void {
  stift.beginPath();
  stift.arc(0, 0, radius * 0.86, 0, 2 * Math.PI);
  stift.fillStyle = toene[0];
  stift.fill();
  const anzahl = Math.round(radius * 2.6);
  for (let i = 0; i < anzahl; i += 1) {
    const vorne = i / anzahl;
    const winkel = zufall() * 2 * Math.PI;
    const weite = radius * (1 - vorne * 0.75) * Math.sqrt(zwischen(zufall, 0.55, 1));
    const versatz = -vorne * radius * 0.28;
    const ton = vorne < 0.34 ? toene[0] : vorne < 0.74 ? toene[1] : toene[2];
    stift.save();
    stift.translate(Math.cos(winkel) * weite + versatz, Math.sin(winkel) * weite + versatz);
    stift.rotate(winkel + zwischen(zufall, -0.7, 0.7));
    klebeBlatt(stift, zufall, ton);
    stift.restore();
  }
}

/** Baum aus einer Papprolle mit beklebter Krone. Der Fuß steht bei (x, y). */
export function stelleBaum(
  stift: Stift,
  { x, y, hoehe, saat }: { x: number; y: number; hoehe: number; saat: number },
  toene: Farbtoene,
): void {
  const zufall = erzeugeZufall(saat);
  const breite = hoehe * 0.15;
  const radius = hoehe * 0.32;
  stelleRolle(stift, { x: x - breite / 2, y: y - hoehe * 0.55, breite, hoehe: hoehe * 0.52 });
  stift.save();
  stift.translate(x, y - hoehe + radius * 1.12);
  klebeKrone(stift, radius, toene, zufall);
  stift.restore();
}

const TANNENGRUEN = ['#1f7a5c', '#2a9468', '#3db079', '#66c98d'];
/** Nach oben hin immer dicker verschneit. */
export const VERSCHNEIT = ['#3a8a80', '#86c2ba', '#cfe8ea', '#fdfdff'];

/** Tannenbaum aus gestapelten, gezackt geschnittenen Papierlagen. */
export function stelleTanne(
  stift: Stift,
  { x, y, hoehe }: { x: number; y: number; hoehe: number },
  farben: readonly string[] = TANNENGRUEN,
): void {
  const zufall = erzeugeZufall(Math.round(hoehe));
  const stamm = hoehe * 0.13;
  stelleRolle(stift, { x: x - stamm / 2, y: y - hoehe * 0.24, breite: stamm, hoehe: hoehe * 0.21 });
  farben.forEach((farbe, lage) => {
    const halb = hoehe * (0.3 - lage * 0.055);
    const unten = y - hoehe * (0.16 + lage * 0.19);
    const oben = unten - hoehe * (0.4 - lage * 0.05);
    const zacken = Array.from({ length: 9 }, (_, i) => {
      const tiefer = i % 2 === 0 ? 0 : hoehe * 0.045;
      return [x + halb - (i / 8) * halb * 2, unten + tiefer] as const;
    });
    legePappe(stift, {
      pfad: vieleck([x, oben], ...zacken),
      rahmen: { x: x - halb, y: oben, breite: halb * 2, hoehe: unten - oben + 20 },
      farbe,
      dicke: 4,
      kante: '#145240',
      zufall,
    });
  });
}
