import { describe, expect, it } from 'vite-plus/test';
import { Qualitaetswaechter, SCHNIPSEL_JE_STUFE } from '../../src/spiel/kern/qualitaet.ts';

function laufe(waechter: Qualitaetswaechter, bildrate: number, sekunden: number): number {
  for (let zeit = 0; zeit < sekunden * 1000; zeit += 1000 / bildrate) {
    waechter.merke(1000 / bildrate);
  }
  return waechter.stufe;
}

describe('Qualitaetswaechter', () => {
  it.each([60, 58, 120])('bleibt bei %i Bildern je Sekunde auf der höchsten Stufe', (bildrate) => {
    expect(laufe(new Qualitaetswaechter(1), bildrate, 30)).toBe(1);
  });

  it.each([56, 50, 30, 10])('schaltet bei %i Bildern erst nach drei Sekunden herunter', (rate) => {
    const waechter = new Qualitaetswaechter(1);
    expect(laufe(waechter, rate, 2.5)).toBe(1);
    expect(laufe(waechter, rate, 1)).toBe(2);
  });

  it('geht Stufe für Stufe bis zur untersten und nie wieder hinauf', () => {
    const waechter = new Qualitaetswaechter(1);
    expect([1, 2, 3, 4].map(() => laufe(waechter, 40, 3.4))).toEqual([2, 3, 4, 4]);
    expect(laufe(waechter, 60, 60)).toBe(4);
  });

  it('verzeiht kurze Einbrüche, wenn es danach wieder flüssig läuft', () => {
    const waechter = new Qualitaetswaechter(1);
    for (let i = 0; i < 10; i += 1) {
      laufe(waechter, 30, 2);
      expect(laufe(waechter, 60, 1.5)).toBe(1);
    }
  });

  it('beginnt nach einer Unterbrechung neu zu zählen', () => {
    const waechter = new Qualitaetswaechter(1);
    laufe(waechter, 30, 2.6);
    expect(waechter.merke(1001)).toBe(1);
    expect(laufe(waechter, 30, 2.6)).toBe(1);
    expect(laufe(waechter, 1, 4)).toBe(2);
  });

  it('nimmt mit jeder Stufe Schnipsel weg', () => {
    expect(Object.values(SCHNIPSEL_JE_STUFE)).toEqual([150, 40, 20, 0]);
  });
});
