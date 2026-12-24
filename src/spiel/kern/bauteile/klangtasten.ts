import { STUFE } from '../welt.ts';
import type { Hoehenlinie, Kasten } from '../welt.ts';
import type { Klangtaste } from './neuteile.ts';
import type { Bauteile } from './teile.ts';
import type { Vorfall } from './wirkung.ts';

export const tastenlinien = ({ klangtasten }: Bauteile): Hoehenlinie[] =>
  klangtasten.map(({ links, rechts, oben }) => [
    { x: links, y: oben },
    { x: rechts, y: oben },
  ]);

/** Es klingt immer nur die Taste unter der Körpermitte, auch wenn die Füße zwei berühren. */
export function findeTaste(
  { klangtasten }: Bauteile,
  fuesse: Kasten | undefined,
): Klangtaste | undefined {
  if (fuesse === undefined) {
    return undefined;
  }
  const mitte = (fuesse.links + fuesse.rechts) / 2;
  return klangtasten.find(
    ({ links, rechts, oben }) =>
      mitte >= links && mitte < rechts && Math.abs(fuesse.unten - oben) < STUFE,
  );
}

/** Beide Umrisse gibt es nur, solange die Figur steht: Wer auf der Taste hüpft, spielt sie neu. */
export function schlageAn(
  teile: Bauteile,
  vorher: Kasten | undefined,
  jetzt: Kasten | undefined,
): Vorfall[] {
  const taste = findeTaste(teile, jetzt);
  return taste === undefined || taste === findeTaste(teile, vorher)
    ? []
    : [{ art: 'geklungen', id: taste.id }];
}
