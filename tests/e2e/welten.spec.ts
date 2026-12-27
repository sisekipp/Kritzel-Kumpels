import { LEVELVERZEICHNIS } from '../../src/spiel/kern/levelverzeichnis.ts';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import {
  fenster,
  knopf,
  legeLevelstandAb,
  oeffneLevel,
  oeffneSpiel,
  warteAufHoehe,
} from './hilfe.ts';

const GESCHAFFT = { stifte: 40, sterne: 5, geschafft: true };
const NEU = { stifte: 0, sterne: 0, geschafft: false };
const sterne = (seite: Page) => seite.locator('.zaehler .sternreihe');

/** Jeder Tastendruck führt eine Station weiter; das Spiel beginnt am zuletzt geschafften Level. */
async function geheZurStation(seite: Page, ziel: number): Promise<void> {
  const wurzel = seite.locator('html');
  const steht = Number(await wurzel.getAttribute('data-station'));
  if (steht !== ziel) {
    await seite.keyboard.press(steht < ziel ? 'ArrowRight' : 'ArrowLeft', { delay: 100 });
    await expect(wurzel).toHaveAttribute('data-station', String(steht + Math.sign(ziel - steht)));
    await geheZurStation(seite, ziel);
  }
}

for (const [i, { name }] of LEVELVERZEICHNIS.entries()) {
  test(`betritt „${name}“ von der Karte aus und kommt zurück`, async ({ page }) => {
    await legeLevelstandAb(page, [...Array.from({ length: i }, () => GESCHAFFT), NEU]);
    const fehler = await oeffneSpiel(page, '?stufe=4');
    const wurzel = page.locator('html');
    await geheZurStation(page, i + 1);
    await expect(page.getByRole('region', { name: 'Station' })).toContainText(name);
    await knopf(page, 'Los!').click();
    await expect(page.locator('.titelkarte')).toContainText(`Level ${i + 1}`);
    await expect(page.locator('.titelkarte .liedtitel')).toContainText('♪');
    await expect(wurzel).toHaveAttribute('data-level', 'laeuft');
    await knopf(page, 'Pause').click();
    await knopf(page, 'Zur Karte').click();
    await expect(wurzel).toHaveAttribute('data-szene', 'karte');
    await expect(wurzel).toHaveAttribute('data-station', String(i + 1));
    expect(fehler).toEqual([]);
  });
}

test('zeigt Sterne und Stifte jedes Levels auf der Karte', async ({ page }) => {
  await legeLevelstandAb(page, [GESCHAFFT, NEU]);
  await oeffneSpiel(page, '?stufe=4');
  const schild = page.getByRole('region', { name: 'Station' });
  await expect(schild).toContainText('40 / 100');
  await expect(schild.getByRole('img', { name: '2 von 3 Sternen' })).toBeVisible();
  await geheZurStation(page, 2);
  await expect(schild).toContainText('0 / 100');
  await expect(schild.getByRole('img', { name: '0 von 3 Sternen' })).toBeVisible();
});

test('federt vom Ball am Strand hoch und behält den Goldstern', async ({ page }) => {
  const fehler = await oeffneLevel(page, 1570, 2);
  await warteAufHoehe(page, 300);
  // Nur wer genau beim Aufkommen springt, fliegt bis zum Stern
  await expect(async () => {
    await page.keyboard.press('Space', { delay: 30 });
    await expect(sterne(page)).toHaveAttribute('aria-label', '1 von 3 Sternen', { timeout: 40 });
  }).toPass({ intervals: [20] });
  const gespeichert = await page.evaluate(() => localStorage.getItem('kritzel-kumpels/spielstand'));
  expect(gespeichert).toMatch(/"sterne":[124]/u);
  expect(fehler).toEqual([]);
});

test('schwimmt unter Wasser mit jedem Tastendruck ein Stück höher', async ({ page }) => {
  await oeffneLevel(page, 5700, 2);
  await expect(async () => {
    await page.keyboard.press('Space', { delay: 60 });
    const hoehe = Number(await page.locator('html').getAttribute('data-hoehe'));
    expect(hoehe).toBeGreaterThanOrEqual(250);
  }).toPass({ intervals: [150] });
});

test('schießt sich in der Stadt mit der Kanone über die Lücke', async ({ page }) => {
  await oeffneLevel(page, 9050, 3);
  await warteAufHoehe(page, 300);
  await page.waitForFunction(() => Number(document.documentElement.dataset['ort']) > 9500);
});

test('hüpft im Naschland vom Wackelpudding und reitet auf dem Geysir', async ({ page }) => {
  const fehler = await oeffneLevel(page, 2450, 8);
  // So hoch kommt vom Boden aus niemand; wer den Schwung verpasst, versucht es noch einmal
  await expect(async () => {
    await page.keyboard.press('Space', { delay: 30 });
    const hoehe = Number(await page.locator('html').getAttribute('data-hoehe'));
    expect(hoehe).toBeGreaterThanOrEqual(400);
  }).toPass({ intervals: [20] });
  await oeffneLevel(page, 7930, 8);
  await warteAufHoehe(page, 350);
  expect(fehler).toEqual([]);
});

test('reitet im Dinotal auf dem Dino, ohne selbst zu laufen', async ({ page }) => {
  const fehler = await oeffneLevel(page, 3560, 10);
  await expect(async () => {
    await page.keyboard.press('Space', { delay: 120 });
    const ort = Number(await page.locator('html').getAttribute('data-ort'));
    expect(ort).toBeGreaterThan(3900);
  }).toPass({ intervals: [1500] });
  expect(fehler).toEqual([]);
});

/** Wartet, bis die Figur rechts von `ort` ist. Ein Sturz beendet das Warten sofort. */
async function warteAufOrt(seite: Page, ort: number): Promise<void> {
  const stand = await seite.waitForFunction(
    (ziel) => {
      const daten = document.documentElement.dataset;
      const gestuerzt = Number(daten['hoehe']) < 0;
      return gestuerzt || Number(daten['ort']) >= ziel ? { gestuerzt } : undefined;
    },
    ort,
    { timeout: 20_000 },
  );
  expect(await stand.jsonValue()).toEqual({ gestuerzt: false });
}

test('schwingt im Dschungel an der Liane über die Schlucht', async ({ page }) => {
  test.slow();
  const fehler = await oeffneLevel(page, 1700, 7);
  let versuche = 0;
  // Wer danebengreift, fängt vor der Schlucht wieder an und versucht es noch einmal
  await expect(async () => {
    const wurzel = page.locator('html');
    if ((await wurzel.getAttribute('data-hoehe')) !== '0') {
      // Vielleicht hängt sie noch an der Liane; nach links geworfen greift sie nicht gleich wieder zu
      await page.keyboard.down('ArrowLeft');
      await page.keyboard.press('Space', { delay: 400 });
      await page.keyboard.up('ArrowLeft');
    }
    await expect(wurzel).toHaveAttribute('data-hoehe', '0');
    // Jedes Mal anders lang, sonst träfe jeder Sprung die Liane an derselben Stelle
    await page.waitForTimeout((versuche * 370) % 1300);
    versuche += 1;
    await page.keyboard.down('ArrowRight');
    try {
      await warteAufOrt(page, 1800);
      await page.keyboard.press('Space', { delay: 250 });
      await warteAufOrt(page, 2500);
      await page.keyboard.press('Space', { delay: 100 });
      await warteAufOrt(page, 2950);
    } finally {
      await page.keyboard.up('ArrowRight');
    }
  }).toPass({ intervals: [100] });
  expect(fehler).toEqual([]);
});

test('lässt den Zauberstern wirken und zeigt, wie lange noch', async ({ page }) => {
  test.slow();
  await oeffneLevel(page, 9050, 2);
  await page.keyboard.down('ArrowRight');
  await expect(page.locator('.zauberbalken')).toBeVisible({ timeout: 10_000 });
  // Wer unter dem Stern stehen bleibt, wird gleich noch einmal verzaubert
  await page.keyboard.up('ArrowRight');
  await page.keyboard.down('ArrowLeft');
  await page.waitForFunction(() => Number(document.documentElement.dataset['ort']) <= 9000);
  await page.keyboard.up('ArrowLeft');
  // Der Zauber zählt Spielzeit, und die vergeht auf langsamen Rechnern langsamer
  await expect(page.locator('.zauberbalken')).toBeHidden({ timeout: 60_000 });
});

test('gibt am Schild einen Rat', async ({ page }) => {
  await oeffneLevel(page, 1300, 2);
  await expect(page.locator('.hinweis')).toContainText('Hüpf auf den Ball!');
});

test('zeigt einen Fund und den Rat vom Schild daneben zugleich', async ({ page }) => {
  await oeffneLevel(page, 5320, 13);
  await page.keyboard.down('ArrowRight');
  await expect(page.locator('.hinweis')).toContainText('Der Wind schiebt dich an!');
  await page.keyboard.up('ArrowRight');
  await expect(page.locator('.hinweis')).toBeVisible();
  await expect(page.locator('.fund')).toContainText('Hund geht Gassi');
  await expect(page.locator('.fund')).toBeVisible();
});

test('wechselt in der Pause zum nächsten Lied', async ({ page }) => {
  await oeffneLevel(page, 640, 5);
  await knopf(page, 'Pause').click();
  const titel = fenster(page, 'Pause').locator('.liedtitel');
  const vorher = await titel.innerText();
  await knopf(page, 'Nächstes Lied').click();
  await expect(titel).not.toHaveText(vorher);
  await expect(titel).toContainText('♪');
});
