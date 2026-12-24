import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 7 bis 10, ebenfalls eigens für dieses Spiel geschrieben. */
export const NEUE_LIEDER = {
  dschungel: [
    lied([
      'Lianen-Mambo',
      { tempo: 0.155, tonart: 2, skala: 'mixolydisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 1, 4, 4, 5, 4, 1, 1],
      `1:2 3 5:2 3 5:2 | 5 6 3:2 1:2 -:2 | 4:2 6 1':2 6 4:2 | 1' 6 4:2 2:2 -:2 |
       5:2 7 2':2 7 5:2 | 6 4 6:2 1':2 -:2 | 5:2 3 1:2 3 5:2 | 1:3 5,:3 1:2`,
    ]),
    lied([
      'Frosch auf der Seerose',
      { tempo: 0.2, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'hops' },
      [1, 5, 1, 4, 2, 5, 5, 1],
      `1 - 1' - 5:2 3:2 | 2 - 7 - 5:2 -:2 | 3 - 5 - 1':2 5:2 | 6 4 6 1' 6:2 -:2 |
       4 - 2 - 6:2 4:2 | 5 - 2 - 7:2 5:2 | 2 4 5 7 5:2 2:2 | 1:3 5 1:2 -:2`,
    ]),
    lied([
      'Regen im Blätterdach',
      { tempo: 0.23, tonart: 9, skala: 'moll', klang: 'glocke', begleitung: 'wogen' },
      [1, 6, 4, 5, 1, 6, 5, 1],
      `5 3 1 3 5:4 | 1' 6 3 6 1':4 | 6 4 1 4 6:2 1':2 | 5 2 7, 2 5:4 |
       3:2 5:2 1':4 | 3':2 1':2 6:4 | 5:2 7:2 2':2 5:2 | 1:6 -:2`,
    ]),
  ],
  naschland: [
    lied([
      'Wackelpudding-Polka',
      { tempo: 0.16, tonart: 7, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 4, 5, 1, 6, 4, 5, 1],
      `1 1 3 3 5 5 3:2 | 4 4 6 6 1':2 6:2 | 5 5 7 7 2':2 7:2 | 1' 5 3 5 1':2 -:2 |
       6 6 1' 1' 3':2 1':2 | 6 4 6 1' 6:2 4:2 | 5 4 2 4 7:2 5:2 | 3 5 3 5 1:2 -:2`,
    ]),
    lied([
      'Zuckerwattewalzer',
      { tempo: 0.21, tonart: 0, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 3, 4, 1, 2, 5, 5, 1],
      `5:3 3:3 | 7:2 5 3:3 | 6:2 1' 6:2 4 | 5:4 -:2 |
       4:2 6 2':2 6 | 5:2 7 2':3 | 7:2 5 4:2 2 | 1:4 -:2`,
    ]),
    lied([
      'Die Keksfabrik',
      { tempo: 0.145, tonart: 4, skala: 'dorisch', klang: 'orgel', begleitung: 'schritt' },
      [1, 1, 4, 1, 1, 4, 5, 1],
      `1 - 1 3 5 - 5 3 | 1 - 1 3 5:2 -:2 | 4 - 4 6 1' - 1' 6 | 5 3 1 3 5:2 -:2 |
       3 5 1' 5 3 5 1:2 | 4 6 1' 6 4 6 2:2 | 5 7 5 2 4 2 7,:2 | 1 - 1 - 1:2 -:2`,
    ]),
  ],
  jahrmarkt: [
    lied([
      'Karussellorgel',
      { tempo: 0.18, tonart: 5, skala: 'dur', klang: 'orgel', begleitung: 'walzer' },
      [1, 5, 1, 4, 2, 5, 5, 1],
      `5:2 5 3':2 1' | 2':2 7 5:3 | 3:2 5 1':2 5 | 6:3 4:3 |
       2:2 4 6:2 1' | 7:2 5 2':3 | 5 4 2 4 7:2 | 1':4 -:2`,
    ]),
    lied([
      'Manege frei!',
      { tempo: 0.14, tonart: 7, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 1, 5, 5, 1, 4, 5, 1],
      `5 5 5 3 5:2 1':2 | 1' 6 5 3 1:2 -:2 | 2 2 4 5 7:2 5:2 | 5 2 7, 2 5,:2 -:2 |
       1 3 5 1' 3':2 1':2 | 6 1' 6 4 6:2 -:2 | 5 7 2' 7 5:2 4:2 | 3 5 1' 5 1':2 -:2`,
    ]),
    lied([
      'Lichterkette',
      { tempo: 0.24, tonart: 2, skala: 'lydisch', klang: 'floete', begleitung: 'wogen' },
      [1, 2, 6, 4, 1, 2, 5, 1],
      `3:4 5:2 1':2 | 6:3 4 2:4 | 3:2 6:2 1':4 | 6:2 4:2 1:4 |
       5:4 3':2 1':2 | 2':3 6 4:4 | 5:2 7:2 2':4 | 1':6 -:2`,
    ]),
  ],
  dinotal: [
    lied([
      'Stapf, stapf, Dino',
      { tempo: 0.19, tonart: 0, skala: 'mixolydisch', klang: 'blech', begleitung: 'schritt' },
      [1, 1, 7, 1, 4, 4, 5, 1],
      `1:2 1:2 3:2 5:2 | 5:2 3:2 1:2 -:2 | 7,:2 7,:2 2:2 4:2 | 3:2 1:2 5,:2 -:2 |
       4:2 4:2 6:2 1':2 | 6:2 4:2 1:2 -:2 | 5:2 4:2 2:2 7,:2 | 1:4 1:2 -:2`,
    ]),
    lied([
      'Der Vulkan gluckert',
      { tempo: 0.165, tonart: 4, skala: 'moll', klang: 'zupf', begleitung: 'hops' },
      [1, 6, 1, 5, 4, 1, 5, 1],
      `1 3 1 5 1 3 5:2 | 6 1' 6 3 6:2 -:2 | 5 3 1 3 5 1' 5:2 | 7 5 2 5 7:2 -:2 |
       4 6 4 1' 4 6 1':2 | 5 3 5 1' 5:2 3:2 | 2 5 7 5 2:2 7,:2 | 1 - 5, - 1:2 -:2`,
    ]),
    lied([
      'Flug der Saurier',
      { tempo: 0.22, tonart: 7, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 5, 6, 4, 1, 4, 5, 1],
      `1:2 5:2 1':4 | 7:3 5 2:4 | 3:2 6:2 3':4 | 1':2 6:2 4:4 |
       5:3 1' 3':4 | 1':2 2':2 6:4 | 7:2 5:2 2:2 4:2 | 1:6 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
