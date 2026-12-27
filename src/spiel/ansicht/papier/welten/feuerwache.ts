import { leiter } from '../bretter/gebaut.ts';
import { maleWolken, spanneHimmel, haengeSonne } from '../himmel.ts';
import { block, klebe } from '../formen.ts';
import { kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt, stelleAuf } from './aufstellen.ts';
import { schichte } from './ebenen.ts';
import {
  maleKatzenbaum,
  maleLoeschzug,
  maleQualmhaus,
  maleSprudler,
  mauereWache,
} from './feuerwachteile.ts';
import {
  feuerwehrrand,
  maleFeuerwehrbueschel,
  maleHydrant,
  maleLeiter,
  maleSpritzenhaus,
} from './feuerwehrteile.ts';
import { klotzAus } from './kloetze.ts';
import { lodere } from './lavateile.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const GASSE = { mitte: 344, hub: 12, wellen: 3, versatz: 0.6 } as const;
const DACHFARBEN = ['#a8bce0', '#c0b0dc', '#e0b4c4', '#b4cce4'] as const;

/** Häuserzeile im Dunst, manche Fenster leuchten. */
function maleStadtrand(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (let i = 0; i < 12; i += 1) {
      const [x, hoch] = [i * 113, 170 + ((i * 67) % 130)];
      klebe(versetzt, block([x, 380 - hoch], 106, hoch, 3), DACHFARBEN[i % 4] ?? '#a8bce0', 4);
      versetzt.fillStyle = 'rgb(255 244 200 / 80%)';
      for (let fenster = 0; fenster < 9; fenster += 1) {
        if ((fenster * 5 + i) % 3 !== 0) {
          const oben = 400 - hoch + Math.floor(fenster / 3) * 40;
          versetzt.fillRect(x + 16 + (fenster % 3) * 28, oben, 16, 20);
        }
      }
    }
  });
  const park = { mitte: 300, hub: 18, wellen: 4, versatz: 1.2 };
  stelleHuegel(stift, { welle: park, hoehe, farbe: '#a4d0a0', saat: 221, kante: '#e0f0c8' });
}

function maleEinsatz(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, GASSE) + 14, [
      [120, 0.92, maleQualmhaus],
      [350, 1, maleLoeschzug],
      [610, 1, maleKatzenbaum],
      [830, 0.98, maleQualmhaus],
      [1000, 0.9, maleSprudler],
      [1190, 0.94, maleSpritzenhaus],
    ]);
  });
  stelleHuegel(stift, { welle: GASSE, hoehe, farbe: '#b8b0c4', saat: 222, kante: '#f4ecf0' });
}

export const FEUERWACHE: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#7cc0ee', '#c0e0f6', '#ffe4cc']);
      haengeSonne(stift, 470, 200);
    },
    wolken: maleWolken,
    ferne: maleStadtrand,
    dorf: maleEinsatz,
    nah: reiheAuf(6, feuerwehrrand),
    boden: {
      flaeche: ['#8a84a0', '#a49eb8', '#c0bacc'],
      weg: '#e8e0e4',
      saum: '#dc3c40',
      saumlicht: 'rgb(255 210 200 / 70%)',
      pappe: '#8a5a58',
      saumart: 'bloecke',
      baender: ['#ffd043', '#fffaf0'],
    },
  }),
  bueschel: maleFeuerwehrbueschel,
  brett: leiter,
  huegel: { farbe: '#a49eb8', weg: 'rgb(236 228 232 / 95%)' },
  klotz: klotzAus({ farbe: '#f4d8c4', kante: '#8a4438', rundung: 5, muster: mauereWache }),
  deko: {
    spritzenhaus: aufgestellt(330, 360, maleSpritzenhaus),
    hydrant: aufgestellt(240, 176, maleHydrant),
    leiter: aufgestellt(190, 344, maleLeiter),
  },
  trampolin: 'tuch',
  sinkt: 'stein',
  gefahr: lodere,
  grund: { art: 'wellen', farben: ['#58b0dc', '#74c4e8'], kante: '#e4f8ff', tiefe: '#2f78ac' },
  aufwind: 0xd8_f0_ff,
  wetter: {
    bild: 'bausch',
    farben: [0xff_b0_60, 0xe0_dc_e8, 0xff_d8_90],
    groesse: 0.12,
    fall: -0.5,
    dichte: 0.45,
  },
  leben: [
    { bild: 'dalmatiner', art: 'springt', hoehe: 756, weite: 1500, dauer: 4.4, mass: 0.72 },
    { bild: 'taube', art: 'zieht', hoehe: 290, weite: 1300, dauer: 22, mass: 0.7 },
    { bild: 'zeppelin', art: 'zieht', hoehe: 210, weite: 2800, dauer: 56, mass: 0.8 },
  ],
};
