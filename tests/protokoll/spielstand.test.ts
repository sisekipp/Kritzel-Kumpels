import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { FIGURENKENNUNGEN, istFigurkennung } from '../../src/protokoll/figuren.ts';
import {
  FORMATKOPF,
  fuerGeraet,
  istGleichWeit,
  LEERER_SPIELSTAND,
  LEERES_LEVEL,
  levelstand,
  leseSpielstand,
  LEVELZAHL,
  MAX_SPIELSTAND_BYTES,
  nurLevel,
  vereinige,
  zaehleSterne,
} from '../../src/protokoll/spielstand.ts';
import type { Levelstand, Spielstand } from '../../src/protokoll/spielstand.ts';

const level: fc.Arbitrary<Levelstand> = fc.record({
  stifte: fc.integer({ min: 0, max: 100 }),
  sterne: fc.integer({ min: 0, max: 7 }),
  geschafft: fc.boolean(),
});
const stand: fc.Arbitrary<Spielstand> = fc.record({
  format: fc.constant(2 as const),
  figuren: fc.subarray([...FIGURENKENNUNGEN]),
  level: fc.array(level, { minLength: LEVELZAHL, maxLength: LEVELZAHL }),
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
    ['Level als Text', { level: 'alle' }],
    ['ein Level zu viel', { level: Array.from({ length: LEVELZAHL + 1 }, () => LEERES_LEVEL) }],
    ['anderes Format', { format: 3 }],
    ['ferne Zukunft', { zeitpunkt: Date.UTC(2100, 0) + 1 }],
    ['zusätzliches Feld', { name: 'geheim' }],
    ['Feld aus dem alten Format', { stifte: 3 }],
  ])('lehnt ab: %s', (_, abweichung) => {
    expect(lies({ ...LEERER_SPIELSTAND, ...abweichung })).toBeUndefined();
  });

  it.each([
    ['zu viele Stifte', { stifte: 101 }],
    ['negative Stifte', { stifte: -1 }],
    ['halbe Stifte', { stifte: 1.5 }],
    ['Stifte als Text', { stifte: '5' }],
    ['ein vierter Stern', { sterne: 8 }],
    ['Abschluss als Zahl', { geschafft: 1 }],
    ['zusätzliches Feld', { name: 'geheim' }],
  ])('lehnt im Level ab: %s', (_, abweichung) => {
    const kaputt = { ...LEERES_LEVEL, ...abweichung };
    expect(lies({ ...LEERER_SPIELSTAND, level: [LEERES_LEVEL, kaputt] })).toBeUndefined();
  });

  it.each([null, 5, 'text', [], {}])('lehnt %j ab', (wert) => {
    expect(lies(wert)).toBeUndefined();
  });

  it('nimmt genau 100 Stifte an', () => {
    const voll = { ...LEERES_LEVEL, stifte: 100 };
    expect(lies({ ...LEERER_SPIELSTAND, level: [voll] })).toEqual(nurLevel(1, { stifte: 100 }));
  });

  it('übernimmt Stände aus der Zeit, als es nur Level 1 gab', () => {
    const alt = { format: 1, figuren: ['alien'], stifte: 42, geschafft: true, zeitpunkt: 7 };
    expect(lies(alt)).toEqual({
      ...nurLevel(1, { stifte: 42, geschafft: true }),
      figuren: ['alien'],
      zeitpunkt: 7,
    });
    expect(lies({ ...alt, stifte: 101 })).toBeUndefined();
    expect(lies({ ...alt, level: [] })).toBeUndefined();
    expect(lies({ ...alt, format: 0 })).toBeUndefined();
  });
});

describe('vereinige', () => {
  it('verliert nichts und ist unabhängig von Reihenfolge und Wiederholung', async () => {
    await fc.assert(
      fc.property(stand, stand, (a, b) => {
        const beide = vereinige(a, b);
        expect(new Set(beide.figuren)).toEqual(new Set([...a.figuren, ...b.figuren]));
        beide.level.forEach((eintrag, i) => {
          const [x, y] = [levelstand(a, i + 1), levelstand(b, i + 1)];
          expect(eintrag.stifte).toBe(Math.max(x.stifte, y.stifte));
          expect(eintrag.sterne).toBe(x.sterne | y.sterne);
          expect(eintrag.geschafft).toBe(x.geschafft || y.geschafft);
        });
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
    { level: nurLevel(1, { stifte: 1 }).level },
    { level: nurLevel(3, { sterne: 2 }).level },
    { level: nurLevel(6, { geschafft: true }).level },
    { figuren: ['alien'] },
    { figuren: ['alien', 'oma', 'koch'] },
    { figuren: ['alien', 'koch'] },
  ] satisfies Partial<Spielstand>[])('bemerkt %j', (abweichung) => {
    expect(istGleichWeit(alien, { ...alien, ...abweichung })).toBe(false);
  });
});

describe('Levelstände', () => {
  it('zählen ab 1 und sind für unbekannte Level leer', () => {
    const neu = nurLevel(2, { sterne: 5 });
    expect(levelstand(neu, 2)).toEqual({ stifte: 0, sterne: 5, geschafft: false });
    expect(levelstand(neu, 1)).toEqual(LEERES_LEVEL);
    expect(levelstand(neu, 99)).toEqual(LEERES_LEVEL);
  });

  it.each([
    [0, 0],
    [1, 1],
    [4, 1],
    [5, 2],
    [7, 3],
  ])('zählt in den Bits %i genau %i Sterne', (bits, anzahl) => {
    expect(zaehleSterne(bits)).toBe(anzahl);
  });
});

describe('fuerGeraet', () => {
  const alles = { ...nurLevel(12, { stifte: 9 }), figuren: ['oma' as const], zeitpunkt: 5 };

  it('schickt Seiten von heute den ganzen Stand', () => {
    expect(fuerGeraet(alles, FORMATKOPF.wert)).toEqual(alles);
  });

  it.each([
    ['2', 6],
    ['2.10', 10],
  ])('kürzt bei Kopf %s auf %i Level und verliert beim Rückweg nichts', (kopf, anzahl) => {
    const gekuerzt = fuerGeraet(alles, kopf);
    expect(gekuerzt).toEqual({ ...alles, level: alles.level.slice(0, anzahl) });
    expect(vereinige(alles, lies(gekuerzt) ?? LEERER_SPIELSTAND)).toEqual(alles);
  });

  it.each([null, '', '1'])('schickt bei Kopf %j das älteste Format', (kopf) => {
    const alt = { format: 1, figuren: ['oma'], stifte: 0, geschafft: false, zeitpunkt: 5 };
    expect(fuerGeraet(alles, kopf)).toEqual(alt);
  });
});
