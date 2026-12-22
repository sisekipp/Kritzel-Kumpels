import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { erstelleBericht } from '../../src/spiel/kern/bericht.ts';
import { anteilUeber, Messreihe, mittelwert, quantil } from '../../src/spiel/kern/messreihe.ts';

function reihe(werte: readonly number[], platz = werte.length): Messreihe {
  const messreihe = new Messreihe(platz);
  werte.forEach((wert) => messreihe.merke(wert));
  return messreihe;
}

const gleiche = (anzahl: number, wert: number) => Array.from({ length: anzahl }, () => wert);

describe('Messreihe', () => {
  it('sortiert nach Größe und nicht nach Schreibweise', () => {
    expect([...reihe([100, 9, 20]).sortiert()]).toEqual([9, 20, 100]);
  });

  it('gibt bei halb voller Messung keine leeren Plätze zurück', () => {
    expect([...reihe([3, 1], 5).sortiert()]).toEqual([1, 3]);
  });

  it('nimmt nur so viele Werte auf, wie Platz ist', () => {
    const voll = reihe([1, 2, 3], 2);
    expect(voll.anzahl).toBe(2);
    expect([...voll.sortiert()]).toEqual([1, 2]);
  });
});

describe('Kennzahlen', () => {
  it('kommt mit leeren Messungen zurecht', () => {
    const leer = new Float32Array();
    expect([mittelwert(leer), quantil(leer, 0.95), anteilUeber(leer, 1)]).toEqual([0, 0, 0]);
  });

  it('findet Quantile', () => {
    const werte = Float32Array.from({ length: 100 }, (_, i) => i + 1);
    expect([0, 0.01, 0.95, 1].map((anteil) => quantil(werte, anteil))).toEqual([1, 1, 95, 100]);
  });

  it('hält Quantil und Mittelwert immer zwischen kleinstem und größtem Wert', async () => {
    const werte = fc.array(fc.integer({ min: 0, max: 1000 }), { minLength: 1 });
    await fc.assert(
      fc.property(werte, fc.double({ min: 0, max: 1, noNaN: true }), (zahlen, anteil) => {
        const sortiert = reihe(zahlen).sortiert();
        for (const kennzahl of [quantil(sortiert, anteil), mittelwert(sortiert)]) {
          expect(kennzahl).toBeGreaterThanOrEqual(Math.min(...zahlen));
          expect(kennzahl).toBeLessThanOrEqual(Math.max(...zahlen));
        }
      }),
    );
  });

  it('zählt nur Werte echt über der Grenze', () => {
    expect(anteilUeber(Float32Array.of(19, 20, 21, 40), 20)).toBe(0.5);
  });
});

describe('erstelleBericht', () => {
  it('besteht bei gleichmäßigen 60 Bildern', () => {
    const bericht = erstelleBericht(reihe(gleiche(600, 1000 / 60)), reihe(gleiche(600, 4)));
    expect(bericht).toMatchObject({
      bilder: 600,
      anteilLange: 0,
      rechenzeitMs: 4,
      bestanden: true,
    });
    expect(bericht.bildrate).toBeCloseTo(60, 3);
  });

  it('fällt durch, wenn mehr als 1 % der Bilder zu lange dauern', () => {
    const grenze = reihe([...gleiche(99, 16), 21]);
    const drueber = reihe([...gleiche(98, 16), 21, 21]);
    expect(erstelleBericht(grenze, reihe([])).bestanden).toBe(true);
    expect(erstelleBericht(drueber, reihe([])).bestanden).toBe(false);
    expect(erstelleBericht(drueber, reihe([])).laengstesBildMs).toBe(21);
  });

  it('fällt durch, wenn die mittlere Bildrate zu niedrig ist', () => {
    expect(erstelleBericht(reihe(gleiche(100, 17)), reihe([])).bestanden).toBe(false);
  });

  it('fällt ohne Messwerte durch', () => {
    expect(erstelleBericht(reihe([]), reihe([]))).toMatchObject({ bildrate: 0, bestanden: false });
  });

  it('nennt die Rechenzeit, die 95 % der Bilder einhalten', () => {
    const zeiten = Array.from({ length: 100 }, (_, i) => i + 1);
    expect(erstelleBericht(reihe([16]), reihe(zeiten)).rechenzeitMs).toBe(95);
  });
});
