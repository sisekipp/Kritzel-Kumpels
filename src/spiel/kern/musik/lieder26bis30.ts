import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 26 bis 30, eigens für dieses Spiel geschrieben. */
export const LIEDER_26_BIS_30 = {
  baustelle: [
    lied([
      'Hau ruck!',
      { tempo: 0.17, tonart: 5, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 1, 4, 4, 5, 5, 1, 1],
      `1:2 - 5 1:2 - 5 | 3 3 5 3 1:2 -:2 | 4:2 - 1' 4:2 - 1' | 6 6 1' 6 4:2 -:2 |
       5:2 - 2' 5:2 - 2' | 7 7 2' 7 5:2 -:2 | 1':2 5:2 3:2 5:2 | 1:2 1 1 1:2 -:2`,
    ]),
    lied([
      'Baggerballett',
      { tempo: 0.21, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'walzer' },
      [1, 5, 6, 3, 4, 1, 5, 1],
      `1:2 3 5:3 | 2:2 5 7:3 | 6:2 1' 3':3 | 7:2 5 3:3 |
       4:2 6 1':3 | 5:2 3 1:3 | 2:2 4 7:2 5 | 1:4 -:2`,
    ]),
    lied([
      'Pause mit Pausenbrot',
      { tempo: 0.2, tonart: 7, skala: 'mixolydisch', klang: 'floete', begleitung: 'schritt' },
      [1, 4, 1, 7, 4, 1, 5, 1],
      `5:2 3 5 1':2 5:2 | 6:3 4 1:2 -:2 | 5:2 1' 5 3:2 1:2 | 2:3 4 7,:2 -:2 |
       4:2 6 1' 6:2 4:2 | 5:3 3 1:2 -:2 | 7:2 5 4 2:2 5,:2 | 1:4 -:4`,
    ]),
  ],
  uhrwerk: [
    lied([
      'Tick und Tack',
      { tempo: 0.16, tonart: 2, skala: 'dur', klang: 'glocke', begleitung: 'schritt' },
      [1, 1, 5, 5, 6, 6, 5, 1],
      `5 - 1' - 5 - 1' - | 3 5 3 1 5:2 -:2 | 5 - 2' - 5 - 2' - | 7 5 4 2 5:2 -:2 |
       6 - 3' - 6 - 3' - | 1' 6 3 1 6:2 -:2 | 7 - 5 - 4 - 2 - | 1 3 5 3 1:2 -:2`,
    ]),
    lied([
      'Die Kuckucksuhr',
      { tempo: 0.19, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'walzer' },
      [1, 4, 5, 1, 1, 4, 5, 1],
      `5:2 3 -:2 1 | 6:2 4 -:2 1 | 7:2 5 -:2 2 | 5:3 1:3 |
       1':2 5 -:2 3 | 1':2 6 -:2 4 | 2:2 4 7:2 5 | 1:4 -:2`,
    ]),
    lied([
      'Zahnräder im Traum',
      { tempo: 0.22, tonart: 9, skala: 'dorisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 4, 7, 3, 6, 4, 5, 1],
      `1 3 5 1' 5 3 1:2 | 4 6 1' 4' 1' 6 4:2 | 7, 2 4 7 4 2 7,:2 | 3 5 7 3' 7 5 3:2 |
       6, 1 3 6 3 1 6,:2 | 4 6 1' 6 4 6 1':2 | 5 7 2' 7 5 4 2:2 | 1:4 -:4`,
    ]),
  ],
  leuchthoehle: [
    lied([
      'Lichtlein, Lichtlein',
      { tempo: 0.23, tonart: 4, skala: 'lydisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 2, 1, 2, 3, 6, 5, 1],
      `1 5 1' 5 3':4 | 2 6 2' 6 4:4 | 3 5 1' 5 7:4 | 4 6 2' 6 1':4 |
       7 5 3 5 3':4 | 6 3 1 3 6:4 | 7 5 2 5 2':4 | 1':4 -:4`,
    ]),
    lied([
      'Auf leisen Sohlen',
      { tempo: 0.19, tonart: 2, skala: 'harmonisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 1, 6, 4, 5, 5, 1, 1],
      `1 - 2 - 3 - 5 - | 5:2 3:2 1:2 -:2 | 6 - 5 - 3 - 1 - | 4:2 6:2 1':2 -:2 |
       7 - 5 - 4 - 2 - | 5:2 2:2 7,:2 -:2 | 1 - 3 - 5 - 1' - | 1:4 -:4`,
    ]),
    lied([
      'Echo in der Tiefe',
      { tempo: 0.25, tonart: 7, skala: 'dorisch', klang: 'floete', begleitung: 'walzer' },
      [1, 7, 4, 1, 3, 4, 5, 1],
      `5:3 5:3 | 4:3 2:3 | 6:2 4:2 1:2 | 5:6 |
       7:3 7:3 | 6:3 4:3 | 2:2 4:2 5:2 | 1:6`,
    ]),
  ],
  drachenberg: [
    lied([
      'Drachen haben Schnupfen',
      { tempo: 0.16, tonart: 0, skala: 'harmonisch', klang: 'blech', begleitung: 'hops' },
      [1, 1, 5, 5, 4, 1, 5, 1],
      `1 3 5:2 1' 5 3:2 | 1 3 5 3 1:2 -:2 | 7 5 4:2 2 4 5:2 | 7 2' 7 5 2:2 -:2 |
       6 4 1:2 4 6 1':2 | 5 3 1 3 5:2 -:2 | 7:2 5 4 2:2 7,:2 | 1 1 5 5 1':2 -:2`,
    ]),
    lied([
      'Weck den Riesen!',
      { tempo: 0.145, tonart: 4, skala: 'moll', klang: 'orgel', begleitung: 'schritt' },
      [1, 7, 6, 7, 1, 4, 5, 1],
      `1' 1' 5 5 3 3 1:2 | 7 7 4 4 2:2 -:2 | 6 6 3 3 1 1 6,:2 | 7, 2 4 7 2':2 -:2 |
       1' 5 1' 5 3' 1' 5:2 | 6 4 6 1' 4':2 1':2 | 7 5 2 5 7 2' 7:2 | 1' 1' 1' 5 1':2 -:2`,
    ]),
    lied([
      'Schatz im Abendlicht',
      { tempo: 0.24, tonart: 5, skala: 'dur', klang: 'zupf', begleitung: 'walzer' },
      [1, 6, 4, 5, 3, 6, 5, 1],
      `1':2 5 3:3 | 6:2 3 1:3 | 4:2 6 1':3 | 7:2 5 2:3 |
       3':2 7 5:3 | 1':2 6 3:3 | 2:2 5 7:2 2' | 1':4 -:2`,
    ]),
  ],
  weihnachten: [
    lied([
      'Schlitten auf der Achterbahn',
      { tempo: 0.14, tonart: 7, skala: 'dur', klang: 'glocke', begleitung: 'hops' },
      [1, 4, 1, 5, 6, 2, 5, 1],
      `1' 5 3 5 1' 5 3:2 | 1' 6 4 6 1':2 -:2 | 3' 1' 5 1' 3':2 1':2 | 2' 7 5 7 2':2 -:2 |
       1' 6 3 6 1' 6 3:2 | 2' 6 4 6 2':2 4:2 | 7 5 7 2' 7 5 4:2 | 3 5 1' 5 1':2 -:2`,
    ]),
    lied([
      'Lebkuchenwalzer',
      { tempo: 0.2, tonart: 2, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 5, 1, 4, 2, 5, 5, 1],
      `3:2 4 5:2 1' | 7:2 5 2:3 | 5:2 3 1:2 3 | 6:3 4:3 |
       4:2 6 2':3 | 7:2 5 2:3 | 5:2 4 2:2 7, | 1:4 -:2`,
    ]),
    lied([
      'Stille im Schnee',
      { tempo: 0.27, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 4, 1, 2, 5, 1, 1],
      `3:3 5 1':4 | 6:3 5 3:4 | 4:2 6:2 1':4 | 5:6 -:2 |
       2':3 6 4:4 | 7:2 5:2 2:4 | 3:2 2:2 1:4 | 1:6 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
