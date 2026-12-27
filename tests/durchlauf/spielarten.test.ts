import { describe, expect, it } from 'vite-plus/test';
import { liesLevel, NUMMERN } from './karten.ts';

describe('Neue Spielarten', () => {
  it('kommen alle vor, und Nachbarn haben nie dieselbe', () => {
    const arten = NUMMERN.map((nummer) => {
      const { strecken, kueken, wettlauf } = liesLevel(nummer).teile;
      return new Set([
        ...strecken.map(({ art }) => art),
        ...(kueken.length > 0 ? ['kueken'] : []),
        ...(wettlauf === undefined ? [] : ['wettlauf']),
      ]);
    });
    expect(new Set(arten.flatMap((eine) => [...eine])).size).toBe(6);
    arten.forEach((eine, i) => {
      expect([...eine].filter((art) => arten[i + 1]?.has(art))).toEqual([]);
    });
  });
});
