import { describe, expect, it } from 'vite-plus/test';
import { fuelltVonSelbst, waehleEinrichtung } from '../../src/spiel/kern/geraet.ts';

const android = { istApple: false, istApp: false, kannVollbild: true };
const ipad = { ...android, istApple: true };

describe('Vollbild von selbst', () => {
  it('beginnt nur im Browser, wenn er es kann, und nicht auf iPad und iPhone', () => {
    expect(fuelltVonSelbst(android)).toBe(true);
    expect(fuelltVonSelbst(ipad)).toBe(false);
    expect(fuelltVonSelbst({ ...android, istApp: true })).toBe(false);
    expect(fuelltVonSelbst({ ...android, kannVollbild: false })).toBe(false);
  });
});

describe('Einrichten als App', () => {
  it('ist in der App erledigt, auch wenn der Browser es noch anbietet', () => {
    expect(waehleEinrichtung({ ...android, istApp: true }, true)).toBe('fertig');
    expect(waehleEinrichtung({ ...ipad, istApp: true }, false)).toBe('fertig');
  });

  it('nutzt das Angebot des Browsers und erklärt sonst den Weg von Hand', () => {
    expect(waehleEinrichtung(android, true)).toBe('knopf');
    expect(waehleEinrichtung(android, false)).toBe('browsermenue');
    expect(waehleEinrichtung(ipad, false)).toBe('apple');
  });
});
