import { expect, test } from '@playwright/test';
import {
  fenster,
  knopf,
  legeSpielstandAb,
  liesAlbum,
  liesOrt,
  oeffneLevel,
  oeffneSpiel,
  warteAufHoehe,
} from './hilfe.ts';

test('erzählt beim ersten Start die Geschichte und läuft danach auf der Karte zu Level 1', async ({
  page,
}) => {
  const fehler = await oeffneSpiel(page, '?stufe=4');
  const wurzel = page.locator('html');
  await expect(wurzel).toHaveAttribute('data-szene', 'geschichte');
  // Ohne Grafikkarte läuft die Geschichte viel langsamer als in Echtzeit
  await expect(wurzel).toHaveAttribute('data-szene', 'karte', { timeout: 60_000 });
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await page.reload();
  await expect(wurzel).toHaveAttribute('data-szene', 'karte');
  expect(fehler).toEqual([]);
});

for (const [womit, ueberspringe] of [
  ['Tippen', (seite) => seite.mouse.click(500, 300)],
  ['Taste', (seite) => seite.keyboard.press('Enter')],
] satisfies [string, (seite: import('@playwright/test').Page) => Promise<void>][]) {
  test(`überspringt die Geschichte mit: ${womit}`, async ({ page }) => {
    await oeffneSpiel(page, '?stufe=4');
    const wurzel = page.locator('html');
    await expect(wurzel).toHaveAttribute('data-szene', 'geschichte');
    await ueberspringe(page);
    // Von allein endet die Geschichte frühestens nach 7,6 Sekunden
    await expect(wurzel).toHaveAttribute('data-szene', 'karte', { timeout: 7000 });
  });
}

test('feiert einen Fund und behält ihn nach einem Sturz', async ({ page }) => {
  const fehler = await oeffneLevel(page, 9980);
  await expect(page.locator('.fund')).toContainText('Superhund');
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => liesOrt(page), { intervals: [50] }).toBeGreaterThan(10_200);
  await expect.poll(() => liesOrt(page), { intervals: [50] }).toBeLessThan(10_100);
  await page.keyboard.up('ArrowRight');
  const stifte = Number(await page.getByLabel('Gesammelte Buntstifte').innerText());
  expect(stifte).toBeGreaterThan(0);
  expect(await liesAlbum(page)).toContain('Superhund');
  expect(fehler).toEqual([]);
});

test('sammelt die Figuren am Kärtchen und lässt sich erneut spielen', async ({ page }) => {
  await legeSpielstandAb(page, ['koenig', 'superhund']);
  await oeffneLevel(page, 13_850);
  await page.keyboard.down('ArrowRight');
  const abschluss = fenster(page, 'Geschafft!');
  await expect(abschluss).toBeVisible({ timeout: 20_000 });
  await page.keyboard.up('ArrowRight');
  await expect(abschluss).toContainText('2 von 7 Figuren');
  await knopf(page, 'Album').click();
  await expect(fenster(page, 'Album').locator('.gefunden')).toHaveCount(3);
  await knopf(page, 'Zurück').click();
  await knopf(page, 'Nochmal spielen').click();
  await expect(page.locator('html')).toHaveAttribute('data-level', 'laeuft');
  await expect(page.locator('html')).toHaveAttribute('data-pause', 'nein');
  await expect.poll(() => liesOrt(page)).toBe(13_850);
});

test('zeigt drei gefundene Figuren mit Namen und 37 Schattenrisse', async ({ page }) => {
  await legeSpielstandAb(page, ['koenig', 'dackel']);
  await oeffneLevel(page);
  const namen = await liesAlbum(page);
  expect(namen.map((name) => name.trim())).toEqual([
    'Der mit der roten Mütze',
    'König',
    'Extralanger Dackel',
  ]);
  const fehlende = fenster(page, 'Album').locator('.fehlt');
  await expect(fehlende).toHaveCount(37);
  expect((await fehlende.allInnerTexts()).join('').trim()).toBe('');
});

test('gibt nur dem Müllmann den Geheimweg frei', async ({ page }) => {
  await legeSpielstandAb(page, ['muellmann']);
  await oeffneLevel(page, 6700);
  const wurzel = page.locator('html');
  await page.keyboard.down('ArrowRight');
  await expect(wurzel).toHaveAttribute('data-ort', '6850');
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(500);
  await expect(wurzel).toHaveAttribute('data-ort', '6850');
  await page.keyboard.press('KeyQ');
  await expect(wurzel).toHaveAttribute('data-figur', 'muellmann');
  await page.keyboard.press('KeyE', { delay: 200 });
  await expect.poll(() => liesOrt(page)).toBeGreaterThan(7100);
});

test('bleibt bei der alten Figur, wenn die neue nicht in den Schacht passt', async ({ page }) => {
  await legeSpielstandAb(page, ['pupsmann', 'superhund']);
  await oeffneLevel(page, 4365);
  const wurzel = page.locator('html');
  await page.keyboard.press('KeyQ');
  await expect(wurzel).toHaveAttribute('data-figur', 'pupsmann');
  await page.keyboard.press('Space');
  await warteAufHoehe(page, 150);
  await page.keyboard.press('Space');
  await warteAufHoehe(page, 250);
  await page.keyboard.press('KeyQ');
  await expect(page.locator('.hinweis')).toContainText('zu eng');
  await expect(wurzel).toHaveAttribute('data-figur', 'pupsmann');
});

test('merkt sich, dass die Musik aus ist, und lässt die Geräusche an', async ({ page }) => {
  await oeffneLevel(page);
  await knopf(page, 'Pause').click();
  await knopf(page, 'Musik').click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-level', 'laeuft');
  await knopf(page, 'Pause').click();
  await expect(knopf(page, 'Musik')).toHaveAttribute('aria-pressed', 'false');
  await expect(knopf(page, 'Geräusche')).toHaveAttribute('aria-pressed', 'true');
});
