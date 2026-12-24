import { describe, expect, it } from 'vite-plus/test';
import { frequenz } from '../../../src/spiel/kern/musik/noten.ts';
import {
  laengeS,
  schreibeAus,
  schreibeZaubertrommeln,
} from '../../../src/spiel/kern/musik/stueck.ts';
import type { Einsatz, Stueck } from '../../../src/spiel/kern/musik/stueck.ts';

const STUECK: Stueck = {
  titel: 'Probe',
  tempo: 0.5,
  tonart: 2,
  skala: 'dur',
  klang: 'floete',
  begleitung: 'hops',
  akkorde: [1, 5],
  melodie: "1:2 -:2 5:4 | 1':8",
};

const von = (einsaetze: readonly Einsatz[], klang: string) =>
  einsaetze.filter((einsatz) => einsatz.klang === klang);
const beginne = (einsaetze: readonly Einsatz[]) => einsaetze.map(({ beginnS }) => beginnS);

describe('schreibeAus', () => {
  const einsaetze = schreibeAus(STUECK);

  it('setzt die Melodie nacheinander und lässt Pausen frei', () => {
    const melodie = von(einsaetze, 'floete');
    expect(beginne(melodie)).toEqual([0, 2, 4]);
    expect(melodie.map(({ dauerS }) => dauerS)).toEqual([1, 2, 4]);
    expect(melodie.map(({ laut }) => laut)).toEqual([1, 1, 1]);
    expect(melodie[0]?.frequenz).toBeCloseTo(frequenz(2));
    expect(melodie[2]?.frequenz).toBeCloseTo(frequenz(14));
  });

  it('baut den Bass aus Grundton und Quinte zwei Oktaven tiefer', () => {
    const bass = von(einsaetze, 'bass');
    expect(beginne(bass)).toEqual([0, 2, 4, 6]);
    expect(bass[0]?.frequenz).toBeCloseTo(frequenz(2 - 24));
    expect(bass[1]?.frequenz).toBeCloseTo(frequenz(2 + 7 - 24));
    expect(bass[2]?.frequenz).toBeCloseTo(frequenz(2 + 7 - 24));
    expect(bass[3]?.frequenz).toBeCloseTo(frequenz(2 + 14 - 24));
  });

  it('spielt dazu leise den ganzen Dreiklang', () => {
    const akkorde = von(einsaetze, 'zupf');
    expect(beginne(akkorde)).toEqual([1, 1, 1, 3, 3, 3, 5, 5, 5, 7, 7, 7]);
    const toene = akkorde.slice(0, 3).map((ton) => ton.frequenz);
    [2, 6, 9].forEach((ton, i) => expect(toene[i]).toBeCloseTo(frequenz(ton - 12)));
    expect(akkorde.every(({ laut }) => laut < 0.5)).toBe(true);
  });

  it('nimmt ohne Angabe den Grundakkord', () => {
    const bass = von(schreibeAus({ ...STUECK, akkorde: [] }), 'bass');
    expect(bass[2]?.frequenz).toBeCloseTo(bass[0]?.frequenz ?? 0);
  });

  it.each([
    ['walzer', [0], [2, 4]],
    ['wogen', [0, 4], [0]],
    ['schritt', [0, 4], [3, 7]],
  ] as const)('kennt die Begleitung %s', (begleitung, bass, akkorde) => {
    const takt = schreibeAus({ ...STUECK, begleitung, tempo: 1, melodie: '1:8' });
    expect(beginne(von(takt, 'bass'))).toEqual(bass);
    expect([...new Set(beginne(von(takt, 'zupf')))]).toEqual(akkorde);
  });
});

it('misst die Länge in Sekunden', () => {
  expect(laengeS(STUECK)).toBe(8);
});

describe('schreibeZaubertrommeln', () => {
  it('schlägt auf jedes Achtel, jedes vierte ist die Trommel', () => {
    const schlaege = schreibeZaubertrommeln(STUECK);
    expect(schlaege).toHaveLength(16);
    expect(beginne(von(schlaege, 'trommel'))).toEqual([0, 2, 4, 6]);
    expect(von(schlaege, 'rassel')).toHaveLength(12);
    expect(schlaege.slice(0, 3).map(({ laut }) => laut)).toEqual([0.8, 0.4, 0.8]);
    expect(schlaege[0]?.dauerS).toBe(0.25);
    expect(schlaege[0]?.frequenz).toBeCloseTo(frequenz(-10));
  });
});
