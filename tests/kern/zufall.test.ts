import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { erzeugeZufall, zwischen } from '../../src/spiel/kern/zufall.ts';

function ziehe(saat: number, anzahl: number): number[] {
  const zufall = erzeugeZufall(saat);
  return Array.from({ length: anzahl }, () => zufall());
}

describe('erzeugeZufall', () => {
  it('bleibt immer in [0, 1) und ist bei gleicher Saat gleich', async () => {
    await fc.assert(
      fc.property(fc.integer(), (saat) => {
        const werte = ziehe(saat, 20);
        expect(werte.every((wert) => wert >= 0 && wert < 1)).toBe(true);
        expect(ziehe(saat, 20)).toEqual(werte);
      }),
    );
  });

  it('liefert die bekannte Folge, damit gezeichnete Bilder gleich bleiben', () => {
    expect(ziehe(1, 3)).toMatchInlineSnapshot(`
      [
        0.6270739405881613,
        0.002735721180215478,
        0.5274470399599522,
      ]
    `);
  });

  it('verteilt sich gleichmäßig', () => {
    const werte = ziehe(7, 10_000);
    const mittel = werte.reduce((summe, wert) => summe + wert, 0) / werte.length;
    expect(mittel).toBeCloseTo(0.5, 1);
  });
});

describe('zwischen', () => {
  it('bleibt in den Grenzen', () => {
    expect(zwischen(() => 0, 5, 9)).toBe(5);
    expect(zwischen(() => 0.5, 5, 9)).toBe(7);
  });
});
