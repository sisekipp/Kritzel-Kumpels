import { describe, expect, it } from 'vite-plus/test';
import { Eingabeantrieb, Zustandsantrieb } from '../../src/spiel/kern/antrieb.ts';
import type { Auftritt } from '../../src/spiel/kern/antrieb.ts';
import { Tastenstand } from '../../src/spiel/kern/eingabe.ts';
import { beginneLevel, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Levelzustand } from '../../src/spiel/kern/level.ts';
import { LEVEL, welt } from './hilfe.ts';

const level = { ...LEVEL, stifte: [{ id: 's', x: 600, y: 80 }] };

function baue(kennung: 'original1' | 'superhund' = 'original1') {
  const stand = new Tastenstand();
  return { stand, antrieb: new Eingabeantrieb(stand, kennung, level.start) };
}

function zeichneAuf(schritte: number): { anfang: Auftritt; zustaende: Auftritt[] } {
  const { stand, antrieb } = baue('superhund');
  const anfang = antrieb.auftritt;
  stand.druecke('taste', 'rechts');
  stand.druecke('andere', 'einsatz');
  const zustaende = Array.from({ length: schritte }, () => {
    antrieb.schreite({ level: LEVEL, zustand: beginneLevel(), welt: LEVEL.welt });
    return antrieb.auftritt;
  });
  return { anfang, zustaende };
}

describe('zwei Figuren zugleich im Level', () => {
  it('bewegen sich unabhängig, eine durch Tasten, eine durch aufgezeichnete Zustände', () => {
    const { anfang, zustaende } = zeichneAuf(40);
    const { stand, antrieb } = baue();
    const andere = new Zustandsantrieb(anfang, zustaende);
    expect(andere.auftritt).toEqual(anfang);
    stand.druecke('taste', 'links');
    let zustand: Levelzustand = beginneLevel();
    for (const erwartet of zustaende) {
      const lage = { level, zustand, welt: level.welt };
      zustand = [antrieb, andere].flatMap((figur) => figur.schreite(lage)).reduce(wendeAn, zustand);
      expect(andere.auftritt).toEqual(erwartet);
    }
    expect(antrieb.auftritt).toMatchObject({ kennung: 'original1', blick: -1, amBoden: true });
    expect(andere.auftritt).toMatchObject({ kennung: 'superhund', blick: 1, einsatz: true });
    expect(andere.auftritt.y).toBeGreaterThan(200);
    // Die aufgezeichnete Figur sammelt nichts ein, das meldet ihr eigenes Gerät
    expect(zustand.stifte.size).toBe(0);
    andere.schreite();
    expect(andere.auftritt).toEqual(zustaende.at(-1));
  });
});

describe('Eingabeantrieb', () => {
  it('meldet Funde und versteckt die Figur nach einem Sturz', () => {
    const { stand, antrieb } = baue();
    stand.druecke('taste', 'rechts');
    const gefahr = { links: 650, rechts: 700, unten: 0, oben: 30 };
    const lage = {
      level: { ...level, gefahren: [gefahr] },
      zustand: beginneLevel(),
      welt: level.welt,
    };
    const ereignisse = Array.from({ length: 30 }, () => antrieb.schreite(lage)).flat();
    expect(ereignisse[0]).toEqual({ art: 'stift', id: 's' });
    expect(antrieb.auftritt.sichtbar).toBe(false);
    expect(antrieb.auftritt.laeuft).toBe(false);
    expect(antrieb.wechsle('superhund', level.welt)).toBe(false);
  });

  it('unterscheidet eigenes Laufen vom Getragenwerden', () => {
    const { stand, antrieb } = baue();
    const flaeche = { links: 0, rechts: 4000, unten: 0, oben: 40 };
    const belaege = [{ art: 'rechts' as const, flaeche }];
    const mitBand = { ...level, teile: { ...level.teile, belaege } };
    const lage = { level: mitBand, zustand: beginneLevel(), welt: level.welt };
    antrieb.schreite(lage);
    const vorher = antrieb.auftritt.x;
    antrieb.schreite(lage);
    expect(antrieb.auftritt.x).toBeGreaterThan(vorher);
    expect(antrieb.auftritt.laeuft).toBe(false);
    stand.druecke('taste', 'rechts');
    antrieb.schreite(lage);
    expect(antrieb.auftritt.laeuft).toBe(true);
  });

  it('wechselt nur, wenn Platz ist', () => {
    const { antrieb } = baue('superhund');
    const eng = welt({}, { links: 0, rechts: 4000, unten: 130, oben: 200 });
    expect(antrieb.wechsle('original1', eng)).toBe(false);
    expect(antrieb.auftritt.kennung).toBe('superhund');
    expect(antrieb.wechsle('original1', level.welt)).toBe(true);
    expect(antrieb.figur.koerper).toMatchObject({ kennung: 'original1', x: 500 });
  });
});
