import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 36 bis 40, eigens für dieses Spiel geschrieben. */
export const LIEDER_36_BIS_40 = {
  tiefsee: [
    lied([
      'Versunkene Glocken',
      { tempo: 0.26, tonart: 2, skala: 'dorisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 7, 4, 1, 3, 4, 7, 1],
      `1:2 5:2 1':4 | 2:2 4:2 7:4 | 4:2 6:2 1':4 | 5:4 3:4 |
       7:2 5:2 3':4 | 1':2 6:2 4:4 | 2':2 7:2 4:4 | 1':6 -:2`,
    ]),
    lied([
      'Tanz der Laternenfische',
      { tempo: 0.18, tonart: 7, skala: 'lydisch', klang: 'floete', begleitung: 'walzer' },
      [1, 2, 1, 6, 2, 5, 7, 1],
      `5:2 3 1':3 | 4:2 6 2':3 | 5:2 1' 3':3 | 1':2 6 3:3 |
       6:2 4 2:3 | 7:2 5 2':3 | 4:2 2 5:2 7 | 1':4 -:2`,
    ]),
    lied([
      'U-Boot auf Abwegen',
      { tempo: 0.165, tonart: 9, skala: 'moll', klang: 'blech', begleitung: 'hops' },
      [1, 1, 4, 1, 6, 7, 5, 1],
      `1 - 1 3 5:2 3:2 | 5 - 5 3 1:2 -:2 | 4 - 4 6 1':2 6:2 | 5 - 3 1 5,:2 -:2 |
       6 - 6 1' 3':2 1':2 | 7 - 7 4 2:2 -:2 | 5 7 5 4 2:2 7,:2 | 1:2 5:2 1:2 -:2`,
    ]),
  ],
  bienenstock: [
    lied([
      'Summ mit',
      { tempo: 0.14, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'schritt' },
      [1, 5, 1, 4, 1, 2, 5, 1],
      `5 4 5 4 3 4 5:2 | 7 5 7 5 2:2 -:2 | 1' 7 1' 7 5 3 1:2 | 6 5 6 5 4:2 -:2 |
       3 4 3 4 5 1' 5:2 | 4 6 4 6 2':2 -:2 | 7 6 5 4 2 4 5:2 | 1 3 1 5 1:2 -:2`,
    ]),
    lied([
      'Honig klebt',
      { tempo: 0.23, tonart: 5, skala: 'mixolydisch', klang: 'blech', begleitung: 'hops' },
      [1, 4, 1, 7, 4, 1, 5, 1],
      `1:3 3 5:3 3 | 4:3 6 1':2 -:2 | 5:3 3 1:3 5, | 7,:3 2 4:2 -:2 |
       6:3 4 1:3 4 | 5:3 1' 5:2 -:2 | 2:3 4 7:3 5 | 1:4 -:4`,
    ]),
    lied([
      'Königin der Blüten',
      { tempo: 0.2, tonart: 2, skala: 'dur', klang: 'floete', begleitung: 'walzer' },
      [1, 6, 4, 5, 3, 4, 5, 1],
      `1':3 5:3 | 6:2 3 1':3 | 4:2 6 1':2 6 | 7:2 5 2:3 |
       3':3 7:3 | 6:2 1' 4:3 | 5:2 7 2':2 7 | 1':4 -:2`,
    ]),
  ],
  monsterschule: [
    lied([
      'Einmaleins der Monster',
      { tempo: 0.17, tonart: 4, skala: 'harmonisch', klang: 'orgel', begleitung: 'hops' },
      [1, 1, 4, 1, 5, 7, 1, 1],
      `1 2 3 - 1 2 3:2 | 5 4 3 2 1:2 -:2 | 4 5 6 - 4 5 6:2 | 3 5 3 1 5:2 -:2 |
       7 5 7 - 2' 7 5:2 | 4 2 4 5 7:2 -:2 | 1' 5 3 - 5 3 1:2 | 1 5 1 5 1:2 -:2`,
    ]),
    lied([
      'Pausenglocke',
      { tempo: 0.145, tonart: 0, skala: 'dur', klang: 'glocke', begleitung: 'schritt' },
      [1, 6, 4, 5, 1, 6, 5, 1],
      `3 1 2 5, 5, 2 3:2 | 1 3 6 1' 6 3 1:2 | 4 6 1' 6 4 6 1':2 | 7 5 2 5 7:2 -:2 |
       1' 5 3 5 1' 3' 1':2 | 6 3 1 3 6:2 -:2 | 5 7 5 4 2 4 5:2 | 1 3 5 3 1:2 -:2`,
    ]),
    lied([
      'Nachsitzen mit Gespenst',
      { tempo: 0.22, tonart: 9, skala: 'harmonisch', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 4, 5, 1, 4, 5, 1],
      `5:3 3 1:4 | 6:3 3 1:4 | 4:2 6:2 1':4 | 7:3 5 2:4 |
       1':3 5 3:4 | 6:2 4:2 1:4 | 2:2 7,:2 5:4 | 1:6 -:2`,
    ]),
  ],
  riesenkueche: [
    lied([
      'Topf an Topf',
      { tempo: 0.15, tonart: 7, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 4, 5, 1, 6, 2, 5, 1],
      `1 1 3 3 5 5 3:2 | 4 4 6 6 1':2 -:2 | 7 7 5 5 2 2 5:2 | 3 5 3 1 5:2 -:2 |
       6 6 1' 1' 3' 3' 1':2 | 2' 6 4 6 2':2 -:2 | 5 5 7 7 4 4 2:2 | 1 3 5 1' 1:2 -:2`,
    ]),
    lied([
      'Tomaten-Tarantella',
      { tempo: 0.17, tonart: 2, skala: 'harmonisch', klang: 'zupf', begleitung: 'walzer' },
      [1, 5, 5, 1, 4, 1, 5, 1],
      `1' 5 3 5 3 1 | 2 4 5 7 5 4 | 2' 7 5 7 5 2 | 3 5 1' 5 3 1 |
       6 4 1 4 6 1' | 5 3 1 3 5 1' | 7 5 4 5 4 2 | 1:3 1:2 -`,
    ]),
    lied([
      'Omas Suppenlied',
      { tempo: 0.23, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `3:2 5:2 1':4 | 6:2 4:2 6:4 | 5:3 3 1:4 | 2:2 4:2 5:4 |
       1':3 6 3:4 | 4:2 1':2 6:4 | 5:2 4:2 2:4 | 1:6 -:2`,
    ]),
  ],
  kumpelfest: [
    lied([
      'Vierzig Welten',
      { tempo: 0.14, tonart: 0, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 5, 6, 4, 1, 4, 5, 1],
      `1 3 5 1' 5 1' 3':2 | 2' 7 5 7 2':2 -:2 | 1' 6 3 6 1' 3' 1':2 | 6 4 6 1' 4':2 -:2 |
       3' 1' 5 1' 3' 1' 5:2 | 4' 1' 6 1' 4':2 1':2 | 2' 7 5 7 2' 7 5:2 | 1' 5 1' 5 1':2 -:2`,
    ]),
    lied([
      'Alle zusammen',
      { tempo: 0.17, tonart: 7, skala: 'dur', klang: 'floete', begleitung: 'schritt' },
      [1, 4, 1, 5, 2, 5, 1, 1],
      `5:2 5 6 5:2 3:2 | 6:2 6 1' 6:2 4:2 | 5:2 3 5 1':2 5:2 | 2:2 4 5 7:2 -:2 |
       4:2 4 6 2':2 6:2 | 7:2 5 7 2':2 5:2 | 3:2 5 1' 5:2 3:2 | 1:2 5,:2 1:2 -:2`,
    ]),
    lied([
      'Bis morgen, Kumpels',
      { tempo: 0.25, tonart: 5, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 6, 4, 5, 3, 6, 5, 1],
      `5:3 1':3 | 6:2 5 3:3 | 4:2 6 1':3 | 7:3 5:3 |
       7:2 5 3':3 | 1':2 6 3:3 | 2:2 4 7:2 5 | 1:6`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
