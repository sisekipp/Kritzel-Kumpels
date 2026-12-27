import { describe, expect, it } from 'vite-plus/test';
import { findeStrecke } from '../../src/spiel/kern/bauteile/strecken.ts';
import type { Streckenart } from '../../src/spiel/kern/bauteile/strecken.ts';
import { KEINE_BAUTEILE } from '../../src/spiel/kern/bauteile/teile.ts';
import { RUHE } from '../../src/spiel/kern/eingabe.ts';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { pruefeKarte } from '../../src/spiel/kern/kartenpruefung.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { liesLevel, NUMMERN } from '../durchlauf/karten.ts';
import { neuePartie, spiele } from '../durchlauf/partie.ts';
import type { Partie } from '../durchlauf/partie.ts';

const flaeche = (links: number, rechts: number) => ({ links, rechts, unten: 0, oben: 872 });
const strecke = (art: Streckenart) => ({ id: '7', art, flaeche: flaeche(400, 2400) });

/** Eine lange leere Wiese, von x = 1000 an gespielt. */
function wiese(teile: Partial<Level['teile']>): Level {
  const { welt, ...rest } = liesLevel(1);
  return {
    ...rest,
    welt: { ...welt, kaesten: [{ links: 0, rechts: 9000, unten: -150, oben: 0 }], linien: [] },
    hindernisse: [],
    gefahren: [],
    stifte: [],
    verstecke: [],
    start: { x: 1000, y: 0 },
    teile: { ...KEINE_BAUTEILE, ...teile },
  };
}

function spieleLange(level: Level, eingaben: (schritt: number) => Eingabe, schritte = 60) {
  const verlauf: Partie[] = [neuePartie(level)];
  for (let i = 0; i < schritte; i += 1) {
    const letzte = verlauf.at(-1);
    if (letzte !== undefined) {
      verlauf.push(spiele(level, letzte, eingaben(i)));
    }
  }
  return verlauf.map(({ figur }) => figur.koerper);
}

const weg = (verlauf: ReturnType<typeof spieleLange>) => (verlauf.at(-1)?.x ?? 0) - 1000;
const laeuft = (laufen: Eingabe['laufen']) => () => ({ ...RUHE, laufen });
const tippt = (schritt: number) => ({ ...RUHE, springt: schritt % 20 === 0 });

const hoechste = (verlauf: readonly { y: number }[]) => Math.max(...verlauf.map(({ y }) => y));

describe('Wunderstrecken', () => {
  it('gelten vom linken Rand bis vor den rechten', () => {
    const strecken = [strecke('fliegen')];
    expect([399, 400, 2399, 2400].map((x) => findeStrecke(strecken, x)?.id)).toEqual([
      undefined,
      '7',
      '7',
      undefined,
    ]);
  });

  it('zum Sausen läuft die Figur von selbst nach rechts, und schneller als sonst', () => {
    const saust = wiese({ strecken: [strecke('sausen')] });
    const gewoehnlich = weg(spieleLange(wiese({}), laeuft(1)));
    expect(weg(spieleLange(wiese({}), laeuft(0)))).toBe(0);
    expect(weg(spieleLange(saust, laeuft(0)))).toBeCloseTo(gewoehnlich * 1.3, 0);
    expect(weg(spieleLange(saust, laeuft(-1)))).toBeLessThan(0);
  });

  it('zum Fliegen hebt jedes Tippen die Figur höher, und Loslassen lässt sie sanft sinken', () => {
    const fliegt = wiese({ strecken: [strecke('fliegen')] });
    expect(hoechste(spieleLange(fliegt, tippt))).toBeGreaterThan(
      2 * hoechste(spieleLange(wiese({}), tippt)),
    );
    const segelt = spieleLange(fliegt, (schritt) => ({ ...RUHE, springt: schritt === 0 }), 200);
    expect(Math.min(...segelt.map(({ steigen }) => steigen))).toBeGreaterThanOrEqual(-210);
    expect(segelt.at(-1)?.y).toBe(0);
  });

  it('zum Hüpfen steht die Figur nie lange still', () => {
    const huepft = spieleLange(wiese({ strecken: [strecke('huepfen')] }), laeuft(0), 200);
    expect(huepft.filter(({ steigen }) => steigen > 700).length).toBeGreaterThan(2);
    expect(spieleLange(wiese({}), laeuft(0)).every(({ y }) => y === 0)).toBe(true);
  });

  it('im Dunkeln ändert sich an den Regeln nichts', () => {
    const dunkel = wiese({ strecken: [strecke('dunkel')] });
    expect(spieleLange(dunkel, laeuft(1))).toEqual(spieleLange(wiese({}), laeuft(1)));
  });
});

describe('Verlaufene Küken', () => {
  const kueken = [
    { id: '1', gruppe: 'nest', x: 1100, y: 0 },
    { id: '2', gruppe: 'nest', x: 1250, y: 0 },
    { id: '3', gruppe: 'fern', x: 1100, y: 0 },
    { id: '4', gruppe: 'fern', x: 8000, y: 0 },
  ];
  const level = wiese({
    kueken,
    tore: [{ gruppe: 'nest', flaeche: flaeche(1500, 1550) }],
  });

  function laufe(schritte: number) {
    let partie = neuePartie(level);
    for (let i = 0; i < schritte; i += 1) {
      partie = spiele(level, partie, { ...RUHE, laufen: 1 });
    }
    return partie;
  }

  it('öffnen ihr Gatter erst, wenn alle aus der Gruppe gefunden sind', () => {
    const unterwegs = laufe(13).zustand;
    expect([...unterwegs.kueken].sort()).toEqual(['1', '3']);
    expect(unterwegs.geschaltet.size).toBe(0);
    const danach = laufe(200);
    expect([...danach.zustand.kueken].sort()).toEqual(['1', '2', '3']);
    expect([...danach.zustand.geschaltet]).toEqual(['nest']);
    expect(danach.figur.koerper.x).toBeGreaterThan(1600);
  });
});

describe('Karten mit neuen Spielarten', () => {
  const gut = liesLevel(1);
  const teile = (neue: Partial<Level['teile']>): Level => ({
    ...gut,
    teile: { ...gut.teile, ...neue },
  });
  const gatter = [{ gruppe: 'nest', flaeche: flaeche(1, 2) }];

  it.each<[string, Partial<Level['teile']>]>([
    [
      'Die Sausestrecke 7 führt über einen Abgrund',
      { strecken: [{ ...strecke('sausen'), flaeche: flaeche(100, 9000) }] },
    ],
    [
      'Zum Küken 5 fehlt das Gatter „nest“',
      { kueken: [{ id: '5', gruppe: 'nest', x: 300, y: 0 }] },
    ],
    [
      'Das Küken 5 steht nicht auf festem Boden',
      { kueken: [{ id: '5', gruppe: 'nest', x: 300, y: 90 }], tore: gatter },
    ],
    [
      'Beim Wettlauf steht ein Tor im Weg',
      {
        wettlauf: 'pirat',
        tore: gatter,
        schalter: [{ gruppe: 'nest', x: 1, y: 0 }],
      },
    ],
  ])('meldet: %s', (fehler, neue) => {
    expect(pruefeKarte(teile(neue))).toEqual([fehler]);
  });

  it('kommen alle vor, und Nachbarn haben nie dieselbe', () => {
    const arten = NUMMERN.map((nummer) => {
      const { strecken, kueken, wettlauf } = liesLevel(nummer).teile;
      return new Set([
        ...strecken.map(({ art }) => art),
        ...(kueken.length > 0 ? ['kueken'] : []),
        ...(wettlauf === undefined ? [] : ['wettlauf']),
      ]);
    });
    expect(new Set(arten.flatMap((eine) => [...eine])).size).toBe(6);
    arten.forEach((eine, i) => {
      expect([...eine].filter((art) => arten[i + 1]?.has(art))).toEqual([]);
    });
  });
});
