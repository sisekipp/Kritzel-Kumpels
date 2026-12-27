import { kissen } from '../bretter/zimmer.ts';
import { klebeWatte, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { haengeLichter } from './jahrmarktteile.ts';
import { klotzAus } from './kloetze.ts';
import { haengeMond, streueSterne } from './nachthimmel.ts';
import { reiheAuf } from './nahes.ts';
import { stelleSpieluhr } from './spieluhr.ts';
import {
  festrand,
  flicke,
  haengeBett,
  haengeStern,
  maleTraumbueschel,
  packeGeschenk,
  stapleKissen,
  stelleTorte,
} from './traumteile.ts';
import type { Weltbild } from './weltbild.ts';
import { spanneRegenbogen, stelleLuftschloss } from './wolkenteile.ts';

const DAUNEN = { mitte: 338, hub: 26, wellen: 3, versatz: 1.7 } as const;

function maleTraumferne(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    spanneRegenbogen(versetzt, 380, 340, 270);
    stelleLuftschloss(versetzt, 1010, 330, 0.95);
  });
  const daunen = { mitte: 270, hub: 30, wellen: 5, versatz: 0.4 };
  stelleHuegel(stift, { welle: daunen, hoehe, farbe: '#a890e0', saat: 201, kante: '#f0e0ff' });
}

function maleFest(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, DAUNEN) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stelleTorte(versetzt, 230, auf(230), 1);
    haengeBett(versetzt, 590, 170, 0.92);
    stapleKissen(versetzt, 560, auf(560), 1.2);
    stelleTorte(versetzt, 880, auf(880), 0.8);
    packeGeschenk(versetzt, 1140, auf(1140), ['#9ad8f0', '#ff6f8a', 160]);
    haengeLichter(versetzt, [230, 40], [880, 90], 70);
    haengeLichter(versetzt, [880, 90], [1590, 40], 80);
  });
  stelleHuegel(stift, { welle: DAUNEN, hoehe, farbe: '#d8b8f0', saat: 202, kante: '#ffffff' });
}

export const TRAUMLAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#3a3488', '#a878d0', '#ffc8d8']);
      streueSterne(stift, 460, 41);
      haengeMond(stift, 760, 170, 88);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        haengeStern(versetzt, 150, 130, 40);
        haengeStern(versetzt, 470, 210, 30);
        haengeStern(versetzt, 1010, 100, 34);
        haengeStern(versetzt, 1230, 220, 42);
        klebeWatte(versetzt, 310, 120, 61);
        klebeWatte(versetzt, 1130, 130, 62);
      });
    },
    ferne: maleTraumferne,
    dorf: maleFest,
    nah: reiheAuf(6, festrand),
    boden: {
      flaeche: ['#b89ae8', '#d0b4f4', '#e8d4ff'],
      weg: '#fff0c8',
      saum: '#ff9ab8',
      saumlicht: 'rgb(255 245 250 / 75%)',
      pappe: '#8a6ac0',
      saumart: 'tropfen',
      baender: ['#ffe08a', '#9ad8f0'],
    },
  }),
  bueschel: maleTraumbueschel,
  brett: kissen,
  huegel: { farbe: '#d0b4f4', weg: 'rgb(255 242 208 / 95%)' },
  klotz: klotzAus({ farbe: '#fff0dc', kante: '#8a6ac0', rundung: 16, muster: flicke }),
  deko: {
    torte: {
      masse: { breite: 300, hoehe: 336 },
      male: (stift) => stelleTorte(stift, 150, 328, 1.1),
    },
    spieluhr: { masse: { breite: 240, hoehe: 290 }, male: stelleSpieluhr },
    geschenk: {
      masse: { breite: 200, hoehe: 210 },
      male: (stift) => packeGeschenk(stift, 100, 204, ['#9ad8f0', '#ff6f8a', 160]),
    },
  },
  trampolin: 'ball',
  sinkt: 'wolke',
  grund: { art: 'watte', farben: ['#dcc4f6', '#f6e6ff'], kante: '#b698e0', tiefe: '#a48ad8' },
  aufwind: 0xff_f0_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xff_9a_b8, 0xff_e0_8a, 0x9a_d8_f0, 0xb8_e0_9a, 0xc8_a8_f0],
    groesse: 1.1,
    fall: 0.8,
    dichte: 0.7,
  },
  leben: [
    { bild: 'wolkenschaf', art: 'springt', hoehe: 750, weite: 1100, dauer: 3.8, mass: 0.7 },
    { bild: 'einhorn', art: 'zieht', hoehe: 240, weite: 2400, dauer: 44, mass: 0.8 },
    { bild: 'kistenkasper', art: 'springt', hoehe: 752, weite: 2000, dauer: 3.4, mass: 0.8 },
  ],
};
