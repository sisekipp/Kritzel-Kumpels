import lauf19 from '../../../../karten/durchlauf/level19-nur-startfigur.json';
import lauf4 from '../../../../karten/durchlauf/level4-nur-startfigur.json';
import { leseAufzeichnung } from '../../kern/aufzeichnung.ts';
import { Wettlauf } from '../../kern/wettlauf.ts';
import type { Levelwahl } from '../levelwahl.ts';

/** Der Weg, den der Freund läuft: der aufgezeichnete Durchgang der Startfigur. */
const WEGE: ReadonlyMap<number, unknown> = new Map<number, unknown>([
  [4, lauf4],
  [19, lauf19],
]);

/** Stellt den Freund an den Start, wenn das Level ein Wettlauf ist. */
export function baueWettlauf({ eintrag, level }: Levelwahl): Wettlauf | undefined {
  const { wettlauf } = level.teile;
  return wettlauf === undefined
    ? undefined
    : new Wettlauf(level, wettlauf, leseAufzeichnung(WEGE.get(eintrag.nummer)));
}
