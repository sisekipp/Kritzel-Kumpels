import type { Streckenart } from '../../kern/bauteile/strecken.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import type { Bild } from '../bilder.ts';
import {
  FLUEGELBLATT,
  KUEKENBLATT,
  maleFluegel,
  maleKueken,
  maleNest,
  maleTafel,
  NESTBLATT,
  TAFELBLATT,
} from '../papier/wunderteile.ts';

export const SPIELARTBILD = { kueken: 'kueken', nest: 'kuekennest', fluegel: 'fluegel' } as const;
export const tafelbild = (art: Streckenart | 'ende') => `streckentafel-${art}`;

/** Bilder für Strecken mit eigenen Regeln und für verlaufene Küken, soweit das Level sie braucht. */
export function spielartbilder({ strecken, kueken }: Bauteile): Bild[] {
  const arten = new Set(strecken.map(({ art }) => art));
  const tafeln = arten.size > 0 ? [...arten, 'ende' as const] : [];
  return [
    ...tafeln.map((art): Bild => ({
      name: tafelbild(art),
      masse: TAFELBLATT,
      male: (stift) => maleTafel(stift, art),
    })),
    ...(arten.has('fliegen')
      ? [{ name: SPIELARTBILD.fluegel, masse: FLUEGELBLATT, male: maleFluegel }]
      : []),
    ...(kueken.length > 0
      ? [
          { name: SPIELARTBILD.kueken, masse: KUEKENBLATT, male: maleKueken },
          { name: SPIELARTBILD.nest, masse: NESTBLATT, male: maleNest },
        ]
      : []),
  ];
}
