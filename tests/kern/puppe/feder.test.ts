import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { Feder } from '../../../src/spiel/kern/puppe/feder.ts';

const verlauf = (feder: Feder, ziel: number, bilder: number, bildS = 1 / 60) =>
  Array.from({ length: bilder }, () => feder.folge(ziel, bildS));

describe('Feder', () => {
  it('bleibt in Ruhe, solange nichts an ihr zieht', () => {
    expect(new Feder(3, 0.4).folge(0, 0.1)).toBe(0);
  });

  it('schwingt bei schwacher Dämpfung über das Ziel hinaus und kommt dann an', () => {
    const werte = verlauf(new Feder(3, 0.4), 1, 240);
    expect(Math.max(...werte)).toBeGreaterThan(1.15);
    expect(werte.at(-1)).toBeCloseTo(1, 3);
  });

  it('kommt bei voller Dämpfung ohne Nachschwingen an', () => {
    const werte = verlauf(new Feder(3, 1), 1, 240);
    expect(Math.max(...werte)).toBeLessThan(1.001);
    expect(werte.at(-1)).toBeCloseTo(1, 3);
  });

  it('erreicht das Ziel bei höherer Schwingung früher', () => {
    const [langsam = 0] = verlauf(new Feder(2, 1), 1, 1);
    const [schnell = 0] = verlauf(new Feder(6, 1), 1, 1);
    expect(schnell).toBeGreaterThan(langsam * 3);
  });

  it('schlägt nach einem Stoß aus und kehrt zurück', () => {
    const feder = new Feder(3, 0.4);
    feder.stosse(5);
    const werte = verlauf(feder, 0, 240);
    expect(Math.max(...werte)).toBeGreaterThan(0.1);
    expect(werte.at(-1)).toBeCloseTo(0, 3);
  });

  it('bleibt auch bei ruckelnden Bildern ruhig', async () => {
    const bilder = fc.array(fc.double({ min: 0, max: 0.1, noNaN: true }), { maxLength: 80 });
    await fc.assert(
      fc.property(bilder, (dauern) => {
        const feder = new Feder(7, 0.75);
        const werte = dauern.map((dauer) => feder.folge(1, dauer));
        expect(werte.every((wert) => wert >= 0 && wert < 1.2)).toBe(true);
      }),
    );
  });
});
