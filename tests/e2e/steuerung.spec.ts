import { expect, test } from '@playwright/test';
import type { CDPSession, Locator, Page } from '@playwright/test';
import { oeffneSpiel } from './hilfe.ts';

async function mitte(taste: Locator): Promise<{ x: number; y: number }> {
  const kasten = await taste.boundingBox();
  if (kasten === null) {
    throw new Error('Taste ist nicht sichtbar');
  }
  expect(Math.min(kasten.width, kasten.height)).toBeGreaterThanOrEqual(60);
  return { x: kasten.x + kasten.width / 2, y: kasten.y + kasten.height / 2 };
}

const beruehre = async (
  sitzung: CDPSession,
  type: 'touchStart' | 'touchMove' | 'touchEnd',
  touchPoints: { x: number; y: number; id: number }[],
) => sitzung.send('Input.dispatchTouchEvent', { type, touchPoints });

const taste = (seite: Page, name: string) => seite.getByRole('button', { name });

test.describe('auf dem Handy', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('läuft und springt mit zwei Daumen zugleich', async ({ page }) => {
    const fehler = await oeffneSpiel(page);
    const wurzel = page.locator('html');
    const rechts = { ...(await mitte(taste(page, 'Nach rechts laufen'))), id: 1 };
    const links = { ...(await mitte(taste(page, 'Nach links laufen'))), id: 1 };
    const springen = { ...(await mitte(taste(page, 'Springen'))), id: 2 };
    const sitzung = await page.context().newCDPSession(page);
    await beruehre(sitzung, 'touchStart', [rechts]);
    await expect(wurzel).toHaveAttribute('data-laeuft', 'rechts');
    await beruehre(sitzung, 'touchStart', [rechts, springen]);
    await expect(wurzel).toHaveAttribute('data-gesprungen', 'ja');
    await expect(wurzel).toHaveAttribute('data-laeuft', 'rechts');
    await beruehre(sitzung, 'touchMove', [links, springen]);
    await expect(wurzel).toHaveAttribute('data-laeuft', 'links');
    await beruehre(sitzung, 'touchEnd', []);
    await expect(wurzel).toHaveAttribute('data-laeuft', 'nein');
    expect(fehler).toEqual([]);
  });
});

for (const [code, richtung] of [
  ['ArrowRight', 'rechts'],
  ['KeyA', 'links'],
  ['KeyD', 'rechts'],
  ['ArrowLeft', 'links'],
] as const) {
  test(`läuft mit ${code} nach ${richtung} und bleibt beim Loslassen stehen`, async ({ page }) => {
    await oeffneSpiel(page);
    const wurzel = page.locator('html');
    await page.keyboard.down(code);
    await expect(wurzel).toHaveAttribute('data-laeuft', richtung);
    await page.keyboard.up(code);
    await expect(wurzel).toHaveAttribute('data-laeuft', 'nein');
  });
}

test('springt mit der Leertaste und blendet die Bildschirmtasten aus', async ({ page }) => {
  await oeffneSpiel(page);
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-gesprungen', 'ja');
  await expect(taste(page, 'Springen')).toBeHidden();
});
