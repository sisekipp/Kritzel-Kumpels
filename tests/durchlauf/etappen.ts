import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import { STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';
import type { Level } from '../../src/spiel/kern/level.ts';
import { hindernisseAn } from '../../src/spiel/kern/team.ts';
import type { Kumpelstelle } from '../../src/spiel/kern/team.ts';
import { ueberschneiden } from '../../src/spiel/kern/welt.ts';
import type { Kasten, Punkt } from '../../src/spiel/kern/welt.ts';
import { buendleAmSeil } from './seilfahrt.ts';
import type { Partie } from './partie.ts';
import type { Ziel } from './suche.ts';

export interface Etappe extends Ziel {
  readonly mit: Figurkennung;
}

interface Stelle {
  readonly flaeche: Kasten;
  readonly mit: Figurkennung;
}

/** Stellen, an denen nur eine Fähigkeit weiterhilft, je Level. */
const STELLEN: Readonly<Record<number, readonly Stelle[]>> = {
  1: [
    { mit: 'pupsmann', flaeche: { links: 4150, rechts: 4640, unten: 300, oben: 720 } },
    { mit: 'muellmann', flaeche: { links: 6860, rechts: 7700, unten: 0, oben: 230 } },
    { mit: 'superhund', flaeche: { links: 10_650, rechts: 11_300, unten: 300, oben: 872 } },
  ],
  3: [{ mit: 'muellmann', flaeche: { links: 8080, rechts: 8700, unten: 0, oben: 230 } }],
  5: [{ mit: 'pupsmann', flaeche: { links: 8180, rechts: 8420, unten: 390, oben: 700 } }],
};

/** Ab Level 2 dürfen die Figuren mit Fähigkeit als gefunden gelten. */
export const KOENNER: readonly Figurkennung[] = ['pupsmann', 'superhund', 'muellmann'];
/** Der dritte Goldstern liegt in jedem Level dort, wo nur der Zauber hinführt. */
const ZAUBERZIEL = '3';

/** Hier muss die Figur selbst hindurch, statt nur etwas aus dem Weg zu schaffen. */
const wegeNur = (level: Level): Kumpelstelle[] =>
  level.kumpelstellen.filter((stelle) => hindernisseAn(stelle, level).length === 0);

const stellenIn = (nummer: number, level: Level): readonly Stelle[] => [
  ...(STELLEN[nummer] ?? []),
  ...wegeNur(level).map((stelle): Stelle => ({ flaeche: stelle.flaeche, mit: stelle.kennung })),
];

/** Was das Team unterwegs zu erledigen hat. */
function teamarbeit(level: Level): Plan {
  const wege = wegeNur(level).map(({ kennung, flaeche }): readonly Etappe[] => [
    {
      x: flaeche.rechts,
      y: Math.max(0, flaeche.unten),
      mit: kennung,
      erreicht: ({ figur: { koerper } }) => koerper.x > flaeche.rechts - 40,
    },
  ]);
  const arbeiten = level.kumpelstellen.flatMap((stelle) =>
    hindernisseAn(stelle, level).map(({ id, flaeche }): readonly Etappe[] => [
      {
        x: flaeche.links - 60,
        y: Math.max(0, flaeche.unten),
        mit: stelle.kennung,
        erreicht: ({ zustand }) => zustand.geraeumt.has(id),
      },
    ]),
  );
  return [...wege, ...arbeiten];
}

/** Wer hier zuständig ist und wo es danach wieder Boden gibt. */
function zustaendig(
  nummer: number,
  level: Level,
  { x, y }: Punkt,
): Pick<Etappe, 'mit' | 'landung'> {
  const punkt = { links: x, rechts: x + 1, unten: y, oben: y + 1 };
  const stelle = stellenIn(nummer, level).find((eine) => ueberschneiden(eine.flaeche, punkt));
  if (stelle === undefined) {
    return { mit: STARTFIGUR };
  }
  const { links, rechts, unten } = stelle.flaeche;
  const rand = (ort: number) => ({ x: ort, y: Math.max(0, unten) });
  return { mit: stelle.mit, landung: [rand(links), rand(rechts)] };
}

/** Orte in der Luft werden von unten erreicht. */
const darunter = ({ x, y }: Punkt, tiefe = 100): Punkt => ({ x, y: Math.max(0, y - tiefe) });

/** Eine Etappe am angegebenen Ort. */
const bei = ({ x, y }: Punkt, rest: Omit<Etappe, 'x' | 'y'>): Etappe => ({ x, y, ...rest });

type Plan = readonly (readonly Etappe[])[];

const kueken = ({ teile }: Level): Plan =>
  teile.kueken.map((ort) => [
    bei(ort, { mit: STARTFIGUR, erreicht: ({ zustand }) => zustand.kueken.has(ort.id) }),
  ]);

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

function sterne(nummer: number, level: Level): Plan {
  const { teile } = level;
  const zauber = teile.zaubersterne.map((ort) =>
    bei(darunter(ort), { mit: STARTFIGUR, erreicht: ({ figur }) => figur.zauber > 0 }),
  );
  return teile.sterne.map((ort) => {
    const stern = bei(darunter(ort, 180), {
      ...zustaendig(nummer, level, ort),
      erreicht: ({ zustand }) => zustand.sterne.has(ort.id),
    });
    return ort.id === ZAUBERZIEL ? zauber.concat(stern) : [stern];
  });
}

function funde(nummer: number, level: Level): Plan {
  const { verstecke, teile } = level;
  return [
    ...buendleAmSeil(level).map((bund) =>
      bei(darunter(bund.at(-1) ?? level.ziel), {
        ...zustaendig(nummer, level, bund[0] ?? level.ziel),
        erreicht: ({ zustand }) => bund.every(({ id }) => zustand.stifte.has(id)),
      }),
    ),
    ...verstecke.map((versteck) =>
      bei(versteck, {
        ...zustaendig(nummer, level, versteck),
        erreicht: ({ zustand }) => zustand.funde.has(versteck.kennung),
      }),
    ),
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
  const links = STELLEN[nummer]?.find(({ mit }) => mit === 'muellmann')?.flaeche.links;
  if (links === undefined) {
    return [...etappen];
  }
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

/** Der kürzeste Weg, mit der Startfigur allein, wo das Level kein Team mitbringt. */
export function nurDurch(level: Level): Etappe[] {
  const halte: Plan = level.ruecksetzpunkte.map(({ id, x, y }) => [
    { x, y, mit: STARTFIGUR, erreicht: ({ figur }: Partie) => figur.erreichte.has(id) },
  ]);
  return [
    ...ordne([...halte, ...schalter(level), ...kueken(level), ...teamarbeit(level)]),
    zumZiel(level),
  ];
}

/** Alles, was es im Level zu holen gibt. */
export function allesFinden(nummer: number, level: Level): Etappe[] {
  const plan = ordne([
    ...funde(nummer, level),
    ...sterne(nummer, level),
    ...schalter(level),
    ...kueken(level),
    ...teamarbeit(level),
  ]);
  return [...zuerstDurchDenTunnel(nummer, plan), zumZiel(level)];
}
