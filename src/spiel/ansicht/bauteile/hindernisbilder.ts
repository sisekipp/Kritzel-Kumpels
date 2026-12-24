import type { Hindernis } from '../../kern/faehigkeiten/hindernisse.ts';
import type { Level } from '../../kern/level.ts';
import type { Bild } from '../bilder.ts';
import { groesseVon, mitRand } from '../levelbilder.ts';
import { maleMuellhaufen } from '../papier/fundsachen.ts';
import {
  FLAMMENBLATT,
  KUMPELBLATT,
  maleBauplatz,
  maleBruecke,
  maleFlamme,
  maleKumpelschild,
  maleSchlaefer,
  maleSchnarcher,
  SCHNARCHBLATT,
} from '../papier/kumpelteile.ts';
import type { Stift } from '../papier/zeichenblatt.ts';

export const HINDERNISBILD = {
  flamme: 'flamme',
  schnarcher: 'schnarcher',
  schild: 'kumpelschild',
} as const;

const mass = ({ flaeche }: Hindernis) => {
  const { breite, hoehe } = groesseVon(flaeche);
  return `${breite}-${hoehe}`;
};
export const hindernisbild = (hindernis: Hindernis) => `${hindernis.art}-${mass(hindernis)}`;
export const brueckenbild = (hindernis: Hindernis) => `bruecke-${mass(hindernis)}`;

const MALER = { muell: maleMuellhaufen, schlaefer: maleSchlaefer, bauplatz: maleBauplatz } as const;

function bilderFuer(hindernis: Hindernis): Bild[] {
  const { art, flaeche } = hindernis;
  if (art === 'feuer') {
    return [];
  }
  const groesse = groesseVon(flaeche);
  const masse = mitRand(groesse);
  const male = MALER[art];
  return [
    { name: hindernisbild(hindernis), masse, male: (stift) => male(stift, groesse) },
    ...(art === 'bauplatz'
      ? [
          {
            name: brueckenbild(hindernis),
            masse,
            male: (stift: Stift) => maleBruecke(stift, groesse),
          },
        ]
      : []),
  ];
}

/** Bilder für alles, wobei nur eine bestimmte Figur hilft. */
export function hindernisbilder({ hindernisse, kumpelstellen }: Level): Bild[] {
  const arten = new Set(hindernisse.map(({ art }) => art));
  const { flamme, schnarcher, schild } = HINDERNISBILD;
  return [
    ...hindernisse.flatMap(bilderFuer),
    ...(arten.has('feuer') ? [{ name: flamme, masse: FLAMMENBLATT, male: maleFlamme }] : []),
    ...(arten.has('schlaefer')
      ? [{ name: schnarcher, masse: SCHNARCHBLATT, male: maleSchnarcher }]
      : []),
    ...(kumpelstellen.length > 0
      ? [{ name: schild, masse: KUMPELBLATT, male: maleKumpelschild }]
      : []),
  ];
}
