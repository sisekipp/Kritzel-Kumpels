import { lied } from './kurzschrift.ts';
import { LIEDER_11_BIS_15 } from './lieder11bis15.ts';
import { LIEDER_16_BIS_20 } from './lieder16bis20.ts';
import { LIEDER_21_BIS_25 } from './lieder21bis25.ts';
import { LIEDER_26_BIS_30 } from './lieder26bis30.ts';
import { LIEDER_31_BIS_35 } from './lieder31bis35.ts';
import { LIEDER_36_BIS_40 } from './lieder36bis40.ts';
import { NEUE_LIEDER } from './neuelieder.ts';
import type { Stueck } from './stueck.ts';

/** Alle Lieder sind eigens für dieses Spiel geschrieben. */
export const LIEDER = {
  karte: [
    lied([
      'Auf Wanderschaft',
      { tempo: 0.19, tonart: 2, skala: 'dur', klang: 'floete', begleitung: 'hops' },
      [1, 5, 6, 3, 4, 1, 5, 1],
      `5:2 3 5 1':2 5:2 | 2':2 7 5 2:4 | 1':2 6 1' 3':2 1':2 | 7:2 5 3 5:4 |
       6:2 4 6 1':2 6:2 | 5:2 3 1 3:4 | 2:2 4 5 7:2 5:2 | 1':4 -:4`,
    ]),
    lied([
      'Papierschiffchen',
      { tempo: 0.23, tonart: 5, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `3:2 5 1':2 5 | 6:3 4:3 | 3:2 1 5:2 3 | 2:6 |
       1':2 6 3:2 1 | 4:3 6:3 | 5:2 4 2:2 7, | 1:4 -:2`,
    ]),
  ],
  wiese: [
    lied([
      'Hüpfmelodie',
      { tempo: 0.19, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 6, 4, 5, 1, 2, 5, 1],
      `3 - 5 6 5:2 2:2 | 1 2 3 - 6,:2 -:2 | 4 - 6 1' 6:2 4:2 | 5:3 3 2:2 -:2 |
       1' - 7 6 5:2 3:2 | 4 5 6 - 2:2 -:2 | 5 4 3 2 7,:2 2:2 | 1:3 5 1:2 -:2`,
    ]),
    lied([
      'Buntstift-Polka',
      { tempo: 0.17, tonart: 5, skala: 'dur', klang: 'floete', begleitung: 'hops' },
      [1, 1, 5, 5, 4, 1, 5, 1],
      `1 3 5 3 1' 5 3:2 | 5 3 1 3 5:2 -:2 | 2 4 5 4 7 5 4:2 | 5 4 2 4 5:2 -:2 |
       6 1' 6 4 6:2 4:2 | 5 3 1 3 5:2 3:2 | 2 4 7, 2 5:2 4:2 | 1 3 5 3 1:2 -:2`,
    ]),
    lied([
      'Schmetterlingswalzer',
      { tempo: 0.2, tonart: 3, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 4, 5, 1, 6, 2, 5, 1],
      `3:2 4 5:2 3 | 6:3 4:3 | 5:2 4 2:2 7, | 1:3 3:3 |
       1':2 7 6:2 3 | 4:3 2:3 | 2:2 4 5:2 7 | 1':4 -:2`,
    ]),
  ],
  strand: [
    lied([
      'Sandburg-Calypso',
      { tempo: 0.165, tonart: 7, skala: 'dur', klang: 'glocke', begleitung: 'schritt' },
      [1, 4, 5, 1, 1, 4, 5, 1],
      `3:2 3 5:2 3 1:2 | 4:2 6 1':2 6 4:2 | 5:2 4 2:2 4 5:2 | 3:3 1:3 -:2 |
       5:2 5 1':2 5 3:2 | 6:2 4 6:2 1' 6:2 | 7:2 5 4:2 2 7,:2 | 1:3 5,:3 1:2`,
    ]),
    lied([
      'Unter den Wellen',
      { tempo: 0.24, tonart: 0, skala: 'dur', klang: 'floete', begleitung: 'wogen' },
      [1, 6, 4, 5, 1, 4, 5, 1],
      `5:4 3:2 | 1':3 7 6:2 | 4:4 6:2 | 5:6 |
       3:2 5:2 1':2 | 6:4 4:2 | 2:2 4:2 7:2 | 1':6`,
    ]),
    lied([
      'Muschel-Tango',
      { tempo: 0.18, tonart: 2, skala: 'harmonisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 1, 4, 5, 1, 6, 5, 1],
      `1:3 2 3:2 1:2 | 5:3 4 3:2 -:2 | 4:3 5 6:2 4:2 | 5:2 7, 2 5:2 -:2 |
       3:3 4 5:2 3:2 | 6:3 5 4:2 1:2 | 2:2 7, 2 5:2 4:2 | 1:4 -:4`,
    ]),
  ],
  stadt: [
    lied([
      'Ampel-Swing',
      { tempo: 0.16, tonart: 5, skala: 'mixolydisch', klang: 'blech', begleitung: 'hops' },
      [1, 1, 4, 4, 1, 1, 5, 1],
      `1 - 3 5 6 5 3:2 | 1' - 7 5 3:2 -:2 | 4 - 6 1' 6 4 2:2 | 4 6 1':2 6:2 -:2 |
       5 - 3 5 1' 5 3:2 | 3 2 1 - 5:2 -:2 | 5 4 2 4 7 5 4:2 | 1 - 1 3 1:2 -:2`,
    ]),
    lied([
      'Alles unterwegs',
      { tempo: 0.14, tonart: 2, skala: 'dorisch', klang: 'zupf', begleitung: 'schritt' },
      [1, 4, 1, 4, 1, 4, 5, 1],
      `1 3 5 3 1 3 5:2 | 4 6 1' 6 4:2 -:2 | 5 3 1 3 5 1' 5:2 | 6 4 1 4 6:2 -:2 |
       1' 7 5 3 5:2 3:2 | 4 4 6 4 1':2 6:2 | 5 2 5 7 5:2 2:2 | 1 - 1 - 1:2 -:2`,
    ]),
    lied([
      'Feierabend auf dem Dach',
      { tempo: 0.21, tonart: 7, skala: 'dur', klang: 'blech', begleitung: 'wogen' },
      [1, 3, 4, 5, 6, 2, 5, 1],
      `5:3 3 5:4 | 7:3 5 3:4 | 6:2 4:2 1:4 | 2:3 4 5:4 |
       1':3 6 3:4 | 4:2 6:2 2:4 | 5:2 4:2 2:2 7,:2 | 1:6 -:2`,
    ]),
  ],
  winter: [
    lied([
      'Schneeflockenwalzer',
      { tempo: 0.2, tonart: 0, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 5, 6, 3, 4, 1, 5, 1],
      `5:2 1':2 3':2 | 2':4 7:2 | 1':2 6:2 3:2 | 5:4 3:2 |
       4:2 6:2 1':2 | 5:4 3:2 | 2:2 5:2 7:2 | 1':4 -:2`,
    ]),
    lied([
      'Schlittenfahrt',
      { tempo: 0.15, tonart: 5, skala: 'dur', klang: 'glocke', begleitung: 'hops' },
      [1, 1, 4, 5, 1, 6, 5, 1],
      `5 5 5 3 5:2 1':2 | 3 3 5 3 1:4 | 6 6 6 4 6:2 1':2 | 7 7 5 2 5:4 |
       1' 1' 5 3 1:2 3:2 | 6 6 3 1 6,:4 | 5 4 2 4 7:2 5:2 | 1':2 5:2 1:2 -:2`,
    ]),
    lied([
      'Eiszapfen-Glockenspiel',
      { tempo: 0.19, tonart: 9, skala: 'moll', klang: 'glocke', begleitung: 'wogen' },
      [1, 6, 3, 7, 4, 1, 5, 1],
      `1 3 5 3 1':2 5:2 | 6 1' 3' 1' 6:4 | 5 3 7 5 3:2 5:2 | 7 2' 7 4 2:4 |
       4 6 1' 6 4:2 6:2 | 5 3 1 3 5:4 | 5 7 2' 7 5:2 2:2 | 1:4 -:4`,
    ]),
  ],
  burg: [
    lied([
      'Geister auf Zehenspitzen',
      { tempo: 0.2, tonart: 2, skala: 'harmonisch', klang: 'zupf', begleitung: 'hops' },
      [1, 1, 4, 1, 5, 5, 1, 1],
      `1 - 3 - 5 - 3 - | 1 - 3 - 5:4 | 4 - 6 - 4 - 1 - | 3 - 5 - 1:4 |
       7, - 2 - 5 - 4 - | 2 - 4 - 7,:4 | 1 - 3 - 5 - 1' - | 1:2 5:2 1:2 -:2`,
    ]),
    lied([
      'Ritterparade',
      { tempo: 0.18, tonart: 2, skala: 'dorisch', klang: 'blech', begleitung: 'schritt' },
      [1, 7, 1, 4, 1, 7, 5, 1],
      `1:2 5:2 5 4 3 4 | 7,:2 2:2 4:4 | 5:2 1':2 7 5 3 5 | 6:2 4:2 1:4 |
       3:2 3 4 5:2 1':2 | 7:2 4:2 2:4 | 5:2 2 4 2:2 7,:2 | 1:4 1:2 -:2`,
    ]),
    lied([
      'Fledermauswalzer',
      { tempo: 0.19, tonart: 4, skala: 'harmonisch', klang: 'orgel', begleitung: 'walzer' },
      [1, 4, 5, 1, 6, 4, 5, 1],
      `5:2 3 1:2 3 | 4:3 6:3 | 7:2 5 2:2 5 | 3:3 1:3 |
       1':2 6 3:2 6 | 4:3 1:3 | 2:2 4 7,:2 2 | 1:4 -:2`,
    ]),
  ],
  weltraum: [
    lied([
      'Schwerelos',
      { tempo: 0.26, tonart: 0, skala: 'lydisch', klang: 'floete', begleitung: 'wogen' },
      [1, 2, 1, 2, 6, 2, 5, 1],
      `5:4 1':4 | 2':3 6 4:4 | 3:4 7:2 5:2 | 6:4 4:2 2:2 |
       1':4 3:4 | 2':2 6:2 4:4 | 5:3 7 2':4 | 1':6 -:2`,
    ]),
    lied([
      'Raketen-Boogie',
      { tempo: 0.15, tonart: 7, skala: 'mixolydisch', klang: 'orgel', begleitung: 'hops' },
      [1, 1, 4, 1, 5, 4, 1, 1],
      `1 3 5 6 7 6 5 3 | 1 3 5 6 7:2 -:2 | 4 6 1' 6 4 6 1':2 | 5 3 1 3 5:2 -:2 |
       5 7 2' 7 5 4 2:2 | 4 6 1' 6 4:2 1:2 | 3 5 1' 5 3 5 3 1 | 1:2 1 1 1:2 -:2`,
    ]),
    lied([
      'Mondkälbchen',
      { tempo: 0.22, tonart: 5, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 5, 4, 1, 6, 2, 5, 1],
      `1:3 3:3 | 2:2 5:2 7:2 | 6:3 4:3 | 3:4 1:2 |
       6:2 1':2 3':2 | 2':3 6:3 | 5:2 7 5:2 2 | 1:4 -:2`,
    ]),
  ],
  ...NEUE_LIEDER,
  ...LIEDER_11_BIS_15,
  ...LIEDER_16_BIS_20,
  ...LIEDER_21_BIS_25,
  ...LIEDER_26_BIS_30,
  ...LIEDER_31_BIS_35,
  ...LIEDER_36_BIS_40,
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;

export type Spielort = keyof typeof LIEDER;
