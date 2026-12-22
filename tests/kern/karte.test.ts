import { describe, expect, it } from 'vite-plus/test';
import { leseKarte } from '../../src/spiel/kern/karte.ts';
import { pruefeKarte } from '../../src/spiel/kern/kartenpruefung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { karte1, level1 } from '../durchlauf/level1.ts';

const objekt = (id: number, name: string, [x, y]: [number, number], teil: object = {}) => ({
  id,
  name,
  x,
  y,
  width: 0,
  height: 0,
  ...teil,
});
const ebene = (name: string, ...objects: unknown[]) => ({ type: 'objectgroup', name, objects });
const orte = ebene('orte', objekt(1, 'start', [100, 872]), objekt(2, 'ziel', [900, 872]));
const karte = (...layers: unknown[]) => ({
  width: 32,
  height: 32,
  tilewidth: 32,
  tileheight: 32,
  layers,
});

describe('leseKarte', () => {
  it('rechnet Tiled-Orte in Höhen über dem Boden um', () => {
    const level = leseKarte(
      karte(
        orte,
        { type: 'tilelayer', name: 'boden', objects: [objekt(98, '', [0, 0])] },
        ebene('boden', objekt(3, '', [0, 872], { width: 1000, height: 152 })),
        ebene('kisten', objekt(4, '', [200, 772], { width: 50, height: 100 })),
        ebene('bretter', objekt(5, '', [300, 672], { width: 80, height: 20 })),
        ebene(
          'huegel',
          objekt(6, '', [400, 872], {
            polyline: [
              { x: 0, y: 0 },
              { x: 60, y: -40 },
            ],
          }),
        ),
        ebene('muell', objekt(7, '', [500, 772], { width: 50, height: 100 })),
        ebene('gefahren', objekt(8, '', [600, 842], { width: 50, height: 30 })),
        ebene('stifte', objekt(9, '', [700, 772])),
        ebene('figuren', objekt(10, 'alien', [750, 872])),
        ebene('ruecksetzpunkte', objekt(11, '', [800, 872])),
        ebene('deko', objekt(12, 'baum', [850, 872])),
      ),
    );
    const boden = { links: 0, rechts: 1000, unten: -152, oben: 0 };
    const kiste = { links: 200, rechts: 250, unten: 0, oben: 100 };
    expect(level).toEqual<Level>({
      welt: {
        breite: 1024,
        decke: 872,
        kaesten: [boden, kiste],
        linien: [
          [
            { x: 400, y: 0 },
            { x: 460, y: 40 },
          ],
          [
            { x: 300, y: 200 },
            { x: 380, y: 200 },
          ],
        ],
      },
      boden: [boden],
      kisten: [kiste],
      muell: [{ id: '7', flaeche: { links: 500, rechts: 550, unten: 0, oben: 100 } }],
      gefahren: [{ links: 600, rechts: 650, unten: 0, oben: 30 }],
      stifte: [{ id: '9', x: 700, y: 100 }],
      verstecke: [{ kennung: 'alien', x: 750, y: 0 }],
      ruecksetzpunkte: [{ id: '11', x: 800, y: 0 }],
      deko: [{ bild: 'baum', x: 850, y: 0 }],
      start: { x: 100, y: 0 },
      ziel: { x: 900, y: 0 },
    });
  });

  it.each<[string, unknown, string]>([
    ['nichts', null, 'Die Karte fehlt oder ist kein Objekt'],
    ['leere Karte', {}, 'Karte: „width“ ist keine Zahl'],
    ['kaputte Ebene', karte(orte, 5), 'Eine Ebene fehlt oder ist kein Objekt'],
    ['ohne Ziel', karte(ebene('orte', objekt(1, 'start', [0, 0]))), 'genau einen Ort „ziel“'],
    [
      'zwei Starts',
      karte(ebene('orte', objekt(1, 'start', [0, 0]), objekt(2, 'start', [0, 0]))),
      'genau einen Ort „start“',
    ],
    [
      'fremde Figur',
      karte(orte, ebene('figuren', objekt(3, 'mario', [0, 0]))),
      '„mario“ (Objekt 3)',
    ],
    [
      'Objekt ohne Breite',
      karte(orte, ebene('kisten', { id: 7, x: 0, y: 0, height: 0 })),
      'Objekt 7 in „kisten“: „width“ ist keine Zahl',
    ],
    [
      'unendlicher Ort',
      karte(orte, ebene('stifte', objekt(8, '', [Infinity, 0]))),
      'Objekt 8 in „stifte“: „x“ ist keine Zahl',
    ],
    [
      'kaputte Linie',
      karte(orte, ebene('huegel', objekt(9, '', [0, 0], { polyline: [{ x: 1 }] }))),
      'Objekt 9 in „huegel“: „y“ ist keine Zahl',
    ],
    ['Objekt ohne Kennung', karte(ebene('stifte', {})), 'Objekt in „stifte“: „id“ ist keine Zahl'],
    ['kein Objekt', karte(ebene('stifte', null)), '„stifte“'],
  ])('erklärt den Fehler: %s', (_, wert, meldung) => {
    expect(() => leseKarte(wert)).toThrow(expect.objectContaining({ name: 'Kartenfehler' }));
    expect(() => leseKarte(wert)).toThrow(meldung);
  });
});

describe('pruefeKarte', () => {
  const gut = level1();

  it('lässt Level 1 zu', () => {
    expect(leseKarte(karte1())).toEqual(gut);
    expect(pruefeKarte(gut)).toEqual([]);
  });

  const verstecke = (aendere: (alt: Level['verstecke']) => Level['verstecke']) => ({
    verstecke: aendere(gut.verstecke),
  });

  it.each<[string, Partial<Level>]>([
    ['Es sind 99 statt 100 Buntstifte', { stifte: gut.stifte.slice(1) }],
    [
      'Es sind 7 statt 8 Figuren',
      verstecke((alt) => alt.filter(({ kennung }) => kennung !== 'koenig')),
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
    [
      'Es fehlt eine Figur mit Fähigkeit',
      verstecke((alt) =>
        alt.map(({ kennung, x, y }) => ({
          kennung: kennung === 'superhund' ? ('oma' as const) : kennung,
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
  ])('bemängelt: %s', (mangel, aenderung) => {
    expect(pruefeKarte({ ...gut, ...aenderung })).toEqual([mangel]);
  });
});
