import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import { leseAufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import { figurdaten } from '../../src/spiel/kern/figurendaten.ts';
import { standhoehe, umriss } from '../../src/spiel/kern/welt.ts';
import { Wettlauf } from '../../src/spiel/kern/wettlauf.ts';
import { liesLevel, NUMMERN } from '../durchlauf/karten.ts';

const RENNEN = NUMMERN.flatMap((nummer) => {
  const { wettlauf } = liesLevel(nummer).teile;
  return wettlauf === undefined ? [] : [{ nummer, wettlauf }];
});

function beginne(nummer: number, kennung: (typeof RENNEN)[number]['wettlauf']) {
  const ort = `../../karten/durchlauf/level${nummer}-nur-startfigur.json`;
  const roh: unknown = JSON.parse(readFileSync(new URL(ort, import.meta.url), 'utf8'));
  const level = liesLevel(nummer);
  return { level, freund: new Wettlauf(level, kennung, leseAufzeichnung(roh)) };
}

describe.each(RENNEN)('Wettlauf in Level $nummer', ({ nummer, wettlauf }) => {
  it('beginnt am Start mit der Figur aus der Karte', () => {
    const { freund, level } = beginne(nummer, wettlauf);
    expect(freund.auftritt).toMatchObject({ kennung: wettlauf, x: level.start.x });
  });

  it('wartet auf dem Boden und schaut zurück, solange die Spielfigur trödelt', () => {
    const { freund, level } = beginne(nummer, wettlauf);
    for (let i = 0; i < 900; i += 1) {
      freund.schreite(level.start.x);
    }
    const { x, amBoden, blick, laeuft } = freund.auftritt;
    expect(x - level.start.x).toBeGreaterThan(620);
    expect(x - level.start.x).toBeLessThan(1100);
    expect({ amBoden, blick, laeuft }).toEqual({ amBoden: true, blick: -1, laeuft: false });
  });

  it('holt auf, wenn er hinten liegt, und lässt am Ziel den Vortritt', () => {
    const { freund, level } = beginne(nummer, wettlauf);
    for (let i = 0; i < 3000; i += 1) {
      freund.schreite(level.ziel.x);
    }
    expect(level.ziel.x - freund.auftritt.x).toBeGreaterThan(60);
    expect(level.ziel.x - freund.auftritt.x).toBeLessThan(330);
  });

  it('läuft nirgends davon, wo immer die Spielfigur stehen bleibt', () => {
    const { freund, level } = beginne(nummer, wettlauf);
    for (let halt = level.start.x; halt < level.ziel.x; halt += 200) {
      for (let i = 0; i < 400; i += 1) {
        freund.schreite(halt);
      }
      const { x, amBoden } = freund.auftritt;
      // Kanonenflug und Trommelreihe bringt er erst zu Ende, bevor er wartet
      expect(x - halt).toBeLessThan(2100);
      expect(amBoden).toBe(true);
    }
    expect(freund.auftritt.x).toBeLessThan(level.ziel.x - 60);
  });

  it('steht unterwegs nie in der Luft, weil im Bild etwas anders steht als bei ihm', () => {
    const { freund, level } = beginne(nummer, wettlauf);
    const feste = [...level.teile.broeselbretter, ...level.teile.klangtasten].map((brett) => [
      { x: brett.links, y: brett.oben },
      { x: brett.rechts, y: brett.oben },
    ]);
    const welt = { ...level.welt, linien: [...level.welt.linien, ...feste] };
    const schwebt: number[] = [];
    for (let i = 0; i < 3000; i += 1) {
      freund.schreite(freund.auftritt.x);
      const { x, y, amBoden, kennung } = freund.auftritt;
      const boden = standhoehe(welt, { ...umriss({ x, y }, figurdaten(kennung)), unten: y });
      if (amBoden && Math.abs(boden - y) > 2) {
        schwebt.push(Math.round(x));
      }
    }
    expect(schwebt).toEqual([]);
  });
});
