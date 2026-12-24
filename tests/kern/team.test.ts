import { describe, expect, it } from 'vite-plus/test';
import { Durchgang } from '../../src/spiel/kern/durchgang.ts';
import { beseitige } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import type { Hindernis, Hindernisart } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import { pruefeKarte } from '../../src/spiel/kern/kartenpruefung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { ebene, lies, objekt } from './kartenhilfe.ts';
import { LEVEL, steht, taste } from './hilfe.ts';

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

  it('schlägt niemanden vor, der nicht dabei ist', () => {
    expect(beginne(1000, { team: ['feuerwehrmann'] }).gebraucht).toBeUndefined();
  });

  it('verlangt, dass Team und Stellen zusammenpassen', () => {
    expect(pruefeKarte(level).filter((satz) => satz.includes('Team'))).toEqual([]);
    const schief = pruefeKarte({ ...level, team: ['feuerwehrmann', 'ritter'] });
    expect(schief).toContain('Extralanger Dackel fehlt im Team');
    expect(schief).toContain('Ritter hat im Team nichts zu tun');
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
