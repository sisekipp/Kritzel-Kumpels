import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { istRaumname, raumAusPfad, raumpfad } from '../../src/protokoll/raum.ts';

describe('Raumnamen', () => {
  it('findet jeden gültigen Namen im eigenen Pfad wieder', async () => {
    await fc.assert(
      fc.property(fc.stringMatching(/^[a-z0-9]{4,32}$/), (name) => {
        expect(raumAusPfad(raumpfad(name))).toBe(name);
      }),
    );
  });

  it.each(['abc', 'a'.repeat(33), 'Küche', 'ABCD', 'ab cd', 'abcd\n', '', '!abcd', 'abcd!'])(
    'lehnt %j ab',
    (name) => {
      expect(istRaumname(name)).toBe(false);
      expect(raumAusPfad(raumpfad(name))).toBeUndefined();
    },
  );

  it.each(['/', '/api/prototyp/', '/api/prototyp/abcd/mehr', '/x/api/prototyp/abcd'])(
    'erkennt %s nicht als Raum',
    (pfad) => {
      expect(raumAusPfad(pfad)).toBeUndefined();
    },
  );
});
