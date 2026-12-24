import { describe, expect, it } from 'vite-plus/test';
import { LEERER_SPIELSTAND, LEVELZAHL, nurLevel } from '../../src/protokoll/spielstand.ts';
import { LEVELVERZEICHNIS } from '../../src/spiel/kern/levelverzeichnis.ts';
import { WELTHOEHE } from '../../src/spiel/kern/leinwand.ts';
import {
  findeStation,
  istGeschafft,
  KARTENBREITE,
  STATIONEN,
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
