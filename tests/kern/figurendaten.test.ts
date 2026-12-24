import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { ALLE_FIGUREN, figurdaten, STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';

const ORDNER = new URL('../../zeichnungen/bogen/', import.meta.url);
const BILDPUNKTE_JE_EINHEIT = 1.5;

function leseBogen(): Map<string, { breite: number; hoehe: number }> {
  const bogen: { frames: Record<string, { frame: { w: number; h: number } }> } = JSON.parse(
    readFileSync(new URL('figuren.json', ORDNER), 'utf8'),
  );
  return new Map(
    Object.entries(bogen.frames).map(([name, { frame }]) => [
      name,
      { breite: frame.w / BILDPUNKTE_JE_EINHEIT, hoehe: frame.h / BILDPUNKTE_JE_EINHEIT },
    ]),
  );
}

describe('Figurendaten', () => {
  const bogen = leseBogen();

  it('umfassen genau 40 Figuren mit eindeutigen Kennungen und Namen', () => {
    expect(ALLE_FIGUREN).toHaveLength(40);
    expect(new Set(ALLE_FIGUREN.map(({ kennung }) => kennung)).size).toBe(40);
    expect(new Set(ALLE_FIGUREN.map(({ name }) => name)).size).toBe(40);
  });

  it('haben je ein Bild auf dem Bogen, und kein Bild bleibt übrig', () => {
    expect(new Set(bogen.keys())).toEqual(new Set(ALLE_FIGUREN.map(({ kennung }) => kennung)));
  });

  it('haben eine Trefferfläche, die in die Zeichnung passt', () => {
    for (const { kennung, breite, hoehe } of ALLE_FIGUREN) {
      const bild = bogen.get(kennung) ?? { breite: 0, hoehe: 0 };
      expect(breite, kennung).toBeLessThanOrEqual(bild.breite);
      expect(hoehe, kennung).toBeLessThanOrEqual(bild.hoehe);
      expect(breite, kennung).toBeGreaterThan(bild.breite / 2);
      expect(hoehe, kennung).toBeGreaterThan(bild.hoehe * 0.8);
    }
  });

  it('geben genau acht Figuren eine Fähigkeit und der Startfigur keine', () => {
    const begabte = ALLE_FIGUREN.filter(({ faehigkeit }) => faehigkeit !== undefined);
    expect(begabte.map(({ kennung, faehigkeit }) => [kennung, faehigkeit])).toEqual([
      ['pupsmann', 'doppelsprung'],
      ['superhund', 'fliegen'],
      ['dackel', 'kriechen'],
      ['ritter', 'ruestung'],
      ['rockstar', 'wecken'],
      ['feuerwehrmann', 'loeschen'],
      ['muellmann', 'aufraeumen'],
      ['bauarbeiter', 'bauen'],
    ]);
    expect(figurdaten(STARTFIGUR)).toEqual({
      kennung: 'original1',
      name: 'Der mit der roten Mütze',
      breite: 58,
      hoehe: 200,
    });
  });
});
