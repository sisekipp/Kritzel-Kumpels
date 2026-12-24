import { WELTHOEHE } from '../../../kern/leinwand.ts';
import { maleBoden } from '../boden.ts';
import type { Bodenfarben } from '../boden.ts';
import { KACHELBREITE } from '../kachel.ts';
import type { Ebene } from './weltbild.ts';

type Maler = Ebene['male'];

/** Bleibt oben frei, denn die Grafikkarte mischt sonst die Schnüre in den unteren Rand. */
const LUFTRAND = 10;

interface Kulisse {
  readonly himmel: Maler;
  readonly wolken: Maler;
  readonly ferne: Maler;
  readonly dorf: Maler;
  /** Büsche und Kleinkram dicht hinter der Bühne. */
  readonly nah: Maler;
  readonly boden: Bodenfarben;
}

/** Alle Welten sind gleich geschichtet; nur was auf den Ebenen klebt, ist verschieden. */
export function schichte({ himmel, wolken, ferne, dorf, nah, boden }: Kulisse): readonly Ebene[] {
  return [
    { name: 'himmel', oben: 0, hoehe: WELTHOEHE, tempo: 0, unschaerfe: 2.5, male: himmel },
    {
      name: 'wolken',
      oben: -LUFTRAND,
      hoehe: 330 + LUFTRAND,
      tempo: 0.12,
      unschaerfe: 1.6,
      male: (stift, hoehe) => {
        wolken(stift, hoehe);
        stift.clearRect(0, 0, KACHELBREITE, LUFTRAND - 2);
      },
    },
    { name: 'ferne', oben: 430, hoehe: 380, tempo: 0.25, unschaerfe: 4, male: ferne },
    { name: 'dorf', oben: 410, hoehe: 410, tempo: 0.5, unschaerfe: 1.1, male: dorf },
    { name: 'nah', oben: 672, hoehe: 150, tempo: 0.75, unschaerfe: 0.6, male: nah },
    {
      name: 'boden',
      oben: 778,
      hoehe: 246,
      tempo: 1,
      male: (stift, hoehe) => maleBoden(stift, hoehe, boden),
    },
  ];
}
