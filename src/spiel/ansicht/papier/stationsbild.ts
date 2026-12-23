import { erzeugeZufall } from '../../kern/zufall.ts';
import { stern } from './fundsachen.ts';
import { legePappe, rechteck } from './papier.ts';
import type { Rahmen } from './papier.ts';
import type { Blattmasse, Stift } from './zeichenblatt.ts';

export const STATIONSBLATT: Blattmasse = { breite: 200, hoehe: 180 };
/** Mitte der Scheibe auf ihrem Blatt; dort steht die Figur. */
export const SCHEIBENMITTE = { x: 100, y: 118 } as const;
export const WEGMARKE: Blattmasse = { breite: 30, hoehe: 24 };

export type Stationslage = 'zu' | 'offen' | 'geschafft' | 'baustelle';

const FARBEN: Readonly<Record<Stationslage, readonly [rand: string, flaeche: string]>> = {
  zu: ['#b9b4ac', '#d9d4ca'],
  offen: ['#e4505a', '#fff6df'],
  geschafft: ['#57b95d', '#ffe27a'],
  baustelle: ['#f59b32', '#fff6df'],
};

function legeScheibe(stift: Stift, farbe: string, radius: number, hoeher: number): void {
  const { x, y } = SCHEIBENMITTE;
  const pfad = new Path2D();
  pfad.ellipse(x, y - hoeher, radius, radius * 0.6, 0, 0, 2 * Math.PI);
  const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 7, zufall: erzeugeZufall(radius) });
}

/** Gestreifter Balken auf zwei Beinen, wie an einer Baustelle. */
function stelleSchranke(stift: Stift): void {
  const zufall = erzeugeZufall(91);
  const pappe = (rahmen: Rahmen, farbe: string) => {
    legePappe(stift, { pfad: rechteck(rahmen, 3), rahmen, farbe, dicke: 3, zufall });
  };
  pappe({ x: 42, y: 26, breite: 9, hoehe: 66 }, '#c89f72');
  pappe({ x: 149, y: 26, breite: 9, hoehe: 66 }, '#c89f72');
  pappe({ x: 28, y: 28, breite: 144, hoehe: 30 }, '#fffaf0');
  stift.save();
  stift.clip(rechteck({ x: 28, y: 28, breite: 144, hoehe: 30 }, 3));
  stift.strokeStyle = '#e4505a';
  stift.lineWidth = 15;
  for (let x = 20; x < 200; x += 36) {
    stift.beginPath();
    stift.moveTo(x, 66);
    stift.lineTo(x + 28, 20);
    stift.stroke();
  }
  stift.restore();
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
  if (lage === 'baustelle') {
    stelleSchranke(stift);
  }
  legeScheibe(stift, rand, 72, 0);
  legeScheibe(stift, flaeche, 54, 5);
  schreibeNummer(stift, nummer, lage === 'zu' ? '#8d877d' : '#3a2f45');
  if (lage === 'geschafft') {
    for (const [x, y, radius] of [
      [44, 82, 19],
      [100, 62, 24],
      [156, 82, 19],
    ] as const) {
      const rahmen = { x: x - radius, y: y - radius, breite: 2 * radius, hoehe: 2 * radius };
      const pfad = stern(x, y, radius);
      legePappe(stift, { pfad, rahmen, farbe: '#ffd043', dicke: 3, zufall: erzeugeZufall(x) });
    }
  }
}

/** Kleiner Papierpunkt auf dem Weg: bunt, wo man schon laufen darf, sonst blass. */
export function maleWegmarke(stift: Stift, offen: boolean): void {
  const pfad = new Path2D();
  pfad.ellipse(14, 11, 10, 7, 0, 0, 2 * Math.PI);
  const farbe = offen ? '#e4505a' : '#d3bd93';
  const rahmen = { x: 4, y: 4, breite: 20, hoehe: 14 };
  legePappe(stift, { pfad, rahmen, farbe, dicke: 2, zufall: erzeugeZufall(92) });
}
