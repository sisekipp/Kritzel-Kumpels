import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 21 bis 25, eigens für dieses Spiel geschrieben. */
export const LIEDER_21_BIS_25 = {
  hof: [
    lied([
      'Hühnerpolka',
      { tempo: 0.15, tonart: 7, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 4, 5, 1, 6, 2, 5, 1],
      `5 5 3 5 1' 5 3:2 | 6 6 4 6 1':2 -:2 | 7 5 2 5 7 5 2:2 | 5 3 1 3 5:2 -:2 |
       3' 1' 6 1' 3':2 1':2 | 2' 6 4 6 2':2 -:2 | 7 7 5 5 4 4 2:2 | 1 3 5 3 1:2 -:2`,
    ]),
    lied([
      'Traktor im Morgenrot',
      { tempo: 0.2, tonart: 0, skala: 'mixolydisch', klang: 'blech', begleitung: 'schritt' },
      [1, 4, 4, 4, 1, 5, 4, 1],
      `1:2 1 3 5:2 3:2 | 6:3 5 3:2 1:2 | 4:2 4 6 1':2 6:2 | 4:3 3 1:2 -:2 |
       5:2 5 6 1':2 5:2 | 2':3 7 5:2 2:2 | 6:2 4 6 4:2 1:2 | 1:4 5,:2 1:2`,
    ]),
    lied([
      'Abend auf der Weide',
      { tempo: 0.24, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'walzer' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `5:3 3:3 | 6:2 1':2 6:2 | 5:4 3:2 | 2:2 4 5:3 |
       1':3 6:3 | 4:2 6:2 1':2 | 7:2 5 2:3 | 1:6`,
    ]),
  ],
  feuerwache: [
    lied([
      'Tatütata',
      { tempo: 0.14, tonart: 2, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 1, 4, 1, 5, 7, 1, 1],
      `1' 5 1' 5 1':2 5:2 | 3 5 1' 5 3:2 -:2 | 1' 6 1' 6 4:2 6:2 | 5 3 5 3 1:2 -:2 |
       2' 7 2' 7 5:2 7:2 | 4 2 4 5 7:2 -:2 | 1' 5 3 5 1' 3' 1':2 | 1:2 5:2 1':2 -:2`,
    ]),
    lied([
      'An der Rutschstange',
      { tempo: 0.17, tonart: 5, skala: 'dur', klang: 'zupf', begleitung: 'schritt' },
      [1, 6, 4, 5, 1, 6, 5, 1],
      `1' 7 6 5 4 3 2:2 | 1 3 6 3 1:2 -:2 | 4 6 1' 6 4 3 2:2 | 5 7 2' 7 5:2 -:2 |
       3' 2' 1' 7 6 5 3:2 | 6 3 1 3 6:2 -:2 | 5 4 2 4 7:2 5:2 | 1 5 3 5 1:2 -:2`,
    ]),
    lied([
      'Alles gelöscht',
      { tempo: 0.23, tonart: 7, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 5, 6, 4, 1, 4, 5, 1],
      `3:2 5:2 1':4 | 7:3 5 2:4 | 1':2 6:2 3:4 | 4:3 6 1':4 |
       5:2 3:2 1':4 | 6:3 4 1:4 | 2:2 5:2 7:4 | 1':6 -:2`,
    ]),
  ],
  western: [
    lied([
      'Galopp nach Kritzeltown',
      { tempo: 0.13, tonart: 4, skala: 'mixolydisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 1, 7, 7, 4, 1, 5, 1],
      `1 5 3 5 1 5 3:2 | 1' 5 3 5 1':2 -:2 | 7 4 2 4 7 4 2:2 | 7, 2 4 7 4:2 -:2 |
       4 1' 6 1' 4 1' 6:2 | 5 3 1 3 5:2 -:2 | 5 2' 7 2' 5 4 2:2 | 1 5 1 5 1:2 -:2`,
    ]),
    lied([
      'Zug um Mitternacht',
      { tempo: 0.17, tonart: 9, skala: 'moll', klang: 'blech', begleitung: 'hops' },
      [1, 7, 6, 5, 1, 7, 5, 1],
      `1:2 3 5 1':2 5:2 | 7:2 4 2 7,:4 | 6:2 3 1 6,:2 1:2 | 5:2 7 5 2:4 |
       1':2 5 3 5:2 1':2 | 2':2 7 4 2:4 | 5 4 2 4 7:2 2:2 | 1:4 -:4`,
    ]),
    lied([
      'Lagerfeuer',
      { tempo: 0.25, tonart: 2, skala: 'dur', klang: 'zupf', begleitung: 'wogen' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `5:3 3 1:4 | 6:3 4 1:4 | 5:2 1':2 5:4 | 2:3 4 5:4 |
       1':3 6 3:4 | 4:2 6:2 1':4 | 7:2 5:2 2:4 | 1:6 -:2`,
    ]),
  ],
  ritterland: [
    lied([
      'Auf in die Burg',
      { tempo: 0.17, tonart: 0, skala: 'dorisch', klang: 'blech', begleitung: 'schritt' },
      [1, 7, 4, 1, 3, 7, 5, 1],
      `1:2 1 2 3:2 5:2 | 4:2 2 4 7,:2 -:2 | 6:2 4 6 1':2 6:2 | 5:2 3 5 1:2 -:2 |
       7:2 5 7 3':2 7:2 | 2':2 7 4 2:2 -:2 | 5 4 2 4 7:2 5:2 | 1':2 5:2 1:2 -:2`,
    ]),
    lied([
      'Turnier der Steckenpferde',
      { tempo: 0.145, tonart: 7, skala: 'dur', klang: 'floete', begleitung: 'hops' },
      [1, 4, 5, 1, 1, 2, 5, 1],
      `3 5 1' 5 3 5 1':2 | 6 4 1 4 6:2 -:2 | 7 5 2 5 7 2' 7:2 | 1' 5 3 5 1':2 -:2 |
       3' 1' 5 1' 3' 1' 5:2 | 2' 6 4 6 2':2 -:2 | 7 5 4 2 5 4 7,:2 | 1 3 5 3 1:2 -:2`,
    ]),
    lied([
      'Minnesang mit Papierlaute',
      { tempo: 0.22, tonart: 2, skala: 'dorisch', klang: 'zupf', begleitung: 'walzer' },
      [1, 4, 1, 7, 3, 4, 5, 1],
      `1:2 3 5:2 3 | 4:3 6:3 | 5:2 3 1:3 | 7:2 4 2:3 |
       3':2 7 5:3 | 6:2 1' 4:3 | 5:2 4 2:2 7, | 1:4 -:2`,
    ]),
  ],
  kanal: [
    lied([
      'Tropf, tropf',
      { tempo: 0.19, tonart: 7, skala: 'harmonisch', klang: 'zupf', begleitung: 'hops' },
      [1, 1, 4, 4, 5, 5, 1, 1],
      `1 - - 5 - - 3:2 | 1' - 5 - 1:2 -:2 | 4 - - 1' - - 6:2 | 4 - 6 - 1:2 -:2 |
       7 - - 2' - - 5:2 | 7 - 5 - 2:2 -:2 | 3 - 5 - 1' - 5:2 | 1 - 5, - 1:2 -:2`,
    ]),
    lied([
      'Rattenblues',
      { tempo: 0.2, tonart: 4, skala: 'mixolydisch', klang: 'blech', begleitung: 'hops' },
      [1, 4, 1, 1, 5, 4, 1, 5],
      `1 3 4 5:2 3 1:2 | 4 6 1' 6:2 4 1:2 | 5 7 5 3:2 1 5,:2 | 1:4 -:4 |
       7 5 4 2:2 4 5:2 | 6 4 1 4:2 6 1':2 | 5 3 1 3:2 5 1:2 | 2:2 7,:2 5,:4`,
    ]),
    lied([
      'Papierboot im Regen',
      { tempo: 0.23, tonart: 0, skala: 'moll', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 3, 7, 4, 1, 5, 1],
      `5:2 3:2 1':4 | 6:3 3 1:4 | 7:2 5:2 3:4 | 2:3 4 7:4 |
       6:2 1':2 4:4 | 5:3 3 1:4 | 2:2 4:2 5:4 | 1:6 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
