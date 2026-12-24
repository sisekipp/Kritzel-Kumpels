import type { Bauteile, Geysir, Trampolin } from '../../kern/bauteile/teile.ts';
import type { Bild } from '../bilder.ts';
import { groesseVon, mitRand } from '../levelbilder.ts';
import {
  BALLONBLATT,
  DINOBEIN,
  DINOBLATT,
  maleDino,
  maleDinobein,
  maleGeysir,
  maleGondel,
  maleHalteballon,
  maleLianenblatt,
  malePudding,
  maleRadkranz,
  maleRadstaender,
} from '../papier/fahrgeschaefte.ts';
import { maleSaurierMitStange, SAURIERBLATT } from '../papier/flugsaurier.ts';
import type { Reittierbild, Weltbild } from '../papier/welten/weltbild.ts';

export const FAHRBILD = {
  ballon: 'halteballon',
  dino: 'reitdino',
  bein: 'reitdino-bein',
  blatt: 'lianenblatt',
} as const;
export const DINO: Reittierbild = { rumpf: maleDino, bein: maleDinobein };
const GONDELDICKE = 26;
const GEYSIRHOEHE = 40;
const LIANENBLATT = { breite: 80, hoehe: 44 } as const;

export const gondelbild = (breite: number) => `gondel-${breite}`;
export const kranzbild = (radius: number) => `radkranz-${radius}`;
export const staenderbild = (hoehe: number) => `radstaender-${hoehe}`;
export const geysirbild = ({ flaeche }: Geysir) => `geysir-${flaeche.rechts - flaeche.links}`;
/** Pudding gibt es in zwei Sorten; welche es wird, entscheidet der Ort. */
const puddingsorte = ({ flaeche }: Trampolin) => Math.round(flaeche.links / 10) % 2;

export function puddingbild(pudding: Trampolin): string {
  const { breite, hoehe } = groesseVon(pudding.flaeche);
  return `pudding-${breite}-${hoehe}-${puddingsorte(pudding)}`;
}

function radbilder({ riesenraeder }: Bauteile): Bild[] {
  return riesenraeder.flatMap(({ mitte, radius, gondeln, breite }) => {
    const gondel = { breite, hoehe: GONDELDICKE };
    const staender = { breite: radius * 1.1, hoehe: mitte.y + 40 };
    return [
      {
        name: gondelbild(breite),
        masse: mitRand({ breite, hoehe: GONDELDICKE + 50 }),
        male: (stift) => maleGondel(stift, gondel),
      },
      {
        name: kranzbild(radius),
        masse: mitRand({ breite: 2 * radius, hoehe: 2 * radius }),
        male: (stift) => maleRadkranz(stift, radius, gondeln),
      },
      {
        name: staenderbild(mitte.y),
        masse: mitRand(staender),
        male: (stift) => maleRadstaender(stift, staender),
      },
    ] satisfies Bild[];
  });
}

const reittierbilder = ({ reittiere }: Bauteile, { rumpf, bein }: Reittierbild): Bild[] =>
  reittiere.some(({ gleis }) => gleis === undefined)
    ? [
        { name: FAHRBILD.dino, masse: DINOBLATT, male: rumpf },
        { name: FAHRBILD.bein, masse: DINOBEIN, male: bein },
      ]
    : [];

/** Bilder für alles, worauf, woran oder womit eine Figur mitfährt. */
export function fahrbilder(
  teile: Bauteile,
  { ballon = 'ballon', reittier = DINO }: Weltbild,
): Bild[] {
  const griffe = new Set(teile.griffe.map(({ art }) => art));
  const saurier = ballon === 'saurier';
  return [
    ...radbilder(teile),
    ...teile.trampoline
      .filter(({ art }) => art === 'pudding')
      .map((pudding): Bild => {
        const groesse = groesseVon(pudding.flaeche);
        return {
          name: puddingbild(pudding),
          masse: mitRand(groesse),
          male: (stift) => malePudding(stift, groesse, puddingsorte(pudding)),
        };
      }),
    ...teile.geysire.map((geysir): Bild => {
      const groesse = { breite: groesseVon(geysir.flaeche).breite, hoehe: GEYSIRHOEHE };
      const male: Bild['male'] = (stift) => maleGeysir(stift, groesse);
      return { name: geysirbild(geysir), masse: mitRand(groesse), male };
    }),
    ...(griffe.has('ballon')
      ? [
          {
            name: FAHRBILD.ballon,
            masse: saurier ? SAURIERBLATT : BALLONBLATT,
            male: saurier ? maleSaurierMitStange : maleHalteballon,
          },
        ]
      : []),
    ...(griffe.has('liane')
      ? [{ name: FAHRBILD.blatt, masse: LIANENBLATT, male: maleLianenblatt }]
      : []),
    ...reittierbilder(teile, reittier),
  ];
}
