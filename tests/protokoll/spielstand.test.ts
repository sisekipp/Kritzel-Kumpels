import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { FIGURENKENNUNGEN, istFigurkennung } from '../../src/protokoll/figuren.ts';
import {
  istGleichWeit,
  LEERER_SPIELSTAND,
  leseSpielstand,
  MAX_SPIELSTAND_BYTES,
  vereinige,
} from '../../src/protokoll/spielstand.ts';
import type { Spielstand } from '../../src/protokoll/spielstand.ts';

const stand: fc.Arbitrary<Spielstand> = fc.record({
  format: fc.constant(1 as const),
  figuren: fc.subarray([...FIGURENKENNUNGEN]),
  stifte: fc.integer({ min: 0, max: 100 }),
  geschafft: fc.boolean(),
  zeitpunkt: fc.integer({ min: 0, max: Date.UTC(2100, 0) }),
});
const lies = (wert: unknown) => leseSpielstand(JSON.stringify(wert));

describe('Figurenkennungen', () => {
  it('sind 40 verschiedene', () => {
    expect(new Set(FIGURENKENNUNGEN).size).toBe(40);
    expect(istFigurkennung('superhund')).toBe(true);
    expect(istFigurkennung('mario')).toBe(false);
  });
});

describe('leseSpielstand', () => {
  it('liest jeden gültigen Stand unverändert zurück und bleibt weit unter der Größengrenze', async () => {
    await fc.assert(
      fc.property(stand, (wert) => {
        expect(lies(wert)).toEqual(wert);
        expect(JSON.stringify(wert).length).toBeLessThan(MAX_SPIELSTAND_BYTES / 2);
      }),
    );
  });

  it('wirft bei beliebigem Text nie einen Fehler', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json()), (text) => {
        expect(() => leseSpielstand(text)).not.toThrow();
      }),
    );
  });

  it.each([
    ['unbekannte Figur', { figuren: ['mario'] }],
    ['doppelte Figur', { figuren: ['alien', 'alien'] }],
    ['Figuren als Text', { figuren: 'alien' }],
    ['zu viele Stifte', { stifte: 101 }],
    ['negative Stifte', { stifte: -1 }],
    ['halbe Stifte', { stifte: 1.5 }],
    ['Stifte als Text', { stifte: '5' }],
    ['Abschluss als Zahl', { geschafft: 1 }],
    ['anderes Format', { format: 2 }],
    ['ferne Zukunft', { zeitpunkt: Date.UTC(2100, 0) + 1 }],
    ['zusätzliches Feld', { name: 'geheim' }],
  ])('lehnt ab: %s', (_, abweichung) => {
    expect(lies({ ...LEERER_SPIELSTAND, ...abweichung })).toBeUndefined();
  });

  it.each([null, 5, 'text', [], {}])('lehnt %j ab', (wert) => {
    expect(lies(wert)).toBeUndefined();
  });

  it('nimmt genau 100 Stifte an', () => {
    expect(lies({ ...LEERER_SPIELSTAND, stifte: 100 })?.stifte).toBe(100);
  });
});

describe('vereinige', () => {
  it('verliert nichts und ist unabhängig von Reihenfolge und Wiederholung', async () => {
    await fc.assert(
      fc.property(stand, stand, (a, b) => {
        const beide = vereinige(a, b);
        expect(new Set(beide.figuren)).toEqual(new Set([...a.figuren, ...b.figuren]));
        expect(beide.stifte).toBe(Math.max(a.stifte, b.stifte));
        expect(beide.geschafft).toBe(a.geschafft || b.geschafft);
        expect(beide.zeitpunkt).toBe(Math.max(a.zeitpunkt, b.zeitpunkt));
        expect(vereinige(b, a)).toEqual(beide);
        expect(vereinige(beide, a)).toEqual(beide);
        expect(lies(beide)).toEqual(beide);
      }),
    );
  });
});

describe('istGleichWeit', () => {
  const alien: Spielstand = { ...LEERER_SPIELSTAND, figuren: ['alien', 'oma'] };

  it('achtet weder auf Zeitpunkt noch Reihenfolge', () => {
    expect(istGleichWeit(alien, { ...alien, figuren: ['oma', 'alien'], zeitpunkt: 9 })).toBe(true);
  });

  it.each([
    { stifte: 1 },
    { geschafft: true },
    { figuren: ['alien'] },
    { figuren: ['alien', 'oma', 'koch'] },
    { figuren: ['alien', 'koch'] },
  ] satisfies Partial<Spielstand>[])('bemerkt %j', (abweichung) => {
    expect(istGleichWeit(alien, { ...alien, ...abweichung })).toBe(false);
  });
});
