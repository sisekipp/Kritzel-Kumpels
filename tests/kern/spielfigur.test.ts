import { describe, expect, it } from 'vite-plus/test';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { beginneLevel, begehbareWelt, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Ereignis, Level, Levelzustand } from '../../src/spiel/kern/level.ts';
import { setzeEin, spieleSchritt } from '../../src/spiel/kern/spielfigur.ts';
import type { Spielfigur } from '../../src/spiel/kern/spielfigur.ts';
import { LEVEL, mal, steht, taste, welt } from './hilfe.ts';

interface Verlauf {
  readonly figur: Spielfigur;
  readonly zustand: Levelzustand;
  readonly ereignisse: readonly Ereignis[];
}

function spiele(
  level: Level,
  eingaben: readonly Partial<Eingabe>[],
  figur: Spielfigur = setzeEin(steht('original1')),
): Verlauf {
  let verlauf: Verlauf = { figur, zustand: beginneLevel(), ereignisse: [] };
  for (const eingabe of eingaben) {
    const { zustand } = verlauf;
    const lage = { level, zustand, welt: begehbareWelt(level, zustand) };
    const folge = spieleSchritt(verlauf.figur, taste(eingabe), lage);
    verlauf = {
      figur: folge.figur,
      zustand: folge.ereignisse.reduce(wendeAn, zustand),
      ereignisse: [...verlauf.ereignisse, ...folge.ereignisse],
    };
  }
  return verlauf;
}

const rechts = (schritte: number) => mal(schritte, { laufen: 1 });

describe('Einsammeln', () => {
  const level: Level = {
    ...LEVEL,
    stifte: [
      { id: 's1', x: 600, y: 100 },
      { id: 's2', x: 700, y: 600 },
    ],
    verstecke: [{ kennung: 'koenig', x: 800, y: 0 }],
  };

  it('meldet jeden Stift und jede Figur beim Berühren genau einmal', () => {
    const { ereignisse, zustand } = spiele(level, rechts(60));
    expect(ereignisse).toEqual([
      { art: 'stift', id: 's1' },
      { art: 'fund', id: 'koenig' },
    ]);
    expect(zustand.stifte).toEqual(new Set(['s1']));
  });

  it('sammelt erst bei Berührung', () => {
    expect(spiele(level, rechts(6)).ereignisse).toEqual([]);
    expect(spiele(level, rechts(7)).ereignisse).toHaveLength(1);
  });

  it('meldet das Ziel', () => {
    const nah = { ...LEVEL, ziel: { x: 700, y: 0 } };
    expect(spiele(nah, rechts(5)).zustand.geschafft).toBe(false);
    expect(spiele(nah, rechts(20)).zustand.geschafft).toBe(true);
  });
});

describe('Müll im Level', () => {
  const flaeche = { links: 600, rechts: 700, unten: 0, oben: 400 };
  const level: Level = { ...LEVEL, hindernisse: [{ id: 'm', art: 'muell', flaeche }] };
  const raeumen = [...rechts(20), { einsatz: true }, { einsatz: true }, ...rechts(60)];

  it('versperrt den Weg, bis der Müllmann ihn räumt', () => {
    expect(spiele(level, raeumen).figur.koerper.x).toBeLessThan(600);
    const { figur, ereignisse } = spiele(level, raeumen, setzeEin(steht('muellmann')));
    expect(figur.koerper.x).toBeGreaterThan(700);
    expect(ereignisse).toEqual([{ art: 'geraeumt', id: 'm' }]);
  });
});

describe('Dornen', () => {
  const gefahren = [{ links: 600, rechts: 1100, unten: 0, oben: 30 }];
  const stuerzt = (kennung: 'original1' | 'ritter', y = 0) => {
    const verlauf = spiele({ ...LEVEL, gefahren }, rechts(60), setzeEin(steht(kennung, 500, y)));
    return verlauf.figur.koerper.x < 600 || verlauf.figur.wartet > 0;
  };

  it('machen nur dem Ritter nichts aus', () => {
    expect(stuerzt('original1')).toBe(true);
    expect(stuerzt('ritter')).toBe(false);
  });

  it('in einen Abgrund stürzt auch der Ritter', () => {
    expect(stuerzt('ritter', -900)).toBe(true);
  });
});

describe('Sturz und Rücksetzpunkte', () => {
  const abgrund: Level = {
    ...LEVEL,
    welt: welt({ kaesten: [{ links: 0, rechts: 900, unten: -150, oben: 0 }] }),
    stifte: [{ id: 's1', x: 650, y: 100 }],
    ruecksetzpunkte: [
      { id: 'r1', x: 600, y: 0 },
      { id: 'r2', x: 800, y: 0 },
    ],
  };

  it('setzt nach höchstens zwei Sekunden am letzten Rücksetzpunkt fort und behält alle Funde', () => {
    const gefallen = spiele(abgrund, rechts(110));
    expect(gefallen.figur.wartet).toBeGreaterThan(0);
    const { figur, zustand } = spiele(abgrund, [...rechts(110), ...mal(120)]);
    expect(figur).toMatchObject({ wartet: 0, koerper: { x: 800, y: 0, amBoden: true } });
    expect(zustand.stifte).toEqual(new Set(['s1']));
  });

  it('bewegt die Figur nicht, solange sie wartet', () => {
    const gefallen = spiele(abgrund, rechts(110)).figur;
    const danach = spiele(abgrund, rechts(5), gefallen).figur;
    expect(danach.koerper).toBe(gefallen.koerper);
    expect(danach.wartet).toBe(gefallen.wartet - 5);
  });

  it('beginnt ohne Rücksetzpunkt wieder am Start', () => {
    const { figur } = spiele({ ...abgrund, ruecksetzpunkte: [] }, [...rechts(110), ...mal(60)]);
    expect(figur.koerper.x).toBe(500);
  });

  it('gilt ab dem Vorbeilaufen und springt beim Zurücklaufen nicht auf einen alten Punkt', () => {
    expect(spiele(abgrund, rechts(5)).figur.erreichte.size).toBe(0);
    expect(spiele(abgrund, rechts(10)).figur.ruecksetzpunkt.x).toBe(600);
    const zurueck = [...rechts(45), ...mal(40, { laufen: -1 as const })];
    const { figur } = spiele(abgrund, zurueck);
    expect(figur.ruecksetzpunkt.x).toBe(800);
    expect(figur.erreichte).toEqual(new Set(['r1', 'r2']));
  });

  it('behandelt eine Gefahr wie einen Sturz', () => {
    const gefahr = { links: 700, rechts: 750, unten: 0, oben: 30 };
    const level = { ...LEVEL, gefahren: [gefahr] };
    expect(spiele(level, rechts(24)).figur.wartet).toBe(0);
    expect(spiele(level, rechts(25)).figur.wartet).toBe(60);
  });
});
