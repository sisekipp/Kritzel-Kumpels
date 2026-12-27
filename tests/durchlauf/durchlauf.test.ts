import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vite-plus/test';
import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { leseAufzeichnung, spuleAb } from '../../src/spiel/kern/aufzeichnung.ts';
import type { Aufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import { Durchgang } from '../../src/spiel/kern/durchgang.ts';
import { stelleAuf } from '../../src/spiel/kern/koerperzustand.ts';
import { beginneLevel } from '../../src/spiel/kern/level.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { Selbstlauf } from '../../src/spiel/kern/selbstlauf.ts';
import { setzeEin } from '../../src/spiel/kern/spielfigur.ts';
import { KOENNER } from './etappen.ts';
import { liesLevel, NUMMERN } from './karten.ts';
import { neuePartie, spiele, tausche } from './partie.ts';
import type { Partie } from './partie.ts';
import { sucheWeg } from './suche.ts';

const level = liesLevel(1);
const bekannte = (nummer: number) => (nummer === 1 ? [] : KOENNER);

function lies(name: string): Aufzeichnung {
  const ort = new URL(`../../karten/durchlauf/${name}.json`, import.meta.url);
  return leseAufzeichnung(JSON.parse(readFileSync(ort, 'utf8')));
}

function spieleAb(nummer: number, name: string): { ende: Partie; stuerze: number } {
  const ort = liesLevel(nummer);
  let [ende, stuerze] = [neuePartie(ort, bekannte(nummer)), 0];
  for (const schritt of spuleAb(lies(`level${nummer}-${name}`))) {
    if (typeof schritt === 'string') {
      ende = tausche(ort, ende, schritt);
    } else {
      ende = spiele(ort, ende, schritt);
      stuerze += ende.figur.wartet > 0 ? 1 : 0;
    }
  }
  return { ende, stuerze };
}

function erwarteAlles({ zustand }: Partie, nummer: number): void {
  const { verstecke, teile } = liesLevel(nummer);
  expect(verstecke.filter(({ kennung }) => !zustand.funde.has(kennung))).toEqual([]);
  expect(zustand.stifte.size).toBe(100);
  expect(zustand.sterne.size).toBe(3);
  expect(zustand.gestossen.size).toBe(teile.wunderkisten.length);
  expect(zustand.geschafft).toBe(true);
}

describe.each(NUMMERN)('Aufgezeichnete Durchgänge durch Level %i', (nummer) => {
  const mitTeam = liesLevel(nummer).team.length > 0;

  it(`erreicht das Ziel ${mitTeam ? 'mit dem Team' : 'allein mit der Startfigur'}`, () => {
    const name = mitTeam ? 'mit-team' : 'nur-startfigur';
    const { ende, stuerze } = spieleAb(nummer, name);
    expect(ende.zustand.geschafft).toBe(true);
    expect(
      lies(name === 'mit-team' ? `level${nummer}-${name}` : `level${nummer}-nur-startfigur`).some(
        (teil) => typeof teil === 'string',
      ),
    ).toBe(mitTeam);
    expect(stuerze).toBe(0);
  });

  it('findet in einem einzigen Durchgang alle Figuren, Buntstifte und Goldsterne', () => {
    erwarteAlles(spieleAb(nummer, 'alles-gefunden').ende, nummer);
  });

  it('gelingt auch so, wie der Messlauf ihn im Spiel abspielt', () => {
    const aufzeichnung = lies(`level${nummer}-alles-gefunden`);
    const eingaben = new Selbstlauf(aufzeichnung, (zu) => void durchgang.wechsle(zu));
    const durchgang = new Durchgang(liesLevel(nummer), { eingaben, funde: bekannte(nummer) });
    const schritte = aufzeichnung.reduce(
      (summe, abschnitt) => summe + (typeof abschnitt === 'string' ? 0 : abschnitt[0]),
      0,
    );
    for (let i = 0; i < schritte; i += 1) {
      durchgang.schreite();
    }
    const { zustand, uhr } = durchgang;
    erwarteAlles({ figur: durchgang.spieler.figur, zustand, uhr }, nummer);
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
    // Buntstifte ändern an keinem Weg etwas, kosten aber bei jedem Schritt Zeit
    stifte: [],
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
    const gefunden = sucheWeg(ort, { figur, zustand: beginneLevel(), uhr: 0 }, ziel);
    expect(gefunden !== undefined).toBe(kennung === koenner);
  });
});
