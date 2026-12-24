import type { Punkt } from '../../kern/welt.ts';
import { erzeugeZufall } from '../../kern/zufall.ts';
import { HERBST, LAUBGRUEN, stelleBaum, stelleTanne, VERSCHNEIT } from './baum.ts';
import { stelleHaus } from './haus.ts';
import type { Hausfarben } from './haus.ts';
import { stapleBecher } from './kleinkram.ts';
import { legePappe, vieleck } from './papier.ts';
import { stelleTurm } from './welten/burg.ts';
import { DINOTAL } from './welten/dinotal.ts';
import { DSCHUNGEL } from './welten/dschungel.ts';
import { JAHRMARKT } from './welten/jahrmarkt.ts';
import { NASCHLAND } from './welten/naschland.ts';
import { STADT } from './welten/stadt.ts';
import { STRAND } from './welten/strand.ts';
import type { Weltbild } from './welten/weltbild.ts';
import { WELTRAUM } from './welten/weltraum.ts';
import { WINTER } from './welten/winter.ts';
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

const tanne = (hoehe: number) =>
  kleiner(0.6, (stift) => stelleTanne(stift, { x: 0, y: 0, hoehe: hoehe / 0.6 }));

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

/** Setzt ein Dekoteil aus einem Level auf die Karte, den Fuß auf den Boden. */
const wieIn = ({ deko }: Weltbild, name: string, mass: number): Teil['stelle'] =>
  kleiner(mass, (stift) => {
    const teil = deko[name];
    if (teil !== undefined) {
      stift.translate(-teil.masse.breite / 2, -teil.masse.hoehe);
      teil.male(stift);
    }
  });

const turm = (hoehe: number, dach: string): Teil['stelle'] =>
  kleiner(0.7, (stift) => {
    stelleTurm(stift, { x: -45, breite: 90, oben: -hoehe, wand: '#b3a9c9', dach }, 0);
  });

const [PALME, SCHIRM, SANDBURG] = [
  wieIn(STRAND, 'palme', 0.44),
  wieIn(STRAND, 'schirm', 0.42),
  wieIn(STRAND, 'burg', 0.42),
];
const [LATERNE, AMPEL] = [wieIn(STADT, 'laterne', 0.42), wieIn(STADT, 'ampel', 0.4)];
const SCHNEEMANN = wieIn(WINTER, 'schneemannchen', 0.5);
const [RAKETE, KRATER] = [wieIn(WELTRAUM, 'rakete', 0.62), wieIn(WELTRAUM, 'krater', 0.5)];

const [URWALDBAUM, FARN, GOETZE] = [
  wieIn(DSCHUNGEL, 'urwaldbaum', 0.42),
  wieIn(DSCHUNGEL, 'farn', 0.5),
  wieIn(DSCHUNGEL, 'goetze', 0.55),
];
const [LOLLI, ZUCKERSTANGE, MUFFIN] = [
  wieIn(NASCHLAND, 'lolli', 0.44),
  wieIn(NASCHLAND, 'zuckerstange', 0.42),
  wieIn(NASCHLAND, 'muffin', 0.55),
];
const [ZELT, LOSBUDE] = [wieIn(JAHRMARKT, 'zelt', 0.44), wieIn(JAHRMARKT, 'losbude', 0.42)];
const [URPALME, DINOEI] = [wieIn(DINOTAL, 'urpalme', 0.42), wieIn(DINOTAL, 'dinoei', 0.5)];

const schneetanne = (hoehe: number) =>
  kleiner(0.6, (stift) => stelleTanne(stift, { x: 0, y: 0, hoehe: hoehe / 0.6 }, VERSCHNEIT));

/** Was auf der Insel steht, von hinten nach vorne, damit Vorderes Hinteres verdeckt. */
export const INSELTEILE: readonly Teil[] = [
  { x: 1830, y: 410, stelle: berg(190) },
  { x: 2080, y: 420, stelle: berg(210) },
  { x: 1955, y: 440, stelle: berg(260) },
  { x: 640, y: 400, stelle: tanne(150) },
  { x: 760, y: 430, stelle: baum(170, 71) },
  { x: 1210, y: 430, stelle: PALME },
  { x: 940, y: 460, stelle: PALME },
  { x: 540, y: 470, stelle: ROT },
  { x: 2330, y: 470, stelle: turm(190, '#4d79c0') },
  { x: 2470, y: 480, stelle: turm(230, '#b0506a') },
  { x: 2400, y: 520, stelle: turm(170, '#57a15d') },
  { x: 2740, y: 470, stelle: RAKETE },
  { x: 2890, y: 455, stelle: KRATER },
  { x: 3150, y: 470, stelle: URWALDBAUM },
  { x: 3400, y: 480, stelle: URWALDBAUM },
  { x: 3280, y: 500, stelle: GOETZE },
  { x: 3630, y: 470, stelle: LOLLI },
  { x: 3850, y: 480, stelle: MUFFIN },
  { x: 4090, y: 490, stelle: ZELT },
  { x: 4290, y: 500, stelle: ZELT },
  { x: 4510, y: 470, stelle: URPALME },
  { x: 4720, y: 480, stelle: URPALME },
  { x: 1410, y: 545, stelle: ROT },
  { x: 1620, y: 550, stelle: BLAU },
  { x: 1520, y: 590, stelle: GELB },
  { x: 1800, y: 580, stelle: schneetanne(170) },
  { x: 2125, y: 475, stelle: schneetanne(150) },
  { x: 720, y: 560, stelle: BLAU },
  { x: 560, y: 610, stelle: baum(150, 73, HERBST) },
  { x: 945, y: 600, stelle: SCHIRM },
  { x: 1140, y: 710, stelle: SANDBURG },
  { x: 1385, y: 800, stelle: LATERNE },
  { x: 1610, y: 895, stelle: AMPEL },
  { x: 1960, y: 730, stelle: SCHNEEMANN },
  { x: 2080, y: 790, stelle: schneetanne(150) },
  { x: 1860, y: 830, stelle: schneetanne(130) },
  { x: 2870, y: 720, stelle: KRATER },
  { x: 2760, y: 830, stelle: RAKETE },
  { x: 3180, y: 880, stelle: URWALDBAUM },
  { x: 3420, y: 860, stelle: FARN },
  { x: 3640, y: 850, stelle: MUFFIN },
  { x: 3850, y: 830, stelle: ZUCKERSTANGE },
  { x: 3740, y: 890, stelle: LOLLI },
  { x: 4080, y: 860, stelle: LOSBUDE },
  { x: 4310, y: 870, stelle: ZELT },
  { x: 4540, y: 820, stelle: DINOEI },
  { x: 4700, y: 860, stelle: URPALME },
  { x: 2560, y: 890, stelle: baum(130, 76, HERBST) },
  { x: 960, y: 895, stelle: GELB },
  { x: 1330, y: 900, stelle: baum(130, 74) },
  { x: 2230, y: 900, stelle: becher },
  { x: 440, y: 910, stelle: baum(120, 77) },
  { x: 1720, y: 915, stelle: tanne(120) },
];
