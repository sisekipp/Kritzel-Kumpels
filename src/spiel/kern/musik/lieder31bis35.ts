import { lied } from './kurzschrift.ts';
import type { Stueck } from './stueck.ts';

/** Lieder für die Welten von Level 31 bis 35, eigens für dieses Spiel geschrieben. */
export const LIEDER_31_BIS_35 = {
  malbuch: [
    lied([
      'Strich für Strich',
      { tempo: 0.18, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 5, 6, 5, 4, 1, 5, 1],
      `1 2 3 4 5:2 3:2 | 2 4 5 7 5:2 -:2 | 6 5 3 1 3:2 6:2 | 5 7 5 4 2:2 -:2 |
       4 5 6 1' 6:2 4:2 | 5 4 3 1 3:2 -:2 | 2 3 4 5 7:2 2:2 | 1:2 3:2 1:2 -:2`,
    ]),
    lied([
      'Kleckse im Kreis',
      { tempo: 0.2, tonart: 5, skala: 'lydisch', klang: 'glocke', begleitung: 'walzer' },
      [1, 2, 3, 6, 1, 2, 5, 1],
      `1:2 5 3:2 5 | 2:2 6 4:3 | 3:2 7 5:2 7 | 6:2 3 1':3 |
       5:2 1' 3':3 | 4:2 6 2':3 | 7:2 5 2:2 4 | 1:4 -:2`,
    ]),
    lied([
      'Alle Farben auf einmal',
      { tempo: 0.15, tonart: 7, skala: 'dur', klang: 'blech', begleitung: 'schritt' },
      [1, 4, 5, 1, 6, 4, 5, 1],
      `5 3 5 1' 3':2 1':2 | 6 4 6 1' 6:2 -:2 | 7 5 7 2' 7:2 5:2 | 1' 5 3 5 1':2 -:2 |
       3' 1' 6 1' 3':2 1':2 | 6 1' 6 4 1:2 -:2 | 2 4 5 7 2':2 7:2 | 1' 5 1' 5 1':2 -:2`,
    ]),
  ],
  wueste: [
    lied([
      'Karawane der Kritzel',
      { tempo: 0.18, tonart: 2, skala: 'harmonisch', klang: 'floete', begleitung: 'schritt' },
      [1, 4, 5, 5, 4, 1, 5, 1],
      `1:3 2 3:2 5:2 | 4 3 2 3 1:2 -:2 | 5:3 7 2':2 7:2 | 5 4 2 4 5:2 -:2 |
       6:3 5 4:2 1:2 | 3 5 3 2 1:2 -:2 | 7,:2 2 4 5:2 2:2 | 1:4 -:4`,
    ]),
    lied([
      'Kamelgalopp',
      { tempo: 0.145, tonart: 9, skala: 'harmonisch', klang: 'zupf', begleitung: 'hops' },
      [1, 4, 5, 1, 6, 4, 5, 1],
      `1 5 1 5 3 5 1':2 | 4 1' 4 1' 6 4 1:2 | 5 2' 5 2' 7 5 2:2 | 1' 5 3 5 1:2 -:2 |
       6 3 6 1' 6 3 1:2 | 4 6 1' 6 4:2 -:2 | 7 5 4 2 7, 2 5:2 | 1 5 3 5 1:2 -:2`,
    ]),
    lied([
      'Sterne über den Dünen',
      { tempo: 0.26, tonart: 4, skala: 'dorisch', klang: 'floete', begleitung: 'wogen' },
      [1, 4, 1, 7, 3, 4, 5, 1],
      `5:4 1':4 | 6:3 4 1:4 | 5:2 3:2 1:4 | 7:3 4 2:4 |
       7:4 3':4 | 6:3 1' 4:4 | 5:2 4:2 2:4 | 1:6 -:2`,
    ]),
  ],
  kinderzimmer: [
    lied([
      'Aufräumen? Später!',
      { tempo: 0.15, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'hops' },
      [1, 1, 4, 5, 1, 6, 5, 1],
      `3 1 3 5 3 1 5,:2 | 1 3 5 3 1':2 -:2 | 6 4 6 1' 6 4 1:2 | 2 5 7 5 2:2 -:2 |
       5 3 5 1' 5 3 1:2 | 6 1' 6 3 1:2 -:2 | 7 5 4 5 2 4 7,:2 | 1 5 3 5 1:2 -:2`,
    ]),
    lied([
      'Seilbahn zum Fensterbrett',
      { tempo: 0.17, tonart: 7, skala: 'lydisch', klang: 'floete', begleitung: 'schritt' },
      [1, 2, 1, 5, 6, 2, 5, 1],
      `1 3 5 1' 7:2 5:2 | 2 4 6 2' 6:2 -:2 | 3 5 1' 3' 1':2 5:2 | 2' 7 5 7 2':2 -:2 |
       6 1' 3' 1' 6:2 3:2 | 4 6 2' 6 4:2 -:2 | 5 7 2' 7 5:2 2:2 | 1':4 -:4`,
    ]),
    lied([
      'Kuscheltierlied',
      { tempo: 0.25, tonart: 5, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 4, 1, 5, 6, 4, 5, 1],
      `3:3 5:3 | 6:4 4:2 | 5:3 3:3 | 2:6 |
       1':3 6:3 | 4:4 6:2 | 5:2 4:2 2:2 | 1:6`,
    ]),
  ],
  roboterstadt: [
    lied([
      'Bip bop bup',
      { tempo: 0.15, tonart: 9, skala: 'moll', klang: 'orgel', begleitung: 'hops' },
      [1, 1, 6, 7, 1, 1, 5, 1],
      `1 1' 1 1' 5 1' 5:2 | 3 5 3 1 5:2 -:2 | 6 3 6 3 1' 6 3:2 | 7 4 7 2' 4:2 -:2 |
       1' 5 1' 5 3' 5 1':2 | 5 3 1 3 5:2 -:2 | 7 2 7 2 5 4 2:2 | 1 1' 1 1' 1:2 -:2`,
    ]),
    lied([
      'Neonregen',
      { tempo: 0.2, tonart: 4, skala: 'dorisch', klang: 'glocke', begleitung: 'wogen' },
      [1, 7, 4, 1, 6, 7, 5, 1],
      `5 1' 3' 1' 5:4 | 4 7 2' 7 4:4 | 6 1' 4' 1' 6:4 | 5 3 1 3 5:4 |
       3 6 1' 6 3':4 | 2' 7 4 7 2':4 | 7 5 2 5 7:4 | 1':4 -:4`,
    ]),
    lied([
      'Roboter tanzen eckig',
      { tempo: 0.165, tonart: 0, skala: 'mixolydisch', klang: 'blech', begleitung: 'schritt' },
      [1, 1, 4, 4, 7, 4, 5, 1],
      `1:2 1:2 3 4 5:2 | 5 - 5 - 3:2 -:2 | 4:2 4:2 6 7 1':2 | 1' - 1' - 6:2 -:2 |
       7:2 7:2 4 2 7,:2 | 6 - 4 - 1:2 -:2 | 5 5 7 7 2':2 5:2 | 1 - 1 - 1:2 -:2`,
    ]),
  ],
  zirkus: [
    lied([
      'Der Löwe hat Lampenfieber',
      { tempo: 0.135, tonart: 5, skala: 'dur', klang: 'blech', begleitung: 'hops' },
      [1, 1, 5, 5, 4, 1, 5, 1],
      `5 4 3 4 5 1' 5:2 | 3 2 1 2 3 5 3:2 | 2 4 5 7 5 4 2:2 | 5 7 2' 7 5:2 -:2 |
       6 5 4 5 6 1' 6:2 | 5 3 5 1' 5:2 -:2 | 7 6 5 4 2 4 7,:2 | 1 5 1 5 1':2 -:2`,
    ]),
    lied([
      'Seehund-Swing',
      { tempo: 0.17, tonart: 0, skala: 'dur', klang: 'zupf', begleitung: 'schritt' },
      [1, 6, 2, 5, 3, 6, 5, 1],
      `3:2 5 1':2 5 3:2 | 1:2 3 6:2 3 1:2 | 2:2 4 6:2 4 2:2 | 5:2 7 5 2:2 -:2 |
       5:2 7 3':2 7 5:2 | 6:2 1' 6 3:2 -:2 | 7:2 5 4:2 2 7,:2 | 1:2 3 5 1:2 -:2`,
    ]),
    lied([
      'Hoch oben auf dem Seil',
      { tempo: 0.21, tonart: 7, skala: 'dur', klang: 'glocke', begleitung: 'walzer' },
      [1, 5, 1, 4, 6, 2, 5, 1],
      `1':2 7 1':2 5 | 2':2 1' 7:3 | 3':2 1' 5:3 | 1':2 6 4:3 |
       3':2 1' 6:3 | 2':2 6 4:3 | 7:2 2' 5:2 7 | 1':4 -:2`,
    ]),
  ],
} satisfies Record<string, readonly [Stueck, ...Stueck[]]>;
