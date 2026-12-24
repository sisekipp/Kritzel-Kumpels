import { auge, block, eck, klebe, kuppel, laechle, oval, punkt, strich } from './formen.ts';
import type { Stift } from './zeichenblatt.ts';

type Maler = (stift: Stift) => void;

const TINTE = '#3a2f45';

/** Geier mit Cowboyhut und langem, krummem Hals. */
const geier: Maler = (stift) => {
  klebe(stift, eck([44, 60], [2, 30], [14, 54], [4, 60], [22, 74]), '#5a4a58', 3);
  klebe(stift, oval([56, 68], 31, 22, 0.2), '#6d5a6a', 4);
  klebe(
    stift,
    eck([42, 58], [30, 4], [46, 16], [52, 6], [62, 20], [70, 14], [68, 60]),
    '#5a4a58',
    3,
  );
  for (const x of [52, 64]) {
    strich(stift, ['#f59b32', 4], [x, 86], [x + 4, 99]);
  }
  klebe(stift, oval([78, 58], 16, 11, -0.4), '#fffaf0', 2);
  strich(stift, ['#f3a8a4', 11], [82, 56], [96, 54], [98, 40]);
  klebe(stift, oval([100, 34], 16, 15), '#f3a8a4', 3);
  klebe(stift, eck([110, 28], [128, 36], [122, 48], [110, 42]), '#f59b32', 2);
  auge(stift, 103, 31, 6);
  klebe(stift, oval([98, 20], 25, 5), '#a8743c', 2);
  klebe(stift, block([86, 4], 24, 16, 6), '#b8844a', 2);
};

/** Igel im Harnisch: Die Stacheln schauen hinten heraus. */
const ritterigel: Maler = (stift) => {
  for (let i = 0; i < 9; i += 1) {
    const winkel = Math.PI * (1.02 + i * 0.085);
    const [quer, hoch] = [Math.cos(winkel), Math.sin(winkel)];
    klebe(
      stift,
      eck(
        [54 + quer * 32 - hoch * 7, 78 + hoch * 32 + quer * 7],
        [54 + quer * 56, 78 + hoch * 56],
        [54 + quer * 32 + hoch * 7, 78 + hoch * 32 - quer * 7],
      ),
      '#7a5a4a',
      1,
    );
  }
  klebe(stift, kuppel(56, 92, 42, 46), '#b8c4d4', 4);
  strich(stift, ['#8898b0', 4], [36, 90], [42, 56]);
  strich(stift, ['#8898b0', 4], [58, 90], [60, 48]);
  for (const x of [36, 72]) {
    klebe(stift, oval([x, 95], 11, 5), '#8a6a5a', 1);
  }
  klebe(stift, eck([80, 52], [122, 76], [82, 92]), '#f3d0a4', 3);
  punkt(stift, [122, 76], 6, TINTE);
  auge(stift, 98, 70, 7);
  laechle(stift, 100, 80, 6);
  klebe(stift, kuppel(88, 62, 20, 25), '#c8d4e2', 3);
  strich(stift, ['#8898b0', 4], [70, 60], [108, 60]);
  klebe(stift, eck([86, 40], [70, 14], [82, 20], [90, 6], [94, 40]), '#e4404a', 2);
  strich(stift, ['#8a5a34', 5], [76, 90], [126, 58]);
};

/** Krokodil mit Badekappe und ganz vielen Zähnen. */
const krokodil: Maler = (stift) => {
  klebe(stift, eck([36, 66], [0, 84], [2, 92], [40, 92]), '#5fa85a', 3);
  klebe(stift, oval([50, 78], 36, 19), '#5fa85a', 4);
  for (const x of [26, 42, 58]) {
    klebe(stift, eck([x - 8, 64], [x, 48], [x + 8, 62]), '#3f8a50', 1);
  }
  for (const x of [32, 64]) {
    klebe(stift, block([x, 84], 14, 15, 4), '#4d9a50', 2);
  }
  klebe(stift, eck([66, 70], [126, 74], [122, 86], [68, 90]), '#4d9a50', 3);
  for (let x = 82; x < 122; x += 11) {
    klebe(stift, eck([x, 72], [x + 8, 72], [x + 4, 82]), '#ffffff', 0);
  }
  klebe(stift, eck([64, 46], [92, 44], [128, 58], [124, 72], [66, 74]), '#6fbc66', 3);
  punkt(stift, [118, 58], 3, '#2f5a3a');
  klebe(stift, oval([78, 44], 13, 12), '#6fbc66', 2);
  auge(stift, 81, 43, 8);
  klebe(stift, kuppel(72, 38, 18, 20), '#ff8fb0', 2);
  for (const [x, y] of [
    [64, 30],
    [74, 24],
    [82, 32],
  ] as const) {
    punkt(stift, [x, y], 4, '#fffaf0');
  }
  klebe(stift, oval([48, 82], 20, 8), '#c4e89a', 0);
};

export const TIERE_IM_ABENTEUER = { geier, ritterigel, krokodil } as const satisfies Record<
  string,
  Maler
>;
