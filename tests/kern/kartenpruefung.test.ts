import { describe, expect, it } from 'vite-plus/test';
import { pruefeKarte, pruefeReihe } from '../../src/spiel/kern/kartenpruefung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { liesLevel, NUMMERN } from '../durchlauf/karten.ts';

describe('pruefeKarte', () => {
  const gut = liesLevel(1);

  it.each(NUMMERN)('lässt Level %i zu', (nummer) => {
    expect(pruefeKarte(liesLevel(nummer))).toEqual([]);
  });

  it('verteilt alle Figuren auf genau ein Level', () => {
    const alle = NUMMERN.map(liesLevel);
    expect(pruefeReihe(alle)).toEqual([]);
    expect(pruefeReihe(alle.toReversed())).toEqual([
      'Pups-Mann gehört in Level 1',

      'Superhund gehört in Level 1',
      'Müllmann gehört in Level 1',
    ]);
    expect(pruefeReihe(alle.toSpliced(19, 1))).toContain(
      'Spaghetti-Mann braucht genau ein Versteck',
    );
    expect(pruefeReihe([...alle, gut])).toContain('König braucht genau ein Versteck');
    expect(pruefeReihe([])).toHaveLength(39 + 3);
  });

  const teile = (neue: Partial<Level['teile']>) => ({ teile: { ...gut.teile, ...neue } });

  const verstecke = (aendere: (alt: Level['verstecke']) => Level['verstecke']) => ({
    verstecke: aendere(gut.verstecke),
  });

  it.each<[string, Partial<Level>]>([
    ['Es sind 99 statt 100 Buntstifte', { stifte: gut.stifte.slice(1) }],
    ['Es sind 0 Figuren statt 1 bis 8', verstecke(() => [])],
    [
      'Es sind 9 Figuren statt 1 bis 8',
      verstecke((alt) => [
        ...alt,
        { kennung: 'oma', x: 1, y: 0 },
        { kennung: 'eisesser', x: 1, y: 0 },
      ]),
    ],
    ['Goldsterne: „23“ statt „123“', teile({ sterne: gut.teile.sterne.slice(1) })],
    [
      'Goldsterne: „1123“ statt „123“',
      teile({ sterne: [...gut.teile.sterne, { id: '1', x: 1, y: 1 }] }),
    ],
    ['Es fehlt ein Zauberstern', teile({ zaubersterne: [] })],
    [
      'Zum Tor „rot“ fehlt der Schalter',
      teile({
        tore: [{ gruppe: 'rot', flaeche: { links: 1, rechts: 2, unten: 0, oben: 9 } }],
        schalter: [{ gruppe: 'blau', x: 1, y: 0 }],
      }),
    ],
    [
      'Das Brett 7 fährt zu schnell',
      teile({
        fahrbretter: [
          { id: '7', ort: { x: 1, y: 1 }, breite: 9, weg: { x: 900, y: -400 }, dauer: 100 },
          { id: '8', ort: { x: 1, y: 1 }, breite: 9, weg: { x: 900, y: 300 }, dauer: 100 },
        ],
      }),
    ],
    [
      'Eine Figur ist doppelt versteckt',
      verstecke((alt) =>
        alt.map(({ kennung, x, y }) => ({
          kennung: kennung === 'koenig' ? ('roboter' as const) : kennung,
          x,
          y,
        })),
      ),
    ],
    [
      'Die Startfigur darf nicht versteckt sein',
      verstecke((alt) =>
        alt.map(({ kennung, x, y }) => ({
          kennung: kennung === 'koenig' ? ('original1' as const) : kennung,
          x,
          y,
        })),
      ),
    ],
    ['Es sind nur 2 Rücksetzpunkte', { ruecksetzpunkte: gut.ruecksetzpunkte.slice(0, 2) }],
    ['Unter dem Ort bei x = 2700 fehlt der Boden', { ziel: { x: 2700, y: 0 } }],
    ['Bei x = 1220 ist zu wenig Platz für alle spielbaren Figuren', { start: { x: 1220, y: 0 } }],
    [
      'Der Buntstift 5 steckt in einem Hindernis',
      { stifte: [{ id: '5', x: 1220, y: 50 }, ...gut.stifte.slice(1)] },
    ],
    [
      'Die Reise 9 führt durch ein Hindernis',
      teile({
        griffe: [
          { id: '8', art: 'blase', ort: { x: 400, y: 450 }, weg: { x: 200, y: 0 }, dauer: 60 },
          { id: '9', art: 'rohr', ort: { x: 420, y: 0 }, weg: { x: 800, y: 50 }, dauer: 60 },
        ],
      }),
    ],
    [
      'Die Reise 7 führt durch ein Hindernis',
      teile({
        griffe: [
          { id: '7', art: 'blase', ort: { x: 1020, y: 250 }, weg: { x: 600, y: 0 }, dauer: 60 },
        ],
      }),
    ],
    [
      'Das Gleis 4 ist zu steil',
      teile({
        reittiere: [0, 1].map((nummer) => ({
          id: String(3 + nummer),
          art: 'lore',
          ort: { x: 400, y: 0 },
          laenge: 300,
          gleis: [
            { x: 400, y: 0 },
            { x: 500, y: 0 },
            { x: 700, y: -110 - nummer },
          ],
        })),
      }),
    ],
    [
      'Spielzeug „dose“ bei x = 470 steckt in einem Hindernis',
      {
        spielzeug: [
          { bild: 'dose', x: 470, y: 0 },
          { bild: 'ball', x: 420, y: 0 },
        ],
        ...teile({
          tore: [{ gruppe: 'rot', flaeche: { links: 480, rechts: 500, unten: 0, oben: 90 } }],
          schalter: [{ gruppe: 'rot', x: 1, y: 0 }],
        }),
      },
    ],
  ])('bemängelt: %s', (mangel, aenderung) => {
    expect(pruefeKarte({ ...gut, ...aenderung })).toEqual([mangel]);
  });
});
