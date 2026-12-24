import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { KACHELBREITE, ueberDieNaht } from '../kachel.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Ebene } from './weltbild.ts';

type Maler = Ebene['male'];
export type Kleinteil = (stift: Stift, x: number, y: number, nummer: number) => void;

/** Reiht Kleinkram in unregelmäßigen Abständen dicht hinter der Bühne auf. */
export const reiheAuf =
  (anzahl: number, teil: Kleinteil): Maler =>
  (stift, hoehe) =>
    ueberDieNaht(stift, (versetzt) => {
      for (let i = 0; i < anzahl; i += 1) {
        const luecke = KACHELBREITE / anzahl;
        teil(versetzt, luecke * (i + 0.5) + ((i * 47) % 37) - 18, hoehe, i);
      }
    });

const BLUETEN = ['#ef6f7b', '#ffd043', '#c79be0', '#fffaf0'] as const;

const wiesenblumen: Kleinteil = (stift, x, y, nummer) => {
  klebe(stift, kuppel(x, y + 4, 62, 44 + (nummer % 3) * 10), '#5fae4c', 4);
  for (const [weit, hoch] of [
    [-34, 74],
    [2, 96],
    [36, 68],
  ] as const) {
    const [kopfX, kopfY] = [x + weit, y - hoch + (nummer % 2) * 12];
    strich(stift, ['#3f8f3f', 6], [x + weit * 0.6, y], [kopfX, kopfY]);
    for (let blatt = 0; blatt < 5; blatt += 1) {
      const winkel = (blatt / 5) * 2 * Math.PI;
      const ort = [kopfX + Math.cos(winkel) * 9, kopfY + Math.sin(winkel) * 9] as const;
      punkt(stift, ort, 8, BLUETEN[nummer % BLUETEN.length] ?? '#fffaf0');
    }
    punkt(stift, [kopfX, kopfY], 6, '#f59b32');
  }
};

const strandgras: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 2) {
    // Eimer mit Schaufel
    strich(stift, ['#3d94d6', 7], [x + 22, y - 10], [x + 44, y - 86]);
    klebe(stift, eck([x - 32, y - 62], [x + 32, y - 62], [x + 24, y], [x - 24, y]), '#e4505a', 4);
    strich(stift, ['#ffd043', 8], [x - 28, y - 40], [x + 28, y - 40]);
    return;
  }
  klebe(stift, kuppel(x, y + 4, 78, 34), '#eccb86', 4);
  for (let i = 0; i < 7; i += 1) {
    const weit = (i - 3) * 9;
    const farbe = i % 2 === 0 ? '#9db85a' : '#c3cf73';
    strich(stift, [farbe, 7], [x + weit, y], [x + weit * 2.4, y - 78 - ((i * 23) % 40)]);
  }
};

const strassenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    klebe(stift, block([x - 15, y - 66], 30, 70, 6), '#e4505a', 4);
    klebe(stift, kuppel(x, y - 62, 17, 20), '#e4505a', 3);
    klebe(stift, block([x - 25, y - 46], 50, 14, 5), '#ffd043', 2);
    return;
  }
  klebe(stift, block([x - 58, y - 34], 116, 38, 4), '#a87d6a', 4);
  for (let i = 0; i < 5; i += 1) {
    const kopf = [x - 44 + i * 22, y - 48 - (i % 2) * 12] as const;
    klebe(stift, oval(kopf, 17, 15), '#57a15d', 2);
    punkt(stift, kopf, 6, BLUETEN[(i + nummer) % BLUETEN.length] ?? '#fffaf0');
  }
};

const schneewehe: Kleinteil = (stift, x, y, nummer) => {
  klebe(stift, kuppel(x, y + 4, 92, 42 + (nummer % 3) * 12), '#f3f8ff', 4);
  if (nummer % 2 === 0) {
    for (let lage = 0; lage < 3; lage += 1) {
      const [halb, unten] = [34 - lage * 8, y - 34 - lage * 22];
      const farbe = lage === 2 ? '#fdfdff' : '#7fb8b0';
      klebe(stift, eck([x - halb, unten], [x, unten - 38], [x + halb, unten]), farbe, 3);
    }
    return;
  }
  klebe(stift, oval([x + 34, y - 44], 17, 17), '#ffffff', 3);
  klebe(stift, oval([x + 8, y - 50], 20, 20), '#ffffff', 3);
};

const burggraben: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 2 === 0) {
    klebe(stift, block([x - 28, y - 78], 56, 82, 24), '#8a86a4', 5);
    strich(stift, ['#5d5878', 5], [x, y - 62], [x, y - 30]);
    strich(stift, ['#5d5878', 5], [x - 13, y - 50], [x + 13, y - 50]);
    return;
  }
  for (let i = 0; i < 4; i += 1) {
    const links = x - 52 + i * 28;
    klebe(stift, eck([links, y - 70], [links + 7, y - 90], [links + 14, y - 70]), '#3f3a58', 2);
    klebe(stift, block([links, y - 72], 14, 78, 2), '#4a4468', 3);
  }
  strich(stift, ['#4a4468', 8], [x - 58, y - 46], [x + 58, y - 46]);
  punkt(stift, [x + 20, y - 98], 10, '#ffb03a');
};

const mondgestein: Kleinteil = (stift, x, y, nummer) => {
  klebe(stift, kuppel(x, y + 4, 70, 34 + (nummer % 3) * 14), '#6a6592', 4);
  const farbe = ['#7fe0d4', '#e69af0', '#ffd98a'][nummer % 3] ?? '#7fe0d4';
  for (const [weit, hoch] of [
    [-24, 70],
    [2, 98],
    [26, 62],
  ] as const) {
    const spitze = eck(
      [x + weit - 11, y - 12],
      [x + weit - 9, y - hoch * 0.6],
      [x + weit, y - hoch],
      [x + weit + 10, y - hoch * 0.55],
      [x + weit + 11, y - 12],
    );
    klebe(stift, spitze, farbe, 3);
  }
};

export const NAHES = {
  wiese: reiheAuf(7, wiesenblumen),
  strand: reiheAuf(6, strandgras),
  stadt: reiheAuf(6, strassenrand),
  winter: reiheAuf(6, schneewehe),
  burg: reiheAuf(6, burggraben),
  weltraum: reiheAuf(6, mondgestein),
} as const;
