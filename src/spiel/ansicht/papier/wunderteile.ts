import type { Streckenart } from '../../kern/bauteile/strecken.ts';
import { auge, block, eck, klebe, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

export const KUEKENBLATT = { breite: 78, hoehe: 78 } as const;
export const FLUEGELBLATT = { breite: 150, hoehe: 130 } as const;
export const TAFELBLATT = { breite: 180, hoehe: 180 } as const;
export const NESTBLATT = { breite: 270, hoehe: 110 } as const;

const TINTE = '#3a2f45';

/** Rundes gelbes Küken, das nach rechts schaut. */
export function maleKueken(stift: Stift): void {
  for (const x of [32, 46]) {
    strich(stift, ['#f08a24', 4], [x, 62], [x, 73], [x + 8, 73]);
  }
  klebe(stift, eck([12, 44], [2, 32], [20, 34]), '#ffc21f', 2);
  klebe(stift, oval([38, 46], 27, 21), '#ffd83d', 3);
  klebe(stift, oval([48, 27], 18, 17), '#ffe066', 3);
  klebe(stift, oval([30, 47], 14, 9, 0.35), '#ffc21f', 2);
  klebe(stift, eck([64, 22], [77, 28], [64, 34]), '#f08a24', 2);
  strich(stift, ['#ffb300', 3], [44, 12], [40, 4]);
  strich(stift, ['#ffb300', 3], [48, 11], [50, 3]);
  auge(stift, 53, 24, 5);
  punkt(stift, [46, 34], 4, 'rgb(255 120 90 / 45%)');
}

/** Rechter Flügel aus gefaltetem Papier; links unten steckt er am Rücken. */
export function maleFluegel(stift: Stift): void {
  for (const [spitze, farbe] of [
    [[118, 104], '#bfe0f5'],
    [[138, 72], '#d8eefb'],
    [[142, 22], '#ffffff'],
  ] as const) {
    klebe(stift, eck([8, 108], [36, 44], spitze, [60, 118]), farbe, 3);
  }
  strich(stift, ['rgb(90 130 170 / 55%)', 3], [16, 102], [118, 38]);
  strich(stift, ['rgb(90 130 170 / 45%)', 3], [18, 106], [112, 74]);
}

type Zeichen = (stift: Stift) => void;

const ZEICHEN: Readonly<Record<Streckenart | 'ende', readonly [farbe: string, male: Zeichen]>> = {
  sausen: [
    '#ff7a59',
    (stift) => {
      for (const x of [46, 80]) {
        klebe(
          stift,
          eck([x, 52], [x + 22, 52], [x + 54, 90], [x + 22, 128], [x, 128], [x + 30, 90]),
          '#ffffff',
          3,
        );
      }
    },
  ],
  fliegen: [
    '#5ab6ee',
    (stift) => {
      for (const seite of [-1, 1]) {
        const x = (weit: number) => 90 + seite * weit;
        klebe(
          stift,
          eck([x(6), 112], [x(16), 74], [x(58), 50], [x(50), 88], [x(36), 112]),
          '#ffffff',
          3,
        );
      }
      klebe(stift, oval([90, 98], 10, 24), '#ffe066', 3);
    },
  ],
  huepfen: [
    '#69c667',
    (stift) => {
      const windungen = [128, 114, 100, 86, 72].map((y, i) => [i % 2 === 0 ? 62 : 118, y] as const);
      strich(stift, ['#ffffff', 10], ...windungen);
      klebe(stift, block([54, 48], 72, 16, 7), '#ffe066', 3);
    },
  ],
  dunkel: [
    '#4a3f86',
    (stift) => {
      klebe(stift, oval([90, 90], 40, 40), '#ffe066', 3);
      stift.fillStyle = '#4a3f86';
      stift.beginPath();
      stift.arc(108, 78, 33, 0, 2 * Math.PI);
      stift.fill();
      punkt(stift, [122, 66], 5, '#ffffff');
      punkt(stift, [112, 98], 3.5, '#ffffff');
    },
  ],
  ende: [
    '#e9dfcd',
    (stift) => {
      for (let i = 0; i < 16; i += 1) {
        stift.fillStyle = (i + Math.floor(i / 4)) % 2 === 0 ? TINTE : '#ffffff';
        stift.fillRect(54 + (i % 4) * 18, 54 + Math.floor(i / 4) * 18, 18, 18);
      }
    },
  ],
};

/** Runde Tafel, die an einem Faden hängt und zeigt, was ab hier anders ist. */
export function maleTafel(stift: Stift, art: Streckenart | 'ende'): void {
  const [farbe, male] = ZEICHEN[art];
  klebe(stift, oval([90, 90], 80, 80), '#fffaf0', 5);
  klebe(stift, oval([90, 90], 68, 68), farbe, 2);
  male(stift);
}

/** Nest auf einem Brett: Hier warten die Plätze für die verlaufenen Küken. */
export function maleNest(stift: Stift): void {
  klebe(stift, block([8, 74], 254, 26, 10), '#a8703f', 4);
  for (let x = 20; x < 250; x += 15) {
    strich(stift, [x % 2 === 0 ? '#d9a860' : '#c08a45', 6], [x - 8, 84], [x + 14, 68]);
  }
}
