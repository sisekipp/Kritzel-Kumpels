import { teppich } from '../bretter/zimmer.ts';
import { block, eck, klebe, oval, punkt, strich } from '../formen.ts';
import { haengeSonne, klebeWatte, spanneHimmel } from '../himmel.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { KAMEL } from './kamel.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';
import {
  ritzeZeichen,
  setzeKakteen,
  stelleKamelzelt,
  stellePyramide,
  stelleWuestenpalme,
  winkeMumie,
  wuestenrand,
} from './wuestenteile.ts';

const DUENE = { mitte: 336, hub: 28, wellen: 2, versatz: 2.4 } as const;

/** Fliegender Teppich mit Picknickkorb. */
function haengeTeppich(stift: Stift, x: number, y: number): void {
  const tuch = eck(
    [x - 84, y - 8],
    [x - 40, y + 6],
    [x + 6, y - 8],
    [x + 80, y + 4],
    [x + 70, y + 24],
    [x + 2, y + 12],
    [x - 44, y + 26],
    [x - 92, y + 10],
  );
  klebe(stift, tuch, '#b8406a', 5);
  strich(
    stift,
    ['#ffd043', 5],
    [x - 80, y + 2],
    [x - 42, y + 16],
    [x + 4, y + 2],
    [x + 72, y + 14],
  );
  for (const weit of [-94, 74]) {
    strich(stift, ['#ffd043', 3], [x + weit, y + 8], [x + weit - 8, y + 26]);
    strich(stift, ['#ffd043', 3], [x + weit + 6, y + 10], [x + weit + 2, y + 28]);
  }
  klebe(stift, block([x - 20, y - 32], 42, 28, 5), '#c08a4a', 3);
  strich(stift, ['#8a5a30', 4], [x - 16, y - 30], [x, y - 52], [x + 18, y - 30]);
  klebe(stift, oval([x + 40, y - 14], 13, 13), '#57b95d', 2);
}

function malePyramiden(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stellePyramide(versetzt, 260, 312, 1.08);
    stellePyramide(versetzt, 530, 322, 0.7);
    stellePyramide(versetzt, 1040, 320, 0.92);
  });
  const hinten = { mitte: 272, hub: 24, wellen: 3, versatz: 0.6 };
  stelleHuegel(stift, { welle: hinten, hoehe, farbe: '#f2bd74', saat: 321, kante: '#ffe6b0' });
}

/** Oase mit Badesee, Zelten und einer Mumie auf Urlaub. */
function maleOase(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, DUENE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    stelleWuestenpalme(versetzt, 120, auf(120), 0.94);
    stelleWuestenpalme(versetzt, 250, auf(250), 0.72);
    versetzt.save();
    versetzt.translate(330, auf(450) - 214);
    versetzt.scale(0.92, 0.92);
    stelleKamelzelt(versetzt);
    versetzt.restore();
    winkeMumie(versetzt, 690, auf(690));
    stelleWuestenpalme(versetzt, 850, auf(850), 0.86);
    versetzt.save();
    versetzt.translate(960, auf(1060) - 172);
    versetzt.scale(0.74, 0.74);
    stelleKamelzelt(versetzt, '#3a8ac0');
    versetzt.restore();
    winkeMumie(versetzt, 1250, auf(1250));
  });
  stelleHuegel(stift, { welle: DUENE, hoehe, farbe: '#e0a050', saat: 322, kante: '#ffe0a0' });
  ueberDieNaht(stift, (versetzt) => {
    klebe(versetzt, oval([186, 384], 96, 17), '#58c0d8', 3);
    strich(versetzt, ['#e8fbff', 4], [140, 382], [176, 379], [214, 384]);
    // Badeente im Oasensee
    klebe(versetzt, oval([226, 374], 15, 9), '#ffd84a', 2);
    punkt(versetzt, [237, 364], 8, '#ffd84a');
  });
}

export const WUESTE: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#3aa8e4', '#a4dcf0', '#fff0c0']);
      haengeSonne(stift, 940, 180);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        klebeWatte(versetzt, 150, 110, 325);
        haengeTeppich(versetzt, 520, 190);
        klebeWatte(versetzt, 1210, 150, 326);
      });
    },
    ferne: malePyramiden,
    dorf: maleOase,
    nah: reiheAuf(6, wuestenrand),
    boden: {
      flaeche: ['#d89a48', '#ecb860', '#f8d488'],
      weg: '#fff0c4',
      saum: '#e0a24c',
      saumlicht: 'rgb(255 246 210 / 75%)',
      pappe: '#b06a3c',
      saumart: 'tropfen',
      baender: ['#3a8ac0', '#c8405a'],
    },
  }),
  bueschel: (stift, { breite, hoehe }, nummer) => {
    if (nummer === 0) {
      stelleWuestenpalme(stift, breite / 2, hoehe, 0.42);
      return;
    }
    wuestenrand(stift, breite / 2, hoehe, nummer);
  },
  brett: teppich,
  huegel: { farbe: '#ecb860', weg: 'rgb(255 240 196 / 95%)' },
  klotz: klotzAus({ farbe: '#f0cc88', kante: '#94602c', rundung: 5, muster: ritzeZeichen }),
  deko: {
    pyramide: {
      masse: { breite: 330, hoehe: 230 },
      male: (stift) => {
        stellePyramide(stift, 160, 224, 0.82);
        winkeMumie(stift, 288, 224);
      },
    },
    wuestenpalme: {
      masse: { breite: 260, hoehe: 340 },
      male: (stift) => stelleWuestenpalme(stift, 124, 334, 1),
      wiegt: 0.025,
    },
    kamelzelt: { masse: { breite: 300, hoehe: 244 }, male: (stift) => stelleKamelzelt(stift) },
  },
  trampolin: 'tuch',
  reittier: KAMEL,
  grund: { art: 'wellen', farben: ['#d8943c', '#f0b85c'], kante: '#ffe4a4', tiefe: '#a8642c' },
  gefahr: setzeKakteen,
  aufwind: 0xff_e6_b0,
  wetter: {
    bild: 'bausch',
    farben: [0xff_e8_b8, 0xf4_c8_80],
    groesse: 0.3,
    fall: 0.15,
    dichte: 0.4,
  },
  leben: [
    { bild: 'geier', art: 'zieht', hoehe: 200, weite: 2300, dauer: 52, mass: 0.7 },
    { bild: 'skorpion', art: 'springt', hoehe: 752, weite: 1700, dauer: 4.6, mass: 0.6 },
    { bild: 'heissluft', art: 'steigt', hoehe: 0, weite: 2900, dauer: 50, mass: 0.65 },
  ],
};
