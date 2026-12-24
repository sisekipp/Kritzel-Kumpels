import type { Eingabe } from '../eingabe.ts';
import { figurdaten } from '../figurendaten.ts';
import type { Koerper } from '../koerperzustand.ts';
import { ueberschneiden, umriss } from '../welt.ts';
import type { Kasten } from '../welt.ts';

const REICHWEITE = 70;

export interface Muellhaufen {
  readonly id: string;
  readonly flaeche: Kasten;
}

/** Kennungen der Haufen, die der Müllmann gerade vor sich wegräumt. Andere Figuren räumen nichts. */
export function raeumeAuf(
  koerper: Koerper,
  { einsatz }: Eingabe,
  haufen: readonly Muellhaufen[],
): string[] {
  const daten = figurdaten(koerper.kennung);
  if (daten.faehigkeit !== 'aufraeumen' || !einsatz) {
    return [];
  }
  const vorne = umriss({ x: koerper.x + koerper.blick * REICHWEITE, y: koerper.y }, daten);
  return haufen.filter(({ flaeche }) => ueberschneiden(flaeche, vorne)).map(({ id }) => id);
}
