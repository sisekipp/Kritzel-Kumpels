import { keks } from '../bretter/leckeres.ts';
import { erzeugeZufall, zwischen } from '../../../kern/zufall.ts';
import { auge, klebe, kuppel, laechle, oval, punkt } from '../formen.ts';
import { haengeSonne, klebeWatte, spanneHimmel } from '../himmel.ts';
import { KACHELBREITE, kammhoehe, ueberDieNaht } from '../kachel.ts';
import { stelleHuegel } from '../landschaft.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import { schichte } from './ebenen.ts';
import { klotzAus } from './kloetze.ts';
import type { Weltbild } from './weltbild.ts';
import {
  STREUSEL,
  streue,
  stelleLolli,
  stelleZuckerstange,
  stelleMuffin,
  stelleLebkuchenhaus,
  maleBonbons,
} from './naschteile.ts';

const KUCHEN = { mitte: 332, hub: 28, wellen: 3, versatz: 0.9 } as const;

/** Zuckerwatte statt Wolken. */
function maleZuckerwatte(stift: Stift): void {
  ueberDieNaht(stift, (versetzt) => {
    for (const [x, y, farbe] of [
      [210, 120, '255 170 205'],
      [650, 200, '170 215 255'],
      [1040, 105, '255 190 220'],
    ] as const) {
      klebeWatte(versetzt, x, y, x);
      versetzt.save();
      versetzt.globalCompositeOperation = 'source-atop';
      versetzt.fillStyle = `rgb(${farbe} / 42%)`;
      versetzt.fillRect(x - 190, y - 100, 380, 200);
      versetzt.restore();
    }
  });
}

/** Eiskugeln am Horizont, davor ein Meer aus Sahne. */
function maleEisberge(stift: Stift, hoehe: number): void {
  const farben = ['#f7b9d0', '#f3e2b0', '#c0e8d0', '#c79a78', '#f7d0e0'];
  ueberDieNaht(stift, (versetzt) =>
    farben.forEach((farbe, i) => {
      const x = 130 + i * 272;
      klebe(versetzt, oval([x, 210 - (i % 2) * 40], 132, 124), farbe, 6);
      klebe(versetzt, oval([x - 20, 150 - (i % 2) * 40], 62, 20), 'rgb(255 255 255 / 40%)', 0);
    }),
  );
  const sahne = { mitte: 250, hub: 18, wellen: 8, versatz: 0 };
  stelleHuegel(stift, { welle: sahne, hoehe, farbe: '#fff3e4', saat: 94, kante: '#e6cfb6' });
}

function maleSuessesDorf(stift: Stift, hoehe: number): void {
  const auf = (x: number) => kammhoehe(x, KUCHEN) + 18;
  ueberDieNaht(stift, (versetzt) => {
    stelleLolli(versetzt, { x: 90, y: auf(90), gross: 280, farbe: '#e4505a' });
    stelleLebkuchenhaus(versetzt, 310, auf(310));
    stelleZuckerstange(versetzt, 510, auf(510), 230);
    stelleMuffin(versetzt, { x: 720, y: auf(720), gross: 1.05, farbe: '#f7a8c8' });
    stelleLolli(versetzt, { x: 900, y: auf(900), gross: 240, farbe: '#3d94d6' });
    stelleLebkuchenhaus(versetzt, 1090, auf(1090));
    stelleLolli(versetzt, { x: 1280, y: auf(1280), gross: 260, farbe: '#9a62c4' });
  });
  stelleHuegel(stift, { welle: KUCHEN, hoehe, farbe: '#c98a5a', saat: 95, kante: '#fff0d8' });
}

/** Waffelmuster mit Guss, der über die Kante läuft. */
function glasiere(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.strokeStyle = 'rgb(130 74 34 / 45%)';
  stift.lineWidth = 5;
  stift.beginPath();
  for (let weg = -hoehe; weg < breite + hoehe; weg += 34) {
    stift.moveTo(x + weg, y);
    stift.lineTo(x + weg + hoehe, y + hoehe);
    stift.moveTo(x + weg, y);
    stift.lineTo(x + weg - hoehe, y + hoehe);
  }
  stift.stroke();
  stift.fillStyle = '#f7a8c8';
  stift.fillRect(x, y, breite, 20);
  for (let i = 0; i < breite; i += 28) {
    const tief = zwischen(erzeugeZufall(i + 7), 10, 34);
    stift.beginPath();
    stift.roundRect(x + i + 2, y, 25, 14 + tief, 12);
    stift.fill();
  }
  streue(stift, { x: x + 8, y: y + 3, breite: breite - 16, hoehe: 12 }, Math.round(breite / 16));
}

export const NASCHLAND: Weltbild = {
  ebenen: schichte({
    himmel: (stift, hoehe) => {
      spanneHimmel(stift, hoehe, ['#f7a0c8', '#ffd0dc', '#fff3cf']);
      haengeSonne(stift, 300, 210);
    },
    wolken: maleZuckerwatte,
    ferne: maleEisberge,
    dorf: maleSuessesDorf,
    nah: (stift, hoehe) =>
      ueberDieNaht(stift, (versetzt) => {
        for (let x = 60; x < KACHELBREITE; x += 200) {
          const farbe = STREUSEL[(x / 20) % STREUSEL.length] ?? '#e4505a';
          klebe(versetzt, kuppel(x, hoehe + 4, 56, 62 + (x % 3) * 12), farbe, 5);
          punkt(versetzt, [x - 18, hoehe - 34], 8, 'rgb(255 255 255 / 55%)');
        }
      }),
    boden: {
      flaeche: ['#a8683a', '#c08048', '#d9a066'],
      weg: '#fbe6c4',
      saum: '#f7a8c8',
      saumlicht: 'rgb(255 240 248 / 80%)',
      pappe: '#e8c48a',
      saumart: 'tropfen',
      baender: ['#7fd0c0', '#e4505a'],
    },
  }),
  bueschel: maleBonbons,
  brett: keks,
  huegel: { farbe: '#c08048', weg: 'rgb(251 230 196 / 95%)' },
  klotz: klotzAus({ farbe: '#e0a868', kante: '#8a5a34', rundung: 10, muster: glasiere }),
  deko: {
    lolli: {
      masse: { breite: 230, hoehe: 390 },
      male: (stift) => stelleLolli(stift, { x: 115, y: 386, gross: 376, farbe: '#e4505a' }),
      wiegt: 0.025,
    },
    zuckerstange: {
      masse: { breite: 180, hoehe: 330 },
      male: (stift) => stelleZuckerstange(stift, 46, 328, 330),
      wiegt: 0.012,
    },
    muffin: {
      masse: { breite: 210, hoehe: 260 },
      male: (stift) => {
        stelleMuffin(stift, { x: 105, y: 254, gross: 1.2, farbe: '#b8e6d4' });
        auge(stift, 86, 208, 9);
        auge(stift, 122, 208, 9);
        laechle(stift, 105, 218, 12);
      },
    },
  },
  trampolin: 'tuch',
  grund: { art: 'wellen', farben: ['#6e4028', '#8a5434'], kante: '#c89468', tiefe: '#3c2016' },
  aufwind: 0xff_e0_a0,
  wetter: {
    bild: 'schnipsel',
    farben: [0xe4_50_5a, 0xff_d0_43, 0x3d_94_d6, 0xff_ff_ff, 0x57_b9_5d],
    groesse: 0.6,
    fall: 0.8,
    dichte: 0.4,
  },
  leben: [
    { bild: 'gummibaer', art: 'springt', hoehe: 752, weite: 1500, dauer: 3.1, mass: 0.6 },
    { bild: 'lebkuchen', art: 'springt', hoehe: 752, weite: 2100, dauer: 4.3, mass: 0.6 },
    { bild: 'heissluft', art: 'zieht', hoehe: 300, weite: 2200, dauer: 70, mass: 0.7 },
  ],
};
