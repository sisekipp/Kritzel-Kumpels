import type { Bild } from '../bilder.ts';
import { haengeBallon } from '../papier/ballon.ts';
import { TIERE_IN_DER_WILDNIS } from '../papier/dschungeltiere.ts';
import { maleFlugsaurier, SAURIERBLATT } from '../papier/flugsaurier.ts';
import { strich } from '../papier/formen.ts';
import { TIERE_IM_GARTEN } from '../papier/gartentiere.ts';
import { maleWal, TIERE_IM_MEER, WALBLATT } from '../papier/meerestiere.ts';
import { TIERE_VOM_JAHRMARKT } from '../papier/naschtiere.ts';
import { TIERE_BEI_NACHT } from '../papier/nachttiere.ts';
import {
  DRACHENBLATT,
  maleDrache,
  maleZeppelin,
  TIERE_AUS_DER_SPIELKISTE,
  ZEPPELINBLATT,
} from '../papier/spielzeugtiere.ts';
import { TIERBLATT, TIERE_AM_TAG } from '../papier/tiere.ts';
import { TIERE_AUF_DEM_HOF } from '../papier/hoftiere.ts';
import { TIERE_IN_DEN_BERGEN } from '../papier/uhrentiere.ts';
import { TIERE_AUS_DEM_KINDERZIMMER } from '../papier/basteltiere.ts';
import { TIERE_AUS_DER_KUECHE } from '../papier/festtiere.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import type { Stift } from '../papier/zeichenblatt.ts';

export const tierbild = (art: string) => `tier-${art}`;

const TIERE = new Map<string, (stift: Stift) => void>(
  Object.entries({
    ...TIERE_AM_TAG,
    ...TIERE_BEI_NACHT,
    ...TIERE_IN_DER_WILDNIS,
    ...TIERE_VOM_JAHRMARKT,
    ...TIERE_IM_MEER,
    ...TIERE_IM_GARTEN,
    ...TIERE_AUS_DER_SPIELKISTE,
    ...TIERE_AUF_DEM_HOF,
    ...TIERE_IN_DEN_BERGEN,
    ...TIERE_AUS_DEM_KINDERZIMMER,
    ...TIERE_AUS_DER_KUECHE,
  }),
);

const LIANENLAENGE = 250;

/** Hängt mit beiden Händen an einer Liane, die über den Bildrand hinausreicht. */
function maleSchaukelaeffchen(stift: Stift): void {
  strich(stift, ['#2c7a4a', 9], [103, 0], [103, LIANENLAENGE + 64]);
  stift.translate(0, LIANENLAENGE);
  TIERE_IN_DER_WILDNIS.aeffchen(stift);
}

/** Bilder, die es nur in der Kulisse gibt. */
const KULISSENBILDER = new Map<string, Omit<Bild, 'name'>>([
  [
    'heissluft',
    {
      masse: { breite: 180, hoehe: 260 },
      male: (stift) => {
        haengeBallon(stift, 90, 100, 80);
        // Die Schnur der Kulissenballons passt nicht zu einem, der frei fliegt
        stift.clearRect(0, 0, 180, 18);
      },
    },
  ],
  ['wal', { masse: WALBLATT, male: maleWal }],
  ['drache', { masse: DRACHENBLATT, male: maleDrache }],
  ['zeppelin', { masse: ZEPPELINBLATT, male: maleZeppelin }],
  ['saurier', { masse: SAURIERBLATT, male: maleFlugsaurier }],
  [
    'schaukelaeffchen',
    { masse: { breite: 130, hoehe: LIANENLAENGE + 104 }, male: maleSchaukelaeffchen },
  ],
]);

export function maleTierbild(art: string): Bild {
  const male = TIERE.get(art);
  if (male === undefined) {
    throw new Error(`Das Tier „${art}“ gibt es nicht`);
  }
  return { name: tierbild(art), masse: TIERBLATT, male };
}

/** Alles, was sich in der Kulisse einer Welt von selbst bewegt. */
export function kulissenbilder({ leben }: Weltbild): Bild[] {
  return leben.map(({ bild }) => {
    const eigenes = KULISSENBILDER.get(bild);
    return eigenes === undefined ? maleTierbild(bild) : { name: tierbild(bild), ...eigenes };
  });
}
