import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { ortDesFahrbretts } from '../../src/spiel/kern/bauteile/bahnen.ts';
import { fahrtUnter, ortDesTiers } from '../../src/spiel/kern/bauteile/bewegtes.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, mal, mitTeilen, steht, welt } from './hilfe.ts';

const GRUBE = { boden: [], welt: welt({ kaesten: [] }) };

describe('Fahrende Bretter', () => {
  const brett = {
    id: 'f',
    ort: { x: 400, y: 100 },
    breite: 200,
    weg: { x: 300, y: 200 },
    dauer: 240,
  };
  const level = mitTeilen({ fahrbretter: [brett] }, GRUBE);

  it('fahren weich hin und zurück', () => {
    expect(ortDesFahrbretts(brett, 0)).toEqual({ x: 400, y: 100 });
    expect(ortDesFahrbretts(brett, 60).x).toBeCloseTo(550);
    expect(ortDesFahrbretts(brett, 120)).toEqual({ x: 700, y: 300 });
    expect(ortDesFahrbretts(brett, 240).y).toBeCloseTo(100);
  });

  it('nehmen mit, wer darauf steht, in jede Richtung', () => {
    const beginn = setzeEin(steht('original1', 500, 100));
    const verlauf = fuehreVor(level, mal(480), beginn);
    verlauf.forEach(({ x, y, amBoden }, i) => {
      const ort = ortDesFahrbretts(brett, i + 1);
      expect(x).toBeCloseTo(ort.x + 100, 3);
      expect(y).toBeCloseTo(ort.y, 3);
      expect(amBoden).toBe(true);
    });
  });

  it('lassen Vorbeikommende stehen', () => {
    const teile = { ...KEINE_BAUTEILE, fahrbretter: [brett] };
    const fuesse = { links: 450, rechts: 500, unten: 100, oben: 300 };
    expect(fahrtUnter(teile, fuesse, 1).x).toBeGreaterThan(0);
    expect(fahrtUnter(teile, { ...fuesse, unten: 103 }, 1)).toEqual({ x: 0, y: 0 });
    expect(fahrtUnter(teile, { ...fuesse, links: 601, rechts: 650 }, 1)).toEqual({ x: 0, y: 0 });
    expect(fahrtUnter(teile, { ...fuesse, links: 300, rechts: 399 }, 1)).toEqual({ x: 0, y: 0 });
  });

  it('schieben niemanden durch Wände oder Decken', () => {
    const wand = { links: 620, rechts: 700, unten: 0, oben: 872 };
    const enger = mitTeilen({ fahrbretter: [brett] }, { welt: welt({ kaesten: [wand] }) });
    const [...verlauf] = fuehreVor(enger, mal(60), setzeEin(steht('original1', 560, 100)));
    expect(Math.max(...verlauf.map(({ x }) => x))).toBeCloseTo(591);
  });

  it('bleiben immer zwischen Anfang und Umkehrpunkt', async () => {
    await fc.assert(
      fc.property(fc.nat(100_000), (uhr) => {
        const { x, y } = ortDesFahrbretts(brett, uhr);
        expect(x).toBeGreaterThanOrEqual(400);
        expect(x).toBeLessThanOrEqual(700);
        expect((x - 400) / 300).toBeCloseTo((y - 100) / 200);
      }),
    );
  });
});

describe('Bröselnde Bretter', () => {
  const brett = { id: 'b', links: 400, rechts: 600, oben: 100 };
  const level = mitTeilen({ broeselbretter: [brett] }, GRUBE);
  const beginn = setzeEin(steht('original1', 500, 100));

  it('tragen kurz, fallen dann und kommen wieder', () => {
    const verlauf = fuehreVor(level, mal(400), beginn);
    const fall = verlauf.findIndex(({ amBoden }) => !amBoden);
    expect(fall).toBeGreaterThan(40);
    expect(fall).toBeLessThan(50);
    expect(verlauf.slice(fall).some(({ amBoden }) => amBoden)).toBe(true);
  });

  it('zählen auch weiter, wenn man gleich abspringt', () => {
    const [erster, ...rest] = fuehreVor(level, [{}, { springt: true }, ...mal(20)], beginn);
    expect(erster?.figur.broesel.get('b')).toBe(1);
    expect(rest.at(-1)?.figur.broesel.get('b')).toBe(22);
  });

  it('halten, solange niemand darauf steht', () => {
    const daneben = fuehreVor(mitTeilen({ broeselbretter: [brett] }), mal(60));
    expect(daneben.at(-1)?.figur.broesel.size).toBe(0);
  });

  it('sind nach einer Weile wieder da', () => {
    const boden = mitTeilen({ broeselbretter: [{ ...brett, oben: 0 }] });
    const verlauf = fuehreVor(boden, [...mal(1), ...mal(300, { laufen: 1 })]);
    expect(verlauf.at(150)?.figur.broesel.size).toBe(1);
    expect(verlauf.at(-1)?.figur.broesel.size).toBe(0);
  });

  it('bröselt auch unter einer Figur, die der Hüpfzauber gleich wieder hochwirft', () => {
    const zauber = { zauber: 'huepf', zaubersterne: [{ x: 500, y: 100 }] } as const;
    const boden = mitTeilen({ broeselbretter: [{ ...brett, oben: 0 }], ...zauber });
    const verlauf = fuehreVor(boden, mal(20));
    expect(verlauf.at(-1)?.amBoden).toBe(false);
    expect(verlauf.at(-1)?.figur.broesel.get('b')).toBeGreaterThan(10);
  });
});

describe('Weg der Tiere', () => {
  const tier = { id: '1', art: 'moewe', ort: { x: 100, y: 50 }, weg: { x: 200, y: 0 }, dauer: 100 };

  it('führt hin und her, und sie schauen dorthin, wohin sie laufen', () => {
    expect(ortDesTiers(tier, 25)).toMatchObject({ y: 50, blick: 1 });
    expect(ortDesTiers(tier, 25).x).toBeCloseTo(200);
    expect(ortDesTiers(tier, 75).blick).toBe(-1);
    expect(ortDesTiers({ ...tier, weg: { x: -200, y: 0 } }, 25).blick).toBe(-1);
  });
});
