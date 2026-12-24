import type { Hoehenlinie, Kasten, Punkt, Welt } from '../welt.ts';
import { ortDesFahrbretts, unterwegs } from './bahnen.ts';
import { tastenlinien } from './klangtasten.ts';
import { nachgiebige } from './lagen.ts';
import type { Lagen } from './lagen.ts';
import { reitlinien } from './reittiere.ts';
import type { Ritte } from './reittiere.ts';
import { taktlinien } from './taktbretter.ts';
import type { Bauteile, Broeselbrett, Fahrbrett, Tier } from './teile.ts';

export const TIERMASSE = { breite: 90, hoehe: 70 } as const;

/** So lange trägt ein bröselndes Brett noch, danach fehlt es, bis es wieder da ist. */
const BROESELN = 45;
const WIEDER_DA = 210;

/** Schritte seit dem ersten Betreten, je bröselndem Brett. */
export type Broesel = ReadonlyMap<string, number>;

/** Wo ein Tier steht und wohin es gerade schaut. */
export function ortDesTiers(tier: Tier, uhr: number): Punkt & { readonly blick: -1 | 1 } {
  const hin = Math.sin((uhr / tier.dauer) * 2 * Math.PI) * tier.weg.x;
  return { ...unterwegs(tier, uhr), blick: hin < 0 ? -1 : 1 };
}

const linie = (links: number, rechts: number, oben: number): Hoehenlinie => [
  { x: links, y: oben },
  { x: rechts, y: oben },
];

function fahrlinie(brett: Fahrbrett, uhr: number): Hoehenlinie {
  const { x, y } = ortDesFahrbretts(brett, uhr);
  return linie(x, x + brett.breite, y);
}

function traegtNoch(broesel: Broesel, id: string): boolean {
  return (broesel.get(id) ?? 0) < BROESELN;
}

function stehtAuf({ links, rechts, unten }: Kasten, brett: Omit<Broeselbrett, 'id'>): boolean {
  return Math.abs(unten - brett.oben) < 1 && links < brett.rechts && rechts > brett.links;
}

/** Zählt angetretene Bretter weiter. `fuesse` ist der Umriss einer stehenden Figur. */
export function zaehleBroesel(
  bretter: readonly Broeselbrett[],
  broesel: Broesel,
  fuesse: Kasten | undefined,
): Broesel {
  const betreten = bretter.filter((brett) => fuesse !== undefined && stehtAuf(fuesse, brett));
  if (betreten.length === 0 && broesel.size === 0) {
    return broesel;
  }
  const weiter = [...broesel].map(([id, seit]) => [id, seit + 1] as const);
  return new Map([
    ...betreten.map(({ id }) => [id, 1] as const),
    ...weiter.filter(([, seit]) => seit < WIEDER_DA),
  ]);
}

/** Wovon abhängt, was gerade wo trägt. */
export interface Augenblick {
  readonly uhr: number;
  readonly broesel: Broesel;
  readonly ritte: Ritte;
  readonly lagen: Lagen;
  readonly zaubert: boolean;
}

/** Die Welt in diesem Augenblick, mit allem, was fährt, bröselt oder nur durch Zauber da ist. */
export function weltImAugenblick(
  welt: Welt,
  teile: Bauteile,
  { uhr, broesel, ritte, lagen, zaubert }: Augenblick,
): Welt {
  const linien = [
    ...teile.trampoline.map(({ flaeche }) => linie(flaeche.links, flaeche.rechts, flaeche.oben)),
    ...teile.fahrbretter.map((brett) => fahrlinie(brett, uhr)),
    ...teile.broeselbretter
      .filter(({ id }) => traegtNoch(broesel, id))
      .map(({ links, rechts, oben }) => linie(links, rechts, oben)),
    ...reitlinien(teile, ritte),
    ...nachgiebige(teile, lagen),
    ...tastenlinien(teile),
    ...taktlinien(teile.taktbretter, uhr),
    ...(zaubert ? teile.zauberbretter : []),
  ];
  return linien.length === 0 ? welt : { ...welt, linien: [...welt.linien, ...linien] };
}

/** Wie weit das Brett unter den Füßen seit dem letzten Schritt gefahren ist. */
export function fahrtUnter(teile: Bauteile, fuesse: Kasten, uhr: number): Punkt {
  for (const brett of teile.fahrbretter) {
    const vorher = ortDesFahrbretts(brett, uhr - 1);
    const flaeche = { links: vorher.x, rechts: vorher.x + brett.breite, oben: vorher.y };
    if (stehtAuf(fuesse, flaeche)) {
      const jetzt = ortDesFahrbretts(brett, uhr);
      return { x: jetzt.x - vorher.x, y: jetzt.y - vorher.y };
    }
  }
  return { x: 0, y: 0 };
}
