import { stahltraeger } from '../bretter/gebaut.ts';
import { klebe, oval } from '../formen.ts';
import { haengeSonne, klebeWatte, spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt } from './aufgestellt.ts';
import {
  baustellenrand,
  maleBaubueschel,
  stelleBagger,
  stelleKran,
  stellePylon,
  streueNaegel,
  warnstreifen,
} from './baustelleteile.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import { stelleMischer, stelleRohbau } from './rohbauteile.ts';
import type { Weltbild } from './weltbild.ts';

const GRUBE = { mitte: 346, hub: 18, wellen: 3, versatz: 0.6 } as const;

function maleHaldenferne(stift: Stift, hoehe: number): void {
  const halde = { mitte: 262, hub: 30, wellen: 4, versatz: 1.1 };
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.62, stelleKran)(versetzt, 160, 260);
    kleiner(0.74, stelleRohbau)(versetzt, 470, 280);
    kleiner(0.74, stelleKran)(versetzt, 820, 270);
    kleiner(0.6, stelleRohbau)(versetzt, 1150, 270);
  });
  stelleHuegel(stift, { welle: halde, hoehe, farbe: '#e8c48a', saat: 261 });
}

function maleBaugrube(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, GRUBE) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.95, stelleRohbau)(versetzt, 180, auf(180));
    kleiner(0.9, stelleMischer)(versetzt, 450, auf(450));
    kleiner(0.95, stelleKran)(versetzt, 660, auf(660));
    klebe(versetzt, oval([690, auf(690)], 90, 22), '#e0b070', 3);
    kleiner(1, stelleBagger)(versetzt, 940, auf(940));
    kleiner(0.72, stelleRohbau)(versetzt, 1200, auf(1200));
  });
  stelleHuegel(stift, { welle: GRUBE, hoehe, farbe: '#d8a868', saat: 262, kante: '#fbe2b4' });
}

export const BAUSTELLE: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#7cc4ec', '#bce4f6', '#fff0c8']);
      haengeSonne(stift, 300, 200);
    },
    wolken: (stift) => {
      ueberDieNaht(stift, (versetzt) => {
        klebeWatte(versetzt, 640, 130, 261);
        klebeWatte(versetzt, 1130, 200, 262);
        klebeWatte(versetzt, 80, 220, 263);
      });
    },
    ferne: maleHaldenferne,
    dorf: maleBaugrube,
    nah: reiheAuf(6, baustellenrand),
    boden: {
      flaeche: ['#b8803c', '#d09a54', '#e8b870'],
      weg: '#f6dca8',
      saum: '#e0a858',
      saumlicht: 'rgb(255 240 200 / 70%)',
      pappe: '#a06c38',
      saumart: 'tropfen',
      baender: ['#ffc02e', '#4a4a58'],
    },
  }),
  bueschel: maleBaubueschel,
  brett: stahltraeger,
  huegel: { farbe: '#d09a54', weg: 'rgb(246 220 168 / 95%)' },
  klotz: klotzAus({ farbe: '#ffc858', kante: '#8a5a28', rundung: 5, muster: warnstreifen }),
  deko: {
    kran: aufgestellt(360, 356, (stift) => {
      stift.translate(-36, 0);
      stelleKran(stift);
    }),
    bagger: aufgestellt(320, 186, (stift) => {
      stift.translate(-26, 0);
      stelleBagger(stift);
    }),
    pylon: aufgestellt(110, 128, stellePylon),
  },
  trampolin: 'tuch',
  gefahr: streueNaegel,
  grund: { art: 'watte', farben: ['#c89058', '#e0b07a'], kante: '#8a5c30', tiefe: '#6d4626' },
  aufwind: 0xff_f4_d0,
  wetter: {
    bild: 'bausch',
    farben: [0xff_e8_b0, 0xe8_c8_90],
    groesse: 0.16,
    fall: -0.15,
    dichte: 0.45,
  },
  leben: [
    { bild: 'taube', art: 'zieht', hoehe: 250, weite: 1500, dauer: 24, mass: 0.5 },
    { bild: 'zeppelin', art: 'zieht', hoehe: 180, weite: 2900, dauer: 62, mass: 0.5 },
    { bild: 'maulwurf', art: 'springt', hoehe: 752, weite: 1300, dauer: 4.6, mass: 0.75 },
  ],
};
