import { describe, expect, it } from 'vite-plus/test';
import { FIGURENKENNUNGEN } from '../../src/protokoll/figuren.ts';
import { beseitige } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import type { Hindernis } from '../../src/spiel/kern/faehigkeiten/hindernisse.ts';
import { gipfel, letzter, mal, spiele, steht, taste } from './hilfe.ts';

describe('Superhund', () => {
  const flug = spiele(steht('superhund'), mal(90, { einsatz: true }));

  it('steigt, solange die Flugkraft reicht, und verbraucht sie dabei', () => {
    expect(letzter(flug).y).toBeGreaterThan(550);
    expect(letzter(flug).flugkraft).toBe(0);
    expect(flug[45]?.flugkraft).toBeCloseTo(0.5);
    expect(flug[45]).toMatchObject({ einsatz: true, amBoden: false });
  });

  it('gleitet danach langsam zu Boden, auch wenn die Taste gehalten bleibt', () => {
    for (const einsatz of [true, false]) {
      const verlauf = spiele(letzter(flug), mal(300, { einsatz: false }));
      const sinken = verlauf.map(({ steigen }) => steigen);
      expect(Math.min(...sinken)).toBeGreaterThanOrEqual(-200);
      expect(verlauf[60]?.einsatz).toBe(true);
      expect(letzter(verlauf).amBoden).toBe(true);
      const gehalten = spiele(letzter(flug), mal(60, { einsatz }));
      expect(letzter(gehalten).steigen).toBeLessThan(0);
    }
  });

  it('fällt normal, wenn noch Flugkraft übrig ist', () => {
    const verlauf = spiele(steht('superhund'), [...mal(40, { einsatz: true }), ...mal(30)]);
    expect(letzter(verlauf).steigen).toBeLessThan(-500);
    expect(letzter(verlauf).einsatz).toBe(false);
  });

  it('hat am Boden nach höchstens einer Sekunde wieder volle Kraft, in der Luft nicht', () => {
    const erschoepft = { ...steht('superhund'), flugkraft: 0 };
    expect(letzter(spiele(erschoepft, mal(60))).flugkraft).toBe(1);
    expect(letzter(spiele(erschoepft, mal(10))).flugkraft).toBeCloseTo(0.2);
    const inDerLuft = { ...steht('superhund', 500, 400), amBoden: false, luftschritte: 20 };
    const verlauf = spiele({ ...inDerLuft, flugkraft: 0.5 }, mal(10));
    expect(letzter(verlauf).flugkraft).toBe(0.5);
  });
});

function druecke(...wartezeiten: number[]) {
  const weitere = wartezeiten.map((warten) => mal(warten).concat({ springt: true }));
  return spiele(steht('pupsmann'), [{ springt: true }, ...weitere.flat(), ...mal(80)]);
}

describe('Pups-Mann', () => {
  const einfach = gipfel(spiele(steht('pupsmann'), [{ springt: true }, ...mal(60)]));

  it('steigt in der Luft genau ein zweites Mal', () => {
    const doppelt = gipfel(druecke(20));
    expect(doppelt).toBeGreaterThan(einfach + 180);
    expect(gipfel(druecke(20, 15))).toBe(doppelt);
    expect(gipfel(druecke(20, 15, 10))).toBe(doppelt);
  });

  it('zeigt die Wolke nur im Augenblick des zweiten Sprungs', () => {
    expect(druecke(20).filter(({ einsatz }) => einsatz)).toHaveLength(1);
  });

  it('kann nach der Landung wieder doppelt springen', () => {
    const gelandet = letzter(druecke(20));
    expect(gelandet).toMatchObject({ amBoden: true, luftsprungFrei: true });
  });

  it('springt auch mit der Fähigkeitstaste ein zweites Mal, am Boden bleibt sie wirkungslos', () => {
    const verlauf = spiele(steht('pupsmann'), [
      { springt: true },
      ...mal(20),
      { einsatz: true, einsatzNeu: true },
      ...mal(40, { einsatz: true }),
    ]);
    expect(gipfel(verlauf)).toBe(gipfel(druecke(20)));
    expect(gipfel(spiele(steht('pupsmann'), [{ einsatz: true, einsatzNeu: true }]))).toBe(0);
  });
});

describe('Müllmann', () => {
  const haufen: Hindernis[] = [
    { id: 'nah', art: 'muell', flaeche: { links: 580, rechts: 700, unten: 0, oben: 200 } },
    { id: 'fern', art: 'muell', flaeche: { links: 900, rechts: 1000, unten: 0, oben: 200 } },
  ];
  const einsatz = taste({ einsatz: true });

  it('räumt den Haufen direkt vor sich', () => {
    expect(beseitige(steht('muellmann'), einsatz, haufen)).toEqual(['nah']);
  });

  it('räumt nichts ohne Taste und nichts hinter sich', () => {
    expect(beseitige(steht('muellmann'), taste({}), haufen)).toEqual([]);
    expect(beseitige({ ...steht('muellmann'), blick: -1 }, einsatz, haufen)).toEqual([]);
  });

  it('ist der Einzige, der das kann', () => {
    for (const kennung of FIGURENKENNUNGEN.filter((name) => name !== 'muellmann')) {
      expect(beseitige(steht(kennung), einsatz, haufen)).toEqual([]);
    }
  });

  it('zeigt beim Räumen seine Bewegung', () => {
    expect(letzter(spiele(steht('muellmann'), [{ einsatz: true }])).einsatz).toBe(true);
    expect(letzter(spiele(steht('muellmann'), [{ einsatz: true }, {}])).einsatz).toBe(false);
  });
});
