import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { leseAufzeichnung, spuleAb } from '../../src/spiel/kern/aufzeichnung.ts';
import type { Aufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import { Durchgang } from '../../src/spiel/kern/durchgang.ts';
import { stelleAuf } from '../../src/spiel/kern/koerper.ts';
import { beginneLevel } from '../../src/spiel/kern/level.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { Selbstlauf } from '../../src/spiel/kern/selbstlauf.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { level1 } from './level1.ts';
import { neuePartie, spiele, tausche } from './partie.ts';
import type { Partie } from './partie.ts';
import { sucheWeg } from './suche.ts';

const level = level1();

function lies(name: string): Aufzeichnung {
  const ort = new URL(`../../karten/durchlauf/${name}.json`, import.meta.url);
  return leseAufzeichnung(JSON.parse(readFileSync(ort, 'utf8')));
}

function spieleAb(name: string): { ende: Partie; stuerze: number; sekunden: number } {
  let [ende, stuerze, schritte] = [neuePartie(level), 0, 0];
  for (const schritt of spuleAb(lies(name))) {
    if (typeof schritt === 'string') {
      ende = tausche(level, ende, schritt);
    } else {
      ende = spiele(level, ende, schritt);
      stuerze += ende.figur.wartet > 0 ? 1 : 0;
      schritte += 1;
    }
  }
  return { ende, stuerze, sekunden: schritte / 60 };
}

describe('Aufgezeichnete Durchgänge durch Level 1', () => {
  it('erreicht das Ziel allein mit der Startfigur', () => {
    const { ende, stuerze } = spieleAb('nur-startfigur');
    expect(ende.zustand.geschafft).toBe(true);
    expect(ende.figur.koerper.kennung).toBe('original1');
    expect(stuerze).toBe(0);
  });

  it('findet in einem einzigen Durchgang alle acht Figuren und alle Buntstifte', () => {
    const { ende } = spieleAb('alles-gefunden');
    expect(ende.zustand.funde.size).toBe(8);
    expect(ende.zustand.stifte.size).toBe(100);
    expect(ende.zustand.geschafft).toBe(true);
  });

  it('gelingt auch so, wie der Messlauf ihn im Spiel abspielt', () => {
    const aufzeichnung = lies('alles-gefunden');
    const eingaben = new Selbstlauf(aufzeichnung, (zu) => void durchgang.wechsle(zu));
    const durchgang = new Durchgang(level, { eingaben, funde: [] });
    const schritte = aufzeichnung.reduce(
      (summe, abschnitt) => summe + (typeof abschnitt === 'string' ? 0 : abschnitt[0]),
      0,
    );
    for (let i = 0; i < schritte; i += 1) {
      durchgang.schreite();
    }
    expect(durchgang.zustand.funde.size).toBe(8);
    expect(durchgang.zustand.stifte.size).toBe(100);
    expect(durchgang.zustand.geschafft).toBe(true);
  });
});

interface Stelle {
  readonly von: number;
  readonly bis: number;
  readonly start: number;
  readonly decke: number;
}

/** Schneidet eine Stelle aus dem Level heraus, damit die Suche sie vollständig absuchen kann. */
function ausschnitt({ von, bis, decke }: Stelle): Level {
  const wand = { unten: -150, oben: decke };
  return {
    ...level,
    ruecksetzpunkte: [],
    welt: {
      ...level.welt,
      decke,
      kaesten: [
        ...level.welt.kaesten,
        { ...wand, links: von - 50, rechts: von },
        { ...wand, links: bis, rechts: bis + 50 },
      ],
    },
  };
}

const FIGUREN: readonly Figurkennung[] = ['original1', 'pupsmann', 'superhund', 'muellmann'];

describe.each<[Figurkennung, Figurkennung, Stelle]>([
  ['pupsmann', 'hotdoghund', { von: 3950, bis: 4760, start: 4040, decke: 872 }],
  ['muellmann', 'roboter', { von: 6700, bis: 7820, start: 6780, decke: 520 }],
  ['superhund', 'schlafwandler', { von: 10_170, bis: 11_390, start: 10_250, decke: 872 }],
])('Nur %s kommt zu: %s', (koenner, belohnung, stelle) => {
  const ort = ausschnitt(stelle);
  const versteck = level.verstecke.find(({ kennung }) => kennung === belohnung);
  const ziel = {
    x: versteck?.x ?? 0,
    y: versteck?.y ?? 0,
    erreicht: ({ zustand }: Partie) => zustand.funde.has(belohnung),
  };

  // Je Figur ein eigener Test, denn jede Suche dauert Sekunden
  it.each(FIGUREN)('geprüft mit %s', (kennung) => {
    const figur = setzeEin(stelleAuf(kennung, { x: stelle.start, y: 0 }));
    const gefunden = sucheWeg(ort, { figur, zustand: beginneLevel() }, ziel);
    expect(gefunden !== undefined).toBe(kennung === koenner);
  });
});
