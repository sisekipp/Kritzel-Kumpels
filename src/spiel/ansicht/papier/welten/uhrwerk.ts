import { zahnschiene } from '../bretter/gebaut.ts';
import { block, klebe, oval, strich } from '../formen.ts';
import { spanneHimmel } from '../himmel.ts';
import { kleiner } from '../inselbau.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt } from './aufgestellt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import { maleUhrenbueschel, spitzeFedern, uhrenrand } from './uhrenrand.ts';
import {
  dreheZahnrad,
  klebeZifferblatt,
  metall,
  niete,
  stellePendeluhr,
  stelleSanduhr,
  stelleUhrenhaus,
  stelleZahnrad,
} from './uhrwerkteile.ts';
import type { Weltbild } from './weltbild.ts';

const REGAL = { mitte: 344, hub: 14, wellen: 3, versatz: 0.3 } as const;

/** Innenwand des Gehäuses: Holzbretter, in denen das Licht spielt. */
function vertaefle(stift: Stift, hoehe: number): void {
  spanneHimmel(stift, hoehe, ['#4f8e98', '#9ccabc', '#ffedc0']);
  for (let i = 0; i < 8; i += 1) {
    strich(stift, ['rgb(40 90 100 / 20%)', 6], [i * 170, 0], [i * 170, hoehe]);
    strich(stift, ['rgb(255 240 200 / 22%)', 3], [i * 170 + 5, 0], [i * 170 + 5, hoehe]);
  }
}

/** Oben drehen sich Räder an einer Welle, daran hängen Gewichte. */
function haengeRaeder(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    klebe(versetzt, block([0, 30], KACHELBREITE, 26, 0), '#8a5038', 4);
    for (const [i, x] of [110, 330, 620, 830, 1140].entries()) {
      dreheZahnrad(versetzt, [x, 48 + (i % 2) * 40], 78 + ((i * 29) % 42), metall(i));
    }
    for (const [x, lang] of [
      [480, 200],
      [990, 236],
      [1270, 180],
    ] as const) {
      strich(versetzt, ['#7a5040', 5], [x, 50], [x, lang]);
      klebe(versetzt, oval([x, lang + 24], 21, 38), '#ffc83c', 4);
    }
  });
}

function maleGetriebe(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [i, [x, y, radius]] of (
      [
        [130, 190, 120],
        [350, 250, 100],
        [660, 170, 136],
        [900, 250, 104],
        [1150, 190, 126],
      ] as const
    ).entries()) {
      dreheZahnrad(versetzt, [x, y], radius, ['#d8a064', '#c89068', '#dcac70'][i % 3] ?? '#d8a064');
    }
    klebeZifferblatt(versetzt, 660, 170, 84);
  });
  const bank = { mitte: 292, hub: 20, wellen: 3, versatz: 1.6 };
  stelleHuegel(stift, { welle: bank, hoehe, farbe: '#bc7c50', saat: 271, kante: '#f0c890' });
}

function maleUhrenladen(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, REGAL) + 14;
  ueberDieNaht(stift, (versetzt) => {
    kleiner(0.95, stelleUhrenhaus)(versetzt, 150, auf(150));
    kleiner(0.86, stelleSanduhr)(versetzt, 360, auf(360));
    kleiner(0.94, stellePendeluhr)(versetzt, 550, auf(550));
    kleiner(0.9, stelleZahnrad)(versetzt, 760, auf(760));
    kleiner(0.8, stelleUhrenhaus)(versetzt, 990, auf(990));
    kleiner(0.8, stellePendeluhr)(versetzt, 1190, auf(1190));
  });
  stelleHuegel(stift, { welle: REGAL, hoehe, farbe: '#a8644a', saat: 272, kante: '#ffd49a' });
}

export const UHRWERK: Weltbild = {
  ebenen: schichte({
    himmel: vertaefle,
    wolken: haengeRaeder,
    ferne: maleGetriebe,
    dorf: maleUhrenladen,
    nah: reiheAuf(6, uhrenrand),
    boden: {
      flaeche: ['#7a4438', '#94584a', '#b0705a'],
      weg: '#f0d098',
      saum: '#ffc83c',
      saumlicht: 'rgb(255 245 200 / 80%)',
      pappe: '#6a3a30',
      saumart: 'bloecke',
      baender: ['#6ab8d8', '#ffc83c'],
    },
  }),
  bueschel: maleUhrenbueschel,
  brett: zahnschiene,
  huegel: { farbe: '#94584a', weg: 'rgb(240 208 152 / 95%)' },
  klotz: klotzAus({ farbe: '#d89a60', kante: '#6a3a28', rundung: 8, muster: niete }),
  deko: {
    pendeluhr: aufgestellt(180, 366, stellePendeluhr),
    zahnrad: aufgestellt(260, 232, stelleZahnrad),
    sanduhr: aufgestellt(170, 236, stelleSanduhr),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: spitzeFedern,
  aufwind: 0xff_e8_b8,
  wetter: {
    bild: 'bausch',
    farben: [0xff_f0_b8, 0xff_d8_80],
    groesse: 0.12,
    fall: 0.2,
    dichte: 0.5,
  },
  leben: [
    { bild: 'kuckuck', art: 'zieht', hoehe: 280, weite: 1400, dauer: 21, mass: 0.65 },
    { bild: 'aufziehmaus', art: 'springt', hoehe: 752, weite: 1200, dauer: 3.6, mass: 0.7 },
    { bild: 'kuckuck', art: 'springt', hoehe: 700, weite: 2100, dauer: 5, mass: 0.6 },
  ],
};
