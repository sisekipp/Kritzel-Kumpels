import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import type { Reittierbild } from './weltbild.ts';

const FELL = '#d8a05a';
const FALTE = '#b87c3c';

/** Kamel ohne Beine; der Sattel liegt flach zwischen zwei kleinen Höckern. */
function maleKamel(stift: Stift): void {
  strich(stift, [FALTE, 6], [50, 178], [26, 196], [28, 216]);
  klebe(stift, oval([28, 222], 9, 12), '#7d5230', 2);
  klebe(stift, eck([222, 196], [262, 178], [268, 92], [296, 92], [292, 190], [246, 230]), FELL, 5);
  klebe(stift, block([42, 148], 212, 82, 38), FELL, 6);
  klebe(stift, kuppel(66, 160, 30, 38), FELL, 4);
  klebe(stift, kuppel(230, 160, 28, 38), FELL, 4);
  klebe(stift, oval([148, 216], 80, 15), '#f0c88a', 0);
  // Satteldecke mit Quasten; ihre Kante ist die Höhe, auf der die Figur steht
  klebe(stift, eck([82, 148], [216, 148], [208, 200], [90, 200]), '#c8405a', 4);
  for (let i = 0; i < 5; i += 1) {
    klebe(stift, eck([92 + i * 24, 164], [104 + i * 24, 178], [92 + i * 24, 192]), '#ffd043', 0);
    strich(stift, ['#ffd043', 5], [96 + i * 26, 200], [96 + i * 26, 212]);
  }
  klebe(stift, block([54, 136], 190, 18, 8), '#3a8ac0', 4);
  klebe(stift, oval([262, 60], 9, 15, -0.3), FALTE, 2);
  klebe(stift, oval([284, 78], 30, 26), FELL, 5);
  klebe(stift, oval([306, 92], 20, 16), '#f0c88a', 3);
  klebe(stift, kuppel(276, 58, 20, 14), '#7d5230', 2);
  strich(stift, ['#c8405a', 6], [270, 104], [290, 66]);
  auge(stift, 288, 72, 9);
  strich(stift, ['#4a3020', 4], [278, 62], [300, 60]);
  punkt(stift, [318, 86], 3, '#4a3020');
  laechle(stift, 306, 92, 9);
}

function maleKamelbein(stift: Stift): void {
  klebe(stift, eck([18, 4], [44, 4], [39, 40], [40, 80], [22, 80], [23, 40]), '#c8904a', 4);
  klebe(stift, oval([31, 42], 11, 10), FALTE, 0);
  klebe(stift, oval([33, 80], 17, 8), '#7d5230', 2);
}

export const KAMEL: Reittierbild = { rumpf: maleKamel, bein: maleKamelbein };
