import { LEVELVERZEICHNIS } from '../../kern/levelverzeichnis.ts';
import { STATIONEN } from '../../kern/weltkarte.ts';
import type { Station } from '../../kern/weltkarte.ts';
import type { Punkt } from '../../kern/welt.ts';
import { wieIn } from './inselbau.ts';
import type { Teil } from './inselbau.ts';
import { WELTBILDER } from './welten/index.ts';
import type { Weltbild } from './welten/weltbild.ts';

/** Ab hier stehen auf jeder Station die Dekoteile ihres Levels, ohne dass sie jemand einzeln aufstellt. */
const ERSTES_LEVEL = 21;

interface Platz extends Punkt {
  /** Welches Dekoteil des Levels hier steht. */
  readonly teil: number;
  /** Höchstens so breit und hoch wird es. */
  readonly groesse: number;
}

/** Plätze rund um eine Station am oberen Weg, gemessen von ihrer Mitte. */
const OBEN: readonly Platz[] = [
  { x: 112, y: -88, teil: 0, groesse: 150 },
  { x: -118, y: -62, teil: 1, groesse: 135 },
  { x: -122, y: 228, teil: 2, groesse: 105 },
  { x: 126, y: 250, teil: 0, groesse: 105 },
];
/** Dasselbe am unteren Weg. */
const UNTEN: readonly Platz[] = [
  { x: -108, y: -205, teil: 0, groesse: 150 },
  { x: 96, y: -192, teil: 1, groesse: 135 },
  { x: 132, y: 158, teil: 2, groesse: 105 },
  { x: -128, y: 138, teil: 1, groesse: 100 },
];
/** Mitte zwischen dem oberen und dem unteren Weg. */
const WEGMITTE = 630;

function stelleAuf(weltbild: Weltbild, station: Station): Teil[] {
  const deko = Object.entries(weltbild.deko);
  return (station.y < WEGMITTE ? OBEN : UNTEN).flatMap(({ x, y, teil, groesse }) => {
    const [name, bild] = deko[teil] ?? [];
    if (name === undefined || bild === undefined) {
      return [];
    }
    const { breite, hoehe } = bild.masse;
    const mass = groesse / Math.max(breite, hoehe);
    return [{ x: station.x + x, y: station.y + y, stelle: wieIn(weltbild, name, mass) }];
  });
}

/** Was auf den beiden hinteren Inseln steht, von hinten nach vorne. */
export const NEUE_INSELN: readonly Teil[] = LEVELVERZEICHNIS.filter(
  ({ nummer }) => nummer >= ERSTES_LEVEL,
)
  .flatMap(({ nummer, welt }) =>
    STATIONEN.filter((station) => station.nummer === nummer).flatMap((station) =>
      stelleAuf(WELTBILDER[welt], station),
    ),
  )
  .sort((a, b) => a.y - b.y);
