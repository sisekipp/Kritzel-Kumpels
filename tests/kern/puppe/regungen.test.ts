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
    const folge = (versatz: number) =>
      [0, 1, 2, 3, 4, 5, 6].map((nummer) => findeRegung(nummer * runde + 3, versatz).regung);
    expect(folge(0)).toEqual([
      'umschauen',
      'winken',
      'tippeln',
      'strecken',
      'tanzen',
      'nicken',
      'hampeln',
    ]);
    // Bevor sich jemand wiederholt, schläft er ein; mit Versatz kommen auch die letzten dran
    expect(folge(6).slice(0, 4)).toEqual(['hampeln', 'verbeugen', 'salutieren', 'umschauen']);
    expect(findeRegung(runde + 1, 0).regung).toBe('keine');
  });

  it('beginnt je nach Versatz mit einer anderen Regung', () => {
    expect(findeRegung(3, 1.7).regung).toBe('winken');
    expect(findeRegung(3, 11).regung).toBe('tippeln');
  });

  it('schläft ein, wenn lange nichts geschieht', () => {
    expect(findeRegung(31.9, 0).regung).not.toBe('schlafen');
    expect(findeRegung(32, 0)).toEqual({ regung: 'schlafen', verlauf: 0 });
    expect(findeRegung(32.85, 5).verlauf).toBeCloseTo(0.5);
    expect(findeRegung(500, 0)).toEqual({ regung: 'schlafen', verlauf: 1 });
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
