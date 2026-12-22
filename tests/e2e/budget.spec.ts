import { expect, test } from '@playwright/test';

/** Aus design.md; die dichtesten Stellen des Levels: Start, Schacht, Geheimgang, Wolke, Ziel. */
const HOECHSTENS = 40;

for (const ort of [1500, 4300, 7300, 10_900, 13_500]) {
  test(`braucht bei ${ort} höchstens ${HOECHSTENS} Zeichenaufrufe`, async ({ page }) => {
    await page.goto(`/?messung=1&level=1&dauer=1&ort=${ort}`);
    const tafel = page.locator('.messtafel[data-ergebnis]');
    await expect(tafel).toBeVisible({ timeout: 25_000 });
    const aufrufe = Number(await tafel.getAttribute('data-zeichenaufrufe'));
    expect(aufrufe).toBeGreaterThan(0);
    expect(aufrufe).toBeLessThanOrEqual(HOECHSTENS);
  });
}
