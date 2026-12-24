import { describe, expect, it } from 'vite-plus/test';
import { Durchgang } from '../../src/spiel/kern/durchgang.ts';
import { beseitige } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import type { Hindernis, Hindernisart } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import { pruefeKarte } from '../../src/spiel/kern/kartenpruefung.ts';
import { beginneLevel, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { findeGebrauchten } from '../../src/spiel/kern/team.ts';
import { ebene, lies, objekt } from './kartenhilfe.ts';
import { LEVEL, steht, taste, welt } from './hilfe.ts';

const am = (links: number, art: Hindernisart): Hindernis => ({
  id: `${art}-${links}`,
  art,
  flaeche: { links, rechts: links + 100, unten: 0, oben: 200 },
});
const einsatz = taste({ einsatz: true });

describe('Fähigkeiten gegen Hindernisse', () => {
  // Die Figuren stehen bei 500; gemessen wird ab ihrem vorderen Rand
  it.each<[Figurkennung, Hindernisart, number]>([
    ['muellmann', 'muell', 550 + 70],
    ['feuerwehrmann', 'feuer', 565 + 300],
    ['rockstar', 'schlaefer', 565 + 340],
    ['bauarbeiter', 'bauplatz', 551 + 170],
  ])('%s kümmert sich um „%s“ bis zu seiner Reichweite', (kennung, art, bis) => {
    const alle = (['muell', 'feuer', 'schlaefer', 'bauplatz'] as const).map((a) => am(560, a));
    expect(beseitige(steht(kennung), einsatz, alle)).toEqual([`${art}-560`]);
    expect(beseitige(steht(kennung), einsatz, [am(bis - 1, art)])).toHaveLength(1);
    expect(beseitige(steht(kennung), einsatz, [am(bis + 1, art)])).toEqual([]);
  });

  it('erreicht auch einen Bauplatz auf Höhe der Füße', () => {
    const tief = {
      ...am(560, 'bauplatz'),
      flaeche: { links: 560, rechts: 900, unten: -40, oben: 0 },
    };
    expect(beseitige(steht('bauarbeiter'), einsatz, [tief])).toHaveLength(1);
    expect(beseitige(steht('bauarbeiter', 500, 80), einsatz, [tief])).toEqual([]);
  });
});

describe('Level mit eigenem Team', () => {
  const stelle = { links: 400, rechts: 700, unten: 0, oben: 300 };
  const level: Level = {
    ...LEVEL,
    team: ['feuerwehrmann', 'dackel'],
    hindernisse: [am(620, 'feuer')],
    kumpelstellen: [
      { kennung: 'feuerwehrmann', flaeche: stelle },
      { kennung: 'dackel', flaeche: { ...stelle, links: 900, rechts: 1200 } },
    ],
  };
  const eingaben = { naechste: () => RUHE };
  const beginne = (x: number, eigenes: Partial<Level> = {}) =>
    new Durchgang({ ...level, ...eigenes }, { eingaben, funde: ['superhund'], start: { x, y: 0 } });

  it('schlägt die Figur vor, die hier gebraucht wird', () => {
    const durchgang = beginne(500);
    expect(durchgang.auswahl).toEqual(['original1', 'dackel', 'feuerwehrmann']);
    expect(durchgang.gebraucht).toBe('feuerwehrmann');
    expect(durchgang.wechsle()).toBe('gewechselt');
    expect(durchgang.spieler.auftritt.kennung).toBe('feuerwehrmann');
    expect(durchgang.gebraucht).toBeUndefined();
    expect(durchgang.naechste).toBe('original1');
  });

  it('gibt Ruhe, sobald das Feuer aus ist', () => {
    const durchgang = beginne(500);
    durchgang.melde({ art: 'geraeumt', id: 'feuer-620' });
    expect(durchgang.gebraucht).toBeUndefined();
    expect(durchgang.naechste).toBe('dackel');
  });

  it('schlägt im Tunnel immer den Dackel vor und daneben niemanden', () => {
    expect(beginne(1000).gebraucht).toBe('dackel');
    expect(beginne(2000).gebraucht).toBeUndefined();
  });

  it('lässt an einer Kumpelstelle trotzdem jede Figur an die Reihe', () => {
    const durchgang = beginne(500);
    const reihe = [0, 1, 2, 3].map(() => {
      durchgang.wechsle();
      return durchgang.spieler.auftritt.kennung;
    });
    expect(reihe).toEqual(['feuerwehrmann', 'original1', 'dackel', 'feuerwehrmann']);
  });

  // In der Mitte der Stelle und so nah am Rand, dass nur breite Figuren sie berühren
  it.each([500, 750, 770])('erreicht bei x = %i auch in einem großen Team jede Figur', (x) => {
    const team: Figurkennung[] = ['dackel', 'feuerwehrmann', 'ritter', 'rockstar', 'superhund'];
    const durchgang = beginne(x, { team });
    const reihe = [...team, ...team].map(() => {
      durchgang.wechsle();
      durchgang.schreite();
      return durchgang.spieler.auftritt.kennung;
    });
    expect(new Set(reihe)).toHaveLength(team.length + 1);
  });

  it('beginnt von vorn, wenn eine Stelle an die nächste grenzt', () => {
    const nachbarn = {
      ...level,
      hindernisse: [],
      kumpelstellen: [
        { kennung: 'dackel', flaeche: { ...stelle, rechts: 700 } },
        { kennung: 'feuerwehrmann', flaeche: { ...stelle, links: 700, rechts: 1500 } },
      ],
    } as const;
    const durchgang = new Durchgang(nachbarn, {
      eingaben: { naechste: () => taste({ laufen: 1 }) },
      funde: [],
      start: { x: 600, y: 0 },
    });
    durchgang.wechsle('feuerwehrmann');
    expect(durchgang.naechste).toBe('dackel');
    durchgang.wechsle();
    for (let i = 0; i < 120 && durchgang.spieler.auftritt.x < 900; i += 1) {
      durchgang.schreite();
    }
    expect(durchgang.naechste).toBe('feuerwehrmann');
  });

  it('schlägt beim nächsten Besuch wieder die richtige Figur vor', () => {
    const durchgang = beginne(2000);
    durchgang.wechsle('dackel');
    durchgang.wechsle('original1');
    expect(durchgang.naechste).toBe('dackel');
    durchgang.schreite();
    expect(durchgang.naechste).toBe('dackel');
    const vorOrt = beginne(1000);
    vorOrt.wechsle();
    vorOrt.wechsle();
    vorOrt.schreite();
    expect(vorOrt.spieler.auftritt.kennung).toBe('feuerwehrmann');
    expect(vorOrt.naechste).toBe('original1');
  });

  it('schlägt niemanden vor, der hier nicht hineinpasst', () => {
    const decke = { links: 0, rechts: 4000, unten: 202, oben: 400 };
    const durchgang = beginne(500, { welt: welt({}, decke) });
    expect(durchgang.gebraucht).toBe('feuerwehrmann');
    expect(durchgang.naechste).toBe('dackel');
  });

  it('hält ein fremdes Hindernis nicht für die eigene Aufgabe', () => {
    const tunnel = { kennung: 'dackel', flaeche: stelle } as const;
    const zustand = wendeAn(beginneLevel(), { art: 'geraeumt', id: 'feuer-620' });
    const beide = { ...level, kumpelstellen: [...level.kumpelstellen, tunnel] };
    expect(findeGebrauchten(beide, zustand, { ...stelle, rechts: 500 })).toBe('dackel');
  });

  it('schlägt niemanden vor, der nicht nicht dabei ist', () => {
    expect(beginne(1000, { team: ['feuerwehrmann'] }).gebraucht).toBeUndefined();
  });

  it('verlangt, dass Team und Stellen zusammenpassen', () => {
    expect(pruefeKarte(level).filter((satz) => satz.includes('Team'))).toEqual([]);
    const schief = pruefeKarte({ ...level, team: ['feuerwehrmann', 'ritter'] });
    expect(schief).toContain('Extralanger Dackel fehlt im Team');
    expect(schief).toContain('Ritter hat im Team nichts zu tun');
    expect(pruefeKarte({ ...level, team: ['koch'] })).toContain('Koch kann nichts Besonderes');
    const schlaefer = pruefeKarte({ ...level, hindernisse: [am(620, 'schlaefer')] });
    expect(schlaefer).toContain('Beim Hindernis schlaefer-620 fehlt die Kumpelstelle');
  });
});

describe('Team in der Karte', () => {
  it('liest Team, Kumpelstellen und Hindernisse', () => {
    const { team, kumpelstellen, hindernisse } = lies(
      [
        ebene('kumpelstellen', objekt(5, 'ritter', [100, 672, 300, 200])),
        ebene('hindernisse', objekt(6, 'feuer', [200, 772, 50, 100])),
      ],
      { team: 'ritter,feuerwehrmann' },
    );
    expect(team).toEqual(['ritter', 'feuerwehrmann']);
    const flaeche = { links: 100, rechts: 400, unten: 0, oben: 200 };
    expect(kumpelstellen).toEqual([{ kennung: 'ritter', flaeche }]);
    expect(hindernisse).toEqual([
      { id: '6', art: 'feuer', flaeche: { links: 200, rechts: 250, unten: 0, oben: 100 } },
    ]);
  });

  it('meldet unbekannte Namen', () => {
    expect(() => lies([], { team: 'ritter,wer' })).toThrow('„wer“ aus dem Team');
    expect(() => lies([ebene('kumpelstellen', objekt(5, 'wer', [1, 1, 2, 2]))])).toThrow('wer');
    expect(() => lies([ebene('hindernisse', objekt(6, 'wer', [1, 1, 2, 2]))])).toThrow(
      'Hindernis 6',
    );
  });
});
