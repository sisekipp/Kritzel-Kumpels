import { expect, test } from '@playwright/test';

/** Aus design.md; die dichtesten Stellen jedes Levels, dazu Wasser, Kanonen, Tore und Zauber. */
const HOECHSTENS = 40;
const STELLEN = [
  [1, [1500, 4300, 7300, 10_900, 13_500]],
  [2, [1500, 6300, 9700]],
  [3, [4200, 5800, 9000]],
  [4, [3500, 9200, 11_000]],
  [5, [4600, 7300, 9900]],
  [6, [4100, 6200, 9500]],
  [7, [2320, 4500, 8300]],
  [8, [2700, 6685, 8800]],
  [9, [2500, 5200, 11_000]],
  [10, [1000, 3700, 7900]],
  [11, [700, 5700]],
  [12, [1700, 3400]],
  [13, [900, 4900]],
  [14, [1900, 4100]],
  [15, [1700, 2700]],
  [16, [1700, 5200]],
  [17, [1200, 5400]],
  [18, [1650, 8200]],
  [19, [1400, 7850]],
  [20, [800, 9500]],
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
