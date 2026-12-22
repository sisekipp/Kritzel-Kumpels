import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { SCHRITT_MS, Zeitschritt } from '../../src/spiel/kern/zeitschritt.ts';

function schritteBei(hertz: number, sekunden: number): number {
  const zeit = new Zeitschritt();
  let schritte = 0;
  for (let bild = 0; bild < hertz * sekunden; bild += 1) {
    schritte += zeit.vergangen(1000 / hertz);
  }
  return schritte;
}

describe('Zeitschritt', () => {
  it.each([30, 60, 90, 120, 144])('macht bei %i Hz 600 Schritte in 10 Sekunden', (hertz) => {
    expect(schritteBei(hertz, 10)).toBe(600);
  });

  it('verliert bei schwankenden Bildabständen keine Zeit', async () => {
    await fc.assert(
      fc.property(fc.array(fc.double({ min: 0, max: 80, noNaN: true })), (abstaende) => {
        const zeit = new Zeitschritt();
        let schritte = 0;
        for (const abstand of abstaende) {
          schritte += zeit.vergangen(abstand);
          expect(zeit.anteil).toBeGreaterThanOrEqual(0);
          expect(zeit.anteil).toBeLessThanOrEqual(1);
        }
        const gesamt = abstaende.reduce((summe, abstand) => summe + abstand, 0);
        expect((schritte + zeit.anteil) * SCHRITT_MS).toBeCloseTo(gesamt, 3);
      }),
    );
  });

  it('kappt lange Hänger und verwirft den Rest', () => {
    const zeit = new Zeitschritt();
    expect(zeit.vergangen(10_000)).toBe(5);
    expect(zeit.anteil).toBe(0);
  });

  it('holt fünf fällige Schritte noch vollständig nach', () => {
    const zeit = new Zeitschritt();
    expect(zeit.vergangen(5.5 * SCHRITT_MS)).toBe(5);
    expect(zeit.anteil).toBeCloseTo(0.5);
  });
});
