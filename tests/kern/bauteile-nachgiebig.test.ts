import { describe, expect, it } from 'vite-plus/test';
import {
  gibNach,
  kippwinkel,
  RUHELAGE,
  sinklinie,
  wippenlinie,
} from '../../src/spiel/kern/bauteile/lagen.ts';
import type { Lagen } from '../../src/spiel/kern/bauteile/lagen.ts';
import { findeTaste, schlageAn } from '../../src/spiel/kern/bauteile/klangtasten.ts';
import type { Klangtaste, Sinkbrett, Wippe } from '../../src/spiel/kern/bauteile/neuteile.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, mal, mitTeilen, steht } from './hilfe.ts';

const WIPPE: Wippe = { id: 'w', drehpunkt: { x: 1000, y: 100 }, breite: 400 };
const BRETT: Sinkbrett = { id: 's', links: 1500, rechts: 1700, oben: 200, tiefe: 60 };
const teile = { ...KEINE_BAUTEILE, wippen: [WIPPE], sinkbretter: [BRETT] };
const fuesse = (x: number, unten: number) => ({ links: x - 30, rechts: x + 30, unten, oben: 400 });
const lagen = (alle: Record<string, number>): Lagen => new Map(Object.entries(alle));

const last = (x: number, unten: number) => gibNach(teile, RUHELAGE, fuesse(x, unten)).has('w');

describe('Wippe', () => {
  it('steht in Ruhe waagerecht und gekippt schräg', () => {
    expect(wippenlinie(WIPPE, RUHELAGE)).toEqual([
      { x: 800, y: 100 },
      { x: 1200, y: 100 },
    ]);
    expect(wippenlinie(WIPPE, lagen({ w: 0.5 }))).toEqual([
      { x: 800, y: 142 },
      { x: 1200, y: 58 },
    ]);
    expect(kippwinkel(1)).toBeCloseTo(Math.atan(0.42));
    expect(kippwinkel(0)).toBe(0);
  });

  it('kippt zur belasteten Seite und höchstens ganz', () => {
    expect(gibNach(teile, RUHELAGE, fuesse(1050, 100)).get('w')).toBeCloseTo(0.375 * 0.05);
    expect(gibNach(teile, RUHELAGE, fuesse(850, 100)).get('w')).toBeCloseTo(-0.05);
    expect(gibNach(teile, RUHELAGE, fuesse(1150, 100)).get('w')).toBeCloseTo(0.05);
  });

  it('richtet sich ohne Last wieder auf und ruht dann', () => {
    expect(gibNach(teile, lagen({ w: 1 }), undefined).get('w')).toBeCloseTo(0.95);
    expect(gibNach(teile, lagen({ w: 0.0042 }), undefined).has('w')).toBe(false);
    expect(gibNach(teile, lagen({ w: 0.0044 }), undefined).has('w')).toBe(true);
    expect(gibNach(teile, lagen({ w: -0.5 }), undefined).get('w')).toBeCloseTo(-0.475);
  });

  it('merkt nur, wer wirklich auf ihr steht', () => {
    expect(last(850, 111)).toBe(true);
    expect(last(850, 112)).toBe(false);
    expect(last(850, 89)).toBe(true);
    expect(last(850, 88)).toBe(false);
    expect(last(771, 100)).toBe(true);
    expect(last(770, 100)).toBe(false);
    expect(last(1229, 100)).toBe(true);
    expect(last(1230, 100)).toBe(false);
  });
});

describe('Sinkbrett', () => {
  it('sinkt unter Gewicht bis zum Anschlag und steigt wieder auf', () => {
    expect(gibNach(teile, RUHELAGE, fuesse(1600, 200)).get('s')).toBeCloseTo(1.7);
    expect(gibNach(teile, lagen({ s: 59 }), fuesse(1600, 141)).get('s')).toBe(60);
    expect(gibNach(teile, lagen({ s: 30 }), undefined).get('s')).toBeCloseTo(27.4);
    expect(gibNach(teile, lagen({ s: 2 }), undefined).has('s')).toBe(false);
    expect(sinklinie(BRETT, lagen({ s: 30 }))).toEqual([
      { x: 1500, y: 170 },
      { x: 1700, y: 170 },
    ]);
    expect(sinklinie(BRETT, RUHELAGE)[0]).toEqual({ x: 1500, y: 200 });
  });

  it('kostet nichts, wenn es keine nachgiebigen Teile gibt', () => {
    const alte = lagen({ x: 1 });
    expect(gibNach(KEINE_BAUTEILE, alte, undefined)).toBe(alte);
    expect(gibNach({ ...KEINE_BAUTEILE, wippen: [WIPPE] }, alte, undefined)).toEqual(RUHELAGE);
  });
});

describe('Nachgiebiges im Level', () => {
  it('nimmt die Figur beim Sinken mit und lässt sie dort stehen', () => {
    const level = mitTeilen({ sinkbretter: [BRETT] });
    const verlauf = fuehreVor(level, mal(60), setzeEin(steht('original1', 1600, 200)));
    expect(verlauf.at(-1)).toMatchObject({ y: 140, amBoden: true });
    expect(verlauf[9]?.y).toBeGreaterThan(180);
  });

  it('kippt die Wippe unter der Figur und hält sie an den Füßen', () => {
    const level = mitTeilen({ wippen: [WIPPE] });
    const verlauf = fuehreVor(level, mal(90), setzeEin(steht('original1', 1150, 100)));
    const ende = verlauf.at(-1);
    expect(ende?.figur.lagen.get('w')).toBeGreaterThan(0.95);
    expect(ende?.amBoden).toBe(true);
    expect(ende?.y).toBeLessThan(50);
    const hinauf = fuehreVor(
      level,
      [...mal(90), ...mal(30, { laufen: -1 as const })],
      setzeEin(steht('original1', 1150, 100)),
    );
    expect(hinauf.at(-1)?.y).toBeGreaterThan(80);
  });

  it('fängt nach einem Sturz wieder in Ruhe an', () => {
    const level = {
      ...mitTeilen({ sinkbretter: [{ ...BRETT, oben: 40, tiefe: 600 }] }),
      gefahren: [{ links: 1400, rechts: 1800, unten: -100, oben: 20 }],
    };
    const verlauf = fuehreVor(level, mal(40), setzeEin(steht('original1', 1600, 40)));
    expect(verlauf.at(-1)?.figur.lagen).toBe(RUHELAGE);
  });
});

const taste = (id: string, links: number): Klangtaste => ({
  id,
  links,
  rechts: links + 100,
  oben: 40,
  ton: 1,
});

describe('Klangtasten', () => {
  const klavier = { ...KEINE_BAUTEILE, klangtasten: [taste('c', 600), taste('d', 700)] };

  it('klingen unter der Körpermitte', () => {
    expect(findeTaste(klavier, fuesse(600, 40))?.id).toBe('c');
    expect(findeTaste(klavier, fuesse(599, 40))).toBeUndefined();
    expect(findeTaste(klavier, fuesse(700, 40))?.id).toBe('d');
    expect(findeTaste(klavier, fuesse(650, 51))?.id).toBe('c');
    expect(findeTaste(klavier, fuesse(650, 52))).toBeUndefined();
    expect(findeTaste(klavier, undefined)).toBeUndefined();
  });

  it('schlagen nur beim Betreten an', () => {
    const [c, d] = [fuesse(650, 40), fuesse(750, 40)];
    expect(schlageAn(klavier, undefined, c)).toEqual([{ art: 'geklungen', id: 'c' }]);
    expect(schlageAn(klavier, c, c)).toEqual([]);
    expect(schlageAn(klavier, c, d)).toEqual([{ art: 'geklungen', id: 'd' }]);
    expect(schlageAn(klavier, c, undefined)).toEqual([]);
  });

  it('spielen beim Darüberlaufen eine Tonfolge', () => {
    const verlauf = fuehreVor(
      mitTeilen(klavier),
      mal(40, { laufen: 1 }),
      setzeEin(steht('original1', 610, 40)),
    );
    const toene = verlauf.flatMap(({ figur }) => figur.vorfaelle.map(({ id }) => id));
    expect(toene).toEqual(['d']);
  });
});
