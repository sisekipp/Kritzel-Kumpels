import { describe, expect, it } from 'vite-plus/test';
import { Wasserflaeche } from '../../src/spiel/kern/wasserflaeche.ts';

const ruhig = new Wasserflaeche(1000, 1600);
const welle = (flaeche: Wasserflaeche, nummer: number) =>
  flaeche.hoehe(nummer, 0) - ruhig.hoehe(nummer, 0);

function schwinge(flaeche: Wasserflaeche, bilder: number): void {
  for (let i = 0; i < bilder; i += 1) {
    flaeche.schwinge(1 / 60);
  }
}

describe('Wasserflaeche', () => {
  it('hat genug Säulen für die ganze Breite', () => {
    expect(ruhig.anzahl).toBe(21);
    expect(new Wasserflaeche(0, 610).anzahl).toBe(22);
  });

  it('kräuselt sich von allein nur leicht', () => {
    ruhig.schwinge(1);
    const hoehen = Array.from({ length: 21 }, (_, i) => Math.abs(ruhig.hoehe(i, 3)));
    expect(Math.max(...hoehen)).toBeLessThanOrEqual(4);
    expect(Math.max(...hoehen)).toBeGreaterThan(2);
  });

  it('gibt beim Hineinspringen nach und schwingt darüber hinaus', () => {
    const flaeche = new Wasserflaeche(1000, 1600);
    flaeche.stosse(1300, -400);
    schwinge(flaeche, 4);
    expect(welle(flaeche, 10)).toBeLessThan(-10);
    expect(welle(flaeche, 9)).toBeCloseTo(welle(flaeche, 11));
    const spaeter = Array.from({ length: 60 }, () => {
      schwinge(flaeche, 1);
      return welle(flaeche, 10);
    });
    expect(Math.max(...spaeter)).toBeGreaterThan(1);
  });

  it('trägt die Welle nach außen weiter und kommt zur Ruhe', () => {
    const flaeche = new Wasserflaeche(1000, 1600);
    flaeche.stosse(1300, -400);
    expect(welle(flaeche, 4)).toBe(0);
    const aussen = Array.from({ length: 90 }, () => {
      schwinge(flaeche, 1);
      return Math.abs(welle(flaeche, 4));
    });
    expect(Math.max(...aussen)).toBeGreaterThan(1);
    schwinge(flaeche, 900);
    expect(Math.abs(welle(flaeche, 10))).toBeLessThan(0.1);
  });

  it('wird nie höher als eine kleine Welle', () => {
    const flaeche = new Wasserflaeche(1000, 1600);
    flaeche.stosse(1300, 90_000);
    flaeche.schwinge(1 / 60);
    expect(welle(flaeche, 10)).toBe(46);
  });

  it('übergeht Stöße neben dem Wasser', () => {
    const flaeche = new Wasserflaeche(1000, 1600);
    flaeche.stosse(500, -400);
    flaeche.schwinge(1 / 60);
    expect(welle(flaeche, 0)).toBe(0);
  });
});
