import type { Taktbrett } from '../../kern/bauteile/neuteile.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import type { Bild } from '../bilder.ts';
import { mitRand } from '../levelbilder.ts';
import {
  malePortal,
  maleSeil,
  maleSeilrolle,
  maleTaktbrett,
  PORTALBLATT,
  ROLLENBLATT,
  SEILKACHEL,
} from '../papier/wegteile.ts';

export const WEGBILD = { portal: 'portal', seil: 'seil', rolle: 'seilrolle' } as const;

const BRETTDICKE = 34;

/** Was erst in der zweiten Hälfte des Takts trägt, ist blau statt rot. */
const istZweites = ({ dauer, versatz }: Taktbrett) => versatz >= dauer / 2;
export const taktbild = (brett: Taktbrett) =>
  `taktbrett-${brett.rechts - brett.links}-${istZweites(brett) ? 'blau' : 'rot'}`;

/** Bilder für Seilbahnen, Portale und Taktbretter. */
export function wegbilder({ griffe, taktbretter }: Bauteile): Bild[] {
  const arten = new Set(griffe.map(({ art }) => art));
  return [
    ...(arten.has('portal')
      ? [{ name: WEGBILD.portal, masse: PORTALBLATT, male: malePortal }]
      : []),
    ...(arten.has('seilbahn')
      ? [
          { name: WEGBILD.seil, masse: SEILKACHEL, male: maleSeil },
          { name: WEGBILD.rolle, masse: ROLLENBLATT, male: maleSeilrolle },
        ]
      : []),
    ...taktbretter.map((brett): Bild => {
      const groesse = { breite: brett.rechts - brett.links, hoehe: BRETTDICKE };
      return {
        name: taktbild(brett),
        masse: mitRand(groesse),
        male: (stift) => maleTaktbrett(stift, groesse, istZweites(brett)),
      };
    }),
  ];
}
