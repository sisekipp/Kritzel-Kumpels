import { geschenk } from '../bretter/leckeres.ts';
import { klebeWatte, spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt } from './aufgestellt.ts';
import { schichte } from './ebenen.ts';
import { haengeLichter } from './jahrmarktteile.ts';
import { klotzAus } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import { maleSchneebueschel, packeEin, spitzeZapfen, weihnachtsrand } from './weihnachtsrand.ts';
import {
  maleSchlitten,
  stapleGeschenke,
  stelleLebkuchenhaus,
  stelleSchneemann,
  stelleTannenbaum,
} from './weihnachtsteile.ts';

const WEHE = { mitte: 344, hub: 22, wellen: 2, versatz: 1.9 } as const;

function maleWinterwald(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 9; i += 1) {
      const mass = 0.6 + ((i * 37) % 40) / 100;
      kleiner(mass, i % 4 === 2 ? stelleLebkuchenhaus : stelleTannenbaum)(
        versetzt,
        70 + i * 151,
        290,
      );
    }
  });
  const huegel = { mitte: 266, hub: 30, wellen: 3, versatz: 0.4 };
  stelleHuegel(stift, { welle: huegel, hoehe, farbe: '#b8ccf0', saat: 301, kante: '#ffffff' });
}

function maleWeihnachtsmarkt(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, WEHE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(1, stelleLebkuchenhaus)(versetzt, 190, auf(190));
    kleiner(0.9, stelleSchneemann)(versetzt, 400, auf(400));
    kleiner(1.05, stelleTannenbaum)(versetzt, 570, auf(570));
    kleiner(0.82, stapleGeschenke)(versetzt, 760, auf(760));
    kleiner(0.88, stelleLebkuchenhaus)(versetzt, 980, auf(980));
    kleiner(0.9, stelleTannenbaum)(versetzt, 1200, auf(1200));
    haengeLichter(versetzt, [570, 60], [980, 130], 70);
    haengeLichter(versetzt, [1200, 90], [1930, 60], 90);
  });
  stelleHuegel(stift, { welle: WEHE, hoehe, farbe: '#dce8fc', saat: 302, kante: '#ffffff' });
}

export const WEIHNACHTSDORF: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#2c3c84', '#6478c0', '#f0b8cc']);
      streueSterne(stift, 480, 34);
      haengeMond(stift, 980, 190, 84);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        klebeWatte(versetzt, 180, 150, 301);
        klebeWatte(versetzt, 620, 220, 302);
      });
    },
    ferne: maleWinterwald,
    dorf: maleWeihnachtsmarkt,
    nah: reiheAuf(6, weihnachtsrand),
    boden: {
      flaeche: ['#a8c0ec', '#ccdcf8', '#f4f8ff'],
      weg: '#ffe8d0',
      saum: '#ffffff',
      saumlicht: 'rgb(255 255 255 / 90%)',
      pappe: '#a86c48',
      saumart: 'tropfen',
      baender: ['#e4404c', '#58b868'],
    },
  }),
  bueschel: maleSchneebueschel,
  brett: geschenk,
  huegel: { farbe: '#ccdcf8', weg: 'rgb(255 232 208 / 95%)' },
  klotz: klotzAus({ farbe: '#3f9c70', kante: '#286048', rundung: 6, muster: packeEin }),
  deko: {
    tannenbaum: aufgestellt(236, 318, stelleTannenbaum),
    lebkuchenhaus: aufgestellt(270, 242, stelleLebkuchenhaus),
    geschenkeberg: aufgestellt(250, 206, stapleGeschenke),
  },
  trampolin: 'tuch',
  lore: maleSchlitten,
  sinkt: 'wolke',
  gefahr: spitzeZapfen,
  grund: { art: 'watte', farben: ['#a0b8e8', '#e0ecff'], kante: '#7890cc', tiefe: '#6478b8' },
  aufwind: 0xf0_f8_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_ff_ff, 0xe8_f0_ff],
    groesse: 0.24,
    fall: 0.9,
    dichte: 1.1,
  },
  leben: [
    { bild: 'rentier', art: 'zieht', hoehe: 250, weite: 1700, dauer: 30, mass: 0.8 },
    { bild: 'pinguin', art: 'springt', hoehe: 752, weite: 1300, dauer: 3.8, mass: 0.7 },
    { bild: 'lebkuchen', art: 'springt', hoehe: 750, weite: 2100, dauer: 3.2, mass: 0.7 },
  ],
};
