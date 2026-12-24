import { describe, expect, it } from 'vite-plus/test';
import { LEERER_SPIELSTAND, LEVELZAHL, nurLevel } from '../../src/protokoll/spielstand.ts';
import { LEVELVERZEICHNIS } from '../../src/spiel/kern/levelverzeichnis.ts';
import { WELTHOEHE } from '../../src/spiel/kern/leinwand.ts';
import {
  findeAnfang,
  findeFerne,
  findeStation,
  istGeschafft,
  KARTENBREITE,
  STATIONEN,
  waehleBlaetter,
  zaehleOffene,
} from '../../src/spiel/kern/weltkarte.ts';
import type { Station } from '../../src/spiel/kern/weltkarte.ts';

const GESCHAFFT = nurLevel(1, { geschafft: true });
const zuhause: Station = { art: 'zuhause', nummer: 0, x: 0, y: 0 };
const level1: Station = { art: 'level', nummer: 1, x: 300, y: 0 };
const level2: Station = { art: 'level', nummer: 2, x: 600, y: 200 };

describe('STATIONEN', () => {
  it('beginnen zu Hause und sind danach fortlaufend nummeriert', () => {
    expect(STATIONEN.map(({ nummer }) => nummer)).toEqual(STATIONEN.map((_, i) => i));
    expect(STATIONEN.filter(({ art }) => art === 'zuhause')).toEqual([STATIONEN[0]]);
  });

  it('führen zu jedem Level aus dem Verzeichnis', () => {
    const level = STATIONEN.filter(({ art }) => art === 'level').map(({ nummer }) => nummer);
    expect(level).toEqual(LEVELVERZEICHNIS.map(({ nummer }) => nummer));
    expect(LEVELVERZEICHNIS).toHaveLength(LEVELZAHL);
  });

  it('liegen von links nach rechts mit Abstand zum Rand auf der Karte', () => {
    STATIONEN.forEach(({ x, y }, i) => {
      expect(x).toBeGreaterThan((STATIONEN[i - 1]?.x ?? 0) + 200);
      expect(x).toBeLessThan(KARTENBREITE - 200);
      expect(y).toBeGreaterThan(400);
      expect(y).toBeLessThan(WELTHOEHE - 200);
    });
  });
});

describe('istGeschafft', () => {
  it('folgt dem Stand des eigenen Levels', () => {
    expect(istGeschafft(zuhause, LEERER_SPIELSTAND)).toBe(true);
    expect(istGeschafft(level1, LEERER_SPIELSTAND)).toBe(false);
    expect(istGeschafft(level1, GESCHAFFT)).toBe(true);
    expect(istGeschafft(level2, GESCHAFFT)).toBe(false);
    expect(istGeschafft(level2, nurLevel(2, { geschafft: true }))).toBe(true);
  });
});

describe('zaehleOffene', () => {
  it('öffnet jeweils eine Station hinter dem letzten geschafften Level', () => {
    expect(zaehleOffene(STATIONEN, LEERER_SPIELSTAND)).toBe(2);
    expect(zaehleOffene(STATIONEN, GESCHAFFT)).toBe(3);
  });

  it('öffnet alles, wenn alles geschafft ist', () => {
    expect(zaehleOffene([zuhause, level1], GESCHAFFT)).toBe(2);
  });
});

describe('findeAnfang', () => {
  it('beginnt am ersten Level, solange noch keines geschafft ist', () => {
    expect(findeAnfang(STATIONEN, LEERER_SPIELSTAND)).toBe(1);
  });

  it('beginnt am letzten Level, bis zu dem alles geschafft ist', () => {
    const level3: Station = { art: 'level', nummer: 3, x: 900, y: 0 };
    const zwei = { ...GESCHAFFT, level: GESCHAFFT.level.map((eines) => ({ ...eines })) };
    zwei.level[1] = { stifte: 0, sterne: 0, geschafft: true };
    expect(findeAnfang([zuhause, level1, level2, level3], GESCHAFFT)).toBe(1);
    expect(findeAnfang([zuhause, level1, level2, level3], zwei)).toBe(2);
    expect(findeAnfang([zuhause, level1, level2], zwei)).toBe(2);
  });

  it('beginnt nie zwischen versperrten Stationen', () => {
    expect(findeAnfang(STATIONEN, nurLevel(7, { geschafft: true }))).toBe(1);
  });
});

describe('waehleBlaetter', () => {
  const alle = new Set([0, 1, 2, 3, 4]);

  it('nimmt alle sichtbaren auf einmal', () => {
    expect(waehleBlaetter(alle, 100, { links: 150, rechts: 250 })).toEqual({
      nummern: [1, 2],
      eilig: true,
    });
    expect(waehleBlaetter(alle, 100, { links: 200, rechts: 299 })).toEqual({
      nummern: [1, 2],
      eilig: true,
    });
  });

  it('nimmt danach einzeln das nächstgelegene', () => {
    const sicht = { links: 210, rechts: 290 };
    expect(waehleBlaetter(new Set([0, 1, 3, 4]), 100, sicht)).toEqual({
      nummern: [1],
      eilig: false,
    });
    expect(waehleBlaetter(new Set([0, 4]), 100, sicht)).toEqual({ nummern: [0], eilig: false });
    expect(waehleBlaetter(new Set([4]), 100, sicht)).toEqual({ nummern: [4], eilig: false });
  });

  it('lässt weit Entferntes warten', () => {
    const sicht = { links: 0, rechts: 250 };
    expect(waehleBlaetter(new Set([4]), 100, sicht)).toEqual({ nummern: [], eilig: false });
    expect(waehleBlaetter(new Set([4]), 100, { ...sicht, rechts: 251 })).toEqual({
      nummern: [4],
      eilig: false,
    });
  });

  it('ist irgendwann fertig', () => {
    expect(waehleBlaetter(new Set(), 100, { links: 0, rechts: 1 })).toEqual({
      nummern: [],
      eilig: false,
    });
  });
});

describe('findeFerne', () => {
  it('nennt nur, was mehr als zweieinhalb Blätter entfernt liegt', () => {
    const alle = [0, 1, 2, 3, 4, 5, 6, 7];
    expect(findeFerne(alle, 100, { links: 350, rechts: 450 })).toEqual([]);
    expect(findeFerne(alle, 100, { links: 351, rechts: 449 })).toEqual([0, 7]);
  });

  it('gibt nichts frei, was gleich wieder gemalt würde', () => {
    const sicht = { links: 351, rechts: 449 };
    for (const nummer of findeFerne([0, 1, 2, 3, 4, 5, 6, 7], 100, sicht)) {
      expect(waehleBlaetter(new Set([nummer]), 100, sicht).nummern).toEqual([]);
    }
  });
});

describe('findeStation', () => {
  const stationen = [zuhause, level1, level2];

  it('nimmt die nächste Station', () => {
    expect(findeStation(stationen, { x: 340, y: -60 })).toBe(1);
    expect(findeStation(stationen, { x: 520, y: 180 })).toBe(2);
  });

  it('findet nichts, wenn der Tipp zu weit weg ist', () => {
    expect(findeStation(stationen, { x: 129, y: 0 })).toBe(0);
    expect(findeStation(stationen, { x: 130, y: 0 })).toBeUndefined();
    expect(findeStation(stationen, { x: 300, y: 130 })).toBeUndefined();
  });
});
