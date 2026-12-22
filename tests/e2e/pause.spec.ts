import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { fenster, knopf, liesOrt, oeffneLevel } from './hilfe.ts';

/** Ein echter App-Wechsel lässt sich im Testbrowser nicht auslösen, seine Meldung schon. */
async function verdecke(seite: Page, verdeckt: boolean): Promise<void> {
  await seite.evaluate((hidden) => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
    document.dispatchEvent(new Event('visibilitychange'));
  }, verdeckt);
}

async function erwarteStillstand(seite: Page): Promise<void> {
  const vorher = await liesOrt(seite);
  await seite.keyboard.down('ArrowRight');
  await seite.waitForTimeout(700);
  await seite.keyboard.up('ArrowRight');
  expect(await liesOrt(seite)).toBe(vorher);
}

test('hält mit dem Pausenknopf an und spielt danach weiter', async ({ page }) => {
  await oeffneLevel(page);
  await knopf(page, 'Pause').click();
  await expect(fenster(page, 'Pause')).toBeVisible();
  await erwarteStillstand(page);
  await knopf(page, 'Weiterspielen').click();
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => liesOrt(page)).toBeGreaterThan(800);
});

test('ist nach einem App-Wechsel unverändert pausiert', async ({ page }) => {
  await oeffneLevel(page);
  const vorher = await liesOrt(page);
  await verdecke(page, true);
  await verdecke(page, false);
  await expect(fenster(page, 'Pause')).toBeVisible();
  await erwarteStillstand(page);
  expect(await liesOrt(page)).toBe(vorher);
  await knopf(page, 'Weiterspielen').click();
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
});

test('bittet im Hochformat ums Zurückdrehen und bleibt danach pausiert', async ({ page }) => {
  await oeffneLevel(page);
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(fenster(page, 'Bitte drehen')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'ja');
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(fenster(page, 'Bitte drehen')).toBeHidden();
  await expect(fenster(page, 'Pause')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'ja');
});

test('wartet auch dann auf das Querformat, wenn das Spiel hochkant geöffnet wird', async ({
  page,
}) => {
  await page.setViewportSize({ width: 768, height: 1024 });
  await oeffneLevel(page);
  await expect(fenster(page, 'Bitte drehen')).toBeVisible();
  await erwarteStillstand(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
});
