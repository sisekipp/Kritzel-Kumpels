import { describe, expect, it } from 'vite-plus/test';
import { STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';
import { stelleAuf } from '../../src/spiel/kern/koerperzustand.ts';
import { beginneLevel } from '../../src/spiel/kern/level.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { liesLevel, NUMMERN } from './karten.ts';
import { sucheWeg } from './suche.ts';

const MIT_TEAM = NUMMERN.map((nummer) => ({ nummer, level: liesLevel(nummer) })).filter(
  ({ level }) => level.team.length > 0,
);

/** Die Suche endet nach fester Schrittzahl; auf langsamen Rechnern dauert das nur viel länger. */
const GEDULD_MS = 150_000;

/** Je Teammitglied seine erste Stelle; danach weiß jedes Kind, wen es braucht. */
const ERSTE_STELLEN = MIT_TEAM.flatMap(({ nummer, level }) =>
  level.team.flatMap((kennung) => {
    const stelle = level.kumpelstellen.find((eine) => eine.kennung === kennung);
    return stelle === undefined ? [] : [{ nummer, level, kennung, ...stelle.flaeche }];
  }),
);

describe('Level mit eigenem Team', () => {
  it('gibt es neunmal, und zusammen kommen darin alle Fähigkeiten vor', () => {
    expect(MIT_TEAM).toHaveLength(9);
    expect(new Set(MIT_TEAM.flatMap(({ level }) => level.team)).size).toBe(8);
  });

  it.each(ERSTE_STELLEN)(
    'lässt die Startfigur in Level $nummer ohne $kennung nicht vorbei',
    ({ level, links, rechts }) => {
      const halte = [level.start, ...level.ruecksetzpunkte].filter(({ x }) => x < links + 60);
      const start = halte.at(-1) ?? level.start;
      const partie = {
        figur: setzeEin(stelleAuf(STARTFIGUR, start)),
        zustand: beginneLevel(),
        uhr: 0,
      };
      const vorbei = {
        x: rechts + 40,
        y: 0,
        erreicht: ({ figur: { koerper } }: typeof partie) => koerper.x > rechts + 20,
      };
      // Stifte und Goldsterne bringen niemanden weiter, kosten aber viel Rechenzeit
      const leer = { ...level, stifte: [], sterne: [] };
      expect(sucheWeg(leer, partie, vorbei)).toBeUndefined();
    },
    GEDULD_MS,
  );
});
