import { expect, test } from '@playwright/test';
import { fenster, knopf, liesOrt, oeffneLevel } from './hilfe.ts';

test('lässt nur den Feuerwehrmann am Feuer vorbei und schlägt ihn vor', async ({ page }) => {
  const fehler = await oeffneLevel(page, 900, 22);
  const wurzel = page.locator('html');
  await expect(knopf(page, /Wechseln.*Feuerwehrmann|Feuerwehrmann.*wechseln/iu)).toBeVisible();
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => liesOrt(page)).toBeGreaterThan(1200);
  await page.waitForTimeout(600);
  expect(await liesOrt(page)).toBeLessThan(1300);
  await page.keyboard.press('KeyQ');
  await expect(wurzel).toHaveAttribute('data-figur', 'feuerwehrmann');
  await page.keyboard.press('KeyE', { delay: 200 });
  await expect.poll(() => liesOrt(page)).toBeGreaterThan(1560);
  expect(fehler).toEqual([]);
});

test('baut mit dem Bauarbeiter eine Brücke, die trägt', async ({ page }) => {
  const fehler = await oeffneLevel(page, 1960, 26);
  await page.keyboard.press('KeyQ');
  await expect(page.locator('html')).toHaveAttribute('data-figur', 'bauarbeiter');
  await page.keyboard.press('KeyE', { delay: 200 });
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => liesOrt(page), { timeout: 15_000 }).toBeGreaterThan(3050);
  expect(fehler).toEqual([]);
});

test('nimmt im großen Team mit einem Tipp genau die gewünschte Figur', async ({ page }) => {
  const fehler = await oeffneLevel(page, 640, 40);
  const leiste = page.locator('.figurenleiste');
  await expect(leiste.getByRole('button')).toHaveCount(9);
  await knopf(page, 'Ritter nehmen').click();
  await expect(page.locator('html')).toHaveAttribute('data-figur', 'ritter');
  await expect(knopf(page, 'Ritter nehmen')).toHaveAttribute('aria-pressed', 'true');
  expect(fehler).toEqual([]);
});

test('zeigt außerhalb der Team-Level keine Leiste', async ({ page }) => {
  await oeffneLevel(page, 640, 21);
  await expect(page.locator('.figurenleiste')).toBeHidden();
});

test('feiert am Ziel das ganze Team und zählt niemanden, der gar nicht versteckt war', async ({
  page,
}) => {
  await oeffneLevel(page, 11_700, 22);
  await page.keyboard.down('ArrowRight');
  const ende = fenster(page, 'Geschafft!');
  await expect(ende).toBeVisible({ timeout: 20_000 });
  await expect(ende.locator('.figurenbild')).toHaveCount(3);
  await expect(ende.locator('.zahlen')).not.toContainText('Figuren');
});
