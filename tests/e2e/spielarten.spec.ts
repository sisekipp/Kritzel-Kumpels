import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { oeffneLevel, warteAufHoehe } from './hilfe.ts';

const wert = async (seite: Page, name: 'ort' | 'hoehe') =>
  Number(await seite.locator('html').getAttribute(`data-${name}`));

const warteAufOrt = (seite: Page, ort: number) =>
  seite.waitForFunction((ziel) => Number(document.documentElement.dataset['ort']) > ziel, ort);

test('saust auf dem Jahrmarkt von selbst los', async ({ page }) => {
  const fehler = await oeffneLevel(page, 6450, 9);
  await expect(page.locator('.hinweis')).toContainText('saust');
  await warteAufOrt(page, 6900);
  expect(fehler).toEqual([]);
});

test('fliegt im Wolkenland mit jedem Tippen höher', async ({ page }) => {
  const fehler = await oeffneLevel(page, 6800, 13);
  await expect(async () => {
    await page.keyboard.press('Space', { delay: 40 });
    expect(await wert(page, 'hoehe')).toBeGreaterThan(450);
  }).toPass({ intervals: [200] });
  expect(fehler).toEqual([]);
});

test('hüpft im Naschland ohne Tastendruck immer weiter', async ({ page }) => {
  const fehler = await oeffneLevel(page, 7400, 8);
  await warteAufHoehe(page, 200);
  expect(fehler).toEqual([]);
});

test('bleibt am Strand vor dem Gatter stehen, solange Küken fehlen', async ({ page }) => {
  test.slow();
  const fehler = await oeffneLevel(page, 2200, 2);
  await page.keyboard.down('ArrowRight');
  await warteAufOrt(page, 2400);
  await page.waitForTimeout(600);
  expect(await wert(page, 'ort')).toBeLessThan(2450);
  await page.keyboard.up('ArrowRight');
  expect(fehler).toEqual([]);
});

test('läuft im Schnee mit dem Superhund um die Wette', async ({ page }) => {
  const fehler = await oeffneLevel(page, 300, 4);
  await page.keyboard.down('ArrowRight');
  await warteAufOrt(page, 800);
  await page.keyboard.up('ArrowRight');
  expect(fehler).toEqual([]);
});
