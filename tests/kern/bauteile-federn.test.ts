import { describe, expect, it } from 'vite-plus/test';
import type { Tier } from '../../src/spiel/kern/bauteile/teile.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { fuehreVor, gipfel, LEVEL, mal, mitTeilen, steht, welt } from './hilfe.ts';

const vorfaelle = (verlauf: ReturnType<typeof fuehreVor>) =>
  verlauf.flatMap(({ figur }) => figur.vorfaelle);

describe('Trampolin', () => {
  const flaeche = { links: 600, rechts: 760, unten: 0, oben: 12 };
  const level = mitTeilen({ trampoline: [{ id: 't', art: 'tuch', flaeche }] });

  it('federt schon beim Betreten und weit höher als ein Sprung', () => {
    const verlauf = fuehreVor(level, mal(60, { laufen: 1 }));
    expect(vorfaelle(verlauf)[0]).toEqual({ art: 'gefedert', id: 't' });
    expect(gipfel(verlauf)).toBeGreaterThan(400);
    expect(gipfel(verlauf)).toBeLessThan(450);
  });

  it('federt noch höher, wenn man beim Aufkommen springt', () => {
    const oben = setzeEin({ ...steht('original1', 680, 200), amBoden: false, luftschritte: 9 });
    const tasten = Array.from({ length: 90 }, () => ({ springt: true }));
    expect(gipfel(fuehreVor(level, tasten, oben))).toBeGreaterThan(560);
    expect(gipfel(fuehreVor(level, mal(90), oben))).toBeLessThan(450);
  });

  it('lässt jeden in Ruhe, der daneben steht oder darüber hinwegspringt', () => {
    expect(vorfaelle(fuehreVor(level, mal(60)))).toEqual([]);
    const darueber = setzeEin({ ...steht('original1', 680, 300), steigen: 900, amBoden: false });
    expect(vorfaelle(fuehreVor(level, mal(10), darueber))).toEqual([]);
  });
});

describe('Kanone', () => {
  const kanone = { id: 'k', x: 700, y: 0, tempo: 900, hoehe: 500 };
  const level = mitTeilen({ kanonen: [kanone] });

  it('schießt jeden, der hineinläuft, bis zur eingestellten Höhe davon', () => {
    const verlauf = fuehreVor(level, [...mal(40, { laufen: 1 }), ...mal(100)]);
    expect(vorfaelle(verlauf)).toEqual([{ art: 'geschossen', id: 'k' }]);
    expect(gipfel(verlauf)).toBeGreaterThan(480);
    expect(gipfel(verlauf)).toBeLessThan(520);
    expect(verlauf.at(-1)?.amBoden).toBe(true);
    expect(verlauf.at(-1)?.wurf).toBe(0);
    expect(verlauf.at(-1)?.x).toBeGreaterThan(1600);
  });

  it('lässt sich im Flug ein wenig lenken und schießt auch nach links', () => {
    const weite = (laufen: -1 | 0 | 1, tempo = 900) => {
      const ort = mitTeilen({ kanonen: [{ ...kanone, tempo }] }, { welt: welt() });
      const beginn = setzeEin(steht('original1', 700));
      return fuehreVor(ort, mal(60, { laufen }), beginn).at(-1)?.x ?? 0;
    };
    expect(weite(1)).toBeGreaterThan(weite(0) + 100);
    expect(weite(-1)).toBeLessThan(weite(0) - 100);
    expect(weite(0, -500)).toBeLessThan(300);
    const links = mitTeilen({ kanonen: [{ ...kanone, tempo: -500 }] });
    const [erster] = fuehreVor(links, mal(1), setzeEin(steht('original1', 700)));
    expect(erster?.blick).toBe(-1);
  });

  it('endet an einer Wand', () => {
    const wand = { links: 900, rechts: 960, unten: 0, oben: 872 };
    const enger = mitTeilen({ kanonen: [kanone] }, { welt: welt({}, wand) });
    const verlauf = fuehreVor(enger, mal(30), setzeEin(steht('original1', 700)));
    expect(verlauf.at(-1)?.wurf).toBe(0);
    expect(verlauf.at(-1)?.x).toBeCloseTo(871);
  });
});

describe('Tiere', () => {
  const tier: Tier = {
    id: 'm',
    art: 'krabbe',
    ort: { x: 500, y: 0 },
    weg: { x: 0, y: 0 },
    dauer: 100,
  };
  const level = mitTeilen({ tiere: [tier] });
  const oben = setzeEin({ ...steht('original1', 500, 300), amBoden: false, luftschritte: 9 });

  it('lassen auf sich herumhüpfen und merken sich nur das erste Mal', () => {
    const verlauf = fuehreVor(level, mal(120), oben);
    expect(vorfaelle(verlauf).length).toBeGreaterThan(1);
    expect(vorfaelle(verlauf)[0]).toEqual({ art: 'gehuepft', id: 'm' });
    expect(verlauf.at(-1)?.zustand.gehuepft).toEqual(new Set(['m']));
    const danach = verlauf.slice(verlauf.findIndex(({ steigen }) => steigen > 0));
    expect(gipfel(danach)).toBeGreaterThan(230);
    expect(gipfel(danach)).toBeLessThan(310);
  });

  it('tun niemandem etwas, der gegen sie läuft', () => {
    const verlauf = fuehreVor(level, mal(30, { laufen: 1 }));
    expect(vorfaelle(verlauf)).toEqual([]);
    expect(verlauf.at(-1)).toMatchObject({ x: 710, y: 0 });
  });

  it('werden nur dort getroffen, wo sie gerade sind', () => {
    const fort = mitTeilen({ tiere: [{ ...tier, weg: { x: 600, y: 0 } }] });
    const spaeter = fuehreVor(fort, mal(30), oben);
    expect(vorfaelle(spaeter)).toEqual([]);
  });
});

describe('Wunderkiste', () => {
  const flaeche = { links: 440, rechts: 560, unten: 300, oben: 420 };
  const kiste = { id: 'w', flaeche, stifte: ['w-1', 'w-2'], stern: '3' };
  const ort = { welt: welt({}, flaeche) };

  it('gibt beim Stoß von unten Stifte und Stern heraus, aber nur einmal', () => {
    const level = mitTeilen({ wunderkisten: [kiste] }, ort);
    const zweimal = [{ springt: true }, ...mal(50), { springt: true }, ...mal(50)];
    const verlauf = fuehreVor(level, zweimal);
    expect(vorfaelle(verlauf)).toEqual([
      { art: 'angestossen', id: 'w' },
      { art: 'angestossen', id: 'w' },
    ]);
    const { zustand } = verlauf.at(-1) ?? { zustand: undefined };
    expect(zustand?.stifte).toEqual(new Set(['w-1', 'w-2']));
    expect(zustand?.sterne).toEqual(new Set(['3']));
    expect(zustand?.gestossen).toEqual(new Set(['w']));
  });

  it('kommt auch ohne Stern aus und bleibt zu, wenn man daneben springt', () => {
    const level = mitTeilen({ wunderkisten: [{ id: 'w', flaeche, stifte: [] }] }, ort);
    const [, , , ...rest] = fuehreVor(level, [{ springt: true }, ...mal(40)]);
    expect(rest.flatMap(({ ereignisse }) => ereignisse)).toEqual([{ art: 'gestossen', id: 'w' }]);
    const daneben = setzeEin(steht('original1', 700));
    expect(vorfaelle(fuehreVor(level, [{ springt: true }, ...mal(40)], daneben))).toEqual([]);
  });

  it('bleibt zu, wenn man auf ihr landet', () => {
    const level = mitTeilen({ wunderkisten: [kiste] }, ort);
    const oben = setzeEin({ ...steht('original1', 500, 600), amBoden: false, luftschritte: 9 });
    const verlauf = fuehreVor(level, mal(60), oben);
    expect(vorfaelle(verlauf)).toEqual([]);
    expect(verlauf.at(-1)?.y).toBe(420);
  });
});

it('Ohne Bauteile geschieht nichts Besonderes', () => {
  expect(vorfaelle(fuehreVor(LEVEL, [{ springt: true }, ...mal(60, { laufen: 1 })]))).toEqual([]);
});
