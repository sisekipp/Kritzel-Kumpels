import { describe, expect, it } from 'vite-plus/test';
import { LEVELVERZEICHNIS } from '../../../src/spiel/kern/levelverzeichnis.ts';
import { LIEDER } from '../../../src/spiel/kern/musik/lieder.ts';
import { leseTakte } from '../../../src/spiel/kern/musik/noten.ts';
import { dreiklang, laengeS, schreibeAus } from '../../../src/spiel/kern/musik/stueck.ts';

const ALLE = Object.values(LIEDER).flat();
const TON = /^(?:[1-7][',]?|-)(?::[1-8])?$/u;
/** Stufe innerhalb einer Oktave, von 0 bis 6. */
const lage = (stufe: number) => (((stufe - 1) % 7) + 7) % 7;

describe('LIEDER', () => {
  it('geben jedem Level eine eigene Playlist mit mindestens drei Liedern', () => {
    for (const { welt } of LEVELVERZEICHNIS) {
      expect(LIEDER[welt].length).toBeGreaterThanOrEqual(3);
    }
  });

  it('heißen alle verschieden und klingen auch so', () => {
    expect(new Set(ALLE.map(({ titel }) => titel)).size).toBe(ALLE.length);
    expect(new Set(ALLE.map(({ melodie }) => melodie)).size).toBe(ALLE.length);
  });
});

describe.each(ALLE.map((stueck) => [stueck.titel, stueck] as const))('„%s“', (_, stueck) => {
  const takte = leseTakte(stueck.melodie);

  it('ist richtig notiert und hat zu jedem Takt einen Akkord', () => {
    const toene = stueck.melodie.split(/[\s|]+/u);
    expect(toene.filter((ton) => !TON.test(ton))).toEqual([]);
    expect(stueck.akkorde).toHaveLength(takte.length);
  });

  it('hat gleich lange Takte, passend zur Begleitung', () => {
    const laengen = takte.map((takt) => takt.reduce((summe, { achtel }) => summe + achtel, 0));
    const erlaubt = { hops: [8], schritt: [8], walzer: [6], wogen: [6, 8] }[stueck.begleitung];
    expect(new Set(laengen).size).toBe(1);
    expect(erlaubt).toContain(laengen[0]);
  });

  it('beginnt jeden Takt mit einem Ton des Akkords', () => {
    takte.forEach((takt, i) => {
      const akkord = dreiklang(stueck.akkorde[i] ?? 0).map(lage);
      expect(akkord).toContain(lage(takt[0]?.stufe ?? 0));
    });
  });

  it('dauert lange genug und bleibt in einer angenehmen Tonlage', () => {
    expect(laengeS(stueck)).toBeGreaterThan(8);
    const hoehen = schreibeAus(stueck).map(({ frequenz }) => frequenz);
    expect(Math.min(...hoehen)).toBeGreaterThan(55);
    expect(Math.max(...hoehen)).toBeLessThan(1500);
  });
});
