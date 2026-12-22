import { expect, test } from '@playwright/test';
import type { CDPSession, Locator } from '@playwright/test';
import { fenster, knopf, legeSpielstandAb, oeffneLevel } from './hilfe.ts';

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

test.describe('auf dem Handy', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('läuft und springt mit zwei Daumen zugleich', async ({ page }) => {
    const fehler = await oeffneLevel(page);
    const wurzel = page.locator('html');
    const rechts = { ...(await mitte(knopf(page, 'Nach rechts laufen'))), id: 1 };
    const links = { ...(await mitte(knopf(page, 'Nach links laufen'))), id: 1 };
    const springen = { ...(await mitte(knopf(page, 'Springen'))), id: 2 };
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

  test('zeigt alle Tasten in Fingergröße, ohne dass der Browser zoomt oder scrollt', async ({
    page,
  }) => {
    await legeSpielstandAb(page, ['superhund']);
    await oeffneLevel(page);
    for (const name of ['Fähigkeit einsetzen', 'Pause', /Wechseln zu/u]) {
      // oxlint-disable-next-line no-await-in-loop -- eine Taste nach der anderen
      await mitte(knopf(page, name));
    }
    await page.touchscreen.tap(400, 150);
    await page.touchscreen.tap(400, 150);
    const ansicht = await page.evaluate(() => ({
      zoom: visualViewport?.scale,
      weg: scrollY,
      auswahl: String(getSelection()),
      gesten: getComputedStyle(document.body).touchAction,
    }));
    expect(ansicht).toEqual({ zoom: 1, weg: 0, auswahl: '', gesten: 'none' });
  });
});

for (const [code, richtung] of [
  ['ArrowRight', 'rechts'],
  ['KeyA', 'links'],
  ['KeyD', 'rechts'],
  ['ArrowLeft', 'links'],
] as const) {
  test(`läuft mit ${code} nach ${richtung} und bleibt beim Loslassen stehen`, async ({ page }) => {
    await oeffneLevel(page);
    const wurzel = page.locator('html');
    await page.keyboard.down(code);
    await expect(wurzel).toHaveAttribute('data-laeuft', richtung);
    await page.keyboard.up(code);
    await expect(wurzel).toHaveAttribute('data-laeuft', 'nein');
  });
}

test('springt mit der Leertaste und blendet die Bildschirmtasten aus', async ({ page }) => {
  await oeffneLevel(page);
  await page.keyboard.press('Space');
  await expect(page.locator('html')).toHaveAttribute('data-gesprungen', 'ja');
  await expect(knopf(page, 'Springen')).toBeHidden();
});

test('wechselt mit Q die Figur, fliegt mit E und pausiert mit Escape', async ({ page }) => {
  await legeSpielstandAb(page, ['superhund']);
  await oeffneLevel(page);
  const wurzel = page.locator('html');
  await expect(wurzel).toHaveAttribute('data-figur', 'original1');
  await page.keyboard.press('KeyQ');
  await expect(wurzel).toHaveAttribute('data-figur', 'superhund');
  await page.keyboard.down('KeyE');
  await expect(wurzel).toHaveAttribute('data-luft', 'ja');
  await page.keyboard.up('KeyE');
  await expect(wurzel).toHaveAttribute('data-luft', 'nein');
  await page.keyboard.press('Escape');
  await expect(fenster(page, 'Pause')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(wurzel).toHaveAttribute('data-pause', 'nein');
  await page.keyboard.press('KeyQ');
  await expect(wurzel).toHaveAttribute('data-figur', 'original1');
});
