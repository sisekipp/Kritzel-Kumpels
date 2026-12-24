import type { Level } from '../../kern/level.ts';
import type { Bild } from '../bilder.ts';
import { groesseVon, mitRand } from '../levelbilder.ts';
import {
  maleHinweisschild,
  maleKanone,
  maleSchalter,
  maleTor,
  maleTrampolin,
  maleWunderkiste,
} from '../papier/bauteile.ts';
import {
  maleBroeselbrett,
  maleEis,
  maleFahrbrett,
  maleLaufband,
  maleSaeule,
  maleWellen,
  maleZauberbrett,
} from '../papier/laufteile.ts';
import { TIERE_BEI_NACHT } from '../papier/nachttiere.ts';
import type { Groesse } from '../papier/pappteile.ts';
import { TIERBLATT, TIERE_AM_TAG } from '../papier/tiere.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import type { Stift } from '../papier/zeichenblatt.ts';

export const TEILBILD = {
  kisteVoll: 'wunderkiste-voll',
  kisteLeer: 'wunderkiste-leer',
  schalterAus: 'schalter-aus',
  schalterAn: 'schalter-an',
  kanone: 'kanone',
  schild: 'hinweisschild',
  eis: 'eis',
  band: 'laufband',
  wellen: 'wellen',
  saeule: 'saeule',
} as const;

/** Gemalte Dicke aller beweglichen Bretter. */
const DICKE = 26;
export const BELAGSTIEFE = 40;
export const KANONENBLATT = { breite: 184, hoehe: 184 } as const;

export const trampolinbild = (breite: number) => `trampolin-${breite}`;
export const torbild = ({ breite, hoehe }: Groesse) => `tor-${breite}-${hoehe}`;
export const fahrbild = (breite: number) => `fahrbrett-${breite}`;
export const broeselbild = (breite: number) => `broeselbrett-${breite}`;
export const zauberbild = (breite: number) => `zauberbrett-${breite}`;
export const tierbild = (art: string) => `tier-${art}`;

const TIERE = new Map<string, (stift: Stift) => void>(
  Object.entries({ ...TIERE_AM_TAG, ...TIERE_BEI_NACHT }),
);

function bretter(
  breiten: readonly number[],
  name: (breite: number) => string,
  male: (stift: Stift, groesse: Groesse) => void,
): Bild[] {
  return breiten.map((breite) => {
    const groesse = { breite, hoehe: DICKE };
    // Unten bleibt Platz für die Rollen der fahrenden Bretter
    const masse = mitRand({ breite, hoehe: DICKE + 16 });
    return { name: name(breite), masse, male: (stift) => male(stift, groesse) };
  });
}

function tierbilder({ tiere }: Level['teile']): Bild[] {
  return tiere.map(({ art }) => {
    const male = TIERE.get(art);
    if (male === undefined) {
      throw new Error(`Das Tier „${art}“ gibt es nicht`);
    }
    return { name: tierbild(art), masse: TIERBLATT, male };
  });
}

function flaechen(): Bild[] {
  const kachel = { breite: 200, hoehe: BELAGSTIEFE };
  const wellen = { breite: 240, hoehe: 34 };
  const saeule = { breite: 64, hoehe: 8 };
  return [
    { name: TEILBILD.eis, masse: kachel, male: (stift) => maleEis(stift, kachel) },
    { name: TEILBILD.band, masse: kachel, male: (stift) => maleLaufband(stift, kachel) },
    { name: TEILBILD.wellen, masse: wellen, male: (stift) => maleWellen(stift, wellen) },
    { name: TEILBILD.saeule, masse: saeule, male: (stift) => maleSaeule(stift, saeule) },
  ];
}

function einzelteile({ wunderkisten, tore, trampoline }: Level['teile'], art: 'tuch' | 'ball') {
  const schalter = { breite: 128, hoehe: 84 };
  const kiste = (name: string, voll: boolean): Bild[] =>
    wunderkisten.map(({ flaeche }) => ({
      name,
      masse: mitRand(groesseVon(flaeche)),
      male: (stift) => maleWunderkiste(stift, groesseVon(flaeche), voll),
    }));
  const bilder: Bild[] = [
    ...kiste(TEILBILD.kisteVoll, true),
    ...kiste(TEILBILD.kisteLeer, false),
    ...tore.map(({ flaeche }) => ({
      name: torbild(groesseVon(flaeche)),
      masse: mitRand(groesseVon(flaeche)),
      male: (stift: Stift) => maleTor(stift, groesseVon(flaeche)),
    })),
    ...trampoline.map(({ flaeche: { links, rechts } }) => ({
      name: trampolinbild(rechts - links),
      masse: mitRand({ breite: rechts - links, hoehe: 66 }),
      male: (stift: Stift) => maleTrampolin(stift, rechts - links, art),
    })),
    { name: TEILBILD.schalterAus, masse: schalter, male: (stift) => maleSchalter(stift, false) },
    { name: TEILBILD.schalterAn, masse: schalter, male: (stift) => maleSchalter(stift, true) },
    { name: TEILBILD.kanone, masse: KANONENBLATT, male: maleKanone },
    { name: TEILBILD.schild, masse: { breite: 124, hoehe: 156 }, male: maleHinweisschild },
  ];
  return bilder;
}

/** Bilder für alles im Level, was sich bewegt oder auf Berührung antwortet. */
export function bauteilbilder({ teile }: Level, { trampolin }: Weltbild): Bild[] {
  const zauberbreiten = teile.zauberbretter.map(
    (linie) => (linie.at(-1)?.x ?? 0) - (linie[0]?.x ?? 0),
  );
  const broeselbreiten = teile.broeselbretter.map(({ links, rechts }) => rechts - links);
  return [
    ...einzelteile(teile, trampolin),
    ...flaechen(),
    ...bretter(
      teile.fahrbretter.map(({ breite }) => breite),
      fahrbild,
      maleFahrbrett,
    ),
    ...bretter(broeselbreiten, broeselbild, maleBroeselbrett),
    ...bretter(zauberbreiten, zauberbild, maleZauberbrett),
    ...tierbilder(teile),
  ];
}
