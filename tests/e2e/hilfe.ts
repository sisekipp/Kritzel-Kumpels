import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

function sammleFehler(seite: Page): string[] {
  const fehler: string[] = [];
  seite.on('pageerror', ({ message }) => fehler.push(message));
  seite.on('console', (meldung) => {
    if (meldung.type() === 'error') {
      fehler.push(meldung.text());
    }
  });
  return fehler;
}

/** Öffnet das Spiel und sammelt alles, was die Seite an Fehlern meldet. */
export async function oeffneSpiel(seite: Page, zusatz = ''): Promise<string[]> {
  const fehler = sammleFehler(seite);
  await seite.goto(`/${zusatz}`);
  await expect(seite.locator('html')).toHaveAttribute('data-spiel', 'bereit');
  return fehler;
}

/** Beginnt ohne Geschichte an einem Ort im Level, mit sparsamer Grafik für Rechner ohne Grafikkarte. */
export async function oeffneLevel(seite: Page, ort = 640, level = 1): Promise<string[]> {
  const fehler = await oeffneSpiel(seite, `?stufe=4&level=${level}&ort=${ort}`);
  await expect(seite.locator('html')).toHaveAttribute('data-szene', 'level');
  return fehler;
}

export const knopf = (seite: Page, name: string | RegExp): Locator =>
  seite.getByRole('button', { name });

export const fenster = (seite: Page, name: string): Locator => seite.getByRole('dialog', { name });

export async function liesOrt(seite: Page): Promise<number> {
  return Number(await seite.locator('html').getAttribute('data-ort'));
}

/** Wartet, bis die Figur hoch genug ist. Feste Wartezeiten träfen auf langsamen Rechnern nicht zu. */
export async function warteAufHoehe(seite: Page, hoehe: number): Promise<void> {
  await seite.waitForFunction(
    (ziel) => Number(document.documentElement.dataset['hoehe']) >= ziel,
    hoehe,
  );
}

/** Öffnet das Album über die Pause und liest die Namen der gefundenen Figuren. */
export async function liesAlbum(seite: Page): Promise<string[]> {
  await knopf(seite, 'Pause').click();
  await knopf(seite, 'Album').click();
  return fenster(seite, 'Album').locator('.gefunden').allInnerTexts();
}

export async function oeffneElternbereich(seite: Page): Promise<Locator> {
  await knopf(seite, 'Pause').click();
  await knopf(seite, /Für Eltern/u).click({ delay: 3300 });
  const eltern = fenster(seite, 'Für Eltern');
  await expect(eltern).toBeVisible();
  return eltern;
}

/** Legt vor dem Start einen Spielstand auf das Gerät. */
export async function legeSpielstandAb(
  seite: Page,
  figuren: readonly string[],
  geschafft = false,
): Promise<void> {
  const stand = { format: 1, figuren, stifte: 12, geschafft, zeitpunkt: 1_700_000_000_000 };
  await seite.addInitScript((text) => {
    localStorage.setItem('kritzel-kumpels/spielstand', text);
  }, JSON.stringify(stand));
}

export interface Levelfortschritt {
  readonly stifte: number;
  readonly sterne: number;
  readonly geschafft: boolean;
}

/** Legt einen Stand mit eigenem Fortschritt für jedes Level ab. */
export async function legeLevelstandAb(
  seite: Page,
  level: readonly Levelfortschritt[],
): Promise<void> {
  const stand = { format: 2, figuren: ['koenig'], level, zeitpunkt: 1_700_000_000_000 };
  await seite.addInitScript((text) => {
    localStorage.setItem('kritzel-kumpels/spielstand', text);
  }, JSON.stringify(stand));
}
