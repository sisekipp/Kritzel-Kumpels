import { describe, expect, it } from 'vite-plus/test';
import type { Bauteile } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin, ZAUBERDAUER } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, gipfel, LEVEL, mal, mitTeilen, steht } from './hilfe.ts';

const ueberall = { links: 0, rechts: 4000, unten: 0, oben: 872 };
const belag = (art: 'eis' | 'honig' | 'links' | 'rechts') =>
  mitTeilen({ belaege: [{ art, flaeche: { ...ueberall, oben: 20 } }] });
const verzaubert = (zauber: Bauteile['zauber'], teile: Partial<Bauteile> = {}) =>
  mitTeilen({ zauber, zaubersterne: [{ x: 500, y: 100 }], ...teile });
const sprung = [{ springt: true }, ...mal(120)];

describe('Wasser', () => {
  const see = mitTeilen({ gewaesser: [{ ...ueberall, oben: 600 }] });

  it('trägt mit jedem Zug weiter nach oben, auch ohne Boden unter den Füßen', () => {
    const zug = [{ springt: true }, ...mal(14)];
    const verlauf = fuehreVor(see, [...zug, ...zug, ...zug]);
    expect(gipfel(verlauf)).toBeGreaterThan(300);
    expect(gipfel(fuehreVor(LEVEL, [...zug, ...zug, ...zug]))).toBeLessThan(235);
  });

  it('lässt langsam sinken und langsamer laufen', () => {
    const oben = setzeEin({ ...steht('original1', 500, 400), amBoden: false, luftschritte: 9 });
    const verlauf = fuehreVor(see, mal(60, { laufen: 1 }), oben);
    expect(Math.min(...verlauf.map(({ steigen }) => steigen))).toBe(-230);
    expect(verlauf.at(-1)?.x).toBeCloseTo(500 + 420 * 0.72);
  });

  it('schnellt an der Oberfläche mit einem Satz heraus', () => {
    const treibt = setzeEin({ ...steht('original1', 500, 500), amBoden: false, luftschritte: 9 });
    const taucht = setzeEin({ ...steht('original1', 500, 300), amBoden: false, luftschritte: 9 });
    expect(gipfel(fuehreVor(see, sprung, treibt)) - 500).toBeGreaterThan(130);
    expect(gipfel(fuehreVor(see, sprung, taucht)) - 300).toBeLessThan(200);
  });

  it('gibt dem Doppelsprung keinen Halt, erst draußen wieder', () => {
    const taucht = { ...steht('pupsmann', 500, 200), amBoden: false, luftschritte: 9 };
    const druck = [{ einsatz: true, einsatzNeu: true }, ...mal(20)];
    const verlauf = fuehreVor(see, druck, setzeEin(taucht));
    expect(gipfel(verlauf)).toBeLessThanOrEqual(200);
    expect(verlauf.at(-1)?.luftsprungFrei).toBe(true);
    expect(verlauf.at(-1)?.figur.schwimmt).toBe(true);
  });

  it('beginnt erst, wenn es bis zur Brust reicht', () => {
    const pfuetze = mitTeilen({ gewaesser: [{ ...ueberall, oben: 60 }] });
    expect(fuehreVor(pfuetze, sprung)).toEqual(fuehreVor(LEVEL, sprung));
  });
});

describe('Aufwind', () => {
  const wind = mitTeilen({ aufwinde: [{ links: 450, rechts: 700, unten: 0, oben: 600 }] });

  it('hebt jeden hoch, der hineingerät, bis fast ans Ende der Säule', () => {
    const verlauf = fuehreVor(wind, mal(240));
    expect(gipfel(verlauf)).toBeGreaterThan(500);
    expect(Math.max(...verlauf.map(({ steigen }) => steigen))).toBeLessThanOrEqual(560);
    expect(gipfel(fuehreVor(wind, mal(240), setzeEin(steht('original1', 900))))).toBe(0);
  });
});

describe('Beläge', () => {
  it('Honig lässt nur halb so schnell laufen', () => {
    const verlauf = fuehreVor(belag('honig'), mal(60, { laufen: 1 }));
    expect(verlauf.at(-1)?.x).toBeCloseTo(500 + 420 * 0.5);
  });

  it('Eis lässt langsam anlaufen und lange weiterrutschen', () => {
    const verlauf = fuehreVor(belag('eis'), [...mal(60, { laufen: 1 }), ...mal(60)]);
    const [mitte, ende] = [verlauf[59]?.x ?? 0, verlauf.at(-1)?.x ?? 0];
    expect(mitte).toBeGreaterThan(600);
    expect(mitte).toBeLessThan(500 + 420 * 0.8);
    expect(ende - mitte).toBeGreaterThan(80);
    expect(ende - mitte).toBeLessThan(200);
  });

  it('ein Band trägt in seine Richtung, auch gegen den Lauf', () => {
    expect(fuehreVor(belag('rechts'), mal(60)).at(-1)?.x).toBeCloseTo(690);
    expect(fuehreVor(belag('links'), mal(60)).at(-1)?.x).toBeCloseTo(310);
    expect(fuehreVor(belag('links'), mal(60, { laufen: 1 })).at(-1)?.x).toBeCloseTo(730);
  });

  it('wirken nicht in der Luft', () => {
    const [, ...verlauf] = fuehreVor(belag('rechts'), [{ springt: true }, ...mal(20)]);
    expect((verlauf.at(-1)?.x ?? 0) - (verlauf[2]?.x ?? 0)).toBe(0);
  });
});

it('Im Weltraum springt man höher', () => {
  const hoch = gipfel(fuehreVor(mitTeilen({ schwerkraft: 0.5 }), sprung));
  expect(hoch / gipfel(fuehreVor(LEVEL, sprung))).toBeCloseTo(2, 1);
});

describe('Zauberstern', () => {
  it('macht mit dem Mondzauber leicht, mit dem Flitzzauber schnell', () => {
    const nachher = [{}, ...sprung];
    const leicht = gipfel(fuehreVor(verzaubert('mond'), nachher));
    expect(leicht / gipfel(fuehreVor(LEVEL, nachher))).toBeCloseTo(2.17, 1);
    const flitz = fuehreVor(verzaubert('flitz'), [{}, ...mal(60, { laufen: 1 })]);
    expect(flitz.at(-1)?.x).toBeCloseTo(500 + 420 * 1.6);
  });

  it('lässt mit dem Hüpfzauber von selbst springen', () => {
    const verlauf = fuehreVor(verzaubert('huepf'), mal(60));
    expect(verlauf[1]?.figur.vorfaelle).toEqual([{ art: 'gefedert', id: '' }]);
    expect(gipfel(verlauf)).toBeGreaterThan(260);
    expect(gipfel(verlauf)).toBeLessThan(295);
  });

  it('zieht mit dem Magnetzauber Stifte von weitem an, sonst nur beim Berühren', () => {
    // Halbe Breite der Figur: 29; ihr Kopf reicht bis 200
    const stifte = [
      { id: 'nah', x: 500 + 29 + 239, y: 100 },
      { id: 'fern', x: 500 + 29 + 241, y: 100 },
    ];
    const gesammelt = (zauber: Bauteile['zauber']) => {
      const level = { ...verzaubert(zauber), stifte };
      return [...(fuehreVor(level, mal(5)).at(-1)?.zustand.stifte ?? [])];
    };
    expect(gesammelt('magnet')).toEqual(['nah']);
    expect(gesammelt('mond')).toEqual([]);
  });

  it('macht Zauberbretter fest und wirkt nur eine Weile', () => {
    const zauberbretter = [
      [
        { x: 0, y: 5 },
        { x: 4000, y: 5 },
      ],
    ];
    const weit = [...mal(10), ...mal(40, { laufen: 1 }), ...mal(ZAUBERDAUER)];
    const verlauf = fuehreVor(verzaubert('mond', { zauberbretter }), weit);
    expect(verlauf[0]?.figur.vorfaelle).toEqual([{ art: 'verzaubert', id: '' }]);
    expect(verlauf[0]?.y).toBe(0);
    expect(verlauf[0]?.figur.zauber).toBe(ZAUBERDAUER);
    expect(verlauf[ZAUBERDAUER]?.y).toBe(5);
    expect(verlauf.at(-1)?.y).toBe(0);
    expect(verlauf.at(-1)?.figur.zauber).toBe(0);
  });

  it('wirkt erneut, sobald der Zauber vorbei ist', () => {
    const verlauf = fuehreVor(verzaubert('mond'), mal(ZAUBERDAUER + 5));
    const wann = verlauf.flatMap(({ figur }, i) => (figur.vorfaelle.length > 0 ? [i] : []));
    expect(wann).toEqual([0, ZAUBERDAUER + 1]);
  });

  it('endet mit einem Sturz', () => {
    const gefahren = [{ links: 700, rechts: 800, unten: 0, oben: 30 }];
    const level = { ...verzaubert('mond'), gefahren };
    const verlauf = fuehreVor(level, mal(60, { laufen: 1 }));
    const sturz = verlauf.findIndex(({ figur }) => figur.wartet > 0);
    expect(verlauf[sturz + 1]?.figur).toMatchObject({ zauber: 0, vorfaelle: [], wartet: 59 });
  });
});

describe('Schalter, Tore und Sterne', () => {
  const flaeche = { links: 800, rechts: 860, unten: 0, oben: 872 };
  const tore = [{ gruppe: 'rot', flaeche }];

  it('ein Schalter öffnet das Tor seiner Gruppe', () => {
    const zu = fuehreVor(mitTeilen({ tore }), mal(90, { laufen: 1 }));
    expect(zu.at(-1)?.x).toBeCloseTo(771);
    const blau = mitTeilen({ tore, schalter: [{ gruppe: 'blau', x: 600, y: 0 }] });
    expect(fuehreVor(blau, mal(90, { laufen: 1 })).at(-1)?.x).toBeCloseTo(771);
    const rot = mitTeilen({ tore, schalter: [{ gruppe: 'rot', x: 600, y: 0 }] });
    const offen = fuehreVor(rot, mal(90, { laufen: 1 }));
    expect(offen.at(-1)?.x).toBeCloseTo(1130);
    expect(offen.flatMap(({ ereignisse }) => ereignisse)).toEqual([
      { art: 'geschaltet', id: 'rot' },
    ]);
  });

  it('jeder Goldstern zählt einmal', () => {
    const sterne = [
      { id: '1', x: 700, y: 100 },
      { id: '2', x: 700, y: 700 },
    ];
    const verlauf = fuehreVor(mitTeilen({ sterne }), mal(60, { laufen: 1 }));
    expect(verlauf.flatMap(({ ereignisse }) => ereignisse)).toEqual([{ art: 'stern', id: '1' }]);
  });
});
