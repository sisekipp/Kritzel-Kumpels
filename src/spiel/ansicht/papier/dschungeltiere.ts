import { auge, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const frosch: Maler = (stift) => {
  for (const seite of [-1, 1]) {
    const x = 62 + seite * 36;
    klebe(stift, oval([x, 78], 22, 15, seite * 0.5), '#3f9a4a');
    strich(stift, ['#3f9a4a', 8], [x + seite * 4, 88], [x + seite * 16, 98], [x - seite * 6, 98]);
  }
  klebe(stift, oval([62, 62], 42, 34), '#6cc152', 3);
  klebe(stift, oval([66, 76], 27, 17), '#d8efa0', 0);
  for (const x of [48, 84]) {
    klebe(stift, oval([x, 28], 15, 15), '#6cc152');
    auge(stift, x + 1, 27, 8);
  }
  punkt(stift, [40, 56], 5, '#f59bb0');
  punkt(stift, [94, 56], 5, '#f59bb0');
  laechle(stift, 68, 48, 16);
};

const aeffchen: Maler = (stift) => {
  strich(stift, ['#8a5a34', 7], [34, 76], [12, 70], [8, 46], [22, 40]);
  for (const x of [46, 72]) {
    strich(stift, ['#8a5a34', 10], [x, 78], [x - 4, 97], [x + 8, 97]);
  }
  klebe(stift, oval([58, 68], 25, 22), '#a06a3c', 3);
  klebe(stift, oval([62, 72], 14, 14), '#f2d3a4', 0);
  strich(stift, ['#8a5a34', 9], [76, 62], [98, 74], [108, 62]);
  for (const x of [52, 104]) {
    klebe(stift, oval([x, 34], 11, 12), '#a06a3c');
    klebe(stift, oval([x, 34], 6, 7), '#f2d3a4', 0);
  }
  klebe(stift, oval([78, 32], 26, 25), '#a06a3c', 3);
  klebe(stift, oval([82, 38], 19, 17), '#f2d3a4', 0);
  auge(stift, 74, 30, 6);
  auge(stift, 92, 30, 6);
  laechle(stift, 83, 38, 9);
};

const papagei: Maler = (stift) => {
  klebe(stift, eck([4, 82], [40, 54], [48, 72], [14, 94]), '#3d94d6');
  klebe(stift, eck([10, 72], [38, 50], [44, 62]), '#ffd043');
  klebe(stift, oval([60, 60], 34, 23, -0.25), '#e4404a', 3);
  klebe(stift, oval([90, 36], 20, 20), '#e4404a');
  klebe(stift, oval([95, 40], 11, 11), '#fffaf0', 0);
  klebe(stift, eck([106, 28], [126, 40], [118, 54], [105, 46]), '#f5a732');
  klebe(stift, eck([74, 58], [20, 6], [34, 60]), '#57b95d');
  klebe(stift, eck([70, 58], [34, 22], [42, 58]), '#ffd043', 0);
  klebe(stift, eck([84, 18], [78, 2], [94, 14]), '#ffd043');
  auge(stift, 95, 35, 6);
};

const kueken: Maler = (stift) => {
  for (const x of [52, 76]) {
    strich(stift, ['#e08a3c', 9], [x, 78], [x, 97], [x + 10, 97]);
  }
  klebe(stift, eck([34, 66], [6, 54], [30, 82]), '#7fc9a0');
  klebe(stift, oval([62, 66], 32, 24), '#7fc9a0', 3);
  klebe(stift, oval([68, 72], 20, 14), '#e8f3b8', 0);
  klebe(stift, oval([84, 36], 26, 23), '#7fc9a0', 3);
  for (const [x, y] of [
    [28, 50],
    [46, 40],
    [62, 22],
  ] as const) {
    klebe(stift, eck([x, y + 12], [x + 4, y - 8], [x + 17, y + 8]), '#f59b32');
  }
  auge(stift, 90, 31, 8);
  punkt(stift, [107, 38], 2.5, '#3a2f45');
  laechle(stift, 96, 40, 9);
  klebe(stift, kuppel(78, 18, 17, 13), '#fffaf0');
};

export const TIERE_IN_DER_WILDNIS = { frosch, aeffchen, papagei, kueken } as const satisfies Record<
  string,
  Maler
>;
