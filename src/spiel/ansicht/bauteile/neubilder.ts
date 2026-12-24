import type { Bauteile, Trampolin } from '../../kern/bauteile/teile.ts';
import { linienhoehe } from '../../kern/welt.ts';
import type { Punkt } from '../../kern/welt.ts';
import type { Bild } from '../bilder.ts';
import { groesseVon, mitRand } from '../levelbilder.ts';
import {
  FEDERMALER,
  maleKlangtaste,
  maleNote,
  maleWippbock,
  maleWippbrett,
  SINKMALER,
} from '../papier/federteile.ts';
import type { Groesse } from '../papier/pappteile.ts';
import {
  BLASENBLATT,
  GLEISKACHEL,
  LORENBLATT,
  LORENRAD,
  maleGleis,
  maleGleisbock,
  maleLore,
  maleLorenrad,
  malePusteblume,
  maleRohrglanz,
  maleRohrmund,
  maleRohrwand,
  maleSeifenblase,
  PUSTEBLATT,
  ROHRKACHEL,
  ROHRMUND,
} from '../papier/reiseteile.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import type { Stift } from '../papier/zeichenblatt.ts';

export const NEUBILD = {
  note: 'note',
  blase: 'seifenblase',
  pusteblume: 'pusteblume',
  rohrwand: 'rohrwand',
  rohrglanz: 'rohrglanz',
  rohrmund: 'rohrmund',
  lore: 'lore',
  rad: 'lorenrad',
  gleis: 'gleis',
} as const;

const WIPPDICKE = 30;
const SINKDICKE = 60;
const TASTENHOEHE = 78;
const BOCKABSTAND = 260;
const BOCKBREITE = 130;

export const federbild = ({ art, flaeche }: Trampolin) => {
  const { breite, hoehe } = groesseVon(flaeche);
  return `feder-${art}-${breite}-${hoehe}`;
};
export const wippbild = (breite: number) => `wippbrett-${breite}`;
export const bockbild = (hoehe: number) => `wippbock-${hoehe}`;
export const sinkbild = (breite: number) => `sinkbrett-${breite}`;
export const tastenbild = (breite: number, ton: number) => `klangtaste-${breite}-${ton}`;
/** Auf ganze Zehner gerundet teilen sich mehrere Böcke ein Bild. */
const bockhoehe = (hoehe: number) => Math.max(20, Math.ceil(hoehe / 20) * 20);
export const gleisbock = (hoehe: number) => `gleisbock-${bockhoehe(hoehe)}`;

/** Wo Böcke unter den Schienen stehen, mit der Höhe, die sie tragen. */
export function findeBoecke(gleis: readonly Punkt[]): Punkt[] {
  const [erste, letzte] = [gleis[0]?.x ?? 0, gleis.at(-1)?.x ?? 0];
  const anzahl = Math.floor((letzte - erste) / BOCKABSTAND);
  return Array.from({ length: anzahl + 1 }, (_, i) => {
    const x = erste + 40 + i * BOCKABSTAND;
    return { x, y: linienhoehe(gleis, x) };
  }).filter(({ x, y }) => x < letzte && y > 30);
}

const teil = (name: string, groesse: Groesse, male: (stift: Stift) => void): Bild => ({
  name,
  masse: mitRand(groesse),
  male,
});

function federnde({ trampoline }: Bauteile): Bild[] {
  return trampoline.flatMap((trampolin) => {
    const { art, flaeche } = trampolin;
    if (art === 'tuch' || art === 'pudding') {
      return [];
    }
    const groesse = groesseVon(flaeche);
    return [teil(federbild(trampolin), groesse, (stift) => FEDERMALER[art](stift, groesse))];
  });
}

function nachgiebige(teile: Bauteile, { sinkt = 'stein' }: Weltbild): Bild[] {
  const { wippen, sinkbretter, klangtasten } = teile;
  return [
    ...wippen.flatMap(({ breite, drehpunkt }) => {
      const brett = { breite, hoehe: WIPPDICKE };
      const bock = { breite: Math.min(150, breite * 0.4), hoehe: drehpunkt.y };
      return [
        teil(wippbild(breite), brett, (stift) => maleWippbrett(stift, brett)),
        teil(bockbild(drehpunkt.y), bock, (stift) => maleWippbock(stift, bock)),
      ];
    }),
    ...sinkbretter.map(({ links, rechts }) => {
      const groesse = { breite: rechts - links, hoehe: SINKDICKE };
      return teil(sinkbild(groesse.breite), groesse, (stift) => SINKMALER[sinkt](stift, groesse));
    }),
    ...klangtasten.map(({ links, rechts, ton }) => {
      const groesse = { breite: rechts - links, hoehe: TASTENHOEHE };
      return teil(tastenbild(groesse.breite, ton), groesse, (stift) =>
        maleKlangtaste(stift, groesse, ton),
      );
    }),
    ...(klangtasten.length > 0
      ? [{ name: NEUBILD.note, masse: { breite: 64, hoehe: 74 }, male: maleNote }]
      : []),
  ];
}

function lorenbilder({ reittiere }: Bauteile): Bild[] {
  const gleise = reittiere.flatMap(({ gleis }) => (gleis === undefined ? [] : [gleis]));
  if (gleise.length === 0) {
    return [];
  }
  return [
    { name: NEUBILD.lore, masse: LORENBLATT, male: maleLore },
    { name: NEUBILD.rad, masse: LORENRAD, male: maleLorenrad },
    { name: NEUBILD.gleis, masse: GLEISKACHEL, male: (stift) => maleGleis(stift, GLEISKACHEL) },
    ...gleise.flatMap(findeBoecke).map(({ y }) => {
      const groesse = { breite: BOCKBREITE, hoehe: bockhoehe(y) };
      return teil(gleisbock(y), groesse, (stift) => maleGleisbock(stift, groesse));
    }),
  ];
}

function reisebilder({ griffe }: Bauteile): Bild[] {
  const arten = new Set(griffe.map(({ art }) => art));
  const { blase, pusteblume, rohrwand, rohrglanz, rohrmund } = NEUBILD;
  return [
    ...(arten.has('blase') ? [{ name: blase, masse: BLASENBLATT, male: maleSeifenblase }] : []),
    ...(arten.has('pusteblume')
      ? [{ name: pusteblume, masse: PUSTEBLATT, male: malePusteblume }]
      : []),
    ...(arten.has('rohr')
      ? [
          {
            name: rohrwand,
            masse: ROHRKACHEL,
            male: (stift: Stift) => maleRohrwand(stift, ROHRKACHEL),
          },
          {
            name: rohrglanz,
            masse: ROHRKACHEL,
            male: (stift: Stift) => maleRohrglanz(stift, ROHRKACHEL),
          },
          { name: rohrmund, masse: ROHRMUND, male: maleRohrmund },
        ]
      : []),
  ];
}

/** Bilder für Federndes, Nachgiebiges, Loren und alles, womit eine Figur verreist. */
export const neubilder = (teile: Bauteile, weltbild: Weltbild): Bild[] => [
  ...federnde(teile),
  ...nachgiebige(teile, weltbild),
  ...lorenbilder(teile),
  ...reisebilder(teile),
];
