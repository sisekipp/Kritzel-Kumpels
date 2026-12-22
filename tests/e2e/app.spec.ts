import { expect, test as basis } from '@playwright/test';
import type { Page } from '@playwright/test';
import { fenster, knopf, legeSpielstandAb, liesAlbum } from './hilfe.ts';
import { starteTestserver } from './testserver.ts';
import type { Testserver } from './testserver.ts';

const test = basis.extend<{ server: Testserver }>({
  // oxlint-disable-next-line no-empty-pattern -- Playwright verlangt hier ein Objektmuster
  server: async ({}, benutze) => {
    const server = await starteTestserver();
    await benutze(server);
    await server.halteAn();
  },
});
test.use({ serviceWorkers: 'allow' });

async function oeffne(seite: Page, { adresse }: Testserver, ort: number): Promise<void> {
  await seite.goto(`${adresse}/?stufe=4&ort=${ort}`);
  await expect(seite.locator('html')).toHaveAttribute('data-szene', 'level');
}

/** Bereit ist der Service Worker, sobald er die Seite versorgt: Dann liegt alles auf dem Gerät. */
async function warteAufDienst(seite: Page): Promise<void> {
  await seite.waitForFunction(() => navigator.serviceWorker.controller !== null);
}

const laeuftNeu = (seite: Page) => seite.locator('script[src$="index-neu.js"]');

/** Die Seite sieht nach, sobald sie wieder sichtbar wird. */
async function bemerkeNeueFassung(seite: Page, server: Testserver): Promise<void> {
  await warteAufDienst(seite);
  server.veroeffentlicheNeue();
  await seite.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await seite.waitForFunction(
    async () => (await caches.match('/assets/index-neu.js')) !== undefined,
  );
  await expect(
    seite.locator('.pausenmenue .knopf', { hasText: 'Neue Version' }),
  ).not.toHaveAttribute('hidden');
}

test('startet nach dem ersten Besuch auch ohne Netz', async ({ page, server }) => {
  const fehler: string[] = [];
  page.on('pageerror', ({ message }) => fehler.push(message));
  await oeffne(page, server, 640);
  await warteAufDienst(page);
  await server.halteAn();
  await oeffne(page, server, 640);
  await page.keyboard.down('ArrowRight');
  await expect(page.locator('html')).toHaveAttribute('data-laeuft', 'rechts');
  await expect
    .poll(async () => Number(await page.locator('html').getAttribute('data-ort')))
    .toBeGreaterThan(800);
  expect(fehler).toEqual([]);
});

test('öffnet nach einer Veröffentlichung sofort die neue Fassung', async ({ page, server }) => {
  await oeffne(page, server, 640);
  await warteAufDienst(page);
  server.veroeffentlicheNeue();
  await oeffne(page, server, 640);
  await expect(laeuftNeu(page)).toHaveCount(1);
});

test('spielt mit der alten Fassung zu Ende und startet danach die neue', async ({
  page,
  server,
}) => {
  await oeffne(page, server, 13_700);
  await bemerkeNeueFassung(page, server);
  await expect(laeuftNeu(page)).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-level', 'laeuft');
  await page.keyboard.down('ArrowRight');
  await expect(fenster(page, 'Geschafft!')).toBeVisible({ timeout: 20_000 });
  await page.keyboard.up('ArrowRight');
  await knopf(page, 'Nochmal spielen').click();
  await expect(laeuftNeu(page)).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('data-szene', 'level');
});

test('übernimmt die neue Fassung auf Knopfdruck und behält das Album', async ({ page, server }) => {
  await legeSpielstandAb(page, ['superhund']);
  await oeffne(page, server, 640);
  await bemerkeNeueFassung(page, server);
  await knopf(page, 'Pause').click();
  await knopf(page, 'Neue Version laden').click();
  await expect(laeuftNeu(page)).toHaveCount(1);
  await expect(page.locator('html')).toHaveAttribute('data-szene', 'level');
  expect(await liesAlbum(page)).toContain('Superhund');
});
