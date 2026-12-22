import { expect, it } from 'vite-plus/test';
import { leseAufzeichnung, spuleAb } from '../../src/spiel/kern/aufzeichnung.ts';
import { taste } from './hilfe.ts';

it('spult Tastenfolgen und Figurenwechsel Schritt für Schritt ab', () => {
  const schritte = spuleAb([
    [2, 1, true, false],
    'superhund',
    [2, 0, false, true],
    [1, -1, false, true],
    [1, 0, false, false],
    [1, 0, false, true],
  ]);
  expect([...schritte]).toEqual([
    taste({ laufen: 1, springt: true }),
    taste({ laufen: 1 }),
    'superhund',
    taste({ einsatz: true, einsatzNeu: true }),
    taste({ einsatz: true }),
    taste({ laufen: -1, einsatz: true }),
    taste({}),
    taste({ einsatz: true, einsatzNeu: true }),
  ]);
});

it('liest nur unbeschädigte Aufzeichnungen', () => {
  const gut = [[2, -1, true, false], 'superhund', [1, 0, false, true], [3, 1, false, false]];
  expect(leseAufzeichnung(gut)).toEqual(gut);
  expect(leseAufzeichnung({})).toEqual([]);
  for (const kaputt of ['niemand', [2, 7, true, false], ['2', 1, true, false], 5]) {
    expect(() => leseAufzeichnung([kaputt])).toThrow('beschädigt');
  }
});
