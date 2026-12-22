import { writeFileSync } from 'node:fs';
import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import type { Aufzeichnung } from '../../src/spiel/kern/aufzeichnung.ts';
import { STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { ueberschneiden } from '../../src/spiel/kern/welt.ts';
import type { Kasten } from '../../src/spiel/kern/welt.ts';
import { level1 } from './level1.ts';
import { neuePartie, tausche } from './partie.ts';
import type { Partie } from './partie.ts';
import { sucheWeg } from './suche.ts';
import type { Ziel } from './suche.ts';

interface Etappe extends Ziel {
  readonly mit: Figurkennung;
}

/** Die drei Stellen, an denen nur eine Fähigkeit weiterhilft. */
const STELLEN: readonly (Kasten & { readonly mit: Figurkennung })[] = [
  { mit: 'pupsmann', links: 4150, rechts: 4640, unten: 300, oben: 720 },
  { mit: 'muellmann', links: 6860, rechts: 7700, unten: 0, oben: 230 },
  { mit: 'superhund', links: 10_650, rechts: 11_300, unten: 300, oben: 872 },
];

function zustaendig(x: number, y: number): Figurkennung {
  const punkt = { links: x, rechts: x + 1, unten: y, oben: y + 1 };
  return STELLEN.find((stelle) => ueberschneiden(stelle, punkt))?.mit ?? STARTFIGUR;
}

function etappen({ stifte, verstecke, ziel }: Level): Etappe[] {
  const orte: Etappe[] = [
    ...stifte.map(({ id, x, y }) => ({
      x,
      y: Math.max(0, y - 100),
      mit: zustaendig(x, y),
      erreicht: ({ zustand }: Partie) => zustand.stifte.has(id),
    })),
    ...verstecke.map(({ kennung, x, y }) => ({
      x,
      y,
      mit: zustaendig(x, y),
      erreicht: ({ zustand }: Partie) => zustand.funde.has(kennung),
    })),
  ];
  const nachOrt = orte.sort(
    (a, b) => Math.floor(a.x / 250) - Math.floor(b.x / 250) || a.y - b.y || a.x - b.x,
  );
  // Auf dem Tunneldach und im Tunnel liegen Stifte übereinander: erst unten fertig werden
  const imTunnel = nachOrt.filter(({ mit }) => mit === 'muellmann');
  const vorher = nachOrt.filter(({ x, mit }) => x < 6860 && mit !== 'muellmann');
  const nachher = nachOrt.filter(({ x, mit }) => x >= 6860 && mit !== 'muellmann');
  return [
    ...vorher,
    ...imTunnel,
    ...nachher,
    { ...ziel, mit: STARTFIGUR, erreicht: ({ zustand }) => zustand.geschafft },
  ];
}

function zeichneAuf(level: Level, plan: readonly Etappe[]): Aufzeichnung {
  const aufzeichnung: Aufzeichnung[number][] = [];
  let partie = neuePartie(level);
  for (const etappe of plan) {
    if (partie.figur.koerper.kennung !== etappe.mit && !etappe.erreicht(partie)) {
      partie = tausche(level, partie, etappe.mit);
      aufzeichnung.push(etappe.mit);
    }
    const ergebnis = sucheWeg(level, partie, etappe);
    if (ergebnis === undefined) {
      throw new Error(`Kein Weg zu x = ${etappe.x}, y = ${etappe.y} mit ${etappe.mit}`);
    }
    partie = ergebnis.partie;
    aufzeichnung.push(...ergebnis.weg);
  }
  return aufzeichnung;
}

const level = level1();
const alle = etappen(level);
for (const [name, plan] of [
  ['nur-startfigur', alle.slice(-1)],
  ['alles-gefunden', alle],
] as const) {
  const ziel = new URL(`../../karten/durchlauf/${name}.json`, import.meta.url);
  writeFileSync(ziel, `${JSON.stringify(zeichneAuf(level, plan))}\n`);
}
