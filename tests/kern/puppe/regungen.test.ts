import { describe, expect, it } from 'vite-plus/test';
import { blinzelt, findeRegung } from '../../../src/spiel/kern/puppe/regungen.ts';

describe('findeRegung', () => {
  it('lässt eine Figur erst einmal ruhig stehen', () => {
    expect(findeRegung(0, 0)).toEqual({ regung: 'keine', verlauf: 0 });
    expect(findeRegung(2.3, 0).regung).toBe('keine');
    expect(findeRegung(2.4, 0)).toEqual({ regung: 'umschauen', verlauf: 0 });
    expect(findeRegung(3.25, 0).verlauf).toBeCloseTo(0.5);
  });

  it('wechselt durch alle Regungen und macht dazwischen Pause', () => {
    const runde = 4.1;
    const folge = [0, 1, 2, 3, 4].map((nummer) => findeRegung(nummer * runde + 3, 0).regung);
    expect(folge).toEqual(['umschauen', 'winken', 'tippeln', 'strecken', 'umschauen']);
    expect(findeRegung(runde + 1, 0).regung).toBe('keine');
  });

  it('beginnt je nach Versatz mit einer anderen Regung', () => {
    expect(findeRegung(3, 1.7).regung).toBe('winken');
    expect(findeRegung(3, 6).regung).toBe('tippeln');
  });
});

describe('blinzelt', () => {
  it('schließt die Augen alle 3,3 Sekunden kurz', () => {
    expect([0.05, 0.12, 0.14, 1, 3.29, 3.35].map((zeit) => blinzelt(zeit, 0))).toEqual([
      true,
      true,
      false,
      false,
      false,
      true,
    ]);
    expect(blinzelt(1, 2.35)).toBe(true);
  });

  it('blinzelt jedes dritte Mal doppelt', () => {
    expect([0.05, 0.2, 0.3, 0.38, 0.4].map((seit) => blinzelt(6.6 + seit, 0))).toEqual([
      true,
      false,
      true,
      true,
      false,
    ]);
    expect(blinzelt(0.3, 0)).toBe(false);
  });
});
