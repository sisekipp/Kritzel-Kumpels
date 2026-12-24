import { describe, expect, it } from 'vite-plus/test';
import type { Haltung } from '../../../src/spiel/kern/haltung.ts';
import { Gliederspiel } from '../../../src/spiel/kern/puppe/gliederspiel.ts';
import type { Regungslage } from '../../../src/spiel/kern/puppe/gliederspiel.ts';

const stand: Haltung = {
  schritt: 0,
  laufen: 0,
  flug: 0,
  landung: 0,
  atem: 0,
  einsatz: 0,
  flattern: 0,
};
const lage = (haltung: Partial<Haltung> = {}, teil: Partial<Regungslage> = {}): Regungslage => ({
  haltung: { ...stand, ...haltung },
  steigen: 0,
  schwimmt: false,
  fliegt: false,
  haengt: false,
  jubelt: false,
  balanciert: false,
  weg: 0,
  ...teil,
});
const BILD_S = 1 / 60;
const spiele = (spiel: Gliederspiel, eine: Regungslage, bilder: number) =>
  Array.from({ length: bilder }, () => spiel.folge(eine, BILD_S));

describe('Gliederspiel', () => {
  it('steht zuerst still und blinzelt je nach Versatz', () => {
    const stellung = new Gliederspiel(1).folge(lage(), 0);
    expect(stellung.kopf.dreh).toBe(0);
    expect(stellung.rumpf).toEqual({ dreh: 0, hub: 0 });
    expect(stellung.blinzelt).toBe(false);
    expect(new Gliederspiel().folge(lage(), 0).blinzelt).toBe(true);
  });

  it('dreht Bein und Arm nach vorne gegen den Uhrzeigersinn', () => {
    const laufend = lage({ laufen: 1, schritt: Math.PI / 2 });
    const letzte = spiele(new Gliederspiel(), laufend, 120).at(-1);
    expect(letzte?.beinVorn.dreh).toBeCloseTo(-0.8, 1);
    expect(letzte?.beinHinten.dreh).toBeCloseTo(0.8, 1);
    expect(letzte?.arm.dreh).toBeCloseTo(0.28, 1);
    expect(letzte?.kopf.dreh).toBeCloseTo(0.05, 1);
  });

  it('hebt beim Laufen den Rumpf und immer nur das Bein, das nach vorne schwingt', () => {
    const spiel = new Gliederspiel();
    const vor = spiel.folge(lage({ laufen: 1, schritt: 0 }), BILD_S);
    expect([vor.rumpf.hub, vor.beinVorn.hub, vor.beinHinten.hub]).toEqual([14, 13, 0]);
    const zurueck = spiel.folge(lage({ laufen: 1, schritt: Math.PI }), BILD_S);
    expect([zurueck.beinVorn.hub, zurueck.beinHinten.hub]).toEqual([0, 13]);
  });

  it('regt sich nach einer Weile, und Laufen unterbricht das Warten', () => {
    const spiel = new Gliederspiel(1);
    const wartend = spiele(spiel, lage(), 60 * 4).map(({ arm }) => arm.dreh);
    expect(Math.min(...wartend)).toBeLessThan(-0.6);
    spiel.folge(lage({ laufen: 1 }), BILD_S);
    spiele(spiel, lage(), 100);
    expect(spiel.folge(lage(), BILD_S).arm.dreh).toBeCloseTo(0, 2);
  });

  it('schläft mit geschlossenen Augen, bis es weitergeht', () => {
    const spiel = new Gliederspiel();
    const wach = spiele(spiel, lage(), 60 * 31).map(({ blinzelt }) => blinzelt);
    expect(wach).toContain(false);
    spiele(spiel, lage(), 70);
    const schlafend = spiele(spiel, lage(), 300);
    expect(schlafend.every(({ blinzelt }) => blinzelt)).toBe(true);
    expect(schlafend.at(-1)?.kopf.dreh).toBeGreaterThan(0.2);
    const amRand = spiele(spiel, lage({}, { balanciert: true }), 60);
    expect(amRand.every(({ blinzelt }) => blinzelt)).toBe(false);
  });

  it('lässt Kopf und Arm nach der Landung nachschwingen', () => {
    const spiel = new Gliederspiel();
    const verlauf = spiele(spiel, lage({ landung: 1 }), 20);
    expect(Math.max(...verlauf.map(({ kopf }) => kopf.dreh))).toBeGreaterThan(0.1);
    expect(Math.max(...verlauf.map(({ arm }) => arm.dreh))).toBeGreaterThan(0.2);
    expect(spiele(spiel, lage({ landung: 0.5 }), 90).at(-1)?.kopf.dreh).toBeCloseTo(0, 2);
  });
});

describe('Mitgenommene Glieder', () => {
  it('rollt Räder passend zum Weg', () => {
    expect(new Gliederspiel().folge(lage({}, { weg: 68 }), 0).rad.dreh).toBe(2);
  });

  it('lässt Begleiter mithüpfen und im Sprung nachkommen', () => {
    const laufend = lage({ laufen: 1, schritt: Math.PI / 2 });
    const { begleiter } = new Gliederspiel().folge(laufend, 0);
    expect(begleiter.hub).toBeCloseTo(13);
    expect(begleiter.dreh).toBeCloseTo(0.09);
    expect(new Gliederspiel().folge(lage({ flug: 1 }), 0).begleiter.hub).toBe(9);
  });

  it('weht Umhang und Schweif im Fahrtwind', () => {
    const viertel = Math.PI / 2;
    expect(new Gliederspiel().folge(lage(), 1).umhang.dreh).toBe(0);
    const laufend = new Gliederspiel().folge(lage({ laufen: 1 }), viertel / 13);
    expect(laufend.umhang.dreh).toBeCloseTo(0.5 * 0.55 + 0.06);
    expect(new Gliederspiel().folge(lage({ flug: 1 }), 0).umhang.dreh).toBeCloseTo(0.385);
    expect(new Gliederspiel().folge(lage(), viertel / 9).schweif.dreh).toBeCloseTo(0.12);
    const rennend = new Gliederspiel().folge(lage({ laufen: 1, flug: 1 }), viertel / 9);
    expect(rennend.schweif.dreh).toBeCloseTo(0.62);
  });

  it('wiegt Schwebendes sanft auf und ab', () => {
    const viertel = Math.PI / 2;
    expect(new Gliederspiel().folge(lage(), viertel / 2.3).schwebt.hub).toBeCloseTo(6);
    expect(new Gliederspiel().folge(lage(), viertel / 1.7).schwebt.dreh).toBeCloseTo(0.12);
  });
});
