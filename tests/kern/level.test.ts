import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { FIGURENKENNUNGEN } from '../../src/protokoll/figuren.ts';
import { beginneLevel, begehbareWelt, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Ereignis, Level } from '../../src/spiel/kern/level.ts';
import { LEVEL } from './hilfe.ts';

const ereignis: fc.Arbitrary<Ereignis> = fc.oneof(
  fc.record({ art: fc.constant('stift' as const), id: fc.string({ maxLength: 2 }) }),
  fc.record({ art: fc.constant('fund' as const), id: fc.constantFrom(...FIGURENKENNUNGEN) }),
  fc.record({ art: fc.constant('geraeumt' as const), id: fc.string({ maxLength: 2 }) }),
  fc.record({ art: fc.constant('ziel' as const) }),
);

describe('Levelzustand', () => {
  it('beginnt leer, kennt aber schon früher gefundene Figuren', () => {
    expect(beginneLevel()).toEqual({
      stifte: new Set(),
      funde: new Set(),
      geraeumt: new Set(),
      sterne: new Set(),
      gestossen: new Set(),
      geschaltet: new Set(),
      gehuepft: new Set(),
      kueken: new Set(),
      geschafft: false,
    });
    expect(beginneLevel(['alien']).funde).toEqual(new Set(['alien']));
  });

  it.each<[Ereignis, object]>([
    [{ art: 'stift', id: '5' }, { stifte: new Set(['5']) }],
    [{ art: 'fund', id: 'oma' }, { funde: new Set(['oma']) }],
    [{ art: 'geraeumt', id: '7' }, { geraeumt: new Set(['7']) }],
    [{ art: 'stern', id: '2' }, { sterne: new Set(['2']) }],
    [{ art: 'gestossen', id: '8' }, { gestossen: new Set(['8']) }],
    [{ art: 'geschaltet', id: 'rot' }, { geschaltet: new Set(['rot']) }],
    [{ art: 'gehuepft', id: '9' }, { gehuepft: new Set(['9']) }],
    [{ art: 'ziel' }, { geschafft: true }],
  ])('nimmt %j auf und lässt alles andere stehen', (neues, erwartet) => {
    expect(wendeAn(beginneLevel(), neues)).toEqual({ ...beginneLevel(), ...erwartet });
  });

  it('ändert sich durch doppelte Ereignisse nicht', async () => {
    await fc.assert(
      fc.property(fc.array(ereignis), (ereignisse) => {
        const einmal = ereignisse.reduce(wendeAn, beginneLevel());
        expect(ereignisse.reduce(wendeAn, einmal)).toBe(einmal);
      }),
    );
  });

  it('hängt nicht von der Reihenfolge ab', async () => {
    await fc.assert(
      fc.property(fc.array(ereignis), (ereignisse) => {
        expect(ereignisse.toReversed().reduce(wendeAn, beginneLevel())).toEqual(
          ereignisse.reduce(wendeAn, beginneLevel()),
        );
      }),
    );
  });
});

describe('begehbareWelt', () => {
  const flaeche = { links: 1, rechts: 2, unten: 3, oben: 4 };
  const level: Level = {
    ...LEVEL,
    hindernisse: [
      { id: 'a', art: 'muell', flaeche },
      { id: 'b', art: 'feuer', flaeche: { ...flaeche, links: 0 } },
    ],
  };

  it('enthält nur Hindernisse, die noch nicht beseitigt sind', () => {
    const geraeumt = wendeAn(beginneLevel(), { art: 'geraeumt', id: 'b' });
    expect(begehbareWelt(level, geraeumt)).toEqual({
      ...LEVEL.welt,
      kaesten: [...LEVEL.welt.kaesten, flaeche],
    });
    const alles = wendeAn(geraeumt, { art: 'geraeumt', id: 'a' });
    expect(begehbareWelt(level, alles)).toBe(level.welt);
  });

  it('bekommt am Bauplatz eine Brücke, sobald sie gebaut ist', () => {
    const baustelle: Level = { ...LEVEL, hindernisse: [{ id: 'a', art: 'bauplatz', flaeche }] };
    expect(begehbareWelt(baustelle, beginneLevel())).toBe(LEVEL.welt);
    const gebaut = wendeAn(beginneLevel(), { art: 'geraeumt', id: 'a' });
    expect(begehbareWelt(baustelle, gebaut)).toEqual({
      ...LEVEL.welt,
      linien: [
        [
          { x: 1, y: 4 },
          { x: 2, y: 4 },
        ],
      ],
    });
  });
});
