import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { kleiner } from '../inselbau.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const HEFTE = ['#ff8a5a', '#5ac8c0', '#ffd24a', '#b08af0', '#ff7aa8'] as const;
const heftfarbe = (i: number) => HEFTE[i % HEFTE.length] ?? HEFTE[0];

/** Zottiges Monster mit beliebig vielen Augen; der Fuß steht auf (0, 0). */
export function maleMonster(stift: Stift, farbe: string, augen: number): void {
  for (const seite of [-1, 1]) {
    klebe(stift, eck([seite * 20, -112], [seite * 38, -146], [seite * 44, -100]), '#fff0c8', 2);
    klebe(stift, oval([seite * 24, -6], 18, 10), farbe, 2);
  }
  const fell = Array.from({ length: 40 }, (_, i) => {
    const winkel = (i / 40) * 2 * Math.PI;
    const weit = i % 2 === 0 ? 1 : 0.88;
    return [Math.cos(winkel) * 58 * weit, -66 + Math.sin(winkel) * 64 * weit] as const;
  });
  klebe(stift, eck(...fell), farbe, 4);
  for (let i = 0; i < augen; i += 1) {
    auge(stift, (i - (augen - 1) / 2) * 27, -84 + (i % 2) * 8, 11);
  }
  klebe(stift, oval([0, -47], 28, 13), '#4a2a58', 0);
  klebe(stift, eck([-18, -57], [-8, -57], [-13, -46]), '#ffffff', 0);
  klebe(stift, eck([8, -57], [18, -57], [13, -46]), '#ffffff', 0);
}

/** Alle folgenden Teile stehen ebenfalls auf (0, 0). */
export function maleTafel(stift: Stift): void {
  strich(stift, ['#8a5a34', 12], [-96, -60], [-116, 0]);
  strich(stift, ['#8a5a34', 12], [96, -60], [116, 0]);
  klebe(stift, block([-140, -226], 280, 174, 6), '#b87c48', 6);
  klebe(stift, block([-126, -212], 252, 146, 3), '#2f6a54', 0);
  stift.fillStyle = '#f4fff4';
  stift.font = "800 42px ui-rounded, 'Arial Rounded MT Bold', system-ui, sans-serif";
  stift.fillText('1 + 1 = 3', -106, -156);
  // Jemand hat die Lehrerin gemalt
  strich(stift, ['#ffe066', 5], [-70, -80], [-70, -112]);
  punkt(stift, [-70, -124], 14, '#ffe066');
  punkt(stift, [-75, -126], 3, '#2f6a54');
  punkt(stift, [-64, -126], 3, '#2f6a54');
  strich(stift, ['#ff9ab8', 5], [10, -90], [30, -128], [50, -90], [10, -90]);
  strich(stift, ['#8ad8ff', 5], [76, -84], [76, -120], [106, -120], [106, -84], [76, -84]);
  klebe(stift, block([-60, -62], 120, 12, 4), '#d8a068', 3);
  klebe(stift, block([-40, -72], 34, 10, 2), '#ffffff', 1);
}

export function maleGlobus(stift: Stift): void {
  klebe(stift, eck([-14, -60], [14, -60], [58, 0], [-58, 0]), '#a8683c', 5);
  stift.strokeStyle = '#d8a03c';
  stift.lineWidth = 12;
  stift.beginPath();
  stift.arc(0, -140, 92, -1.1, 2);
  stift.stroke();
  klebe(stift, oval([0, -140], 80, 80), '#6ac0f0', 5);
  // Lauter Monsterkontinente
  klebe(stift, oval([-34, -168], 32, 22, 0.4), '#a8e05a', 2);
  klebe(stift, oval([36, -112], 30, 24, -0.4), '#ff9a6a', 2);
  klebe(stift, oval([34, -190], 20, 11, 0.3), '#c89af0', 2);
  klebe(stift, oval([-36, -98], 20, 12, 0.6), '#ffd24a', 2);
  auge(stift, -18, -146, 13);
  auge(stift, 22, -146, 13);
  laechle(stift, 2, -126, 16);
}

export function maleSchulbank(stift: Stift): void {
  kleiner(0.9, (s) => maleMonster(s, '#ff8ac0', 3))(stift, -10, -40);
  klebe(stift, block([-104, -92], 208, 20, 6), '#d89a58', 5);
  klebe(stift, block([-92, -74], 184, 26, 2), '#b87840', 2);
  for (const x of [-84, 72]) {
    klebe(stift, block([x, -50], 14, 50, 3), '#7a5a8c', 3);
  }
  klebe(stift, block([-84, -104], 56, 13, 2), heftfarbe(1), 2);
  klebe(stift, oval([74, -108], 15, 16), '#e8453c', 3);
  strich(stift, ['#5a8a3a', 4], [74, -122], [80, -132]);
  punkt(stift, [84, -110], 6, '#fff6d8');
}

/** Schulhaus mit schiefem Turm; aus jedem Fenster schaut jemand. */
export function maleSchulhaus(stift: Stift): void {
  klebe(stift, block([-160, -160], 320, 164, 4), '#c08ae0', 6);
  klebe(stift, eck([-180, -158], [-120, -218], [120, -218], [180, -158]), '#5a4a9c', 6);
  klebe(stift, block([-44, -258], 88, 104, 4), '#d8a8f0', 5);
  klebe(stift, eck([-60, -256], [14, -326], [60, -256]), '#ff8a5a', 5);
  klebe(stift, oval([0, -214], 27, 27), '#fffaf0', 4);
  strich(stift, ['#4a2a58', 5], [0, -232], [0, -214], [14, -206]);
  for (const [i, x] of [-116, -66, 66, 116].entries()) {
    klebe(stift, block([x - 20, -124], 40, 48, 18), '#fff0a0', 3);
    punkt(stift, [x, -88], 15, heftfarbe(i));
    auge(stift, x + 1, -94, 8);
  }
  // Die Tür ist ein großes Maul
  klebe(stift, kuppel(0, 0, 42, 92), '#4a2a58', 4);
  for (const x of [-26, -8, 10, 28]) {
    klebe(
      stift,
      eck([x - 8, -72 + Math.abs(x) * 0.5], [x + 8, -72 + Math.abs(x) * 0.5], [x, -46]),
      '#fffaf0',
      0,
    );
  }
}

/** Stapel dicker Bücher mit Rücken und Lesezeichen. */
export function stapleBuecher(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let lage = 0; lage * 46 < hoehe; lage += 1) {
    const oben = y + lage * 46;
    stift.fillStyle = heftfarbe(lage + Math.round(breite / 20));
    stift.fillRect(x, oben, breite, 46);
    stift.fillStyle = '#fff8e4';
    stift.fillRect(x + (lage % 2 === 0 ? 26 : 0), oben + 8, breite - 26, 30);
    stift.fillStyle = 'rgb(120 90 120 / 35%)';
    for (const tief of [15, 22, 29]) {
      stift.fillRect(x + (lage % 2 === 0 ? 26 : 0), oben + tief, breite - 26, 2);
    }
    stift.fillStyle = 'rgb(60 30 70 / 45%)';
    stift.fillRect(x, oben + 43, breite, 3);
  }
}

/** Gespitzte Bleistifte, die nach oben zeigen. */
export function spitzeStifte(stift: Stift, breite: number, hoehe: number): void {
  const anzahl = Math.max(2, Math.round(breite / 26));
  const unten = RAND + hoehe;
  for (let i = 0; i < anzahl; i += 1) {
    const x = RAND + ((i + 0.5) / anzahl) * breite;
    const kragen = unten - hoehe * 0.42;
    klebe(stift, block([x - 9, kragen], 18, unten - kragen, 1), heftfarbe(i), 1);
    klebe(stift, eck([x - 10, kragen + 1], [x, RAND], [x + 10, kragen + 1]), '#ffe4bc', 1);
    klebe(stift, eck([x - 4, RAND + 9], [x, RAND], [x + 4, RAND + 9]), '#3a2f45', 0);
  }
}

export const pausenhof: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    for (const [i, breit] of [90, 74, 82].entries()) {
      klebe(stift, block([x - breit / 2, y - 24 - i * 24], breit, 24, 4), heftfarbe(i + nummer), 3);
    }
    klebe(stift, oval([x, y - 86], 15, 15), '#e8453c', 3);
  } else if (nummer % 3 === 1) {
    kleiner(0.68, (s) => maleMonster(s, heftfarbe(nummer), 1 + (nummer % 3)))(stift, x, y);
  } else {
    kleiner(0.5, maleGlobus)(stift, x, y);
  }
};

export function maleSchulbueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  kleiner(0.8, (s) => maleMonster(s, nummer === 0 ? '#5ac8c0' : '#ff8a5a', nummer === 0 ? 3 : 1))(
    stift,
    breite / 2,
    hoehe,
  );
}
