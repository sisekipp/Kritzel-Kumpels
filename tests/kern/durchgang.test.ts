import { describe, expect, it } from 'vite-plus/test';
import { Zustandsantrieb } from '../../src/spiel/kern/antrieb.ts';
import type { Auftritt } from '../../src/spiel/kern/antrieb.ts';
import { Durchgang } from '../../src/spiel/kern/durchgang.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import { Selbstlauf } from '../../src/spiel/kern/selbstlauf.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { liesLevel } from '../durchlauf/karten.ts';
import { taste } from './hilfe.ts';

const karte = liesLevel(1);
const lauf = { naechste: () => taste({ laufen: 1 }) };
const ruhe = { naechste: () => RUHE };

const leer: Level = { ...karte, stifte: [], verstecke: [], hindernisse: [], gefahren: [] };

describe('Durchgang', () => {
  it('meldet jedes Ereignis nur einmal', () => {
    const { x, y } = karte.start;
    const level = { ...leer, stifte: [{ id: 'a', x: x + 20, y: y + 20 }] };
    const durchgang = new Durchgang(level, { eingaben: ruhe, funde: [] });
    expect(durchgang.schreite()).toEqual([{ art: 'stift', id: 'a' }]);
    expect(durchgang.schreite()).toEqual([]);
    expect(durchgang.zustand.stifte).toEqual(new Set(['a']));
    expect(durchgang.melde({ art: 'stift', id: 'a' })).toBe(false);
  });

  it('gibt den Weg frei, sobald der Müll geräumt ist', () => {
    const durchgang = new Durchgang(karte, { eingaben: ruhe, funde: [] });
    const vorher = durchgang.welt.kaesten.length;
    expect(durchgang.melde({ art: 'geraeumt', id: karte.hindernisse[0]?.id ?? '' })).toBe(true);
    expect(durchgang.welt.kaesten).toHaveLength(vorher - 1);
  });

  it('bewegt zwei Figuren gleichzeitig: eine mit Tasten, eine aufgezeichnet', () => {
    const anfang: Auftritt = {
      x: 900,
      y: 0,
      blick: -1,
      kennung: 'koch',
      amBoden: true,
      einsatz: false,
      sichtbar: true,
      schwimmt: false,
      fliegt: false,
      haengt: false,
      rutscht: false,
      laeuft: true,
    };
    const zweite = new Zustandsantrieb(anfang, [
      { ...anfang, x: 890 },
      { ...anfang, x: 880 },
    ]);
    const durchgang = new Durchgang(leer, { eingaben: lauf, funde: [] }, [zweite]);
    durchgang.schreite();
    durchgang.schreite();
    expect(durchgang.spieler.auftritt.x).toBeCloseTo(karte.start.x + 14);
    expect(zweite.auftritt.x).toBe(880);
  });

  it('beginnt auf Wunsch an einem anderen Ort', () => {
    const start = { x: 9600, y: 0 };
    const durchgang = new Durchgang(leer, { eingaben: ruhe, funde: [], start });
    expect(durchgang.spieler.auftritt).toMatchObject(start);
  });

  it('wechselt nur zu gefundenen Figuren mit Fähigkeit', () => {
    const allein = new Durchgang(leer, { eingaben: ruhe, funde: ['koch'] });
    expect(allein.wechsle()).toBe('keine-andere');
    const zuZweit = new Durchgang(leer, { eingaben: ruhe, funde: ['superhund'] });
    expect(zuZweit.naechste).toBe('superhund');
    expect(zuZweit.wechsle()).toBe('gewechselt');
    expect(zuZweit.spieler.auftritt.kennung).toBe('superhund');
    expect(zuZweit.naechste).toBe('original1');
  });

  it('meldet, wenn für die nächste Figur kein Platz ist', () => {
    const { x } = leer.start;
    const deckel = { links: x - 300, rechts: x + 300, unten: 202, oben: 260 };
    const waende = [
      { links: x - 300, rechts: x - 32, unten: 0, oben: 260 },
      { links: x + 32, rechts: x + 300, unten: 0, oben: 260 },
    ];
    const welt = { ...leer.welt, kaesten: [...leer.welt.kaesten, deckel, ...waende] };
    const durchgang = new Durchgang({ ...leer, welt }, { eingaben: ruhe, funde: ['superhund'] });
    expect(durchgang.wechsle()).toBe('zu-eng');
    expect(durchgang.spieler.auftritt.kennung).toBe('original1');
  });
});

describe('Selbstlauf', () => {
  it('drückt die aufgezeichneten Tasten, wechselt Figuren und ruht danach', () => {
    const gewechselt: string[] = [];
    const selbst = new Selbstlauf([[1, 1, false, false], 'superhund', [1, 0, true, false]], (zu) =>
      gewechselt.push(zu),
    );
    expect(selbst.naechste()).toEqual(taste({ laufen: 1 }));
    expect(gewechselt).toEqual([]);
    expect(selbst.naechste()).toEqual(taste({ springt: true }));
    expect(gewechselt).toEqual(['superhund']);
    expect(selbst.naechste()).toEqual(RUHE);
  });
});
