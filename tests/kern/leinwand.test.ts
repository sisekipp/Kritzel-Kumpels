import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { berechneLeinwand } from '../../src/spiel/kern/leinwand.ts';
import type { Stufe } from '../../src/spiel/kern/leinwand.ts';

const iPad = { breite: 1366, hoehe: 1024 };

describe('berechneLeinwand', () => {
  it.each<[Stufe, number]>([
    [1, 2048 * 1536],
    [2, 2048 * 1536],
    [3, 1600 * 1200],
    [4, 1366 * 1024],
  ])('nutzt auf dem iPad in Stufe %i die erlaubten Bildpunkte aus', (stufe, erlaubt) => {
    const { breite, hoehe } = berechneLeinwand(iPad, 2, stufe);
    expect(breite * hoehe).toBeLessThanOrEqual(erlaubt);
    expect(breite * hoehe).toBeGreaterThan(erlaubt * 0.99);
  });

  it('zeichnet nie feiner als der Bildschirm', () => {
    expect(berechneLeinwand({ breite: 1280, hoehe: 720 }, 1, 1)).toEqual({
      breite: 1280,
      hoehe: 720,
      massstab: 720 / 1024,
    });
  });

  it('behält bei jedem Fenster das Format und die Obergrenze', async () => {
    const seite = fc.integer({ min: 200, max: 6000 });
    await fc.assert(
      fc.property(seite, seite, fc.constantFrom(1, 2, 3), (breite, hoehe, dichte) => {
        const leinwand = berechneLeinwand({ breite, hoehe }, dichte, 1);
        expect(leinwand.breite * leinwand.hoehe).toBeLessThanOrEqual(2048 * 1536);
        expect(Math.abs(leinwand.breite - (leinwand.hoehe * breite) / hoehe)).toBeLessThan(
          1 + breite / hoehe,
        );
      }),
    );
  });

  it('bleibt auch bei winzigen Fenstern zeichenbar', () => {
    expect(berechneLeinwand({ breite: 0.4, hoehe: 0.4 }, 1, 1)).toMatchObject({
      breite: 1,
      hoehe: 1,
    });
  });
});
