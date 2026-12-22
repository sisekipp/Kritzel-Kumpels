import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { fenster, knopf, oeffneElternbereich, oeffneLevel } from './hilfe.ts';

const imVollbild = (seite: Page) => seite.evaluate(() => document.fullscreenElement !== null);

test('bringt Manifest und Symbole für die App mit', async ({ page, request }) => {
  await page.goto('/');
  const verweis = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(verweis ?? '')).json();
  expect(manifest).toMatchObject({ display: 'fullscreen', start_url: '/', lang: 'de' });
  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  const symbole = [apple, ...manifest.icons.map(({ src }: { src: string }) => src)];
  const antworten = await Promise.all(symbole.map((symbol) => request.get(symbol)));
  for (const antwort of antworten) {
    expect(antwort.headers()['content-type']).toBe('image/png');
  }
});

test('reicht das Angebot des Browsers an die Eltern weiter', async ({ page }) => {
  await oeffneLevel(page);
  await page.evaluate(() => {
    const angebot = new Event('beforeinstallprompt', { cancelable: true });
    Object.defineProperty(angebot, 'prompt', { value: () => (document.title = 'gefragt') });
    dispatchEvent(angebot);
  });
  await oeffneElternbereich(page);
  await knopf(page, 'Als App installieren').click();
  await expect(page).toHaveTitle('gefragt');
  await expect(knopf(page, 'Als App installieren')).toBeHidden();
});

test('erklärt auf iPad und iPhone den Weg über Safari', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: false });
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
  });
  await oeffneLevel(page);
  const eltern = await oeffneElternbereich(page);
  await expect(eltern).toContainText('Zum Home-Bildschirm');
  await expect(eltern).toContainText('den Spielcode von hier in der App eingeben');
});

test('erklärt nichts mehr, sobald das Spiel als App läuft', async ({ page }) => {
  await page.addInitScript(() => {
    const echt = globalThis.matchMedia.bind(globalThis);
    globalThis.matchMedia = (frage) => echt(frage.includes('display-mode') ? 'all' : frage);
  });
  await oeffneLevel(page);
  const eltern = await oeffneElternbereich(page);
  await expect(eltern.getByText('Als App', { exact: true })).toBeHidden();
  await expect(page.locator('.pausenmenue .knopf', { hasText: 'Vollbild' })).toBeHidden();
});

test('spielt auf Knopfdruck im Vollbild und pausiert, wenn es endet', async ({ page }) => {
  await oeffneLevel(page);
  await knopf(page, 'Pause').click();
  await knopf(page, 'Vollbild').click();
  await expect.poll(() => imVollbild(page)).toBe(true);
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
  await page.evaluate(() => document.exitFullscreen());
  await expect(fenster(page, 'Pause')).toBeVisible();
  await expect(knopf(page, 'Vollbild')).toHaveText('Vollbild');
});

test('zeigt keinen Knopf, wenn der Browser kein Vollbild kann', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: false });
  });
  await oeffneLevel(page);
  await knopf(page, 'Pause').click();
  await expect(knopf(page, 'Album')).toBeVisible();
  await expect(knopf(page, 'Vollbild')).toBeHidden();
});

test.describe('mit Touch', () => {
  test.use({ hasTouch: true });

  test('füllt nach der ersten Berührung den Bildschirm, bis es abgeschaltet wird', async ({
    page,
  }) => {
    await oeffneLevel(page);
    expect(await imVollbild(page)).toBe(false);
    await page.touchscreen.tap(500, 300);
    await expect.poll(() => imVollbild(page)).toBe(true);
    await knopf(page, 'Pause').tap();
    await knopf(page, 'Vollbild beenden').tap();
    await expect.poll(() => imVollbild(page)).toBe(false);
    await knopf(page, 'Weiterspielen').tap();
    await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
    await page.touchscreen.tap(500, 300);
    await page.waitForTimeout(500);
    expect(await imVollbild(page)).toBe(false);
  });
});
