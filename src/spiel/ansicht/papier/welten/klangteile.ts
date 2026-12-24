import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const TOENE = ['#ff6f7d', '#ffa64a', '#ffd84d', '#6fd08a', '#5fb8f0', '#a88af0'] as const;
export const tonfarbe = (i: number) => TOENE[i % TOENE.length] ?? TOENE[0];

export function haengeNote(
  stift: Stift,
  [x, y]: readonly [number, number],
  farbe: string,
  doppelt: boolean,
): void {
  const koepfe = doppelt ? [0, 48] : [0];
  for (const weit of koepfe) {
    strich(stift, [farbe, 7], [x + weit + 14, y], [x + weit + 14, y - 66]);
    klebe(stift, oval([x + weit, y], 18, 13, -0.4), farbe, 2);
  }
  if (doppelt) {
    klebe(
      stift,
      eck([x + 11, y - 70], [x + 66, y - 78], [x + 66, y - 60], [x + 11, y - 52]),
      farbe,
      2,
    );
    return;
  }
  klebe(
    stift,
    eck([x + 12, y - 68], [x + 42, y - 44], [x + 36, y - 28], [x + 12, y - 48]),
    farbe,
    2,
  );
}

/** Gitarre, so groß wie ein Turm. */
export function stelleGitarre(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, block([-15, -330], 30, 210, 4), '#6a4430', 5);
  klebe(stift, eck([-26, -380], [26, -380], [19, -326], [-19, -326]), '#8a5a38', 4);
  for (const hoch of [-368, -346]) {
    punkt(stift, [-28, hoch], 6, '#ffd043');
    punkt(stift, [28, hoch], 6, '#ffd043');
  }
  klebe(stift, oval([0, -72], 84, 74), '#f0983c', 6);
  klebe(stift, oval([0, -158], 60, 52), '#f0983c', 5);
  punkt(stift, [0, -132], 30, '#ffd98a');
  punkt(stift, [0, -132], 24, '#4a2f28');
  klebe(stift, block([-32, -56], 64, 13, 4), '#6a4430', 2);
  for (const weit of [-9, -3, 3, 9]) {
    strich(stift, ['#fff6e0', 1.8], [weit, -366], [weit, -50]);
  }
  stift.restore();
}

/** Turm aus Lautsprechern mit Gesicht. */
export function stapleBoxen(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, block([-66, -140], 132, 144, 10), '#4a4a78', 6);
  klebe(stift, block([-52, -244], 104, 100, 10), '#5a5a90', 5);
  for (const [hoch, radius] of [
    [66, 48],
    [194, 34],
  ] as const) {
    punkt(stift, [0, -hoch], radius, '#ffd043');
    punkt(stift, [0, -hoch], radius * 0.84, '#2f2f58');
    punkt(stift, [0, -hoch], radius * 0.4, '#ff8fb0');
  }
  auge(stift, -14, -70, 9);
  auge(stift, 16, -70, 9);
  laechle(stift, 1, -58, 14);
  stift.restore();
}

/** Trompete, die nach oben schmettert. */
export function stelleTrompete(stift: Stift, x: number, y: number): void {
  strich(stift, ['#a86f14', 23], [x - 70, y - 30], [x + 34, y - 134]);
  strich(stift, ['#ffc53d', 16], [x - 70, y - 30], [x + 34, y - 134]);
  klebe(
    stift,
    eck([x + 22, y - 146], [x + 60, y - 214], [x + 118, y - 156], [x + 46, y - 120]),
    '#ffc53d',
    5,
  );
  klebe(stift, oval([x + 90, y - 186], 15, 42, 0.8), '#ffe08a', 2);
  for (let i = 0; i < 3; i += 1) {
    const [px, py] = [x - 38 + i * 24, y - 62 - i * 24];
    strich(stift, ['#a86f14', 9], [px, py], [px - 20, py - 20]);
    punkt(stift, [px - 23, py - 23], 7, '#fff6e0');
  }
  stift.strokeStyle = '#ffc53d';
  stift.lineWidth = 11;
  stift.beginPath();
  stift.arc(x - 8, y - 44, 32, -0.2 * Math.PI, 0.8 * Math.PI);
  stift.stroke();
}

/** Klaviertasten, die sich über den Horizont biegen. */
export function legeTasten(stift: Stift, bisX: number, oben: (x: number) => number): void {
  for (let i = 0; i * 68 < bisX; i += 1) {
    const x = i * 68;
    klebe(stift, block([x + 1, oben(x + 34)], 66, 230, 6), '#fffdf6', 4);
  }
  for (let i = 0; i * 68 < bisX; i += 1) {
    if (i % 5 !== 2 && i % 5 !== 4) {
      klebe(stift, block([i * 68 + 48, oben(i * 68 + 68) - 3], 40, 130, 5), '#3a3458', 4);
    }
  }
}

export function stelleTrommel(stift: Stift): void {
  klebe(stift, block([24, 62], 192, 128, 12), '#e4505a', 6);
  for (let i = 0; i < 5; i += 1) {
    const x = 26 + i * 38;
    strich(stift, ['#ffd043', 7], [x, 76], [x + 19, 180], [x + 38, 76]);
  }
  klebe(stift, oval([120, 184], 97, 17), '#ffd043', 2);
  klebe(stift, oval([120, 64], 98, 24), '#fffaf0', 5);
  strich(stift, ['#b8783f', 10], [62, 6], [116, 56]);
  strich(stift, ['#b8783f', 10], [184, 2], [134, 56]);
  punkt(stift, [118, 58], 10, '#d9a060');
  punkt(stift, [132, 58], 10, '#d9a060');
}

/** Notenlinien, auf denen bunte Noten sitzen. */
export function notiere(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let hoch = 14; hoch < hoehe; hoch += 70) {
    for (let linie = 0; linie < 5; linie += 1) {
      stift.fillStyle = 'rgb(70 60 120 / 45%)';
      stift.fillRect(x, y + hoch + linie * 10, breite, 2);
    }
    for (let i = 0; i * 62 < breite - 30; i += 1) {
      const kopf = y + hoch + 40 - ((i * 3 + hoch) % 4) * 10;
      const farbe = tonfarbe(i + Math.round(hoch / 70));
      strich(stift, [farbe, 4], [x + 33 + i * 62, kopf], [x + 33 + i * 62, kopf - 30]);
      klebe(stift, oval([x + 26 + i * 62, kopf], 9, 7, -0.4), farbe, 1);
    }
  }
}

export const buehnenrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    stapleBoxen(stift, x, y + 4, 0.46);
    return;
  }
  if (nummer % 3 === 1) {
    strich(stift, ['#5a5a80', 6], [x, y], [x, y - 76]);
    klebe(stift, oval([x, y - 94], 17, 21), '#8a8ab0', 3);
    strich(stift, ['#5a5a80', 7], [x - 26, y], [x + 26, y]);
    return;
  }
  for (let i = 0; i < 6; i += 1) {
    const hoch = 88 - i * 9;
    klebe(stift, block([x - 60 + i * 20, y - hoch], 17, hoch, 4), tonfarbe(i), 3);
  }
};

export function maleKlangbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  if (nummer === 0) {
    haengeNote(stift, [breite / 2 - 24, hoehe - 26], '#e4507a', true);
    return;
  }
  klebe(stift, kuppel(breite / 2, hoehe, 72, 76), '#ffd043', 5);
  strich(stift, ['#a86f14', 6], [breite / 2 - 70, hoehe - 16], [breite / 2 + 70, hoehe - 16]);
  punkt(stift, [breite / 2, hoehe - 84], 12, '#a86f14');
}
