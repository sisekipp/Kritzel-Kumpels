import { describe, expect, it } from 'vite-plus/test';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { Kartengang } from '../../src/spiel/kern/kartengang.ts';
import { Kartenweg } from '../../src/spiel/kern/kartenweg.ts';

const WEG = new Kartenweg([
  { art: 'zuhause', nummer: 0, x: 0, y: 0 },
  { art: 'level', nummer: 1, x: 100, y: 0 },
  { art: 'level', nummer: 2, x: 200, y: 0 },
  { art: 'level', nummer: 3, x: 300, y: 0 },
]);
const RECHTS: Eingabe = { ...RUHE, laufen: 1 };
const LINKS: Eingabe = { ...RUHE, laufen: -1 };
const SPRUNG: Eingabe = { ...RUHE, springt: true };

/** Wiederholt eine Eingabe und sammelt, was dabei geschieht. */
function halte(gang: Kartengang, eingabe: Eingabe, schritte = 60, offen = 3) {
  return Array.from({ length: schritte }, () => gang.schreite(eingabe, offen)).filter(
    (ereignis) => ereignis !== undefined,
  );
}

describe('Kartengang', () => {
  it('steht am Anfang auf seiner Station und rührt sich nicht', () => {
    const gang = new Kartengang(WEG, 1);
    expect(gang.station).toBe(1);
    expect(gang.blick).toBe(1);
    expect(halte(gang, RUHE)).toEqual([]);
    expect(gang.weite).toBe(WEG.halte[1]);
  });

  it('läuft bei einem Tastendruck genau eine Station weiter, auch wenn er andauert', () => {
    const gang = new Kartengang(WEG, 0);
    expect(halte(gang, RECHTS)).toEqual([
      { art: 'aufbruch', station: 1 },
      { art: 'ankunft', station: 1 },
    ]);
    expect(gang.weite).toBe(WEG.halte[1]);
    halte(gang, RUHE, 1);
    expect(halte(gang, RECHTS).at(-1)).toEqual({ art: 'ankunft', station: 2 });
  });

  it('ist unterwegs auf keiner Station und kommt gleichmäßig voran', () => {
    const gang = new Kartengang(WEG, 0);
    halte(gang, RECHTS, 3);
    expect(gang.weite).toBeCloseTo(14);
    expect(gang.station).toBeUndefined();
    expect(gang.schreite(SPRUNG, 3)).toBeUndefined();
    expect(gang.weite).toBeCloseTo(21);
  });

  it('kehrt mitten auf dem Weg um', () => {
    const gang = new Kartengang(WEG, 1);
    halte(gang, RECHTS, 5);
    expect(halte(gang, LINKS)).toEqual([
      { art: 'aufbruch', station: 1 },
      { art: 'ankunft', station: 1 },
    ]);
    expect(gang.blick).toBe(-1);
    halte(gang, RUHE, 1);
    expect(halte(gang, LINKS).at(-1)).toEqual({ art: 'ankunft', station: 0 });
  });

  it('bleibt vor gesperrten Stationen stehen und meldet es einmal', () => {
    const gang = new Kartengang(WEG, 2);
    expect(halte(gang, RECHTS)).toEqual([{ art: 'versperrt', station: 3 }]);
    expect(gang.station).toBe(2);
  });

  it('bleibt an beiden Enden des Wegs stehen', () => {
    expect(halte(new Kartengang(WEG, 0), LINKS)).toEqual([]);
    expect(halte(new Kartengang(WEG, 3), RECHTS, 60, 4)).toEqual([]);
  });

  it('betritt mit der Sprungtaste die Station unter den Füßen', () => {
    const gang = new Kartengang(WEG, 1);
    expect(gang.schreite(SPRUNG, 3)).toEqual({ art: 'betreten', station: 1 });
  });

  it('läuft zu einer angetippten Station an anderen vorbei und betritt sie beim zweiten Tipp', () => {
    const gang = new Kartengang(WEG, 0);
    expect(gang.geheZu(2, 3)).toEqual({ art: 'aufbruch', station: 2 });
    expect(halte(gang, RUHE)).toEqual([{ art: 'ankunft', station: 2 }]);
    expect(gang.geheZu(2, 3)).toEqual({ art: 'betreten', station: 2 });
    expect(gang.geheZu(3, 3)).toEqual({ art: 'versperrt', station: 3 });
    expect(gang.station).toBe(2);
  });

  it('steht bei einer unbekannten Station am Anfang', () => {
    expect(new Kartengang(WEG, 9).weite).toBe(0);
  });
});
