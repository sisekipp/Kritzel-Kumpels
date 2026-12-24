import { beruehre } from './bauteile/wirkung.ts';
import { figurdaten } from './figurendaten.ts';
import type { Ereignis, Level, Levelzustand } from './level.ts';
import { ueberschneiden, umkreis, umriss } from './welt.ts';
import type { Kasten } from './welt.ts';

const STIFTRADIUS = 26;
/** Mit dem Magnetzauber fliegen die Stifte von weitem herbei. */
const MAGNETRADIUS = 240;
const ZIELBREITE = 120;

/** Was eine Figur mit dem Umriss `flaeche` gerade neu berührt. */
export function sammle(
  flaeche: Kasten,
  level: Level,
  zustand: Levelzustand,
  zaubert: boolean,
): Ereignis[] {
  const radius = zaubert && level.teile.zauber === 'magnet' ? MAGNETRADIUS : STIFTRADIUS;
  const stifte = level.stifte
    .filter(({ id }) => !zustand.stifte.has(id))
    .filter((stift) => ueberschneiden(flaeche, umkreis(stift, radius)))
    .map(({ id }): Ereignis => ({ art: 'stift', id }));
  const funde = level.verstecke
    .filter(({ kennung }) => !zustand.funde.has(kennung))
    .filter(({ kennung, x, y }) => ueberschneiden(flaeche, umriss({ x, y }, figurdaten(kennung))))
    .map(({ kennung }): Ereignis => ({ art: 'fund', id: kennung }));
  const amZiel = ueberschneiden(flaeche, umriss(level.ziel, { breite: ZIELBREITE, hoehe: 400 }));
  return [
    ...stifte,
    ...funde,
    ...(amZiel ? [{ art: 'ziel' } as const] : []),
    ...beruehre(level.teile, flaeche, zustand),
  ];
}
