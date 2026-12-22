import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { jubelhoehe, stelleDicht, stelleInGruppen } from '../../src/spiel/kern/publikum.ts';

describe('Publikum', () => {
  it('steht in Dreiergruppen mit freier Sicht dazwischen', () => {
    expect(stelleInGruppen(5)).toEqual([
      { x: 455, dahinter: 34 },
      { x: 620, dahinter: 48 },
      { x: 785, dahinter: 34 },
      { x: 1075, dahinter: 34 },
      { x: 1240, dahinter: 48 },
    ]);
  });

  it('verteilt sich in der Belastungsszene gleichmäßig über die Welt', () => {
    expect(stelleDicht(4, 800)).toEqual([
      { x: 100, dahinter: 48 },
      { x: 300, dahinter: 36 },
      { x: 500, dahinter: 24 },
      { x: 700, dahinter: 48 },
    ]);
  });
});

describe('jubelhoehe', () => {
  const HOECHSTER_PUNKT_S = Math.PI / 2 / 7;

  it('ist direkt neben der Spielfigur am größten und nimmt mit dem Abstand ab', () => {
    expect(jubelhoehe(0, HOECHSTER_PUNKT_S, 0)).toBeCloseTo(34);
    expect(jubelhoehe(150, HOECHSTER_PUNKT_S, 0)).toBeCloseTo(17);
    expect(jubelhoehe(-150, HOECHSTER_PUNKT_S, 0)).toBeCloseTo(17);
    expect(jubelhoehe(400, HOECHSTER_PUNKT_S, 0)).toBe(0);
  });

  it('versetzt Nachbarn, damit nicht alle zugleich hüpfen', () => {
    expect(jubelhoehe(0, 0, 1)).toBeCloseTo(34 * Math.sin(2));
  });

  it('bleibt immer zwischen Boden und Höchstwert', async () => {
    const zahl = fc.double({ min: -5000, max: 5000, noNaN: true });
    await fc.assert(
      fc.property(zahl, zahl, fc.nat(39), (abstand, sekunden, nummer) => {
        const hoehe = jubelhoehe(abstand, sekunden, nummer);
        expect(hoehe).toBeGreaterThanOrEqual(0);
        expect(hoehe).toBeLessThanOrEqual(34);
      }),
    );
  });
});
