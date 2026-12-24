import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';
import { festfarbe } from './weihnachtsteile.ts';

/** Zuckerstange mit Schleife. */
function steckeZuckerstange(stift: Stift, x: number, y: number, hoehe: number): void {
  strich(
    stift,
    ['#c8b8c8', 17],
    [x + 2, y + 2],
    [x + 2, y - hoehe],
    [x + 14, y - hoehe - 14],
    [x + 28, y - hoehe],
  );
  strich(
    stift,
    ['#ffffff', 15],
    [x, y],
    [x, y - hoehe],
    [x + 12, y - hoehe - 14],
    [x + 26, y - hoehe],
  );
  for (let i = 0; i * 20 < hoehe - 6; i += 1) {
    strich(stift, ['#e4404c', 7], [x - 7, y - 6 - i * 20], [x + 7, y - 15 - i * 20]);
  }
}

export const weihnachtsrand: Kleinteil = (stift, x, y, nummer) => {
  klebe(stift, kuppel(x, y + 4, 88, 34 + (nummer % 3) * 6), '#ffffff', 4);
  if (nummer % 3 === 0) {
    steckeZuckerstange(stift, x - 24, y - 16, 62);
    steckeZuckerstange(stift, x + 24, y - 16, 44);
    return;
  }
  if (nummer % 3 === 1) {
    klebe(stift, block([x - 30, y - 78], 60, 52, 4), festfarbe(nummer), 4);
    strich(stift, ['#fff6dc', 8], [x, y - 78], [x, y - 26]);
    klebe(stift, oval([x - 12, y - 84], 12, 8, 0.4), '#fff6dc', 2);
    klebe(stift, oval([x + 12, y - 84], 12, 8, -0.4), '#fff6dc', 2);
    return;
  }
  // Laterne im Schnee
  strich(stift, ['#4a5478', 7], [x, y - 20], [x, y - 60]);
  klebe(stift, block([x - 17, y - 96], 34, 38, 5), '#ffe88a', 3);
  klebe(stift, eck([x - 24, y - 94], [x, y - 116], [x + 24, y - 94]), '#4a5478', 3);
};

export function maleSchneebueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    steckeZuckerstange(stift, mitte - 12, hoehe, Math.min(56, hoehe * 0.6));
  } else {
    for (const [weit, hoch] of [
      [-20, 40],
      [0, 58],
      [20, 44],
    ] as const) {
      klebe(
        stift,
        eck([mitte + weit - 18, hoehe], [mitte + weit, hoehe - hoch], [mitte + weit + 18, hoehe]),
        '#48ac74',
        3,
      );
      punkt(stift, [mitte + weit, hoehe - hoch], 5, '#ffffff');
    }
  }
  klebe(stift, kuppel(mitte, hoehe, Math.min(46, mitte - 4), 15), '#ffffff', 2);
}

/** Schleife und Papiermuster: Die Kisten sind riesige Geschenke. */
export function packeEin(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let reihe = 0; reihe * 38 < hoehe; reihe += 1) {
    for (let i = 0; i * 44 < breite; i += 1) {
      punkt(
        stift,
        [x + 20 + i * 44 + (reihe % 2) * 22, y + 22 + reihe * 38],
        6,
        'rgb(255 255 255 / 60%)',
      );
    }
  }
  stift.fillStyle = '#ffd84c';
  stift.fillRect(x + breite / 2 - 13, y, 26, hoehe);
  stift.fillRect(x, y + Math.min(hoehe * 0.42, 70), breite, 22);
  stift.fillStyle = '#ffffff';
  for (let i = 0; i <= breite; i += 30) {
    stift.beginPath();
    stift.ellipse(x + i, y + 2, 19, 11 + ((i * 7) % 9), 0, 0, 2 * Math.PI);
    stift.fill();
  }
}

/** Eiszapfen, die nach oben wachsen. */
export function spitzeZapfen(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  klebe(stift, block([2, hoehe - 15], breite - 4, 15, 6), '#28508c', 2);
  const anzahl = Math.max(2, Math.round(breite / 26));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const oben = (i % 2) * hoehe * 0.24;
    klebe(
      stift,
      eck([x - 12, hoehe - 12], [x, oben], [x + 12, hoehe - 12]),
      i % 2 === 0 ? '#2f7fd8' : '#4a9cf0',
      3,
    );
    strich(stift, ['#ffffff', 3], [x - 4, hoehe - 18], [x - 1, oben + 14]);
  }
}
