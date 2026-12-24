import { erzeugeZufall } from '../../kern/zufall.ts';
import { legePappe } from './papier.ts';
import type { Blattmasse, Stift } from './zeichenblatt.ts';

export const STATIONSBLATT: Blattmasse = { breite: 200, hoehe: 180 };
/** Mitte der Scheibe auf ihrem Blatt; dort steht die Figur. */
export const SCHEIBENMITTE = { x: 100, y: 118 } as const;
/** Plätze der drei Sterne, gemessen von der Scheibenmitte. */
export const STERNPLAETZE = [
  { x: -56, y: -38, mass: 0.42 },
  { x: 0, y: -58, mass: 0.52 },
  { x: 56, y: -38, mass: 0.42 },
] as const;
export const WEGMARKE: Blattmasse = { breite: 30, hoehe: 24 };

export type Stationslage = 'zu' | 'offen' | 'geschafft';

const FARBEN: Readonly<Record<Stationslage, readonly [rand: string, flaeche: string]>> = {
  zu: ['#b9b4ac', '#d9d4ca'],
  offen: ['#e4505a', '#fff6df'],
  geschafft: ['#57b95d', '#ffe27a'],
};

function legeScheibe(stift: Stift, farbe: string, radius: number, hoeher: number): void {
  const { x, y } = SCHEIBENMITTE;
  const pfad = new Path2D();
  pfad.ellipse(x, y - hoeher, radius, radius * 0.6, 0, 0, 2 * Math.PI);
  const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 7, zufall: erzeugeZufall(radius) });
}

function schreibeNummer(stift: Stift, nummer: number, farbe: string): void {
  const { x, y } = SCHEIBENMITTE;
  stift.save();
  stift.translate(x, y - 6);
  stift.scale(1, 0.72);
  stift.font = "800 62px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
  stift.textAlign = 'center';
  stift.textBaseline = 'middle';
  stift.fillStyle = farbe;
  stift.fillText(String(nummer), 0, 4);
  stift.restore();
}

/** Runde Pappscheibe mit der Nummer des Levels; die Farbe zeigt, ob es offen oder geschafft ist. */
export function maleStation(stift: Stift, nummer: number, lage: Stationslage): void {
  const [rand, flaeche] = FARBEN[lage];
  legeScheibe(stift, rand, 72, 0);
  legeScheibe(stift, flaeche, 54, 5);
  schreibeNummer(stift, nummer, lage === 'zu' ? '#8d877d' : '#3a2f45');
}

/** Kleiner Papierpunkt auf dem Weg: bunt, wo man schon laufen darf, sonst blass. */
export function maleWegmarke(stift: Stift, offen: boolean): void {
  const pfad = new Path2D();
  pfad.ellipse(14, 11, 10, 7, 0, 0, 2 * Math.PI);
  const farbe = offen ? '#e4505a' : '#d3bd93';
  const rahmen = { x: 4, y: 4, breite: 20, hoehe: 14 };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 2, zufall: erzeugeZufall(92) });
}
