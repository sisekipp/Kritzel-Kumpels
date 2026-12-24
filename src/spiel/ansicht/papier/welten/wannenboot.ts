import { auge, block, klebe, laechle, oval, punkt, strich } from '../formen.ts';
import type { Stift } from '../zeichenblatt.ts';

/** Badewanne als Boot: Die Ratte rudert mit der Klobürste. */
export function maleWannenboot(stift: Stift): void {
  klebe(stift, oval([4, -96], 27, 34), '#a49cb8', 4);
  for (const x of [-16, 26]) {
    klebe(stift, oval([x, -140], 15, 15), '#a49cb8', 3);
    klebe(stift, oval([x, -140], 8, 8), '#f4a8b8', 0);
  }
  klebe(stift, oval([8, -122], 25, 22), '#a49cb8', 3);
  auge(stift, 2, -126, 7);
  auge(stift, 21, -126, 7);
  punkt(stift, [26, -114], 6, '#f07a90');
  laechle(stift, 14, -108, 7);
  klebe(stift, block([-12, -166], 36, 22, 5), '#fffaf0', 3);
  klebe(stift, block([-18, -148], 52, 10, 4), '#3a4a78', 3);
  klebe(stift, block([-92, -74], 176, 54, 24), '#fffaf0', 5);
  klebe(stift, block([-100, -80], 192, 14, 7), '#e4eaf0', 3);
  strich(stift, ['#e4505a', 7], [-84, -48], [76, -48]);
  for (const x of [-58, 50]) {
    klebe(stift, oval([x, -14], 15, 11), '#d8a83a', 3);
  }
  strich(stift, ['#d8a868', 8], [28, -100], [104, -22]);
  klebe(stift, oval([108, -18], 13, 17, -0.7), '#bfe6f7', 2);
}
