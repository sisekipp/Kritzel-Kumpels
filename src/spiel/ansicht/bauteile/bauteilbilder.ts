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
  maleZauberbrett,
} from '../papier/laufteile.ts';
import type { Groesse } from '../papier/pappteile.ts';
import { maleHonig } from '../papier/wegteile.ts';
import type { Weltbild } from '../papier/welten/weltbild.ts';
import type { Stift } from '../papier/zeichenblatt.ts';
import { spielartbilder } from '../spielart/spielartbilder.ts';
import { fahrbilder } from './fahrbilder.ts';
import { hindernisbilder } from './hindernisbilder.ts';
import { neubilder } from './neubilder.ts';
import { kulissenbilder, maleTierbild } from './tierbilder.ts';
import { wegbilder } from './wegbilder.ts';

export const TEILBILD = {
  kisteVoll: 'wunderkiste-voll',
  kisteLeer: 'wunderkiste-leer',
  schalterAus: 'schalter-aus',
  schalterAn: 'schalter-an',
  kanone: 'kanone',
  schild: 'hinweisschild',
  eis: 'eis',
  honig: 'honig',
  band: 'laufband',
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

function flaechen(): Bild[] {
  const kachel = { breite: 200, hoehe: BELAGSTIEFE };
  const saeule = { breite: 64, hoehe: 8 };
  return [
    { name: TEILBILD.eis, masse: kachel, male: (stift) => maleEis(stift, kachel) },
    { name: TEILBILD.honig, masse: kachel, male: (stift) => maleHonig(stift, kachel) },
    { name: TEILBILD.band, masse: kachel, male: (stift) => maleLaufband(stift, kachel) },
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
    ...trampoline
      .filter((teil) => teil.art === 'tuch')
      .map(({ flaeche: { links, rechts } }) => ({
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
export function bauteilbilder(level: Level, weltbild: Weltbild): Bild[] {
  const [{ teile }, { brett }] = [level, weltbild];
  const zauberbreiten = teile.zauberbretter.map(
    (linie) => (linie.at(-1)?.x ?? 0) - (linie[0]?.x ?? 0),
  );
  const broeselbreiten = teile.broeselbretter.map(({ links, rechts }) => rechts - links);
  return [
    ...einzelteile(teile, weltbild.trampolin),
    ...flaechen(),
    ...bretter(
      teile.fahrbretter.filter(({ kreis }) => kreis === undefined).map(({ breite }) => breite),
      fahrbild,
      (stift, groesse) => maleFahrbrett(stift, groesse, brett),
    ),
    ...bretter(broeselbreiten, broeselbild, (stift, groesse) =>
      maleBroeselbrett(stift, groesse, brett),
    ),
    ...bretter(zauberbreiten, zauberbild, maleZauberbrett),
    ...teile.tiere.map(({ art }) => maleTierbild(art)),
    ...fahrbilder(teile, weltbild),
    ...neubilder(teile, weltbild),
    ...wegbilder(teile),
    ...hindernisbilder(level),
    ...spielartbilder(teile),
    ...kulissenbilder(weltbild),
  ];
}
