import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { MAX_NACHRICHT_ZEICHEN, WELT_GRENZE } from '../../src/protokoll/grenzen.ts';
import { leseNachricht, schreibeNachricht } from '../../src/protokoll/nachrichten.ts';
import type { Blick, Nachricht } from '../../src/protokoll/nachrichten.ts';

const ort = fc.integer({ min: -WELT_GRENZE, max: WELT_GRENZE });
const blick = fc.constantFrom<Blick>(-1, 1);
const nachricht: fc.Arbitrary<Nachricht> = fc.oneof(
  fc.record({ art: fc.constant('zustand' as const), x: ort, y: ort, blick }),
  fc.record({ art: fc.constant('echo' as const), gesendet: fc.nat() }),
  fc.record({ art: fc.constant('abschied' as const) }),
);

const zustand = { art: 'zustand', x: 1, y: 2, blick: 1 };

describe('leseNachricht', () => {
  it('liest jede geschriebene Nachricht unverändert zurück', async () => {
    await fc.assert(
      fc.property(nachricht, (gesendet) => {
        expect(leseNachricht(schreibeNachricht(gesendet))).toEqual(gesendet);
      }),
    );
  });

  it('wirft bei beliebigem Text nie einen Fehler', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json()), (text) => {
        expect(() => leseNachricht(text)).not.toThrow();
      }),
    );
  });

  it.each([
    ['kaputtes JSON', '{'],
    ['null', 'null'],
    ['eine Zahl', '5'],
    ['unbekannte Art', '{"art":"chat","text":"hallo"}'],
    ['fehlende Art', '{}'],
    ['x als Text', JSON.stringify({ ...zustand, x: '1' })],
    ['y fehlt', JSON.stringify({ ...zustand, y: undefined })],
    ['x außerhalb der Welt', JSON.stringify({ ...zustand, x: WELT_GRENZE + 1 })],
    ['y außerhalb der Welt', JSON.stringify({ ...zustand, y: -WELT_GRENZE - 1 })],
    ['Blick ohne Richtung', JSON.stringify({ ...zustand, blick: 0 })],
    ['Echo ohne Zeit', '{"art":"echo","gesendet":"jetzt"}'],
  ])('lehnt ab: %s', (_fall, text) => {
    expect(leseNachricht(text)).toBeUndefined();
  });

  it('nimmt Orte genau am Rand der Welt an', () => {
    const amRand = { ...zustand, x: WELT_GRENZE, y: -WELT_GRENZE };
    expect(leseNachricht(JSON.stringify(amRand))).toEqual(amRand);
  });

  it('übernimmt keine zusätzlichen Felder', () => {
    expect(leseNachricht(JSON.stringify({ ...zustand, name: 'geheim' }))).toEqual(zustand);
  });

  it('nimmt genau die Höchstlänge an und ein Zeichen mehr nicht', () => {
    const text = schreibeNachricht({ art: 'abschied' }).padEnd(MAX_NACHRICHT_ZEICHEN, ' ');
    expect(leseNachricht(text)).toEqual({ art: 'abschied' });
    expect(leseNachricht(`${text} `)).toBeUndefined();
  });
});
