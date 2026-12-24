import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

const TINTE = '#3a2f45';

/** Aufziehauto mit Schlüssel auf dem Dach. */
export function spielzeugauto(stift: Stift): void {
  strich(stift, ['#8d97a8', 5], [46, 32], [46, 14]);
  klebe(stift, oval([39, 12], 9, 7), '#ffd043', 2);
  klebe(stift, oval([54, 12], 9, 7), '#ffd043', 2);
  klebe(stift, eck([22, 58], [34, 28], [78, 28], [94, 58]), '#3d94d6', 4);
  klebe(stift, eck([34, 54], [41, 35], [55, 35], [55, 54]), '#dff2ff', 0);
  klebe(stift, eck([61, 54], [61, 35], [74, 35], [84, 54]), '#dff2ff', 0);
  klebe(stift, block([4, 52], 122, 32, 13), '#3d94d6', 5);
  klebe(stift, block([8, 66], 112, 8, 3), '#fffaf0', 0);
  for (const x of [32, 96]) {
    klebe(stift, oval([x, 84], 15, 15), TINTE, 3);
    punkt(stift, [x, 84], 7, '#ffd043');
  }
  auge(stift, 106, 58, 9);
  punkt(stift, [124, 72], 5, '#ffe58a');
}

export function gummiente(stift: Stift): void {
  klebe(stift, eck([4, 48], [34, 56], [28, 84]), '#ffc21e', 3);
  klebe(stift, kuppel(58, 60, 46, 8), '#ffd84a', 0);
  klebe(stift, oval([58, 74], 50, 25), '#ffd84a', 5);
  klebe(stift, oval([48, 70], 24, 14, -0.2), '#ffc21e', 3);
  klebe(stift, eck([106, 28], [128, 36], [106, 46]), '#ff7a2c', 3);
  klebe(stift, oval([88, 34], 26, 25), '#ffd84a', 5);
  punkt(stift, [78, 20], 6, 'rgb(255 255 255 / 75%)');
  punkt(stift, [84, 46], 5, '#ffa86a');
  auge(stift, 96, 30, 8);
  // Matrosenmütze
  klebe(stift, block([66, 6], 38, 9, 4), '#3d94d6', 2);
  klebe(stift, kuppel(85, 7, 14, 7), '#fffaf0', 0);
}

/** Vier Propeller und ein neugieriges Auge. */
export function drohne(stift: Stift): void {
  strich(stift, ['#5f6f9a', 7], [20, 34], [50, 52], [80, 52], [110, 34]);
  for (const x of [20, 110]) {
    klebe(stift, block([x - 5, 22], 10, 18, 3), '#5f6f9a', 2);
    klebe(stift, oval([x, 20], 20, 5), 'rgb(200 245 255 / 85%)');
    punkt(stift, [x, 20], 4, '#ff6fa8');
  }
  klebe(stift, oval([65, 58], 31, 24), '#eef4ff', 5);
  klebe(stift, oval([70, 58], 18, 16), '#38406a', 2);
  punkt(stift, [72, 58], 10, '#6ff0e4');
  punkt(stift, [75, 55], 4, '#ffffff');
  punkt(stift, [44, 48], 4, '#ff6fa8');
  strich(stift, ['#5f6f9a', 4], [48, 78], [42, 92], [34, 92]);
  strich(stift, ['#5f6f9a', 4], [82, 78], [88, 92], [96, 92]);
  strich(stift, ['#5f6f9a', 3], [65, 34], [65, 18]);
  punkt(stift, [65, 16], 5, '#ffd043');
  laechle(stift, 66, 74, 5);
}
