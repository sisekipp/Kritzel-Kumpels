import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const GELB = '#ffc02e';
const STAHL = '#5a6580';

/** Gitterträger zwischen zwei Punkten. */
function spanneTraeger(stift: Stift, von: readonly [number, number], lang: number): void {
  const [x, y] = von;
  strich(stift, ['#c8841c', 6], [x, y], [x + lang, y]);
  strich(stift, ['#c8841c', 6], [x, y + 18], [x + lang, y + 18]);
  for (let i = 0; i * 24 < lang - 12; i += 1) {
    const links = x + i * 24;
    strich(stift, [GELB, 5], [links, y + 18], [links + 12, y], [links + 24, y + 18]);
  }
}

/** Turmdrehkran; am Haken schaukelt ein Klavier. */
export function stelleKran(stift: Stift): void {
  klebe(stift, block([-44, -18], 88, 20, 3), '#9a9aa8', 4);
  for (const x of [-15, 15]) {
    strich(stift, ['#c8841c', 7], [x, -14], [x, -290]);
  }
  for (let y = -20; y > -280; y -= 30) {
    strich(stift, [GELB, 5], [-15, y], [15, y - 15], [-15, y - 30]);
  }
  spanneTraeger(stift, [-84, -304], 252);
  klebe(stift, block([-88, -288], 42, 38, 3), '#9a9aa8', 4);
  klebe(stift, eck([-16, -304], [0, -346], [16, -304]), GELB, 3);
  strich(stift, [STAHL, 3], [-80, -304], [0, -342], [160, -304]);
  klebe(stift, block([-20, -284], 42, 40, 5), '#e4505a', 4);
  klebe(stift, block([-12, -277], 28, 18, 3), '#c8ecf8');
  strich(stift, [STAHL, 3], [128, -284], [128, -216]);
  strich(stift, [STAHL, 3], [98, -190], [128, -218], [158, -190]);
  klebe(stift, eck([92, -190], [148, -190], [166, -164], [166, -136], [92, -136]), '#6d4a5e', 4);
  klebe(stift, block([98, -164], 66, 9, 1), '#fffaf0', 1);
  auge(stift, 118, -178, 5);
  auge(stift, 136, -178, 5);
}

/** Bagger mit Gesicht; in der Schaufel sprießt eine Blume. */
export function stelleBagger(stift: Stift): void {
  klebe(stift, block([-92, -44], 150, 42, 21), '#4a4a58', 5);
  for (const x of [-68, -34, 0, 34]) {
    punkt(stift, [x, -23], 12, '#9aa0b0');
  }
  strich(stift, ['#d9951c', 20], [34, -96], [84, -166], [124, -96]);
  strich(stift, [GELB, 12], [34, -96], [84, -166], [124, -96]);
  punkt(stift, [84, -166], 9, STAHL);
  strich(stift, ['#4f9a48', 5], [128, -68], [130, -106]);
  for (const [x, y] of [
    [122, -108],
    [138, -108],
    [130, -118],
    [130, -100],
  ] as const) {
    punkt(stift, [x, y], 7, '#ff8aa8');
  }
  punkt(stift, [130, -109], 5, '#ffe27a');
  klebe(stift, eck([98, -84], [152, -78], [142, -36], [108, -40]), STAHL, 4);
  klebe(stift, block([-88, -104], 128, 60, 10), GELB, 6);
  klebe(stift, block([-60, -164], 74, 66, 8), GELB, 5);
  klebe(stift, block([-50, -154], 54, 38, 5), '#c8ecf8', 2);
  auge(stift, 2, -80, 9);
  auge(stift, 25, -80, 9);
  laechle(stift, 14, -68, 10);
}

/** Leitkegel, der ein bisschen schielt. */
export function stellePylon(stift: Stift): void {
  klebe(stift, block([-42, -14], 84, 16, 5), '#d9541c', 4);
  klebe(stift, eck([-30, -12], [-9, -112], [9, -112], [30, -12]), '#ff7a2c', 5);
  klebe(stift, eck([-24, -40], [-18, -66], [18, -66], [24, -40]), '#fffaf0', 0);
  klebe(stift, eck([-14, -86], [-11, -102], [11, -102], [14, -86]), '#fffaf0', 0);
  auge(stift, -8, -54, 6);
  auge(stift, 9, -54, 6);
}

/** Warnstreifen quer über Kisten aus Stahl. */
export function warnstreifen(
  stift: Stift,
  r: { x: number; y: number; breite: number; hoehe: number },
): void {
  stift.fillStyle = '#4a4a58';
  for (let i = -1; i * 44 < r.breite; i += 1) {
    stift.beginPath();
    stift.moveTo(r.x + i * 44 + 20, r.y);
    stift.lineTo(r.x + i * 44 + 42, r.y);
    stift.lineTo(r.x + i * 44 + 22, r.y + 24);
    stift.lineTo(r.x + i * 44, r.y + 24);
    stift.fill();
  }
  strich(
    stift,
    ['rgb(90 60 30 / 45%)', 7],
    [r.x + 10, r.y + 34],
    [r.x + r.breite - 10, r.y + r.hoehe - 10],
  );
  strich(
    stift,
    ['rgb(90 60 30 / 45%)', 7],
    [r.x + r.breite - 10, r.y + 34],
    [r.x + 10, r.y + r.hoehe - 10],
  );
}

export const baustellenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    for (const weit of [-46, 46]) {
      klebe(stift, block([x + weit - 5, y - 62], 10, 66, 2), '#a87848', 2);
    }
    klebe(stift, block([x - 66, y - 74], 132, 24, 3), '#fffaf0', 3);
    for (const weit of [-48, -8, 32]) {
      klebe(
        stift,
        eck(
          [x + weit, y - 74],
          [x + weit + 18, y - 74],
          [x + weit + 6, y - 50],
          [x + weit - 12, y - 50],
        ),
        '#e4505a',
        0,
      );
    }
    return;
  }
  if (nummer % 3 === 1) {
    klebe(stift, kuppel(x, y + 4, 74, 48), '#e0b070', 4);
    strich(stift, ['#8a5a34', 7], [x + 14, y - 34], [x + 40, y - 96]);
    klebe(stift, block([x + 30, y - 108], 24, 12, 4), '#e4505a', 2);
    return;
  }
  for (const [weit, hoch] of [
    [-28, 0],
    [28, 0],
    [0, 40],
  ] as const) {
    klebe(stift, oval([x + weit, y - 20 - hoch], 27, 25), '#8a9ab8', 3);
    punkt(stift, [x + weit, y - 20 - hoch], 15, '#4a5570');
  }
};

/** Sandhaufen mit Eimerchen oder ein vergessener Helm im Gras. */
export function maleBaubueschel(stift: Stift, { breite, hoehe }: Groesse, nummer: number): void {
  const mitte = breite / 2;
  if (nummer === 0) {
    klebe(stift, kuppel(mitte, hoehe, 38, 30), GELB, 4);
    klebe(stift, block([mitte - 46, hoehe - 9], 92, 9, 4), '#e89a1c', 2);
    strich(stift, ['#e89a1c', 7], [mitte, hoehe - 32], [mitte, hoehe - 10]);
    return;
  }
  klebe(stift, kuppel(mitte, hoehe, Math.min(52, mitte - 4), 34), '#ecc083', 4);
  klebe(
    stift,
    eck(
      [mitte - 16, hoehe - 52],
      [mitte + 16, hoehe - 52],
      [mitte + 11, hoehe - 24],
      [mitte - 11, hoehe - 24],
    ),
    '#3fa8d8',
    3,
  );
}

/** Spitze Nägel, die jemand verstreut hat. */
export function streueNaegel(stift: Stift, breite: number, hoehe: number): void {
  stift.translate(RAND, RAND);
  klebe(stift, block([2, hoehe - 14], breite - 4, 14, 3), '#b8824c', 2);
  const anzahl = Math.max(2, Math.round(breite / 26));
  for (let i = 0; i < anzahl; i += 1) {
    const x = ((i + 0.5) / anzahl) * breite;
    const oben = i % 2 === 0 ? 0 : hoehe * 0.2;
    klebe(
      stift,
      eck([x - 5, hoehe - 12], [x, oben], [x + 5, hoehe - 12]),
      i % 2 === 0 ? '#e8edf5' : '#b4bfd2',
      2,
    );
  }
}
