import type Phaser from 'phaser';
import type { Level } from '../kern/level.ts';
import { stelleBaum } from './papier/baum.ts';
import { LAUBGRUEN } from './papier/baum.ts';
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
  maleKarton,
  maleSchnittkante,
  maleWattewolke,
  RAND,
} from './papier/pappteile.ts';
import { bemale } from './papier/zeichenblatt.ts';
import type { Blattmasse, Stift } from './papier/zeichenblatt.ts';

export const BAUSCH = 'bausch';
const BAUSCHGROESSE = 64;
export const FAEHNCHEN = { aus: 'faehnchen-aus', an: 'faehnchen-an' } as const;
export const KAERTCHENBILD = 'kaertchen';
export const WINDSTRICH = 'windstrich';
export const SCHNITTKANTE = 'schnittkante';
export const ABGRUND = 'abgrund';
export const REISSZWECKEN = 'reisszwecken';
export const MUELLHAUFEN = 'muellhaufen';
export const BAUM = 'baum';
const BRETTDICKE = 30;
const WOLKENDICKE = 96;
/** Ab dieser Breite ist ein Brett eine Wolke. */
const WOLKENBREITE = 400;
const HUEGELFUSS = 26;

export const kartonbild = (breite: number, hoehe: number) => `karton-${breite}-${hoehe}`;
export const brettbild = (breite: number) => `brett-${breite}`;
export const huegelbild = (x: number) => `huegel-${x}`;
export const stiftbild = (nummer: number) => `stift-${nummer % STIFTFARBEN.length}`;
export const istWolke = (breite: number) => breite >= WOLKENBREITE;

/** Ein Bauteil mit freiem Rand für den Schatten. */
const mitRand = (breite: number, hoehe: number): Blattmasse => ({
  breite: breite + 2 * RAND,
  hoehe: hoehe + 2 * RAND,
});

type Bild = readonly [name: string, masse: Blattmasse, male: (stift: Stift) => void];

function festeBilder(): Bild[] {
  const faehnchen = { breite: 150, hoehe: 230 };
  const wind = { breite: 320, hoehe: 90 };
  const kante = { breite: 22, hoehe: 220 };
  const tiefe = { breite: 8, hoehe: 260 };
  return [
    [ABGRUND, tiefe, (stift) => maleAbgrund(stift, tiefe)],
    ...STIFTFARBEN.map((farbe, i): Bild => {
      return [stiftbild(i), { breite: 34, hoehe: 74 }, (stift) => maleBuntstift(stift, farbe)];
    }),
    [FAEHNCHEN.aus, faehnchen, (stift) => maleFaehnchen(stift, false)],
    [FAEHNCHEN.an, faehnchen, (stift) => maleFaehnchen(stift, true)],
    [KAERTCHENBILD, mitRand(KAERTCHEN.breite + 30, KAERTCHEN.hoehe), maleKaertchen],
    [WINDSTRICH, wind, (stift) => maleWindstrich(stift, wind)],
    [SCHNITTKANTE, kante, (stift) => maleSchnittkante(stift, kante)],
    [
      BAUSCH,
      { breite: BAUSCHGROESSE, hoehe: BAUSCHGROESSE },
      (stift) => maleBausch(stift, BAUSCHGROESSE),
    ],
    [
      BAUM,
      { breite: 330, hoehe: 440 },
      (stift) => stelleBaum(stift, { x: 165, y: 430, hoehe: 400, saat: 61 }, LAUBGRUEN),
    ],
  ];
}

function levelteile({ welt, kisten, muell, gefahren }: Level): Bild[] {
  return [
    ...kisten.map(({ links, rechts, unten, oben }): Bild => {
      const groesse = { breite: rechts - links, hoehe: oben - unten };
      const name = kartonbild(groesse.breite, groesse.hoehe);
      return [name, mitRand(groesse.breite, groesse.hoehe), (stift) => maleKarton(stift, groesse)];
    }),
    ...muell.map(({ flaeche }): Bild => {
      const groesse = {
        breite: flaeche.rechts - flaeche.links,
        hoehe: flaeche.oben - flaeche.unten,
      };
      const masse = mitRand(groesse.breite, groesse.hoehe);
      return [MUELLHAUFEN, masse, (stift) => maleMuellhaufen(stift, groesse)];
    }),
    ...gefahren.map(({ links, rechts, oben }): Bild => {
      const breite = rechts - links;
      const masse = mitRand(breite, oben);
      return [`${REISSZWECKEN}-${breite}`, masse, (stift) => maleReisszwecken(stift, breite, oben)];
    }),
    ...welt.linien.map((linie) => linienbild(linie)),
  ];
}

/** Zwei Punkte sind ein Brett oder eine Wolke, mehr ergeben einen Hügel. */
function linienbild(linie: Level['welt']['linien'][number]): Bild {
  const von = linie[0]?.x ?? 0;
  const breite = (linie.at(-1)?.x ?? 0) - von;
  if (linie.length > 2) {
    const kamm = linie.map(({ x, y }) => ({ x: x - von, y }));
    const groesse = { breite, hoehe: Math.max(...kamm.map(({ y }) => y)) + HUEGELFUSS };
    const masse = mitRand(groesse.breite, groesse.hoehe);
    return [huegelbild(von), masse, (stift) => maleHuegel(stift, groesse, kamm)];
  }
  return istWolke(breite)
    ? [
        brettbild(breite),
        mitRand(breite, WOLKENDICKE),
        (stift) => maleWattewolke(stift, { breite, hoehe: WOLKENDICKE }),
      ]
    : [
        brettbild(breite),
        mitRand(breite, BRETTDICKE),
        (stift) => maleBrett(stift, { breite, hoehe: BRETTDICKE }),
      ];
}

/** Bilder, die nur dieses Level braucht. Gleich große Teile teilen sich ein Bild. */
export function levelauftraege(
  texturen: Phaser.Textures.TextureManager,
  level: Level,
): (() => void)[] {
  const bilder = new Map(
    [...festeBilder(), ...levelteile(level)].map(
      ([name, masse, male]) => [name, { masse, male }] as const,
    ),
  );
  return [...bilder].map(([name, { masse, male }]) => () => {
    bemale(texturen, name, masse, male);
  });
}
