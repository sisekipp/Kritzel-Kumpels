import { wimpel } from '../bretter/leckeres.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import {
  festplatz,
  maleBallontraube,
  maleFestbuehne,
  maleFestbueschel,
  malePokal,
  stelleFunken,
  wickleEin,
  zuendeFeuerwerk,
} from './festteile.ts';
import { haengeLichter, stelleKarussell, stelleZelt } from './jahrmarktteile.ts';
import { stelleGitarre } from './klangteile.ts';
import { klotzAus } from './kloetze.ts';
import { maleKochtopf } from './kuechenteile.ts';
import { stelleFeuerberg } from './lavateile.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import { maleMonster } from './schulteile.ts';
import { stelleTorte } from './traumteile.ts';
import type { Weltbild } from './weltbild.ts';
import { spanneRegenbogen, stelleLuftschloss } from './wolkenteile.ts';

const FESTWIESE = { mitte: 344, hub: 20, wellen: 2, versatz: 1.2 } as const;

function maleFeuerwerk(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    haengeLichter(versetzt, [0, 18], [680, 18], 54);
    haengeLichter(versetzt, [680, 18], [KACHELBREITE, 18], 54);
    zuendeFeuerwerk(versetzt, [170, 190], 92, 0);
    zuendeFeuerwerk(versetzt, [520, 150], 62, 2);
    zuendeFeuerwerk(versetzt, [890, 200], 100, 3);
    zuendeFeuerwerk(versetzt, [1190, 140], 72, 1);
  });
}

/** Am Horizont grüßen die Welten, durch die es bis hierher ging. */
function maleBesuchteWelten(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    spanneRegenbogen(versetzt, 660, 320, 250);
    stelleFeuerberg(versetzt, 200, 300, 0.56);
    stelleLuftschloss(versetzt, 660, 310, 0.8);
    stelleZelt(versetzt, { x: 1100, y: 300, mass: 0.8, farbe: '#3d94d6' });
  });
  const ferne = { mitte: 276, hub: 24, wellen: 3, versatz: 2 };
  stelleHuegel(stift, { welle: ferne, hoehe, farbe: '#7a62c8', saat: 401, kante: '#d0b8ff' });
}

function maleFestwiese(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, FESTWIESE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.95, maleFestbuehne)(versetzt, 230, auf(230));
    stelleGitarre(versetzt, 470, auf(470), 0.8);
    stelleKarussell(versetzt, 660, auf(660));
    kleiner(0.9, (s) => maleMonster(s, '#5ac8c0', 3))(versetzt, 850, auf(850));
    stelleTorte(versetzt, 1000, auf(1000), 0.86);
    kleiner(0.72, maleKochtopf)(versetzt, 1200, auf(1200));
    haengeLichter(versetzt, [420, 70], [1000, 70], 60);
    haengeLichter(versetzt, [1000, 70], [KACHELBREITE + 60, 70], 40);
  });
  stelleHuegel(stift, { welle: FESTWIESE, hoehe, farbe: '#a888e8', saat: 402, kante: '#f4e0ff' });
}

export const KUMPELFEST: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#342a80', '#6a50b8', '#f09ac0']);
      streueSterne(stift, 480, 34);
      haengeMond(stift, 690, 290, 66);
    },
    wolken: maleFeuerwerk,
    ferne: maleBesuchteWelten,
    dorf: maleFestwiese,
    nah: reiheAuf(6, festplatz),
    boden: {
      flaeche: ['#58b06a', '#78c878', '#a0e08c'],
      weg: '#fff2d0',
      saum: '#ffc83c',
      saumlicht: 'rgb(255 252 225 / 85%)',
      pappe: '#9a5ac0',
      saumart: 'tropfen',
      baender: ['#ff7ab0', '#5ac8f0'],
    },
  }),
  bueschel: maleFestbueschel,
  brett: wimpel,
  huegel: { farbe: '#78c878', weg: 'rgb(255 246 218 / 95%)' },
  klotz: klotzAus({ farbe: '#ffc0dc', kante: '#7a4a9c', rundung: 8, muster: wickleEin }),
  deko: {
    festbuehne: {
      masse: { breite: 420, hoehe: 276 },
      male: (stift) => kleiner(1, maleFestbuehne)(stift, 210, 270),
    },
    ballontraube: {
      masse: { breite: 210, hoehe: 330 },
      male: (stift) => kleiner(1, maleBallontraube)(stift, 105, 324),
      wiegt: 0.045,
    },
    pokal: {
      masse: { breite: 210, hoehe: 290 },
      male: (stift) => kleiner(1, malePokal)(stift, 105, 284),
    },
  },
  trampolin: 'ball',
  sinkt: 'wolke',
  gefahr: stelleFunken,
  grund: { art: 'watte', farben: ['#ffb0d0', '#ffd0e4'], kante: '#d880b8', tiefe: '#a868c8' },
  aufwind: 0xff_e8_f8,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x3d_94_d6, 0x57_b9_5d, 0xf2_8b_c0, 0xff_ff_ff],
    groesse: 1.2,
    fall: 1,
    dichte: 1,
  },
  leben: [
    { bild: 'heissluft', art: 'zieht', hoehe: 250, weite: 2600, dauer: 70, mass: 0.7 },
    { bild: 'einhorn', art: 'springt', hoehe: 750, weite: 1500, dauer: 3.6, mass: 0.8 },
    { bild: 'klecks', art: 'springt', hoehe: 752, weite: 1900, dauer: 3, mass: 0.75 },
    { bild: 'drache', art: 'zieht', hoehe: 330, weite: 3300, dauer: 60, mass: 0.7 },
  ],
};
