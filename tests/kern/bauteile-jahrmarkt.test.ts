import { describe, expect, it } from 'vite-plus/test';
import { haengeGondeln, ortDesFahrbretts } from '../../src/spiel/kern/bauteile/bahnen.ts';
import { pustet, spuere } from '../../src/spiel/kern/bauteile/umgebung.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, gipfel, mal, mitTeilen, steht, welt } from './hilfe.ts';

describe('Riesenrad', () => {
  const rad = {
    id: 'r',
    mitte: { x: 800, y: 400 },
    radius: 250,
    gondeln: 4,
    breite: 160,
    dauer: 900,
  };
  const gondeln = haengeGondeln(rad);

  it('verteilt seine Gondeln gleichmäßig im Kreis', () => {
    const orte = gondeln.map((gondel) => ortDesFahrbretts(gondel, 0));
    expect(orte.map(({ x }) => Math.round(x))).toEqual([720, 970, 720, 470]);
    expect(orte.map(({ y }) => Math.round(y))).toEqual([650, 400, 150, 400]);
  });

  it('dreht sich gleichmäßig im Uhrzeigersinn', () => {
    const [oben] = gondeln;
    const spaeter = oben === undefined ? undefined : ortDesFahrbretts(oben, 225);
    expect(spaeter?.x).toBeCloseTo(970);
    expect(spaeter?.y).toBeCloseTo(400);
  });

  it('trägt eine Figur einmal ganz herum', () => {
    const grube = { boden: [], welt: welt({ kaesten: [] }) };
    const level = mitTeilen({ riesenraeder: [rad], fahrbretter: gondeln }, grube);
    const verlauf = fuehreVor(level, mal(900), setzeEin(steht('original1', 800, 650)));
    expect(verlauf.every(({ amBoden }) => amBoden)).toBe(true);
    expect(verlauf[449]?.y).toBeCloseTo(150, 0);
    expect(verlauf.at(-1)?.x).toBeCloseTo(800, 0);
  });
});

describe('Geysir', () => {
  const geysir = {
    id: 'g',
    flaeche: { links: 400, rechts: 600, unten: 0, oben: 600 },
    dauer: 200,
  };

  it('pustet die erste Hälfte seines Takts', () => {
    expect([0, 99, 100, 199, 200].map((uhr) => pustet(geysir, uhr))).toEqual([
      true,
      true,
      false,
      false,
      true,
    ]);
  });

  it('trägt nur, solange er pustet', () => {
    const teile = { ...KEINE_BAUTEILE, geysire: [geysir] };
    const flaeche = { links: 470, rechts: 530, unten: 0, oben: 100 };
    expect(spuere(teile, flaeche, false, 50).auftrieb).toBe('wind');
    expect(spuere(teile, flaeche, false, 150).auftrieb).toBe('keiner');
    const verlauf = fuehreVor(mitTeilen({ geysire: [geysir] }), mal(199));
    expect(gipfel(verlauf)).toBeGreaterThan(400);
    expect(verlauf.at(-1)?.y).toBe(0);
  });
});

describe('Wackelpudding', () => {
  const flaeche = { links: 300, rechts: 700, unten: 0, oben: 100 };
  const level = mitTeilen({ trampoline: [{ id: 'p', art: 'pudding', flaeche }] });
  const oben = setzeEin({ ...steht('original1', 500, 150), amBoden: false, luftschritte: 9 });

  it('federt sanfter als ein Tuch, mit Sprung aber hoch', () => {
    const sanft = gipfel(fuehreVor(level, mal(60), oben));
    expect(sanft).toBeGreaterThan(290);
    expect(sanft).toBeLessThan(320);
    const hoch = gipfel(fuehreVor(level, mal(60, { springt: true }), oben));
    expect(hoch).toBeGreaterThan(540);
    expect(hoch).toBeLessThan(600);
  });
});
