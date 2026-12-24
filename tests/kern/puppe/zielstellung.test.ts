import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import type { Haltung } from '../../../src/spiel/kern/haltung.ts';
import type { Regung } from '../../../src/spiel/kern/puppe/regungen.ts';
import { findeZiel } from '../../../src/spiel/kern/puppe/zielstellung.ts';
import type { Gliederlage } from '../../../src/spiel/kern/puppe/zielstellung.ts';

const stand: Haltung = {
  schritt: 0,
  laufen: 0,
  flug: 0,
  landung: 0,
  atem: 0,
  einsatz: 0,
  flattern: 0,
};
const lage = (teil: Partial<Gliederlage> = {}, haltung: Partial<Haltung> = {}): Gliederlage => ({
  haltung: { ...stand, ...haltung },
  zeit: 0,
  steigen: 0,
  schwimmt: false,
  fliegt: false,
  haengt: false,
  jubelt: false,
  balanciert: false,
  regung: { regung: 'keine', verlauf: 0 },
  ...teil,
});
const viertel = Math.PI / 2;

describe('findeZiel', () => {
  it('lässt im Stand alle Glieder hängen', () => {
    expect(findeZiel(lage())).toEqual({ beinVorn: 0, beinHinten: 0, arm: 0, kopf: 0 });
  });

  it('schwingt beim Laufen die Beine gegeneinander und den Arm gegen das vordere Bein', () => {
    const vor = findeZiel(lage({}, { laufen: 1, schritt: viertel }));
    expect(vor.beinVorn).toBeCloseTo(0.8);
    expect(vor.beinHinten).toBeCloseTo(-0.8);
    expect(vor.arm).toBeCloseTo(-0.28);
    const zurueck = findeZiel(lage({}, { laufen: 1, schritt: -viertel }));
    expect(zurueck.beinVorn).toBeCloseTo(-0.8);
    expect(zurueck.arm).toBeCloseTo(0.52);
    expect(findeZiel(lage({}, { laufen: 1, schritt: Math.PI / 4 })).kopf).toBeCloseTo(0.1);
    expect(findeZiel(lage({}, { laufen: 0.5, schritt: viertel })).beinVorn).toBeCloseTo(0.4);
  });

  it('spreizt im Sprung die Beine und reißt beim Fallen den Arm hoch', () => {
    const hoch = findeZiel(lage({ steigen: 300 }, { flug: 1 }));
    expect(hoch).toEqual({ beinVorn: 0.95, beinHinten: -0.75, arm: -0.35, kopf: -0.14 });
    const runter = findeZiel(lage({ steigen: -300 }, { flug: 1 }));
    expect(runter).toEqual({ beinVorn: 0.25, beinHinten: -0.25, arm: 0.85, kopf: 0.12 });
    const strampelnd = findeZiel(lage({ zeit: viertel / 17 }, { flug: 1 }));
    expect(strampelnd.beinVorn).toBeCloseTo(0.65);
    expect(strampelnd.beinHinten).toBeCloseTo(-0.65);
    expect(findeZiel(lage({ zeit: viertel / 21 }, { flug: 1 })).arm).toBeCloseTo(1.03);
  });

  it('paddelt im Wasser, auch wenn es dabei nach oben geht', () => {
    const ziel = findeZiel(lage({ schwimmt: true, steigen: 90, zeit: viertel / 11 }, { flug: 1 }));
    expect(ziel.beinVorn).toBeCloseTo(0.5);
    expect(ziel.beinHinten).toBeCloseTo(-0.5);
    expect(ziel.kopf).toBe(-0.22);
    expect(findeZiel(lage({ schwimmt: true, zeit: viertel / 5 })).arm).toBeCloseTo(0.75);
  });

  it('streckt beim Hängen den Arm hoch und baumelt mit beiden Beinen', () => {
    const ziel = findeZiel(lage({ haengt: true, zeit: viertel / 3.4 }, { flug: 1 }));
    expect(ziel.beinVorn).toBeCloseTo(0.47);
    expect(ziel.beinHinten).toBeCloseTo(0.23);
    expect(ziel).toMatchObject({ arm: 1.15, kopf: -0.16 });
  });

  it('fliegt aus der Kanone mit Beinen nach hinten', () => {
    const ziel = findeZiel(lage({ fliegt: true, steigen: 5 }, { flug: 1 }));
    expect(ziel).toEqual({ beinVorn: -0.3, beinHinten: -0.45, arm: 0.9, kopf: -0.3 });
  });

  it('winkt und tanzt beim Jubeln, aber nur am Boden', () => {
    const jubel = findeZiel(lage({ jubelt: true, zeit: viertel / 19 }));
    expect(jubel.arm).toBeCloseTo(1.15);
    const tanz = findeZiel(lage({ jubelt: true, zeit: viertel / 12 }));
    expect(tanz.beinVorn).toBeCloseTo(0.35);
    expect(tanz.beinHinten).toBeCloseTo(0.35);
    expect(tanz.kopf).toBeCloseTo(0.14);
    expect(findeZiel(lage({ jubelt: true, steigen: 1 }, { flug: 1 })).arm).toBe(-0.35);
  });
});

const rege = (regung: Regung, verlauf: number) => findeZiel(lage({ regung: { regung, verlauf } }));

describe('Regungen im Stand', () => {
  it('winkt mit dem Arm', () => {
    const { arm, kopf } = rege('winken', 0.5);
    expect(arm).toBeCloseTo(0.7 + Math.sin(16) * 0.3);
    expect(kopf).toBeCloseTo(-0.06);
  });

  it('schaut erst nach vorne und dann nach hinten', () => {
    expect(rege('umschauen', 0.25).kopf).toBeCloseTo(0.2);
    expect(rege('umschauen', 0.75).kopf).toBeCloseTo(-0.2);
  });

  it('tippelt nur mit dem vorderen Fuß und nie nach hinten', () => {
    const fuesse = Array.from({ length: 40 }, (_, i) => rege('tippeln', i / 40).beinVorn);
    expect(Math.min(...fuesse)).toBe(0);
    expect(Math.max(...fuesse)).toBeGreaterThan(0.4);
    expect(rege('tippeln', 0.5).beinHinten).toBe(0);
  });

  it('streckt sich mit allen Gliedern', () => {
    const { beinVorn, beinHinten, arm, kopf } = rege('strecken', 0.5);
    expect([beinVorn, beinHinten, arm, kopf]).toEqual([0.2, -0.2, 1, -0.2]);
  });

  it('tanzt mit gegeneinander schwingenden Beinen', () => {
    const tanz = rege('tanzen', 1 / 12);
    const huelle = Math.sin(Math.PI / 12);
    expect(tanz.beinVorn).toBeCloseTo(huelle * 0.42);
    expect(tanz.beinHinten).toBeCloseTo(huelle * -0.42);
    expect(tanz.arm).toBeCloseTo(huelle);
    expect(tanz.kopf).toBeCloseTo(huelle * 0.16);
  });

  it('nickt nur nach vorne', () => {
    const koepfe = Array.from({ length: 40 }, (_, i) => rege('nicken', i / 40).kopf);
    expect(Math.min(...koepfe)).toBe(0);
    expect(Math.max(...koepfe)).toBeGreaterThan(0.2);
  });

  it('klappt wie ein Hampelmann alle Glieder zugleich auf, aber nie nach innen', () => {
    const offen = rege('hampeln', 1 / 16);
    const huelle = Math.sin(Math.PI / 16);
    expect(offen.beinVorn).toBeCloseTo(huelle * 0.7);
    expect(offen.beinHinten).toBeCloseTo(huelle * -0.7);
    expect(offen.arm).toBeCloseTo(huelle * 1.2);
    expect(offen.kopf).toBeCloseTo(huelle * -0.08);
    expect(Math.abs(rege('hampeln', 3 / 16).arm)).toBe(0);
  });

  it('verbeugt sich und grüßt mit der Hand an der Mütze', () => {
    const tief = rege('verbeugen', 0.5);
    expect([tief.beinVorn, tief.beinHinten, tief.arm, tief.kopf]).toEqual([0, -0.3, 0.5, 0.4]);
    expect(rege('salutieren', 0.5)).toMatchObject({ arm: 1.25, kopf: -0.1 });
    // Früh oben, spät unten
    expect(rege('salutieren', 0.2).arm).toBe(1.25);
    expect(rege('salutieren', 0.05).arm).toBeCloseTo(Math.sin(0.05 * Math.PI) * 2.75);
  });

  it('packt beim Einsatz an, während die Beine weiterlaufen', () => {
    const ruhig = findeZiel(lage({}, { einsatz: 1 }));
    expect(ruhig).toEqual({ beinVorn: 0, beinHinten: 0, arm: 0.95, kopf: 0 });
    const imLauf = findeZiel(
      lage({ zeit: viertel / 9 }, { einsatz: 1, laufen: 1, schritt: viertel }),
    );
    expect(imLauf.beinVorn).toBeCloseTo(0.8);
    expect(imLauf.kopf).toBeCloseTo(0.14);
    expect(findeZiel(lage({ zeit: viertel / 18 }, { einsatz: 1 })).arm).toBeCloseTo(1.25);
    expect(findeZiel(lage({}, { einsatz: 0.5 })).arm).toBe(0);
  });

  it('lässt beim Einschlafen langsam den Kopf sinken und atmet dann ruhig', () => {
    expect(rege('schlafen', 0).kopf).toBe(0);
    expect(rege('schlafen', 1).kopf).toBeCloseTo(0.3);
    const regung = { regung: 'schlafen', verlauf: 1 } as const;
    expect(findeZiel(lage({ regung, zeit: viertel / 1.6 })).kopf).toBeCloseTo(0.35);
  });

  it('rudert an einer Kante mit dem Arm, aber nicht beim Laufen', () => {
    const kante = { balanciert: true, zeit: viertel / 13 };
    const ziel = findeZiel(lage(kante));
    expect(ziel.beinVorn).toBeCloseTo(0.52);
    expect(ziel.arm).toBeCloseTo(1.3);
    expect(ziel).toMatchObject({ beinHinten: 0, kopf: -0.2 });
    expect(findeZiel(lage(kante, { laufen: 1 })).kopf).toBeCloseTo(0.05);
  });

  it('beginnt und endet jede Regung in Ruhe', async () => {
    const regung = fc.constantFrom<Regung>(
      'winken',
      'umschauen',
      'tippeln',
      'strecken',
      'tanzen',
      'nicken',
      'hampeln',
      'verbeugen',
      'salutieren',
    );
    await fc.assert(
      fc.property(regung, fc.constantFrom(0, 1), (eine, verlauf) => {
        const werte = Object.values(rege(eine, verlauf)).map(Math.abs);
        expect(Math.max(...werte)).toBeLessThan(1e-9);
      }),
    );
  });
});
