import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import {
  berechtigung,
  codeAusBerechtigung,
  erzeugeSpielcode,
  leseSpielcode,
  zeigeSpielcode,
} from '../../src/protokoll/spielcode.ts';

const bytes = fc.uint8Array({ minLength: 12, maxLength: 12 });
const codeAus = (werte: Uint8Array) => erzeugeSpielcode((platz) => platz.set(werte));

describe('Spielcode', () => {
  it('besteht aus zwölf Zeichen ohne verwechselbare Buchstaben', async () => {
    await fc.assert(
      fc.property(bytes, (werte) => {
        expect(codeAus(werte)).toMatch(/^[0-9A-HJKMNP-TV-Z]{12}$/);
      }),
    );
  });

  it('nutzt je Zeichen alle 32 Möglichkeiten gleich oft', () => {
    const erste = Array.from({ length: 256 }, (_, i) => codeAus(new Uint8Array(12).fill(i))[0]);
    const haeufigkeit = new Map<string | undefined, number>();
    for (const zeichen of erste) {
      haeufigkeit.set(zeichen, (haeufigkeit.get(zeichen) ?? 0) + 1);
    }
    expect(haeufigkeit.size).toBe(32);
    expect(new Set(haeufigkeit.values())).toEqual(new Set([8]));
  });

  it('lässt sich in Gruppen angezeigt wieder einlesen', async () => {
    expect(zeigeSpielcode('0123456789AB')).toBe('0123 4567 89AB');
    await fc.assert(
      fc.property(bytes, (werte) => {
        const code = codeAus(werte);
        expect(leseSpielcode(zeigeSpielcode(code))).toBe(code);
        expect(leseSpielcode(code.toLowerCase())).toBe(code);
      }),
    );
  });

  it('verzeiht Striche und verwechselte Zeichen', () => {
    expect(leseSpielcode(' o1Il-abcd-89XY ')).toBe('0111ABCD89XY');
  });

  it.each(['', '0123456789A', '0123456789ABC', '0123456789AU', '0123456789A!'])(
    'lehnt „%s“ ab',
    (text) => {
      expect(leseSpielcode(text)).toBeUndefined();
    },
  );

  it('reist in der Kopfzeile', () => {
    expect(berechtigung('0123456789AB')).toBe('Spielcode 0123456789AB');
    expect(codeAusBerechtigung(berechtigung('0123456789AB'))).toBe('0123456789AB');
  });

  it.each([
    null,
    '',
    'Spielcode',
    'Bearer 0123456789AB',
    'Spielcode 0123456789AB x',
    'Spielcode 12',
  ])('findet in der Kopfzeile „%s“ keinen Code', (kopfzeile) => {
    expect(codeAusBerechtigung(kopfzeile)).toBeUndefined();
  });
});
