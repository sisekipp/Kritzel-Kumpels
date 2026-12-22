import { expect, test } from '@playwright/test';
import type { Browser, Page } from '@playwright/test';
import {
  fenster,
  knopf,
  legeSpielstandAb,
  liesAlbum,
  oeffneElternbereich,
  oeffneLevel,
} from './hilfe.ts';

const SUPERHUND = 9980;
const PUPSMANN = 3880;
const ROBOTER = 7600;

async function neuesGeraet(browser: Browser): Promise<Page> {
  return (await browser.newContext({ viewport: { width: 1024, height: 768 } })).newPage();
}

/** Schließt alle offenen Fenster, das oberste zuerst. */
async function schliesseFenster(seite: Page): Promise<void> {
  await expect(async () => {
    await seite.keyboard.press('Escape');
    await expect(seite.locator('dialog[open]')).toHaveCount(0, { timeout: 100 });
  }).toPass();
}

async function ladeCode(seite: Page, code: string): Promise<void> {
  const eltern = await oeffneElternbereich(seite);
  await eltern.getByLabel('Spielcode eingeben').fill(code);
  await eltern.getByRole('button', { name: 'Laden' }).click();
}

test('steht nach dem Schließen und Öffnen wieder im Album', async ({ page }) => {
  await oeffneLevel(page, SUPERHUND);
  await expect(page.locator('.fund')).toContainText('Superhund');
  await oeffneLevel(page);
  expect(await liesAlbum(page)).toContain('Superhund');
});

test('beginnt mit beschädigten Daten neu, statt abzustürzen', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('kritzel-kumpels/spielstand', '{"format":1,"figuren":');
  });
  const fehler = await oeffneLevel(page);
  expect(await liesAlbum(page)).toHaveLength(1);
  expect(fehler).toEqual([]);
});

test('führt offline gefundene Figuren zweier Geräte zusammen', async ({ browser }) => {
  test.setTimeout(120_000);
  const [eins, zwei] = await Promise.all([neuesGeraet(browser), neuesGeraet(browser)]);
  await Promise.all([oeffneLevel(eins, SUPERHUND), oeffneLevel(zwei)]);
  const eltern = await oeffneElternbereich(eins);
  const code = await eltern.getByLabel('Spielcode', { exact: true }).innerText();
  await expect(async () => {
    await schliesseFenster(zwei);
    await ladeCode(zwei, code);
    await expect(fenster(zwei, 'Für Eltern')).toContainText('Geladen', { timeout: 3000 });
  }).toPass({ timeout: 30_000 });

  // Ohne Verbindung findet jedes Gerät eine andere Figur
  await Promise.all([
    eins.route('**/api/spielstand', (anfrage) => anfrage.abort()),
    zwei.route('**/api/spielstand', (anfrage) => anfrage.abort()),
  ]);
  await Promise.all([oeffneLevel(eins, ROBOTER), oeffneLevel(zwei, PUPSMANN)]);
  await expect(eins.locator('.fund')).toContainText('Roboter');
  await expect(zwei.locator('.fund')).toContainText('Pups-Mann');

  await Promise.all([eins.unroute('**/api/spielstand'), zwei.unroute('**/api/spielstand')]);
  for (const seite of [zwei, eins, zwei]) {
    // oxlint-disable-next-line no-await-in-loop -- die Reihenfolge des Abgleichs ist hier der Test
    await Promise.all([
      seite.waitForResponse('**/api/spielstand'),
      seite.evaluate(() => dispatchEvent(new Event('online'))),
    ]);
  }
  const alle = expect.arrayContaining(['Superhund', 'Roboter', 'Pups-Mann']);
  expect(await liesAlbum(eins)).toEqual(alle);
  expect(await liesAlbum(zwei)).toEqual(alle);
  // Sonst laufen beide Spiele weiter und bremsen den nächsten Test aus
  await Promise.all([eins.context().close(), zwei.context().close()]);
});

test('sichert nur Spielwerte und holt eine fehlgeschlagene Sicherung nach', async ({ page }) => {
  let gestoert = true;
  const gesendet: unknown[] = [];
  await page.route('**/api/spielstand', async (anfrage) => {
    gesendet.push(anfrage.request().postDataJSON());
    await (gestoert ? anfrage.abort() : anfrage.continue());
  });
  await oeffneLevel(page, SUPERHUND);
  await expect.poll(() => gesendet.length, { timeout: 10_000 }).toBeGreaterThan(0);
  expect(Object.keys(Object(gesendet[0])).toSorted()).toEqual([
    'figuren',
    'format',
    'geschafft',
    'stifte',
    'zeitpunkt',
  ]);
  gestoert = false;
  const antwort = await page.waitForResponse('**/api/spielstand', { timeout: 15_000 });
  expect(antwort.status()).toBe(200);
});

test('öffnet den Elternbereich nicht bei kurzem Tippen', async ({ page }) => {
  await oeffneLevel(page);
  await knopf(page, 'Pause').click();
  await knopf(page, /Für Eltern/u).click({ delay: 800 });
  await page.waitForTimeout(2800);
  await expect(fenster(page, 'Für Eltern')).toBeHidden();
});

test('lässt bei unbekanntem Code alles, wie es ist', async ({ page }) => {
  await legeSpielstandAb(page, ['koenig']);
  await oeffneLevel(page);
  await ladeCode(page, '0000 0000 0000');
  const eltern = fenster(page, 'Für Eltern');
  await expect(eltern).toContainText('Diesen Spielcode gibt es nicht');
  await eltern.getByLabel('Spielcode eingeben').fill('zu kurz');
  await eltern.getByRole('button', { name: 'Laden' }).click();
  await expect(eltern).toContainText('kein vollständiger Spielcode');
  await schliesseFenster(page);
  expect(await liesAlbum(page)).toContain('König');
});

test('löscht erst auf dem Gerät und online, sobald die Verbindung zurück ist', async ({ page }) => {
  await oeffneLevel(page, SUPERHUND);
  const eltern = await oeffneElternbereich(page);
  const code = await eltern.getByLabel('Spielcode', { exact: true }).innerText();
  await page.route('**/api/spielstand', (anfrage) => anfrage.abort());
  await eltern.getByRole('button', { name: 'Spielstand löschen' }).click();
  await eltern.getByRole('button', { name: 'Ja, löschen' }).click();
  await expect(eltern).toContainText('Online ist der Spielstand noch nicht gelöscht');
  await page.unroute('**/api/spielstand');
  await eltern.getByRole('button', { name: 'Noch einmal versuchen' }).click();
  await expect(eltern).toContainText('Alles gelöscht.');
  const antwort = await page.request.get('/api/spielstand', {
    headers: { Authorization: `Spielcode ${code.replaceAll(' ', '')}` },
  });
  expect(antwort.status()).toBe(410);
  await eltern.getByRole('button', { name: 'Neu beginnen' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-level', 'laeuft');
});
