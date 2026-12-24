import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { ueberschneiden } from '../../src/spiel/kern/welt.ts';
import type { Kasten, Punkt } from '../../src/spiel/kern/welt.ts';
import type { Partie } from './partie.ts';
import type { Ziel } from './suche.ts';

export interface Etappe extends Ziel {
  readonly mit: Figurkennung;
}

type Stelle = Kasten & { readonly mit: Figurkennung };

/** Stellen, an denen nur eine Fähigkeit weiterhilft, je Level. */
const STELLEN: Readonly<Record<number, readonly Stelle[]>> = {
  1: [
    { mit: 'pupsmann', links: 4150, rechts: 4640, unten: 300, oben: 720 },
    { mit: 'muellmann', links: 6860, rechts: 7700, unten: 0, oben: 230 },
    { mit: 'superhund', links: 10_650, rechts: 11_300, unten: 300, oben: 872 },
  ],
  3: [{ mit: 'muellmann', links: 8080, rechts: 8700, unten: 0, oben: 230 }],
  5: [{ mit: 'pupsmann', links: 8180, rechts: 8420, unten: 390, oben: 700 }],
};

/** Ab Level 2 dürfen die Figuren mit Fähigkeit als gefunden gelten. */
export const KOENNER: readonly Figurkennung[] = ['pupsmann', 'superhund', 'muellmann'];
/** Der dritte Goldstern liegt in jedem Level dort, wo nur der Zauber hinführt. */
const ZAUBERZIEL = '3';

function zustaendig(nummer: number, { x, y }: Punkt): Figurkennung {
  const punkt = { links: x, rechts: x + 1, unten: y, oben: y + 1 };
  return STELLEN[nummer]?.find((stelle) => ueberschneiden(stelle, punkt))?.mit ?? STARTFIGUR;
}

/** Orte in der Luft werden von unten erreicht. */
const darunter = ({ x, y }: Punkt, tiefe = 100): Punkt => ({ x, y: Math.max(0, y - tiefe) });

type Plan = readonly (readonly Etappe[])[];

function schalter({ teile }: Level): Plan {
  return teile.schalter.map((ort) => [
    {
      x: ort.x,
      y: ort.y,
      mit: STARTFIGUR,
      erreicht: ({ zustand }: Partie) => zustand.geschaltet.has(ort.gruppe),
    },
  ]);
}

function sterne(nummer: number, { teile }: Level): Plan {
  return teile.sterne.map((ort) => {
    const stern: Etappe = {
      ...darunter(ort, 180),
      mit: zustaendig(nummer, ort),
      erreicht: ({ zustand }) => zustand.sterne.has(ort.id),
    };
    const zauber = teile.zaubersterne.map((zauberstern) => ({
      ...darunter(zauberstern),
      mit: STARTFIGUR,
      erreicht: ({ figur }: Partie) => figur.zauber > 0,
    }));
    return ort.id === ZAUBERZIEL ? [...zauber, stern] : [stern];
  });
}

function funde(nummer: number, { stifte, verstecke, teile }: Level): Plan {
  return [
    ...stifte.map((ort) => ({
      ...darunter(ort),
      mit: zustaendig(nummer, ort),
      erreicht: ({ zustand }: Partie) => zustand.stifte.has(ort.id),
    })),
    ...verstecke.map(({ kennung, x, y }) => ({
      x,
      y,
      mit: zustaendig(nummer, { x, y }),
      erreicht: ({ zustand }: Partie) => zustand.funde.has(kennung),
    })),
    ...teile.wunderkisten.map(({ id, flaeche }) => ({
      x: (flaeche.links + flaeche.rechts) / 2,
      y: flaeche.unten - 200,
      mit: STARTFIGUR,
      erreicht: ({ zustand }: Partie) => zustand.gestossen.has(id),
    })),
  ].map((etappe) => [etappe]);
}

/** Von links nach rechts, an derselben Stelle zuerst, was unten liegt. */
function ordne(plan: Plan): Etappe[] {
  const ort = (etappen: readonly Etappe[]) => etappen[0] ?? { x: 0, y: 0 };
  const spalte = (etappen: readonly Etappe[]) => Math.floor(ort(etappen).x / 250);
  return plan
    .toSorted((a, b) => spalte(a) - spalte(b) || ort(a).y - ort(b).y || ort(a).x - ort(b).x)
    .flat();
}

/** Auf dem Tunneldach und im Tunnel liegen Stifte übereinander: erst unten fertig werden. */
function zuerstDurchDenTunnel(nummer: number, etappen: readonly Etappe[]): Etappe[] {
  const links = STELLEN[nummer]?.find(({ mit }) => mit === 'muellmann')?.links ?? 0;
  const imTunnel = ({ mit }: Etappe) => mit === 'muellmann';
  return [
    ...etappen.filter((etappe) => etappe.x < links && !imTunnel(etappe)),
    ...etappen.filter(imTunnel),
    ...etappen.filter((etappe) => etappe.x >= links && !imTunnel(etappe)),
  ];
}

const zumZiel = ({ ziel }: Level): Etappe => ({
  ...ziel,
  mit: STARTFIGUR,
  erreicht: ({ zustand }) => zustand.geschafft,
});

/** Der kürzeste Weg: nur Schalter und Rücksetzpunkte, immer mit der Startfigur. */
export function nurDurch(level: Level): Etappe[] {
  const halte: Plan = level.ruecksetzpunkte.map(({ id, x, y }) => [
    { x, y, mit: STARTFIGUR, erreicht: ({ figur }: Partie) => figur.erreichte.has(id) },
  ]);
  return [...ordne([...halte, ...schalter(level)]), zumZiel(level)];
}

/** Alles, was es im Level zu holen gibt. */
export function allesFinden(nummer: number, level: Level): Etappe[] {
  const plan = ordne([...funde(nummer, level), ...sterne(nummer, level), ...schalter(level)]);
  return [...zuerstDurchDenTunnel(nummer, plan), zumZiel(level)];
}
