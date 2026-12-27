import { expect, test } from '@playwright/test';

/** Aus design.md; die dichtesten Stellen jedes Levels, dazu Wasser, Kanonen, Tore und Zauber. */
const HOECHSTENS = 40;
const STELLEN = [
  [1, [1500, 4300, 7300, 10_900, 13_500]],
  [2, [1500, 6300, 8950, 9700]],
  [3, [4200, 5800, 9000]],
  [4, [3500, 9200, 11_000]],
  [5, [4600, 7300, 9900]],
  [6, [4100, 6200, 9500]],
  [7, [2320, 4500, 8300]],
  [8, [2700, 7930, 8800]],
  [9, [2500, 5200, 6900, 11_000]],
  [10, [1000, 3700, 7900]],
  [11, [700, 5700]],
  [12, [1700, 3400]],
  [13, [900, 4900, 6900]],
  [14, [1900, 4100]],
  [15, [1700, 2700]],
  [16, [1700, 5200]],
  [17, [1200, 5400]],
  [18, [1650, 8200]],
  [19, [1400, 7850]],
  [20, [800, 9500]],
  [21, [900, 3700]],
  [22, [1100, 6800]],
  [23, [2100, 3500]],
  [24, [1900, 4300]],
  [25, [1200, 4300]],
  [26, [1900, 6700]],
  [27, [1900, 5100]],
  [28, [900, 6900]],
  [29, [1500, 2700]],
  [30, [1900, 8700]],
  [31, [900, 5400]],
  [32, [1000, 5100]],
  [33, [2100, 6200]],
  [34, [1700, 6700]],
  [35, [1000, 2700]],
  [36, [1900, 7500]],
  [37, [1000, 6900]],
  [38, [1500, 5000]],
  [39, [1000, 3700]],
  [40, [4100, 8900]],
] as const;

for (const [level, orte] of STELLEN) {
  for (const ort of orte) {
    test(`braucht in Level ${level} bei ${ort} höchstens ${HOECHSTENS} Zeichenaufrufe`, async ({
      page,
    }) => {
      await page.goto(`/?messung=1&level=${level}&dauer=1&ort=${ort}`);
      const tafel = page.locator('.messtafel[data-ergebnis]');
      await expect(tafel).toBeVisible({ timeout: 25_000 });
      const aufrufe = Number(await tafel.getAttribute('data-zeichenaufrufe'));
      expect(aufrufe).toBeGreaterThan(0);
      expect(aufrufe).toBeLessThanOrEqual(HOECHSTENS);
    });
  }
}
