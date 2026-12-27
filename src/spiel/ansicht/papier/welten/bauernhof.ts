import { strohballen } from '../bretter/zimmer.ts';
import { haengeSonne, maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { aufgestellt, stelleAuf } from './aufstellen.ts';
import { schichte } from './ebenen.ts';
import {
  hofrand,
  maleHeu,
  maleHofbueschel,
  maleKuh,
  maleScheune,
  maleVogelscheuche,
} from './hofteile.ts';
import {
  maleApfelbaum,
  maleDisteln,
  maleSchweinebad,
  maleSilo,
  maleTraktor,
  maleTraktorrad,
  maleWaesche,
  maleWindmuehle,
} from './hoflandschaft.ts';
import { klotzAus } from './kloetze.ts';
import { reiheAuf } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const ACKER = { mitte: 220, hub: 26, wellen: 3, versatz: 0.8 } as const;
const HOF = { mitte: 340, hub: 20, wellen: 2, versatz: 1.4 } as const;

/** Bunte Felder wie ein Flickenteppich, dahinter Mühlen. */
function maleFelder(stift: Stift, hoehe: number): void {
  const hinten = { mitte: 150, hub: 34, wellen: 2, versatz: 2.4 };
  stelleHuegel(stift, { welle: hinten, hoehe, farbe: '#a8d490', saat: 211, kante: '#e8f4b8' });
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, hinten) + 14, [
      [420, 0.4, maleWindmuehle],
      [1100, 0.36, maleWindmuehle],
    ]);
  });
  stelleHuegel(stift, { welle: ACKER, hoehe, farbe: '#f0d070', saat: 212, kante: '#fff0a8' });
  stift.lineWidth = 7;
  stift.strokeStyle = 'rgb(200 150 50 / 38%)';
  for (let i = -4; i < 44; i += 1) {
    const x = i * 34;
    stift.beginPath();
    stift.moveTo(x, kammhoehe(x, ACKER) + 16);
    stift.lineTo(x - 26, hoehe);
    stift.stroke();
  }
}

function maleHofleben(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    stelleAuf(versetzt, (x) => kammhoehe(x, HOF) + 18, [
      [98, 0.95, maleSilo],
      [230, 0.92, maleScheune],
      [500, 0.9, maleWaesche],
      [680, 0.95, maleApfelbaum],
      [830, 0.86, maleSchweinebad],
      [1010, 0.9, maleKuh],
      [1200, 1.05, maleApfelbaum],
      [1330, 0.7, maleHeu],
    ]);
  });
  stelleHuegel(stift, { welle: HOF, hoehe, farbe: '#8fcc5e', saat: 213, kante: '#e0f0a0' });
}

/** Mit Draht gebundenes Stroh. */
function bindeStroh(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let i = 0; i < (breite * hoehe) / 260; i += 1) {
    const [links, oben] = [x + ((i * 47) % breite), y + ((i * 83) % hoehe)];
    stift.strokeStyle = ['#fff0a0', '#c89430', '#e0aa40'][i % 3] ?? '#e0aa40';
    stift.lineWidth = 3;
    stift.beginPath();
    stift.moveTo(links, oben);
    stift.lineTo(links + 24, oben + ((i * 5) % 11) - 5);
    stift.stroke();
  }
  stift.fillStyle = '#d8584a';
  for (let hoch = 0; hoch < hoehe; hoch += 150) {
    stift.fillRect(x, y + hoch + 36, breite, 7);
    stift.fillRect(x, y + hoch + 104, breite, 7);
    stift.fillStyle = hoch % 300 === 0 ? '#5a8fd0' : '#d8584a';
  }
}

export const BAUERNHOF: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#62bcec', '#b4e2f6', '#fff2c4']);
      haengeSonne(stift, KACHELBREITE * 0.62, 190);
    },
    wolken: maleWolken,
    ferne: maleFelder,
    dorf: maleHofleben,
    nah: reiheAuf(7, hofrand),
    boden: {
      flaeche: ['#5c9f42', '#7cc050', '#a4d868'],
      weg: '#e4bc84',
      saum: '#e8c04a',
      saumlicht: 'rgb(255 246 180 / 70%)',
      pappe: '#a86c3c',
      saumart: 'fransen',
      baender: ['#e4505a', '#fff6e4'],
    },
  }),
  bueschel: maleHofbueschel,
  brett: strohballen,
  huegel: { farbe: '#8cc858', weg: 'rgb(236 204 146 / 95%)' },
  klotz: klotzAus({ farbe: '#ecbc4c', kante: '#a87820', rundung: 10, muster: bindeStroh }),
  deko: {
    scheune: aufgestellt(330, 326, maleScheune),
    heu: aufgestellt(220, 232, maleHeu),
    vogelscheuche: { ...aufgestellt(230, 304, maleVogelscheuche), wiegt: 0.025 },
  },
  trampolin: 'tuch',
  sinkt: 'blatt',
  reittier: { rumpf: maleTraktor, bein: maleTraktorrad, rollt: true },
  gefahr: maleDisteln,
  grund: { art: 'wellen', farben: ['#8a6a44', '#a07c50'], kante: '#d8b880', tiefe: '#5c4430' },
  aufwind: 0xff_f6_d0,
  wetter: {
    bild: 'schnipsel',
    farben: [0xf6_d0_60, 0xff_f0_b0, 0xb8_dc_70],
    groesse: 0.7,
    fall: 0.5,
    dichte: 0.5,
  },
  leben: [
    { bild: 'huhn', art: 'springt', hoehe: 752, weite: 1300, dauer: 3.6, mass: 0.7 },
    { bild: 'schmetterling', art: 'zieht', hoehe: 320, weite: 1500, dauer: 24, mass: 0.7 },
    { bild: 'schwein', art: 'springt', hoehe: 756, weite: 2300, dauer: 5.2, mass: 0.75 },
    { bild: 'heissluft', art: 'steigt', hoehe: 0, weite: 2600, dauer: 34, mass: 0.6 },
  ],
};
