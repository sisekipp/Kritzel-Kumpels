import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';
import { flickenfarbe } from './traumteile.ts';

/** Spieluhr mit zwei Schäfchen, die sich im Kreis drehen. */
export function stelleSpieluhr(stift: Stift): void {
  strich(stift, ['#d9a84a', 9], [120, 236], [120, 96]);
  klebe(stift, eck([120, 20], [220, 104], [20, 104]), '#c8a8f0', 5);
  for (let i = 0; i < 5; i += 1) {
    klebe(stift, kuppel(40 + i * 40, 122, 20, 20), flickenfarbe(i), 2);
  }
  punkt(stift, [120, 18], 10, '#ffd043');
  for (const [i, x] of [64, 176].entries()) {
    strich(stift, ['#d9a84a', 5], [x, 112], [x, 226]);
    klebe(stift, oval([x, 168 + i * 14], 28, 18), '#fffdf6', 3);
    klebe(stift, oval([x + 22, 150 + i * 14], 13, 11), '#fffdf6', 2);
    auge(stift, x + 25, 148 + i * 14, 4);
  }
  klebe(stift, block([26, 226], 188, 58, 12), '#ff9ab8', 6);
  klebe(stift, oval([120, 255], 20, 20), '#fff0dc', 2);
  auge(stift, 113, 252, 4);
  auge(stift, 128, 252, 4);
  laechle(stift, 120, 257, 6);
}
