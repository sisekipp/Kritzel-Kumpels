import { expect, test } from '@playwright/test';
import { oeffneSpiel } from './hilfe.ts';

test('zeichnet eine bunte, bewegte Welt ohne Fehler', async ({ page }) => {
  const fehler = await oeffneSpiel(page);
  const erstes = await page.screenshot();
  await page.waitForTimeout(500);
  const zweites = await page.screenshot();
  expect(erstes.byteLength).toBeGreaterThan(100_000);
  expect(zweites.equals(erstes)).toBe(false);
  expect(fehler).toEqual([]);
});

test('füllt das Fenster auch nach einer Größenänderung', async ({ page }) => {
  await oeffneSpiel(page);
  await page.setViewportSize({ width: 1200, height: 600 });
  const leinwand = page.locator('canvas');
  await expect(leinwand).toHaveAttribute('width', '1200');
  expect(await leinwand.boundingBox()).toMatchObject({ x: 0, y: 0, width: 1200, height: 600 });
});

test('zeigt nach der Messung ein Ergebnis und hält das Budget an Zeichenaufrufen ein', async ({
  page,
}) => {
  await oeffneSpiel(page, '?messung=1&dauer=1');
  const tafel = page.locator('.messtafel[data-ergebnis]');
  await expect(tafel).toContainText('Bilder je Sekunde', { timeout: 20_000 });
  const aufrufe = Number(await tafel.getAttribute('data-zeichenaufrufe'));
  expect(aufrufe).toBeGreaterThan(0);
  expect(aufrufe).toBeLessThanOrEqual(40);
});
