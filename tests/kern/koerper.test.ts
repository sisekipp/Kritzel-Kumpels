import { describe, expect, it } from 'vite-plus/test';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { bewege } from '../../src/spiel/kern/koerper.ts';
import { Zeitschritt } from '../../src/spiel/kern/zeitschritt.ts';
import { gipfel, letzter, mal, spiele, steht, taste, welt } from './hilfe.ts';

const START = 'original1';
/** Läuft von einer Kante bei x = 600 und drückt so viele Schritte danach die Sprungtaste. */
function springeNachKante(schritte: number): number {
  const kante = welt({
    kaesten: [
      { links: 0, rechts: 600, unten: -150, oben: 400 },
      { links: 0, rechts: 4000, unten: -150, oben: 0 },
    ],
  });
  let koerper = steht(START, 600, 400);
  while (koerper.amBoden) {
    koerper = bewege(koerper, taste({ laufen: 1 }), kante);
  }
  const vorher = spiele(koerper, mal(schritte - 1, { laufen: 1 }), kante);
  const absprung = letzter(vorher);
  return gipfel(spiele(absprung, [{ springt: true }, ...mal(40)], kante)) - absprung.y;
}

/** Fällt aus der Höhe und drückt so viele Schritte vor der Landung die Sprungtaste. */
function springeVorLandung(schritte: number): number {
  const fall = { ...steht(START, 500, 500), amBoden: false, luftschritte: 50 };
  const landung = spiele(fall, mal(100)).findIndex(({ amBoden }) => amBoden);
  const druck = landung - schritte;
  const verlauf = spiele(fall, [...mal(druck), { springt: true }, ...mal(60)]);
  return gipfel(verlauf.slice(landung));
}

describe('Laufen', () => {
  it('legt 420 Einheiten je Sekunde zurück und schaut in Laufrichtung', () => {
    expect(letzter(spiele(steht(START), mal(60, { laufen: 1 })))).toMatchObject({
      blick: 1,
      y: 0,
      amBoden: true,
    });
    expect(letzter(spiele(steht(START), mal(60, { laufen: 1 }))).x).toBeCloseTo(920);
    expect(letzter(spiele(steht(START), mal(30, { laufen: -1 }))).x).toBeCloseTo(290);
    expect(letzter(spiele(steht(START), [{ laufen: -1 }, {}])).blick).toBe(-1);
  });

  it('hält an Wänden und an den Rändern der Welt', () => {
    const wand = welt({}, { links: 700, rechts: 800, unten: 0, oben: 300 });
    const halb = figurdaten(START).breite / 2;
    expect(letzter(spiele(steht(START), mal(90, { laufen: 1 }), wand)).x).toBeCloseTo(700 - halb);
    expect(letzter(spiele(steht(START, 1000), mal(90, { laufen: -1 }), wand)).x).toBeCloseTo(
      800 + halb,
    );
    expect(letzter(spiele(steht(START, 100), mal(60, { laufen: -1 }))).x).toBeCloseTo(halb);
    expect(letzter(spiele(steht(START, 3900), mal(60, { laufen: 1 }))).x).toBeCloseTo(4000 - halb);
  });

  it('folgt einem Hügel hinauf und hinunter, ohne abzuheben', () => {
    const huegel = welt({
      linien: [
        [
          { x: 600, y: 0 },
          { x: 800, y: 200 },
          { x: 1000, y: 0 },
        ],
      ],
    });
    const verlauf = spiele(steht(START), mal(90, { laufen: 1 }), huegel);
    expect(verlauf.every(({ amBoden }) => amBoden)).toBe(true);
    expect(gipfel(verlauf)).toBeGreaterThan(190);
    expect(letzter(verlauf).y).toBe(0);
  });
});

describe('Springen', () => {
  it('steigt gut 200 Einheiten hoch und landet wieder', () => {
    const verlauf = spiele(steht(START), [{ springt: true }, ...mal(60)]);
    expect(gipfel(verlauf)).toBeGreaterThan(205);
    expect(gipfel(verlauf)).toBeLessThan(235);
    expect(verlauf[1]?.amBoden).toBe(false);
    expect(letzter(verlauf)).toMatchObject({ y: 0, steigen: 0, amBoden: true });
  });

  it('ist bei 60 und 120 Hz gleich hoch und gleich lang', () => {
    const [bei60, bei120] = [60, 120].map((bildrate) => {
      const zeit = new Zeitschritt();
      let koerper = bewege(steht(START), taste({ springt: true }), welt());
      const hoehen: number[] = [];
      let sekunden = 0;
      while (!koerper.amBoden) {
        sekunden += 1 / bildrate;
        for (let i = zeit.vergangen(1000 / bildrate); i > 0; i -= 1) {
          koerper = bewege(koerper, taste({}), welt());
          hoehen.push(koerper.y);
        }
      }
      return { sekunden, hoehe: Math.max(...hoehen) };
    });
    expect(bei120?.hoehe).toBe(bei60?.hoehe);
    expect(bei120?.sekunden).toBeCloseTo(bei60?.sekunden ?? 0, 5);
  });

  it('gelingt noch bis 100 ms nach der Kante, danach nicht mehr', () => {
    const vomBoden = gipfel(spiele(steht(START), [{ springt: true }, ...mal(40)]));
    for (const schritte of [1, 5, 6]) {
      expect(springeNachKante(schritte)).toBeCloseTo(vomBoden, 5);
    }
    expect(springeNachKante(7)).toBeLessThan(1);
  });

  it('merkt sich einen bis zu 100 ms zu frühen Sprung', () => {
    expect(springeVorLandung(1)).toBeGreaterThan(200);
    expect(springeVorLandung(6)).toBeGreaterThan(200);
    expect(springeVorLandung(12)).toBe(0);
  });

  it('geht in der Luft kein zweites Mal', () => {
    const einmal = gipfel(spiele(steht(START), [{ springt: true }, ...mal(40)]));
    const zweimal = spiele(steht(START), [
      { springt: true },
      ...mal(5),
      { springt: true },
      ...mal(30),
    ]);
    expect(gipfel(zweimal)).toBe(einmal);
  });

  it('stößt sich den Kopf und fällt gleich wieder', () => {
    const niedrig = welt({}, { links: 300, rechts: 700, unten: 250, oben: 300 });
    const verlauf = spiele(steht(START), [{ springt: true }, ...mal(40)], niedrig);
    expect(gipfel(verlauf)).toBeCloseTo(50);
    expect(verlauf.find(({ y }) => y > 49.9)?.steigen).toBe(0);
    expect(letzter(verlauf).amBoden).toBe(true);
  });

  it('kommt von unten durch ein Brett und landet oben darauf', () => {
    const brett = [
      { x: 400, y: 150 },
      { x: 600, y: 150 },
    ];
    const verlauf = spiele(
      steht(START),
      [{ springt: true }, ...mal(60)],
      welt({ linien: [brett] }),
    );
    expect(gipfel(verlauf)).toBeGreaterThan(200);
    expect(letzter(verlauf)).toMatchObject({ y: 150, amBoden: true });
  });
});
