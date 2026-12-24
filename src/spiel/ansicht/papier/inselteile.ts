import type { Punkt } from '../../kern/welt.ts';
import { erzeugeZufall } from '../../kern/zufall.ts';
import { HERBST, LAUBGRUEN, stelleBaum, stelleTanne } from './baum.ts';
import { stelleHaus } from './haus.ts';
import type { Hausfarben } from './haus.ts';
import { stapleBecher } from './kleinkram.ts';
import { legePappe, vieleck } from './papier.ts';
import type { Stift } from './zeichenblatt.ts';

type Teil = Punkt & { readonly stelle: (stift: Stift, x: number, y: number) => void };

/** Aus der Ferne: in gewohnter Größe um den Fußpunkt gemalt und dann verkleinert. */
const kleiner =
  (mass: number, male: (stift: Stift) => void): Teil['stelle'] =>
  (stift, x, y) => {
    stift.save();
    stift.translate(x, y);
    stift.scale(mass, mass);
    male(stift);
    stift.restore();
  };

const baum = (hoehe: number, saat: number, toene = LAUBGRUEN) =>
  kleiner(0.6, (stift) => stelleBaum(stift, { x: 0, y: 0, hoehe: hoehe / 0.6, saat }, toene));

const tanne = (hoehe: number) => kleiner(0.6, (stift) => stelleTanne(stift, 0, 0, hoehe / 0.6));

const haus = (farben: Hausfarben) =>
  kleiner(0.72, (stift) => {
    stelleHaus(stift, { x: -85, y: -210, breite: 170, hoehe: 210 }, farben);
  });

const becher = kleiner(0.7, (stift) => {
  stift.translate(-125, -215);
  stapleBecher(stift, 215);
});

/** Berg aus gefaltetem Karton mit Watteschnee auf der Spitze. */
const berg =
  (hoehe: number): Teil['stelle'] =>
  (stift, x, y) => {
    const halb = hoehe * 0.62;
    const rahmen = { x: x - halb, y: y - hoehe, breite: 2 * halb, hoehe };
    const zufall = erzeugeZufall(Math.round(hoehe));
    const falz = x + halb * 0.16;
    const pappe = (pfad: Path2D, farbe: string, dicke: number) =>
      legePappe(stift, { pfad, rahmen, farbe, dicke, kante: '#6f6a86', zufall });
    pappe(vieleck([x - halb, y], [x, y - hoehe], [x + halb, y]), '#a9a6c4', 6);
    pappe(vieleck([falz, y], [x, y - hoehe], [x + halb, y]), '#8783a8', 1);
    const [links, rechts, unten] = [x - halb * 0.36, x + halb * 0.36, y - hoehe * 0.64];
    const schnee = vieleck(
      [x, y - hoehe - 3],
      [rechts, unten],
      [x + halb * 0.2, unten - 14],
      [x + halb * 0.06, unten + 16],
      [x - halb * 0.14, unten - 12],
      [links, unten + 4],
    );
    pappe(schnee, '#fffdf8', 2);
  };

const [ROT, BLAU, GELB] = [
  haus({ wand: '#f7e3c0', seite: '#d9b98a', dach: '#e2595b', band: '#58b7c9' }),
  haus({ wand: '#cfe6f2', seite: '#93b9d1', dach: '#4d79c0', band: '#f4b63f' }),
  haus({ wand: '#fbe9a9', seite: '#dcbf6b', dach: '#57a15d', band: '#ef6f7b' }),
];

/** Was auf der Insel steht, von hinten nach vorne, damit Vorderes Hinteres verdeckt. */
export const INSELTEILE: readonly Teil[] = [
  { x: 1790, y: 400, stelle: berg(190) },
  { x: 2330, y: 420, stelle: berg(230) },
  { x: 2140, y: 440, stelle: berg(270) },
  { x: 640, y: 400, stelle: tanne(150) },
  { x: 1250, y: 400, stelle: tanne(170) },
  { x: 1480, y: 410, stelle: tanne(190) },
  { x: 760, y: 430, stelle: baum(170, 71) },
  { x: 1370, y: 440, stelle: tanne(210) },
  { x: 540, y: 470, stelle: ROT },
  { x: 1610, y: 480, stelle: tanne(180) },
  { x: 2520, y: 490, stelle: tanne(170) },
  { x: 1500, y: 520, stelle: baum(180, 72, HERBST) },
  { x: 720, y: 560, stelle: BLAU },
  { x: 560, y: 610, stelle: baum(150, 73, HERBST) },
  { x: 2560, y: 620, stelle: tanne(190) },
  { x: 1330, y: 770, stelle: baum(150, 74) },
  { x: 2130, y: 790, stelle: becher },
  { x: 1760, y: 870, stelle: baum(130, 75, HERBST) },
  { x: 960, y: 895, stelle: GELB },
  { x: 2270, y: 890, stelle: baum(150, 76) },
  { x: 1650, y: 905, stelle: tanne(130) },
  { x: 440, y: 910, stelle: baum(120, 77) },
  { x: 1370, y: 920, stelle: tanne(140) },
];
