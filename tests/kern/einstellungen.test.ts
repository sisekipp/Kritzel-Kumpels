import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { leseEinstellungen } from '../../src/spiel/kern/einstellungen.ts';

const standard = { messung: false, dauerSekunden: 60, stufe: 1, raum: undefined };

describe('leseEinstellungen', () => {
  it('nutzt ohne Angaben die Standardwerte', () => {
    expect(leseEinstellungen('')).toEqual(standard);
  });

  it('übernimmt gültige Angaben', () => {
    expect(leseEinstellungen('?messung=1&dauer=5&stufe=3&raum=wohnzimmer')).toEqual({
      messung: true,
      dauerSekunden: 5,
      stufe: 3,
      raum: 'wohnzimmer',
    });
  });

  it.each(['1', '2', '3', '4'])('kennt Stufe %s', (stufe) => {
    expect(leseEinstellungen(`?stufe=${stufe}`).stufe).toBe(Number(stufe));
  });

  it.each([
    '?messung=ja',
    '?dauer=0',
    '?dauer=-1',
    '?dauer=x',
    '?dauer=1801',
    '?stufe=5',
    '?raum=a',
  ])('übergeht Ungültiges: %s', (zusatz) => {
    expect(leseEinstellungen(zusatz)).toEqual(standard);
  });

  it('erlaubt höchstens 30 Minuten', () => {
    expect(leseEinstellungen('?dauer=1800').dauerSekunden).toBe(1800);
  });

  it('kommt mit jedem Adresszusatz zurecht', async () => {
    await fc.assert(
      fc.property(fc.string(), (zusatz) => {
        expect(() => leseEinstellungen(zusatz)).not.toThrow();
      }),
    );
  });
});
