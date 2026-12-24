import { describe, expect, it } from 'vite-plus/test';
import { aktionZuTaste, RUHE, Tastenstand } from '../../src/spiel/kern/eingabe.ts';

describe('aktionZuTaste', () => {
  it.each([
    ['ArrowLeft', 'links'],
    ['KeyA', 'links'],
    ['ArrowRight', 'rechts'],
    ['KeyD', 'rechts'],
    ['Space', 'springen'],
    ['ArrowUp', 'springen'],
    ['KeyW', 'springen'],
    ['Enter', 'springen'],
    ['KeyE', 'einsatz'],
    ['KeyQ', 'wechseln'],
    ['Escape', 'pause'],
    ['KeyX', undefined],
  ])('%s bedeutet %s', (taste, aktion) => {
    expect(aktionZuTaste(taste)).toBe(aktion);
  });
});

describe('Tastenstand', () => {
  it('ruht ohne Eingabe', () => {
    expect(new Tastenstand().naechste()).toEqual(RUHE);
  });

  it('läuft, solange ein Finger liegt, und springt zugleich mit dem zweiten', () => {
    const stand = new Tastenstand();
    stand.druecke('finger1', 'rechts');
    stand.druecke('finger2', 'springen');
    expect(stand.naechste()).toEqual({ ...RUHE, laufen: 1, springt: true });
    stand.lasseLos('finger2');
    expect(stand.naechste().laufen).toBe(1);
    stand.lasseLos('finger1');
    expect(stand.naechste().laufen).toBe(0);
  });

  it.each([
    ['links', -1],
    ['rechts', 1],
  ] as const)('übersieht einen sehr kurzen Druck nach %s nicht', (aktion, laufen) => {
    const stand = new Tastenstand();
    stand.druecke('a', aktion);
    stand.lasseLos('a');
    expect(stand.naechste()).toEqual({ ...RUHE, laufen });
    expect(stand.naechste()).toEqual(RUHE);
  });

  it('läuft nach links weiter, ohne zu springen, bis der zweite Daumen drückt', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    expect(stand.naechste()).toEqual({ ...RUHE, laufen: -1 });
    stand.druecke('b', 'springen');
    expect(stand.naechste()).toEqual({ ...RUHE, laufen: -1, springt: true });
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

  it('meldet Sprung und Fähigkeit nur einmal als neu, auch wenn die Taste gehalten wird', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'springen');
    stand.druecke('b', 'einsatz');
    expect(stand.naechste()).toEqual({ ...RUHE, springt: true, einsatz: true, einsatzNeu: true });
    stand.druecke('a', 'springen');
    stand.druecke('b', 'einsatz');
    expect(stand.naechste()).toEqual({ ...RUHE, einsatz: true });
    stand.lasseLos('b');
    expect(stand.naechste()).toEqual(RUHE);
  });

  it('übersieht auch ein Tippen zwischen zwei Schritten nicht', () => {
    const stand = new Tastenstand();
    for (const aktion of ['springen', 'einsatz'] as const) {
      stand.druecke(aktion, aktion);
      stand.lasseLos(aktion);
    }
    expect(stand.naechste()).toEqual({ ...RUHE, springt: true, einsatz: true, einsatzNeu: true });
  });

  it('vergisst alles, wenn das Fenster den Fokus verliert', () => {
    const stand = new Tastenstand();
    stand.druecke('a', 'links');
    stand.druecke('b', 'springen');
    stand.lasseAllesLos();
    expect(stand.naechste()).toEqual(RUHE);
  });
});
