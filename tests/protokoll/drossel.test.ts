import { describe, expect, it } from 'vite-plus/test';
import { Drossel } from '../../src/protokoll/drossel.ts';

describe('Drossel', () => {
  it('erlaubt die Höchstzahl und lehnt danach ab', () => {
    const drossel = new Drossel(2);
    expect([0, 1, 2].map((zeit) => drossel.erlaubt(zeit))).toEqual([true, true, false]);
  });

  it('beginnt nach genau einer Sekunde neu', () => {
    const drossel = new Drossel(1);
    expect([0, 999, 1000, 1999, 2000].map((zeit) => drossel.erlaubt(zeit))).toEqual([
      true,
      false,
      true,
      false,
      true,
    ]);
  });
});
