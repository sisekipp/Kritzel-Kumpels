import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Öffnet das Spiel und sammelt alles, was die Seite an Fehlern meldet. */
export async function oeffneSpiel(seite: Page, zusatz = ''): Promise<string[]> {
  const fehler: string[] = [];
  seite.on('pageerror', ({ message }) => fehler.push(message));
  seite.on('console', (meldung) => {
    if (meldung.type() === 'error') {
      fehler.push(meldung.text());
    }
  });
  await seite.goto(`/${zusatz}`);
  await expect(seite.locator('html')).toHaveAttribute('data-spiel', 'bereit');
  return fehler;
}
