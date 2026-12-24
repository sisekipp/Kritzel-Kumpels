import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 16 bis 20, eigens für dieses Spiel geschrieben. */
export const LIEDER_16_BIS_20 = {
  garten: [
    lied([
      'Raupe Rosalie',
      { tempo: 0.18, tonart: 7, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 1, 4, 1, 2, 5, 5, 1],
      `1 2 3 1 3 4 5:2 | 5 6 5 3 1:2 -:2 | 6 1' 6 4 6 5 4:2 | 3 5 3 1 5:2 -:2 |
       2 3 4 2 4 6 2':2 | 7 5 7 2' 5:2 -:2 | 5 4 2 4 7 5 2:2 | 3 2 1 5, 1:2 -:2`,
    ]),
    lied([
      'Pusteblumenflug',
      { tempo: 0.24, tonart: 2, skala: 'lydisch', klang: 'floete', begleitung: 'wogen' },
      [1, 2, 3, 6, 1, 2, 5, 1],
      `5:2 1':2 3':4 | 2':3 1' 6:4 | 7:2 5:2 3:4 | 1':3 6 3:4 |
       5:4 3':2 1':2 | 6:2 2':2 4:4 | 5:2 7:2 2':2 7:2 | 1':6 -:2`,
    ]),
    lied([
      'Hummel-Ragtime',
      { tempo: 0.15, tonart: 0, skala: 'mixolydisch', klang: 'blech', begleitung: 'schritt' },
      [1, 6, 2, 5, 1, 4, 5, 1],
      `3 5:2 3 5 1' 5:2 | 6 3:2 1 3 6 3:2 | 4 6:2 4 2 4 6:2 | 5 7:2 5 2:2 -:2 |
       1' 5:2 3 5 3 1:2 | 6 1':2 6 4 6 1:2 | 2 5:2 4 2 7, 2:2 | 1 3 5 3 1:2 -:2`,
    ]),
  ],
  vulkan: [
    lied([
      'Der Boden ist Lava',
      { tempo: 0.14, tonart: 2, skala: 'harmonisch', klang: 'blech', begleitung: 'schritt' },
      [1, 1, 4, 5, 1, 6, 5, 1],
      `1 1 5 1 3 1 5:2 | 1' 5 3 5 1:2 -:2 | 4 4 1' 4 6 4 1':2 | 7 5 2 5 7:2 -:2 |
       1' 1' 5 3 5 1' 5:2 | 6 3 6 1' 6:2 3:2 | 5 7 2' 7 5 4 2:2 | 1 - 1 3 1:2 -:2`,
    ]),
    lied([
      'Salamander-Tango',
      { tempo: 0.18, tonart: 9, skala: 'harmonisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 5, 5, 1, 4, 1, 5, 1],
      `5:3 4 3:2 1:2 | 2:3 4 7,:2 -:2 | 5:3 7 4:2 2:2 | 3:2 5 3 1:2 -:2 |
       6:3 5 4:2 1:2 | 5:3 3 1:2 5,:2 | 7,:2 2 4 5:2 7:2 | 1:4 -:4`,
    ]),
    lied([
      'Glut am Abend',
      { tempo: 0.25, tonart: 5, skala: 'moll', klang: 'orgel', begleitung: 'wogen' },
      [1, 6, 4, 1, 3, 7, 5, 1],
      `1:4 3:2 5:2 | 6:4 3:4 | 4:2 6:2 1':4 | 5:6 -:2 |
       7:3 5 3:4 | 2:2 4:2 7,:4 | 5:2 4:2 2:4 | 1:6 -:2`,
    ]),
  ],
  zauberwald: [
    lied([
      'Pilze im Mondlicht',
      { tempo: 0.21, tonart: 4, skala: 'dorisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 4, 1, 7, 3, 4, 5, 1],
      `1 5 3 5 1':4 | 4 6 1' 6 4:4 | 3 5 1' 5 3':4 | 7 4 2 4 7:4 |
       3 5 7 5 3':4 | 6 4 1 4 6:4 | 5 2 5 7 2':2 7:2 | 1':4 -:4`,
    ]),
    lied([
      'Hokuspokus',
      { tempo: 0.155, tonart: 7, skala: 'harmonisch', klang: 'zupf', begleitung: 'hops' },
      [1, 5, 1, 4, 1, 5, 5, 1],
      `1 - 5 - 1' - 5 - | 7 5 4 2 5:2 -:2 | 3 - 5 - 1' - 3' - | 6 4 1 4 6:2 -:2 |
       5 3 1 3 5 1' 5:2 | 2 4 7 4 2:2 5,:2 | 7, 2 4 5 7:2 5:2 | 1' - 5 - 1:2 -:2`,
    ]),
    lied([
      'Einhornwalzer',
      { tempo: 0.2, tonart: 0, skala: 'dur', klang: 'floete', begleitung: 'walzer' },
      [1, 6, 2, 5, 3, 6, 5, 1],
      `5:2 1' 3':2 1' | 6:2 3 1':3 | 4:2 6 2':2 6 | 5:3 7:3 |
       7:2 5 3:2 5 | 1':2 6 3:3 | 2:2 4 7:2 5 | 1':4 -:2`,
    ]),
  ],
  musikland: [
    lied([
      'Klavierkatze',
      { tempo: 0.145, tonart: 5, skala: 'dur', klang: 'zupf', begleitung: 'schritt' },
      [1, 6, 2, 5, 1, 6, 5, 1],
      `1 3 5 6 1' 6 5 3 | 6 3 1 3 6:2 -:2 | 2 4 6 1' 2' 1' 6 4 | 5 7 5 4 2:2 -:2 |
       3 5 1' 5 3' 1' 5:2 | 3 1 6, 1 3:2 6:2 | 7 5 4 2 5 4 7,:2 | 1 5 3 5 1':2 -:2`,
    ]),
    lied([
      'Paukenschlag',
      { tempo: 0.17, tonart: 0, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 4, 5, 1, 4, 1, 5, 1],
      `1:2 - 1 5:2 - 5 | 4 4 6 4 1':2 -:2 | 5:2 - 5 2':2 - 2' | 1' 5 3 5 1:2 -:2 |
       6:2 - 6 4 6 1':2 | 5:2 - 3 5 1' 5:2 | 7 7 5 5 4 4 2:2 | 1:2 5:2 1':2 -:2`,
    ]),
    lied([
      'Leise Saiten',
      { tempo: 0.23, tonart: 2, skala: 'dur', klang: 'zupf', begleitung: 'wogen' },
      [1, 3, 4, 1, 2, 6, 5, 1],
      `3:2 5 1' 5:4 | 7:2 5 3 7:4 | 6:2 1' 6 4:4 | 5:2 3 1 5:4 |
       4:2 2 4 6:4 | 1':2 6 3 1':4 | 7 5 4 2 5:2 7,:2 | 1:6 -:2`,
    ]),
  ],
  traumland: [
    lied([
      'Das große Kritzelfest',
      { tempo: 0.145, tonart: 7, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `5 5 1' 5 3 5 1':2 | 6 4 6 1' 6:2 -:2 | 5 3 5 1' 3':2 1':2 | 2' 7 5 7 2':2 -:2 |
       3' 1' 6 1' 3':2 6:2 | 1' 6 4 6 1':2 4:2 | 5 7 2' 7 5 4 2:2 | 1' 1' 1' 5 1':2 -:2`,
    ]),
    lied([
      'Sternenkarussell',
      { tempo: 0.22, tonart: 5, skala: 'lydisch', klang: 'glocke', begleitung: 'walzer' },
      [1, 2, 1, 5, 6, 2, 5, 1],
      `1':2 5 3:2 5 | 2':2 6 4:3 | 3':2 1' 5:3 | 2':2 7 5:3 |
       1':2 6 3:2 6 | 4:2 6 2':3 | 7:2 5 2:2 5 | 1':4 -:2`,
    ]),
    lied([
      'Gute Nacht, Kumpels',
      { tempo: 0.27, tonart: 0, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 4, 5, 3, 4, 5, 1],
      `5:4 3:4 | 1':3 7 6:4 | 4:2 6:2 1':4 | 7:2 5:2 2:4 |
       5:3 7 3:4 | 6:2 4:2 1:4 | 2:2 4:2 7,:4 | 1:6 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
