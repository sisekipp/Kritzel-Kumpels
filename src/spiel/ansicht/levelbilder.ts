import type { Level } from '../kern/level.ts';
import type { Kasten } from '../kern/welt.ts';
import { maleGoldstern, maleZauberstern, STERNBLATT } from './papier/bauteile.ts';
import type { Bild } from './bilder.ts';
import {
  maleBuntstift,
  maleFaehnchen,
  maleMuellhaufen,
  maleReisszwecken,
  STIFTFARBEN,
} from './papier/fundsachen.ts';
import { KAERTCHEN, maleKaertchen } from './papier/kaertchen.ts';
import { maleBausch, maleWindstrich } from './papier/luftiges.ts';
import {
  maleAbgrund,
  maleBrett,
  maleHuegel,
  maleSchnittkante,
  maleWattewolke,
  RAND,
} from './papier/pappteile.ts';
import type { Groesse } from './papier/pappteile.ts';
import type { Weltbild } from './papier/welten/weltbild.ts';
import type { Blattmasse, Stift } from './papier/zeichenblatt.ts';

export const BAUSCH = 'bausch';
const BAUSCHGROESSE = 64;
export const FAEHNCHEN = { aus: 'faehnchen-aus', an: 'faehnchen-an' } as const;
export const STERNBILD = { aus: 'stern-aus', an: 'stern-an' } as const;
export const ZAUBERSTERN = 'zauberstern';
export const KAERTCHENBILD = 'kaertchen';
export const WINDSTRICH = 'windstrich';
export const SCHNITTKANTE = 'schnittkante';
export const ABGRUND = 'abgrund';
export const REISSZWECKEN = 'reisszwecken';
const MUELLHAUFEN = 'muellhaufen';
const BRETTDICKE = 30;
const WOLKENDICKE = 96;
/** Ab dieser Breite ist ein Brett eine Wolke. */
const WOLKENBREITE = 400;
const HUEGELFUSS = 26;

export const groesseVon = ({ links, rechts, unten, oben }: Kasten): Groesse => ({
  breite: rechts - links,
  hoehe: oben - unten,
});

export const klotzbild = ({ breite, hoehe }: Groesse) => `klotz-${breite}-${hoehe}`;
export const muellbild = ({ breite, hoehe }: Groesse) => `${MUELLHAUFEN}-${breite}-${hoehe}`;
export const brettbild = (breite: number) => `brett-${breite}`;
export const huegelbild = (x: number) => `huegel-${x}`;
export const dekobild = (name: string) => `deko-${name}`;
export const stiftbild = (nummer: number) => `stift-${nummer % STIFTFARBEN.length}`;
export const istWolke = (breite: number) => breite >= WOLKENBREITE;

/** Ein Bauteil mit freiem Rand für den Schatten. */
export const mitRand = ({ breite, hoehe }: Groesse): Blattmasse => ({
  breite: breite + 2 * RAND,
  hoehe: hoehe + 2 * RAND,
});

/** Diese Bilder sehen in jedem Level gleich aus und werden nur einmal gemalt. */
export function fundbilder(): Bild[] {
  const faehnchen = { breite: 150, hoehe: 230 };
  const wind = { breite: 320, hoehe: 90 };
  const kante = { breite: 22, hoehe: 220 };
  const tiefe = { breite: 8, hoehe: 260 };
  const bausch = { breite: BAUSCHGROESSE, hoehe: BAUSCHGROESSE };
  const kaertchen = mitRand({ breite: KAERTCHEN.breite + 30, hoehe: KAERTCHEN.hoehe });
  return [
    ...STIFTFARBEN.map((farbe, i) => ({
      name: stiftbild(i),
      masse: { breite: 34, hoehe: 74 },
      male: (stift: Stift) => maleBuntstift(stift, farbe),
    })),
    { name: ABGRUND, masse: tiefe, male: (stift) => maleAbgrund(stift, tiefe) },
    { name: FAEHNCHEN.aus, masse: faehnchen, male: (stift) => maleFaehnchen(stift, false) },
    { name: FAEHNCHEN.an, masse: faehnchen, male: (stift) => maleFaehnchen(stift, true) },
    { name: STERNBILD.aus, masse: STERNBLATT, male: (stift) => maleGoldstern(stift, false) },
    { name: STERNBILD.an, masse: STERNBLATT, male: (stift) => maleGoldstern(stift, true) },
    { name: ZAUBERSTERN, masse: STERNBLATT, male: maleZauberstern },
    { name: KAERTCHENBILD, masse: kaertchen, male: maleKaertchen },
    { name: WINDSTRICH, masse: wind, male: (stift) => maleWindstrich(stift, wind) },
    { name: SCHNITTKANTE, masse: kante, male: (stift) => maleSchnittkante(stift, kante) },
    { name: BAUSCH, masse: bausch, male: (stift) => maleBausch(stift, BAUSCHGROESSE) },
  ];
}

/** Zwei Punkte sind ein Brett oder eine Wolke, mehr ergeben einen Hügel. */
function linienbild(linie: Level['welt']['linien'][number], { belag, huegel }: Weltbild): Bild {
  const von = linie[0]?.x ?? 0;
  const breite = (linie.at(-1)?.x ?? 0) - von;
  if (linie.length > 2) {
    const kamm = linie.map(({ x, y }) => ({ x: x - von, y }));
    const groesse = { breite, hoehe: Math.max(...kamm.map(({ y }) => y)) + HUEGELFUSS };
    const male = (stift: Stift) => maleHuegel(stift, groesse, { kamm, ...huegel });
    return { name: huegelbild(von), masse: mitRand(groesse), male };
  }
  const groesse = { breite, hoehe: istWolke(breite) ? WOLKENDICKE : BRETTDICKE };
  return {
    name: brettbild(breite),
    masse: mitRand(groesse),
    male: (stift) =>
      istWolke(breite) ? maleWattewolke(stift, groesse) : maleBrett(stift, groesse, belag),
  };
}

function dekobilder(level: Level, { deko }: Weltbild): Bild[] {
  return [...new Set(level.deko.map(({ bild }) => bild))].map((name) => {
    const teil = deko[name];
    if (teil === undefined) {
      throw new Error(`Die Deko „${name}“ gibt es in dieser Welt nicht`);
    }
    return { name: dekobild(name), masse: teil.masse, male: teil.male };
  });
}

/** Alles, was im Level fest steht. Gleich große Teile teilen sich ein Bild. */
export function levelbilder(level: Level, weltbild: Weltbild): Bild[] {
  return [
    ...level.kisten.map(groesseVon).map((groesse) => ({
      name: klotzbild(groesse),
      masse: mitRand(groesse),
      male: (stift: Stift) => weltbild.klotz(stift, groesse),
    })),
    ...level.hindernisse
      .map(({ flaeche }) => groesseVon(flaeche))
      .map((groesse) => ({
        name: muellbild(groesse),
        masse: mitRand(groesse),
        male: (stift: Stift) => maleMuellhaufen(stift, groesse),
      })),
    ...level.gefahren.map(({ links, rechts, oben }) => ({
      name: `${REISSZWECKEN}-${rechts - links}`,
      masse: mitRand({ breite: rechts - links, hoehe: oben }),
      male: (stift: Stift) => (weltbild.gefahr ?? maleReisszwecken)(stift, rechts - links, oben),
    })),
    ...level.welt.linien.map((linie) => linienbild(linie, weltbild)),
    ...dekobilder(level, weltbild),
  ];
}
