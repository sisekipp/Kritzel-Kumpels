import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { fenster, knopf, legeSpielstandAb, oeffneLevel, oeffneSpiel } from './hilfe.ts';

const schild = (seite: Page) => seite.getByRole('region', { name: 'Station' });

async function oeffneKarte(seite: Page, geschafft: boolean): Promise<string[]> {
  await legeSpielstandAb(seite, ['koenig'], geschafft);
  const fehler = await oeffneSpiel(seite, '?stufe=4');
  await expect(seite.locator('html')).toHaveAttribute('data-szene', 'karte');
  return fehler;
}

test('läuft zwischen Kärtchen und Level 1 und betritt es', async ({ page }) => {
  const fehler = await oeffneKarte(page, false);
  const wurzel = page.locator('html');
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await expect(schild(page)).toContainText('Level 1');
  await expect(schild(page)).toContainText('12 / 100');
  await page.keyboard.press('ArrowLeft', { delay: 100 });
  await expect(wurzel).toHaveAttribute('data-station', '0');
  await expect(schild(page)).toContainText('2 von 40 Figuren');
  await knopf(page, 'Album').click();
  await expect(fenster(page, 'Album').locator('.gefunden')).toHaveCount(2);
  await expect(wurzel).toHaveAttribute('data-pause', 'ja');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await knopf(page, 'Zurück').press('Enter');
  await expect(wurzel).toHaveAttribute('data-pause', 'nein');
  await expect(wurzel).toHaveAttribute('data-station', '0');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await page.keyboard.press('Enter', { delay: 100 });
  await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
  await expect(schild(page)).toBeHidden();
  expect(fehler).toEqual([]);
});

test('lässt erst nach Level 1 weitergehen', async ({ page }) => {
  await oeffneKarte(page, false);
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await expect(page.locator('.hinweis')).toContainText('Erst Level 1 schaffen!');
  await expect(page.locator('html')).toHaveAttribute('data-station', '1');
});

test('öffnet nach Level 1 den Strand, aber noch nicht die Stadt', async ({ page }) => {
  await oeffneKarte(page, true);
  const wurzel = page.locator('html');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await expect(wurzel).toHaveAttribute('data-station', '2');
  await expect(schild(page)).toContainText('Level 2: Am Strand');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await expect(page.locator('.hinweis')).toContainText('Erst Level 2 schaffen!');
  await expect(wurzel).toHaveAttribute('data-station', '2');
  await page.keyboard.press('Space', { delay: 100 });
  await expect(page.locator('.titelkarte')).toContainText('Am Strand');
  await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
  await expect(page.locator('.titelkarte')).toBeHidden();
});

test('führt mit dem Finger zu einer Station und beim zweiten Tipp hinein', async ({ page }) => {
  await oeffneKarte(page, true);
  const wurzel = page.locator('html');
  // Bei 1024 × 768 zeigt die Karte links ihren Rand; ein Bildpunkt sind 4/3 Welteinheiten
  await page.mouse.click(270 * 0.75, 700 * 0.75);
  await expect(wurzel).toHaveAttribute('data-station', '0');
  await page.mouse.click(660 * 0.75, 770 * 0.75);
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await page.mouse.click(660 * 0.75, 770 * 0.75);
  await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
});

test('verlässt das Level über die Pause und kommt zurück zur Karte', async ({ page }) => {
  const fehler = await oeffneKarte(page, false);
  const wurzel = page.locator('html');
  await knopf(page, 'Los!').click();
  await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
  await knopf(page, 'Pause').click();
  await knopf(page, 'Zur Karte').click();
  await expect(wurzel).toHaveAttribute('data-szene', 'karte');
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await expect(wurzel).toHaveAttribute('data-pause', 'nein');
  await knopf(page, 'Pause').click();
  await expect(knopf(page, 'Zur Karte')).toBeHidden();
  await knopf(page, 'Weiterspielen').click();
  await knopf(page, 'Los!').click();
  await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
  expect(fehler).toEqual([]);
});

test('öffnet nach dem Ziel den Weg zur nächsten Station', async ({ page }) => {
  await legeSpielstandAb(page, ['koenig']);
  const fehler = await oeffneLevel(page, 13_850);
  const wurzel = page.locator('html');
  await page.keyboard.down('ArrowRight');
  await expect(fenster(page, 'Geschafft!')).toBeVisible({ timeout: 20_000 });
  await page.keyboard.up('ArrowRight');
  await knopf(page, 'Zur Karte').click();
  await expect(wurzel).toHaveAttribute('data-szene', 'karte');
  await expect(wurzel).toHaveAttribute('data-station', '1');
  await page.keyboard.press('ArrowRight', { delay: 100 });
  await expect(wurzel).toHaveAttribute('data-station', '2');
  expect(fehler).toEqual([]);
});

test('braucht auf der Karte höchstens 40 Zeichenaufrufe je Bild', async ({ page }) => {
  await page.addInitScript(() => {
    let aufrufe = 0;
    const zeichner = WebGLRenderingContext.prototype;
    for (const name of ['drawElements', 'drawArrays']) {
      const zeichne: unknown = Reflect.get(zeichner, name);
      if (typeof zeichne === 'function') {
        const gezaehlt = new Proxy(zeichne, {
          apply: (ziel, kontext, werte) => {
            aufrufe += 1;
            return Reflect.apply(ziel, kontext, werte);
          },
        });
        Reflect.set(zeichner, name, gezaehlt);
      }
    }
    const merke = () => {
      document.documentElement.dataset['aufrufe'] = String(aufrufe);
      aufrufe = 0;
      requestAnimationFrame(merke);
    };
    requestAnimationFrame(merke);
  });
  await legeSpielstandAb(page, ['koenig', 'superhund', 'pupsmann', 'muellmann', 'roboter'], true);
  await oeffneSpiel(page, '?stufe=1');
  await expect(page.locator('html')).toHaveAttribute('data-szene', 'karte');
  const zahlen: number[] = [];
  await expect(async () => {
    zahlen.push(Number(await page.locator('html').getAttribute('data-aufrufe')));
    expect(zahlen.filter((zahl) => zahl > 0).length).toBeGreaterThan(5);
  }).toPass({ intervals: [50] });
  expect(Math.max(...zahlen)).toBeLessThanOrEqual(40);
});
