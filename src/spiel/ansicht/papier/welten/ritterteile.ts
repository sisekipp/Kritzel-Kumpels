import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const STEIN = '#c4bccc';
const BUNT = ['#e4505a', '#4f8fd8', '#ffd043', '#6cb85a', '#a878d0'] as const;
const bunt = (i: number) => BUNT[i % BUNT.length] ?? BUNT[0];

function schnalleFahne(stift: Stift, x: number, y: number, farbe: string): void {
  strich(stift, ['#8a5a34', 6], [x, y], [x, y - 64]);
  klebe(
    stift,
    eck([x, y - 62], [x + 54, y - 50], [x + 36, y - 40], [x + 54, y - 26], [x, y - 22]),
    farbe,
    2,
  );
}

/** Im Turmfenster winkt eine Prinzessin mit Brille. */
function setzePrinzessin(stift: Stift): void {
  klebe(stift, block([-28, -196], 56, 74, 27), '#5a4a6a', 3);
  klebe(stift, oval([0, -152], 20, 21), '#ffd8b0', 2);
  klebe(stift, kuppel(0, -158, 23, 19), '#c87838', 2);
  klebe(
    stift,
    eck([-16, -172], [-18, -190], [-7, -180], [0, -194], [7, -180], [18, -190], [16, -172]),
    '#ffd043',
    2,
  );
  auge(stift, -8, -152, 6);
  auge(stift, 9, -152, 6);
  strich(stift, ['#e4505a', 2.5], [-1, -152], [2, -152]);
  laechle(stift, 0, -143, 6);
  klebe(stift, block([-34, -126], 68, 12, 4), '#b0a6bc', 3);
}

export function maleBurgturm(stift: Stift): void {
  klebe(stift, block([-66, -250], 132, 250, 4), STEIN, 6);
  for (let i = 0; i < 17; i += 1) {
    stift.fillStyle = i % 2 === 0 ? 'rgb(255 255 255 / 35%)' : 'rgb(100 90 120 / 25%)';
    stift.fillRect(-58 + ((i * 41) % 92), -236 + ((i * 59) % 220), 25, 13);
  }
  klebe(stift, eck([-52, -262], [0, -366], [52, -262]), '#5a7ed0', 5);
  for (const x of [-78, -36, 6, 48]) {
    klebe(stift, block([x, -284], 30, 38, 3), STEIN, 4);
  }
  klebe(stift, block([-80, -258], 160, 20, 4), '#b0a6bc', 4);
  schnalleFahne(stift, 0, -360, '#e4505a');
  setzePrinzessin(stift);
  klebe(stift, block([-27, -72], 54, 72, 25), '#8a5a34', 4);
  for (const x of [-9, 9]) {
    strich(stift, ['#6a4228', 3], [x, -64], [x, 0]);
  }
  punkt(stift, [16, -32], 5, '#ffd043');
}

/** Schild mit Krone und Buntstiften statt Schwertern. */
export function maleWappen(stift: Stift): void {
  strich(stift, ['#8a5a34', 13], [0, 0], [0, -80]);
  for (const seite of [-1, 1]) {
    stift.save();
    stift.translate(0, -112);
    stift.rotate(seite * 0.72);
    klebe(stift, block([-8, -92], 16, 160, 3), seite > 0 ? '#4f8fd8' : '#6cb85a', 3);
    klebe(stift, eck([-8, -92], [0, -116], [8, -92]), '#ffe0b0', 2);
    stift.restore();
  }
  klebe(
    stift,
    eck([-56, -178], [0, -192], [56, -178], [52, -106], [0, -58], [-52, -106]),
    '#fff6e4',
    6,
  );
  klebe(stift, eck([-50, -173], [0, -186], [0, -122], [-49, -122]), '#e4505a', 0);
  klebe(stift, eck([0, -122], [49, -122], [46, -108], [0, -66]), '#e4505a', 0);
  klebe(
    stift,
    eck([-28, -112], [-32, -150], [-14, -134], [0, -158], [14, -134], [32, -150], [28, -112]),
    '#ffd043',
    4,
  );
  for (const x of [-15, 0, 15]) {
    punkt(stift, [x, -120], 4, x === 0 ? '#e4505a' : '#4f8fd8');
  }
}

/** Katapult, geladen mit einer Sahnetorte. */
export function maleKatapult(stift: Stift): void {
  klebe(stift, eck([-14, -42], [16, -42], [8, -132], [-6, -132]), '#a8683c', 4);
  stift.save();
  stift.translate(0, -112);
  stift.rotate(-0.32);
  klebe(stift, block([-118, -8], 186, 15, 5), '#c8864c', 4);
  klebe(stift, block([-136, -14], 66, 16, 7), '#8a5a34', 3);
  klebe(stift, block([-130, -40], 54, 28, 6), '#fff0dc', 3);
  klebe(stift, block([-134, -52], 62, 18, 9), '#ff9ab8', 3);
  klebe(stift, oval([-103, -58], 8, 8), '#e4404a', 2);
  klebe(stift, block([42, 4], 40, 40, 6), '#8c86a0', 4);
  stift.restore();
  klebe(stift, block([-94, -52], 182, 24, 5), '#a8683c', 5);
  for (const x of [-66, 62]) {
    klebe(stift, oval([x, -26], 27, 27), '#8a5a34', 4);
    klebe(stift, oval([x, -26], 14, 14), '#d89a5c', 1);
    punkt(stift, [x, -26], 5, '#6a7488');
  }
}

function stelleLanzen(stift: Stift, x: number, y: number, nummer: number): void {
  for (const [i, weit] of [-50, -17, 16, 49].entries()) {
    strich(stift, ['#fff6e4', 10], [x + weit, y + 4], [x + weit, y - 78]);
    strich(stift, [bunt(i + nummer), 10], [x + weit, y - 22], [x + weit, y - 42]);
    klebe(
      stift,
      eck([x + weit - 8, y - 76], [x + weit, y - 98], [x + weit + 8, y - 76]),
      '#c8d0dc',
      2,
    );
  }
  strich(stift, ['#d8c4a0', 7], [x - 64, y - 54], [x + 62, y - 54]);
}

export const ritterrand: Kleinteil = (stift, x, y, nummer) => {
  if (nummer % 3 === 0) {
    stelleLanzen(stift, x, y, nummer);
    return;
  }
  if (nummer % 3 === 1) {
    klebe(
      stift,
      eck([x - 4, y - 76], [x - 26, y - 104], [x + 4, y - 104], [x + 6, y - 76]),
      bunt(nummer),
      2,
    );
    klebe(stift, block([x - 30, y - 64], 60, 66, 18), '#b8c4d4', 4);
    klebe(stift, kuppel(x, y - 48, 31, 34), '#c8d4e2', 3);
    strich(stift, ['#4a4458', 9], [x - 20, y - 46], [x + 22, y - 46]);
    punkt(stift, [x - 8, y - 46], 4, '#ffffff');
    punkt(stift, [x + 10, y - 46], 4, '#ffffff');
    return;
  }
  klebe(stift, kuppel(x, y + 4, 58, 52), '#62a84e', 4);
  for (const [weit, hoch] of [
    [-28, 26],
    [2, 42],
    [30, 22],
  ] as const) {
    punkt(stift, [x + weit, y - hoch], 9, '#ff7f9f');
    punkt(stift, [x + weit, y - hoch], 4, '#ffd8e0');
  }
};
