import * as fc from 'fast-check';
import { describe, expect, it } from 'vite-plus/test';
import { schreite, starte, steuere } from '../../src/spiel/kern/bewegung.ts';
import { aktionZuTaste, Tastenstand } from '../../src/spiel/kern/eingabe.ts';

describe('aktionZuTaste', () => {
  it.each([
    ['ArrowLeft', 'links'],
    ['KeyA', 'links'],
    ['ArrowRight', 'rechts'],
    ['KeyD', 'rechts'],
    ['Space', 'springen'],
    ['ArrowUp', 'springen'],
    ['KeyW', 'springen'],
    ['KeyX', undefined],
  ])('%s bedeutet %s', (taste, aktion) => {
    expect(aktionZuTaste(taste)).toBe(aktion);
  });
});

describe('Tastenstand', () => {
  it('ruht ohne Eingabe', () => {
    expect(new Tastenstand().naechste()).toEqual({ laufen: 0, springt: false });
  });

  it('läuft, solange ein Finger liegt, und springt zugleich mit dem zweiten', () => {
    const stand = new Tastenstand();
    stand.druecke('finger1', 'rechts');
    stand.druecke('finger2', 'springen');
    expect(stand.naechste()).toEqual({ laufen: 1, springt: true });
    stand.lasseLos('finger2');
    expect(stand.naechste().laufen).toBe(1);
    stand.lasseLos('finger1');
    expect(stand.naechste().laufen).toBe(0);
  });

  it('läuft nach links weiter, ohne zu springen, bis der zweite Daumen drückt', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    expect(stand.naechste()).toEqual({ laufen: -1, springt: false });
    stand.druecke('b', 'springen');
    expect(stand.naechste()).toEqual({ laufen: -1, springt: true });
  });

  it('folgt der zuletzt gedrückten Richtung und kehrt danach zur ersten zurück', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    stand.druecke('b', 'rechts');
    expect(stand.naechste().laufen).toBe(1);
    stand.druecke('a', 'links');
    expect(stand.naechste().laufen).toBe(1);
    stand.lasseLos('b');
    expect(stand.naechste().laufen).toBe(-1);
  });

  it('wechselt die Richtung, wenn ein Finger hinüberrutscht', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    stand.druecke('b', 'links');
    stand.druecke('a', 'rechts');
    expect(stand.naechste().laufen).toBe(1);
  });

  it('merkt sich einen Sprung genau acht Schritte und wiederholt ihn beim Halten nicht', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'springen');
    const verlauf = Array.from({ length: 10 }, () => {
      stand.druecke('a', 'springen');
      return stand.naechste().springt;
    });
    expect(verlauf.filter(Boolean)).toHaveLength(8);
    expect(verlauf.slice(8)).toEqual([false, false]);
  });

  it('vergisst alles, wenn das Fenster den Fokus verliert', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    stand.druecke('b', 'springen');
    stand.lasseAllesLos();
    expect(stand.naechste()).toEqual({ laufen: 0, springt: false });
  });
});

describe('steuere', () => {
  const strecke = { von: 100, bis: 900 };
  const mitte = { ...starte(strecke), x: 500 };

  it('läuft nur bei gedrückter Richtung und behält sonst den Blick', () => {
    expect(steuere(mitte, strecke, { laufen: 1, springt: false })).toMatchObject({
      x: 507,
      blick: 1,
    });
    const links = steuere(mitte, strecke, { laufen: -1, springt: false });
    expect(links).toMatchObject({ x: 493, blick: -1 });
    expect(steuere(links, strecke, { laufen: 0, springt: false })).toEqual(links);
  });

  it('springt genauso hoch wie die Testfigur', () => {
    const gesteuert = steuere(mitte, strecke, { laufen: 1, springt: true });
    expect(gesteuert).toEqual(schreite(mitte, strecke, true));
  });

  it('verlässt die Welt bei keiner Eingabe', async () => {
    const eingabe = fc.record({
      laufen: fc.constantFrom(-1 as const, 0 as const, 1 as const),
      springt: fc.boolean(),
    });
    await fc.assert(
      fc.property(fc.array(eingabe, { maxLength: 400 }), (eingaben) => {
        let laeufer = starte(strecke);
        for (const neue of eingaben) {
          laeufer = steuere(laeufer, strecke, neue);
          expect(laeufer.x).toBeGreaterThanOrEqual(strecke.von);
          expect(laeufer.x).toBeLessThanOrEqual(strecke.bis);
          expect(laeufer.y).toBeGreaterThanOrEqual(0);
        }
      }),
    );
  });
});
