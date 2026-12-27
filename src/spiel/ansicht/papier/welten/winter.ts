import { eisscholle } from '../bretter/leckeres.ts';
import { stelleRolle } from '../bastelteile.ts';
import { stelleTanne, VERSCHNEIT } from '../baum.ts';
import { block, eck, klebe, laechle, oval, punkt, strich } from '../formen.ts';
import { stelleHaus } from '../haus.ts';
import { maleWolken, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus, vereise } from './kloetze.ts';
import { NAHES } from './nahes.ts';
import type { Weltbild } from './weltbild.ts';

const HANG = { mitte: 322, hub: 32, wellen: 2, versatz: 3.4 } as const;

function maleBerge(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, halb, hoch, farbe] of [
      [180, 230, 330, '#9fb4d8'],
      [860, 250, 350, '#9fb4d8'],
      [520, 260, 270, '#b9cbe6'],
      [1200, 220, 250, '#b9cbe6'],
    ] as const) {
      const oben = hoehe - hoch;
      klebe(versetzt, eck([x - halb, hoehe + 20], [x, oben], [x + halb, hoehe + 20]), farbe, 6);
      const schnee = eck(
        [x, oben - 2],
        [x + halb * 0.34, oben + hoch * 0.36],
        [x + halb * 0.12, oben + hoch * 0.28],
        [x - halb * 0.04, oben + hoch * 0.42],
        [x - halb * 0.18, oben + hoch * 0.28],
        [x - halb * 0.34, oben + hoch * 0.36],
      );
      klebe(versetzt, schnee, '#ffffff');
    }
  });
}

function maleWinterwald(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, HANG) + 20;
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, gross] of [
      [70, 250],
      [200, 190],
      [560, 280],
      [690, 210],
      [1060, 260],
      [1250, 220],
    ] as const) {
      stelleTanne(versetzt, { x, y: auf(x), hoehe: gross }, VERSCHNEIT);
    }
    const huette = { x: 330, y: auf(400) - 180, breite: 150, hoehe: 180 };
    const farben = { wand: '#c98f5f', seite: '#9a6a42', dach: '#fdfdff', band: '#e4505a' };
    stelleHaus(versetzt, huette, farben);
    stelleHaus(versetzt, { ...huette, x: 850, y: auf(920) - 190, hoehe: 190 }, farben);
  });
  stelleHuegel(stift, { welle: HANG, hoehe, farbe: '#eef5ff', saat: 72, kante: '#a9bcdc' });
}

function stelleSchneemann(stift: Stift): void {
  strich(stift, ['#8a5a34', 6], [46, 108], [10, 78]);
  strich(stift, ['#8a5a34', 6], [114, 108], [150, 74]);
  klebe(stift, oval([80, 158], 52, 48), '#ffffff', 4);
  klebe(stift, oval([80, 92], 38, 35), '#ffffff', 3);
  klebe(stift, oval([80, 46], 28, 26), '#ffffff', 3);
  klebe(stift, block([54, 16], 52, 8, 2), '#3a4254');
  klebe(stift, block([62, 0], 36, 20, 2), '#3a4254');
  punkt(stift, [72, 40], 4, '#3a2f45');
  punkt(stift, [92, 40], 4, '#3a2f45');
  klebe(stift, eck([80, 46], [110, 52], [80, 54]), '#f59b32');
  laechle(stift, 82, 56, 9);
  strich(stift, ['#e4505a', 11], [54, 70], [80, 76], [106, 70]);
  [92, 110, 146].forEach((y) => punkt(stift, [82, y], 4, '#3a4254'));
}

function stelleLaternchen(stift: Stift): void {
  strich(stift, ['#8a5a34', 9], [28, 196], [28, 14], [86, 14]);
  strich(stift, ['#4b5a7a', 3], [82, 14], [82, 34]);
  klebe(stift, block([58, 34], 48, 60, 8), '#ffd86b', 3);
  punkt(stift, [82, 66], 15, '#fff4c4');
  strich(stift, ['#c0392b', 6], [58, 38], [106, 38]);
  strich(stift, ['#c0392b', 6], [58, 92], [106, 92]);
}

/** Verschneite Zweige und Zuckerstangen vor der Kamera. */
function maleZweige(stift: Stift, groesse: { breite: number; hoehe: number }, nummer: number) {
  const [mitte, unten] = [groesse.breite / 2, groesse.hoehe];
  klebe(stift, oval([mitte, unten + 26], 130, 62), '#ffffff', 3);
  if (nummer === 0) {
    stelleTanne(stift, { x: mitte - 50, y: unten + 8, hoehe: 130 }, VERSCHNEIT);
    return;
  }
  const stange = { x: mitte + 20, y: unten - 100, breite: 18, hoehe: 100 };
  stelleRolle(stift, stange, '#fffaf0');
  strich(stift, ['#e4505a', 18], [mitte + 29, unten - 100], [mitte + 8, unten - 126]);
  for (let i = 0; i < 5; i += 1) {
    const y = unten - 90 + i * 22;
    strich(stift, ['#e4505a', 8], [mitte + 21, y + 8], [mitte + 37, y - 6]);
  }
}

export const WINTER: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#6f8fd0', '#b9d3f2', '#fbe6ee']);
      ueberDieNaht(stift, (versetzt) => {
        for (let i = 0; i < 40; i += 1) {
          const ort = [(i * 397) % KACHELBREITE, (i * 151) % 420] as const;
          punkt(versetzt, ort, 3 + (i % 3) * 2, 'rgb(255 255 255 / 80%)');
        }
      });
    },
    wolken: maleWolken,
    ferne: maleBerge,
    dorf: maleWinterwald,
    nah: NAHES.winter,
    boden: {
      flaeche: ['#c4d8f0', '#e2eefb', '#ffffff'],
      weg: '#d5e6f7',
      saum: '#ffffff',
      saumlicht: 'rgb(200 220 245 / 90%)',
      pappe: '#a98a72',
      saumart: 'tropfen',
      baender: ['#e4505a', '#57b95d'],
    },
  }),
  bueschel: maleZweige,
  brett: eisscholle,
  huegel: { farbe: '#eef5ff', weg: 'rgb(200 220 242 / 95%)' },
  klotz: klotzAus({ farbe: '#9fd4f0', kante: '#5a93b8', rundung: 8, muster: vereise }),
  deko: {
    tanne: {
      masse: { breite: 300, hoehe: 400 },
      male: (stift) => stelleTanne(stift, { x: 150, y: 396, hoehe: 380 }, VERSCHNEIT),
      wiegt: 0.012,
    },
    schneemannchen: { masse: { breite: 160, hoehe: 210 }, male: stelleSchneemann },
    laternchen: { masse: { breite: 120, hoehe: 200 }, male: stelleLaternchen, wiegt: 0.02 },
  },
  trampolin: 'tuch',
  aufwind: 0xff_ff_ff,
  wetter: { bild: 'bausch', farben: [0xff_ff_ff], groesse: 0.35, fall: 0.8, dichte: 0.6 },
  leben: [
    { bild: 'eule', art: 'zieht', hoehe: 260, weite: 2100, dauer: 29, mass: 0.5 },
    { bild: 'pinguin', art: 'springt', hoehe: 756, weite: 1500, dauer: 3.3, mass: 0.65 },
    { bild: 'pinguin', art: 'springt', hoehe: 756, weite: 2300, dauer: 4.1, mass: 0.5 },
  ],
};
