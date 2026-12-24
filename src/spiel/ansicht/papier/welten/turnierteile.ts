import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Rahmen } from '../papier.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Schloss in der Ferne mit vielen spitzen Dächern. */
export function maleSchloss(stift: Stift): void {
  for (const [x, hoch, dach] of [
    [-104, 118, '#7890c8'],
    [100, 126, '#7890c8'],
    [-48, 172, '#d88a9c'],
    [48, 184, '#d88a9c'],
    [0, 214, '#7890c8'],
  ] as const) {
    klebe(stift, block([x - 22, -hoch], 44, hoch, 2), '#e4dcec', 4);
    klebe(stift, eck([x - 29, -hoch + 2], [x, -hoch - 56], [x + 29, -hoch + 2]), dach, 3);
    klebe(stift, block([x - 6, -hoch + 24], 12, 22, 6), '#8a7aa8', 0);
  }
  klebe(stift, block([-126, -84], 252, 84, 3), '#efe8f4', 4);
  for (let x = -122; x < 120; x += 32) {
    klebe(stift, block([x, -98], 18, 18, 2), '#efe8f4', 2);
  }
  klebe(stift, block([-24, -56], 48, 56, 22), '#8a7aa8', 2);
}

/** Gestreiftes Ritterzelt. */
export function maleRitterzelt(farbe: string): (stift: Stift) => void {
  return (stift) => {
    klebe(stift, block([-78, -112], 156, 112, 3), '#fff6e4', 5);
    for (const x of [-78, -26, 26]) {
      klebe(stift, block([x, -112], 26, 112, 1), farbe, 0);
    }
    for (let x = -84; x <= 84; x += 28) {
      klebe(stift, oval([x, -106], 14, 13), x % 56 === 0 ? '#ffd043' : '#fff6e4', 2);
    }
    klebe(stift, eck([-100, -106], [0, -196], [100, -106]), farbe, 5);
    klebe(stift, eck([-22, 0], [0, -82], [22, 0]), '#5a4a6a', 1);
    strich(stift, ['#8a5a34', 6], [0, -192], [0, -236]);
    klebe(stift, eck([0, -236], [40, -224], [0, -210]), '#ffd043', 2);
  };
}

function maleSteckenpferd(stift: Stift): void {
  strich(stift, ['#8a5a34', 9], [-62, -14], [64, -104]);
  klebe(
    stift,
    eck([44, -88], [52, -150], [86, -156], [112, -126], [102, -112], [76, -116], [70, -82]),
    '#f0b060',
    4,
  );
  for (const [x, y] of [
    [52, -146],
    [44, -128],
    [40, -108],
  ] as const) {
    klebe(stift, oval([x, y], 12, 9, 0.5), '#a8582c', 1);
  }
  auge(stift, 80, -138, 7);
  laechle(stift, 100, -124, 6);
}

/** Ritter auf dem Steckenpferd, die Lanze ist ein Pinsel. */
export function maleSteckenritter(stift: Stift): void {
  maleSteckenpferd(stift);
  for (const x of [-22, 6]) {
    klebe(stift, block([x, -52], 17, 52, 5), '#a8b4c8', 3);
    klebe(stift, block([x - 2, -11], 26, 11, 5), '#7a88a0', 2);
  }
  klebe(stift, block([-32, -118], 64, 72, 16), '#c8d4e2', 4);
  klebe(stift, eck([-32, -72], [32, -72], [40, -38], [-40, -38]), '#4f8fd8', 3);
  klebe(stift, eck([-4, -168], [-44, -200], [-14, -204], [8, -170]), '#e4505a', 3);
  klebe(stift, kuppel(0, -122, 32, 52), '#b8c4d4', 4);
  klebe(stift, block([-32, -134], 64, 16, 5), '#d8e2ee', 3);
  strich(stift, ['#3a3448', 10], [-14, -146], [24, -146]);
  punkt(stift, [2, -146], 4, '#ffffff');
  punkt(stift, [18, -146], 4, '#ffffff');
  strich(stift, ['#a8683c', 9], [-30, -66], [120, -86]);
  klebe(stift, eck([118, -96], [150, -96], [164, -90], [150, -82], [118, -76]), '#e4505a', 2);
}

/** Drache, der sich als Baum verkleidet hat. */
export function maleTarndrache(stift: Stift): void {
  klebe(stift, eck([8, -22], [92, -8], [124, -46], [104, 0], [8, 0]), '#8ad07a', 3);
  strich(stift, ['#8a5a34', 26], [0, 0], [0, -118]);
  for (const x of [-34, 36]) {
    klebe(stift, kuppel(x, -246, 9, 30), '#ffe0a0', 2);
  }
  for (const [x, y, radius] of [
    [-52, -158, 52],
    [52, -156, 52],
    [0, -212, 60],
    [0, -146, 52],
  ] as const) {
    klebe(stift, oval([x, y], radius, radius * 0.86), x === 0 ? '#7cc25e' : '#5fa850', 4);
  }
  klebe(stift, oval([14, -134], 38, 22), '#a4dc8c', 3);
  punkt(stift, [34, -142], 4, '#3a5a3c');
  punkt(stift, [44, -138], 4, '#3a5a3c');
  auge(stift, -10, -172, 12);
  auge(stift, 24, -172, 12);
  strich(stift, ['#3a5a3c', 3], [-10, -128], [18, -124], [44, -129]);
  klebe(stift, eck([4, -126], [13, -126], [8, -114]), '#ffffff', 0);
}

/** Helle Burgmauer mit Moos in den Fugen. */
export function mauereBurg(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  for (let reihe = 0; reihe * 38 < hoehe; reihe += 1) {
    for (let stein = -1; stein * 70 < breite; stein += 1) {
      const links = x + stein * 70 + (reihe % 2) * 35;
      const oben = y + reihe * 38;
      stift.fillStyle = ['#cfc6d8', '#bdb3c8', '#dcd4e4'][(stein + reihe * 2 + 3) % 3] ?? '#cfc6d8';
      stift.fillRect(links + 3, oben + 3, 64, 32);
      stift.fillStyle = 'rgb(255 255 255 / 40%)';
      stift.fillRect(links + 3, oben + 3, 64, 5);
      if ((stein * 5 + reihe * 3) % 4 === 0) {
        punkt(stift, [links + 8, oben + 35], 7, '#7cb460');
        punkt(stift, [links + 18, oben + 37], 5, '#94c874');
      }
    }
  }
}
