import { expect, test } from '@playwright/test';
import { oeffneSpiel } from './hilfe.ts';

test('zwei Browser sehen einander und bemerken den Abschied', async ({ browser }) => {
  const raum = `?raum=test${Date.now()}`;
  const [a, b] = [await browser.newPage(), await browser.newPage()];
  const fehler = [...(await oeffneSpiel(a, raum)), ...(await oeffneSpiel(b, raum))];
  await expect(a.locator('html')).toHaveAttribute('data-mitspieler', 'da');
  await expect(b.locator('html')).toHaveAttribute('data-mitspieler', 'da');
  await b.close();
  await expect(a.locator('html')).toHaveAttribute('data-mitspieler', 'weg');
  expect(fehler).toEqual([]);
  await a.close();
});

test('spielt allein weiter, wenn der Raum voll ist', async ({ browser }) => {
  const raum = `?raum=voll${Date.now()}`;
  const [a, b, c] = [await browser.newPage(), await browser.newPage(), await browser.newPage()];
  await Promise.all([oeffneSpiel(a, raum), oeffneSpiel(b, raum)]);
  await expect(a.locator('html')).toHaveAttribute('data-mitspieler', 'da');
  await oeffneSpiel(c, raum);
  await expect(c.locator('html')).toHaveAttribute('data-mitspieler', 'weg');
  await Promise.all([a.close(), b.close(), c.close()]);
});
