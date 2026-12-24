import { block, eck, klebe, kuppel, oval, punkt, strich } from '../formen.ts';
import { klebeWatte } from '../himmel.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Kleinteil } from './nahes.ts';

const BOGENFARBEN = ['#ff8a92', '#ffc27a', '#fff09a', '#9ce0a0', '#8fc9f0', '#caa0ea'] as const;

/** Regenbogen aus sechs Papierstreifen. */
export function spanneRegenbogen(stift: Stift, x: number, y: number, radius: number): void {
  const dick = radius * 0.075;
  BOGENFARBEN.forEach((farbe, i) => {
    stift.strokeStyle = 'rgb(80 70 120 / 16%)';
    stift.lineWidth = dick + 4;
    stift.beginPath();
    stift.arc(x + 2, y + 4, radius - i * dick, Math.PI, 2 * Math.PI);
    stift.stroke();
    stift.strokeStyle = farbe;
    stift.lineWidth = dick;
    stift.beginPath();
    stift.arc(x, y, radius - i * dick, Math.PI, 2 * Math.PI);
    stift.stroke();
  });
}

/** Schloss auf einer Wolke mit spitzen Dächern und Fähnchen. */
export function stelleLuftschloss(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  for (const [weit, breit, hoch, dach] of [
    [-92, 54, 130, '#8fb4f0'],
    [92, 54, 130, '#8fb4f0'],
    [0, 74, 200, '#c79be8'],
  ] as const) {
    klebe(stift, block([weit - breit / 2, -hoch], breit, hoch, 3), '#fff8f0', 5);
    klebe(
      stift,
      eck(
        [weit - breit * 0.68, -hoch + 4],
        [weit, -hoch - breit * 1.25],
        [weit + breit * 0.68, -hoch + 4],
      ),
      dach,
      5,
    );
    const spitze = -hoch - breit * 1.25;
    strich(stift, ['#d9a84a', 5], [weit, spitze + 4], [weit, spitze - 34]);
    klebe(
      stift,
      eck([weit + 2, spitze - 34], [weit + 30, spitze - 24], [weit + 2, spitze - 13]),
      '#ff8a92',
    );
    klebe(stift, kuppel(weit, -hoch + 56, 10, 20), '#7f94c8', 0);
  }
  klebe(stift, block([-104, -74], 208, 78, 3), '#fff1e2', 5);
  for (let i = 0; i < 6; i += 1) {
    klebe(stift, block([-104 + i * 38, -92], 20, 22, 2), '#fff1e2', 2);
  }
  klebe(stift, kuppel(0, 4, 26, 50), '#a87d6a', 3);
  stift.restore();
}

/** Insel, die einfach in der Luft hängt. */
export function haengeInsel(stift: Stift, x: number, y: number, mass: number): void {
  stift.save();
  stift.translate(x, y);
  stift.scale(mass, mass);
  klebe(stift, eck([-104, 0], [104, 0], [58, 62], [18, 118], [-20, 84], [-66, 56]), '#b08a78', 5);
  klebe(stift, oval([0, 0], 112, 22), '#9adf8a', 5);
  klebe(stift, block([-6, -58], 12, 58, 3), '#9a6a48');
  klebe(stift, oval([0, -78], 42, 36), '#ffb0c8', 4);
  klebe(stift, oval([-24, -58], 24, 20), '#ffc8da', 2);
  punkt(stift, [14, -88], 6, '#fff4f8');
  stift.restore();
}

export function stelleWindrad(stift: Stift): void {
  strich(stift, ['#a8b4d8', 15], [120, 372], [120, 120]);
  strich(stift, ['#f4f6ff', 8], [118, 372], [118, 120]);
  for (let i = 0; i < 6; i += 1) {
    stift.save();
    stift.translate(120, 116);
    stift.rotate((i / 6) * 2 * Math.PI);
    klebe(stift, eck([0, 0], [30, -46], [14, -104]), BOGENFARBEN[i] ?? '#ffffff', 3);
    stift.restore();
  }
  punkt(stift, [120, 116], 14, '#fffaf0');
  punkt(stift, [120, 116], 7, '#ff8a92');
}

export function stelleMondsichel(stift: Stift): void {
  strich(stift, ['#d9c8f0', 5], [110, 4], [110, 60]);
  const sichel = new Path2D();
  sichel.arc(110, 146, 84, 0.35 * Math.PI, 1.55 * Math.PI);
  sichel.quadraticCurveTo(70, 134, 148, 222);
  sichel.closePath();
  const rahmen = { x: 24, y: 60, breite: 172, hoehe: 172 };
  klebe(stift, { pfad: sichel, rahmen }, '#ffe08a', 5);
  strich(stift, ['#b8862c', 4], [58, 138], [66, 145], [74, 138]);
  punkt(stift, [62, 164], 7, '#ffb8a0');
}

export const wolkenrand: Kleinteil = (stift, x, y, nummer) => {
  klebeWatte(stift, x, y - 14, 30 + nummer);
  if (nummer % 3 === 1) {
    const farbe = BOGENFARBEN[nummer % BOGENFARBEN.length] ?? '#ffffff';
    strich(stift, ['#8fbf8a', 6], [x + 70, y], [x + 74, y - 70]);
    klebe(stift, oval([x + 74, y - 82], 17, 21), farbe, 3);
  }
};

export function maleWolkenbueschel(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
  nummer: number,
): void {
  for (const [weit, hoch, radius] of [
    [-62, 34, 42],
    [60, 30, 44],
    [-16, 56, 50],
    [30, 62, 40],
  ] as const) {
    const ort = [breite / 2 + weit, hoehe - hoch] as const;
    klebe(stift, oval(ort, radius, radius * 0.84), nummer === 0 ? '#ffffff' : '#ffe8f2', 3);
  }
}
