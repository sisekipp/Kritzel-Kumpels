import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 11 bis 15, eigens für dieses Spiel geschrieben. */
export const LIEDER_11_BIS_15 = {
  riff: [
    lied([
      'Seepferdchen-Samba',
      { tempo: 0.16, tonart: 5, skala: 'dur', klang: 'zupf', begleitung: 'schritt' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `3 5 1':2 5 3 5:2 | 6 4 6 1' 6:2 -:2 | 5 3 5:2 1' 5 3:2 | 2 4 7:2 5:2 -:2 |
       1' 6 3':2 1' 6 3:2 | 4 6 1':2 6 4 1:2 | 2 4 5 7 5:2 2:2 | 1:3 5 1:2 -:2`,
    ]),
    lied([
      'Blasenlied',
      { tempo: 0.22, tonart: 0, skala: 'lydisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 2, 6, 5, 1, 2, 5, 1],
      `1 3 5 1' 5:4 | 2 4 6 2' 6:4 | 6, 1 3 6 3:4 | 5 7 2' 7 5:4 |
       1' 5 3 5 1':4 | 6 4 2 4 6:4 | 7:2 5:2 2':2 7:2 | 1':4 -:4`,
    ]),
    lied([
      'Der Wal singt',
      { tempo: 0.25, tonart: 7, skala: 'dur', klang: 'floete', begleitung: 'walzer' },
      [1, 6, 4, 5, 3, 4, 5, 1],
      `1:4 5:2 | 3:4 1':2 | 6:4 4:2 | 5:6 | 7:4 5:2 | 6:3 1':3 | 2':4 7:2 | 1':6`,
    ]),
  ],
  bergwerk: [
    lied([
      'Hinab mit der Lore',
      { tempo: 0.135, tonart: 4, skala: 'dorisch', klang: 'zupf', begleitung: 'hops' },
      [1, 1, 4, 1, 7, 4, 5, 1],
      `1 1 3 5 1 1 3 5 | 1' 7 5 3 5:2 -:2 | 4 4 6 1' 4 4 6 1' | 5 7 3 1 3:2 -:2 |
       7, 2 4 7 4 2 7,:2 | 4 6 1' 6 4 6 1:2 | 5 2 4 5 7 5 4 2 | 1:2 5 3 1:2 -:2`,
    ]),
    lied([
      'Kristallglocken',
      { tempo: 0.21, tonart: 2, skala: 'moll', klang: 'glocke', begleitung: 'wogen' },
      [1, 3, 6, 5, 4, 1, 5, 1],
      `5:2 1' 5 3:4 | 7:2 5 7 3':4 | 1':2 6 1' 3:4 | 2':2 7 5 2:4 |
       6:2 4 6 1':4 | 5:2 3 5 1':4 | 7 5 2 5 7:2 2':2 | 1':6 -:2`,
    ]),
    lied([
      'Maulwurfs Feierabend',
      { tempo: 0.19, tonart: 7, skala: 'mixolydisch', klang: 'orgel', begleitung: 'schritt' },
      [1, 4, 1, 5, 1, 4, 5, 1],
      `1:3 2 3:2 5:2 | 6:3 5 4:2 1:2 | 3:2 1:2 5,:2 1:2 | 2:4 5,:2 -:2 |
       5:3 6 5:2 3:2 | 4:3 6 1':2 6:2 | 5:2 4:2 2:2 7,:2 | 1:4 5,:2 1:2`,
    ]),
  ],
  wolken: [
    lied([
      'Auf Watte laufen',
      { tempo: 0.2, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'hops' },
      [1, 3, 4, 5, 1, 6, 5, 1],
      `5 - 3 - 5 6 5:2 | 7 - 5 - 7:2 3:2 | 6 - 4 - 6 1' 6:2 | 5 - 2 - 5:2 -:2 |
       1' - 5 - 3 5 1':2 | 3' - 1' - 6:2 3:2 | 2 4 5 7 2':2 7:2 | 1':3 5 1':2 -:2`,
    ]),
    lied([
      'Regenbogenwalzer',
      { tempo: 0.21, tonart: 2, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 5, 6, 3, 4, 1, 5, 1],
      `1:2 3 5:2 1' | 7:2 5 2:3 | 6:2 1' 3':2 1' | 7:2 5 3:3 |
       4:2 6 1':2 6 | 5:2 3 1:3 | 2:2 5 7:2 5 | 1':4 -:2`,
    ]),
    lied([
      'Schäfchen zählen',
      { tempo: 0.27, tonart: 9, skala: 'dur', klang: 'zupf', begleitung: 'wogen' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `3:2 5:2 3:4 | 4:2 6:2 4:4 | 5:2 3:2 1:4 | 2:6 -:2 |
       3:2 6:2 1':4 | 6:2 4:2 1:4 | 2:2 4:2 7,:4 | 1:6 -:2`,
    ]),
  ],
  piraten: [
    lied([
      'Ahoi, ihr Landratten!',
      { tempo: 0.16, tonart: 2, skala: 'dorisch', klang: 'blech', begleitung: 'schritt' },
      [1, 7, 1, 5, 1, 7, 5, 1],
      `1:2 1 2 3:2 1:2 | 2 7, 2 4 2:2 7,:2 | 3:2 3 4 5:2 3:2 | 2 4 2 7, 5,:2 -:2 |
       5:2 1' 7 5:2 3:2 | 4 2 4 7 4:2 2:2 | 5 4 2 7, 2:2 5,:2 | 1:2 1 1 1:2 -:2`,
    ]),
    lied([
      'Schunkeln an Deck',
      { tempo: 0.17, tonart: 7, skala: 'dur', klang: 'orgel', begleitung: 'walzer' },
      [1, 4, 5, 1, 1, 4, 5, 1],
      `5:2 3 5:2 1' | 6:2 4 6:3 | 7:2 5 7:2 2' | 1':3 5:3 |
       3':2 1' 5:2 3 | 4:2 6 1':3 | 7:2 6 5:2 2 | 1:4 -:2`,
    ]),
    lied([
      'Flaute',
      { tempo: 0.25, tonart: 4, skala: 'moll', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 3, 7, 1, 6, 5, 1],
      `5:4 3:2 1:2 | 6,:2 1:2 3:4 | 7:3 5 3:4 | 2:2 4:2 7,:4 |
       1':4 5:2 3:2 | 6:3 3 1:4 | 2:2 5:2 7:2 5:2 | 1:6 -:2`,
    ]),
  ],
  fabrik: [
    lied([
      'Zahnradtanz',
      { tempo: 0.14, tonart: 0, skala: 'dur', klang: 'orgel', begleitung: 'hops' },
      [1, 5, 1, 5, 4, 1, 5, 1],
      `1 5 3 5 1 5 3 5 | 2 5 4 5 7, 5 2:2 | 3 1' 5 1' 3 1' 5 1' | 7 5 4 2 5:2 -:2 |
       4 1' 6 1' 4 1' 6 1' | 3 5 1' 5 3:2 1:2 | 2 4 7 4 2 5 7:2 | 1' 5 3 5 1:2 -:2`,
    ]),
    lied([
      'Aufziehmaus-Rennen',
      { tempo: 0.135, tonart: 5, skala: 'mixolydisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 1, 4, 4, 5, 4, 1, 1],
      `1 2 3 4 5 4 3 2 | 1 3 5 1' 5:2 -:2 | 4 5 6 1' 6 5 4:2 | 6 4 1 4 6:2 -:2 |
       5 7 2' 7 5 4 2:2 | 4 6 1' 6 4 2 1:2 | 3 5 3 1 3 5 1':2 | 1 - 5 - 1:2 -:2`,
    ]),
    lied([
      'Teddys Schlaflied',
      { tempo: 0.23, tonart: 7, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 4, 1, 5, 6, 2, 5, 1],
      `3:3 5:3 | 4:2 6 4:3 | 5:3 1':3 | 7:2 5 2:3 | 3:3 6:3 | 4:2 2 6:3 | 5:2 4 2:2 7, | 1:4 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
