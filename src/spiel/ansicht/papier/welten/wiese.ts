import { pappbrettAus } from '../bretter/pappbrett.ts';
import { LAUBGRUEN, stelleBaum } from '../baum.ts';
import { WIESENBODEN } from '../boden.ts';
import { maleHimmel, maleWolken } from '../himmel.ts';
import { stapleBecher, stelleStiftzaun } from '../kleinkram.ts';
import { maleDorf, maleFerneHuegel } from '../landschaft.ts';
import { maleKarton } from '../pappteile.ts';
import { maleBueschel } from '../vordergrund.ts';
import { schichte } from './ebenen.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const ZAUN = { breite: 320, hoehe: 150 } as const;
const BECHER = { breite: 250, hoehe: 215 } as const;

export const WIESE: Weltbild = {
  ebenen: schichte({
    himmel: maleHimmel,
    wolken: maleWolken,
    ferne: maleFerneHuegel,
    dorf: maleDorf,
    nah: NAHES.wiese,
    boden: WIESENBODEN,
  }),
  bueschel: maleBueschel,
  brett: pappbrettAus('#74c152'),
  huegel: { farbe: '#78c255', weg: 'rgb(233 201 143 / 95%)' },
  klotz: maleKarton,
  deko: {
    zaun: { masse: ZAUN, male: (stift) => stelleStiftzaun(stift, ZAUN) },
    becher: { masse: BECHER, male: (stift) => stapleBecher(stift, BECHER.hoehe) },
    baum: {
      masse: { breite: 330, hoehe: 440 },
      male: (stift) => stelleBaum(stift, { x: 165, y: 430, hoehe: 400, saat: 61 }, LAUBGRUEN),
      wiegt: 0.012,
    },
  },
  trampolin: 'tuch',
  aufwind: 0xff_ff_ff,
  wetter: {
    bild: 'schnipsel',
    farben: [0xd8_43_4e, 0x2f_78_c4, 0xf2_bd_1d, 0x2f_9a_56, 0xe7_7f_a8],
    groesse: 1,
    fall: 1,
    dichte: 0.35,
  },
  leben: [
    { bild: 'schmetterling', art: 'zieht', hoehe: 430, weite: 1600, dauer: 38, mass: 0.45 },
    { bild: 'heissluft', art: 'zieht', hoehe: 230, weite: 2600, dauer: 85, mass: 0.6 },
    { bild: 'marienkaefer', art: 'springt', hoehe: 756, weite: 2000, dauer: 4.7, mass: 0.5 },
  ],
};
