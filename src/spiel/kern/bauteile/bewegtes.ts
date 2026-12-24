import type { Hoehenlinie, Kasten, Punkt, Welt } from '../welt.ts';
import type { Bauteile, Broeselbrett, Fahrbrett, Tier } from './teile.ts';

export const TIERMASSE = { breite: 90, hoehe: 70 } as const;

/** So lange trägt ein bröselndes Brett noch, danach fehlt es, bis es wieder da ist. */
const BROESELN = 45;
const WIEDER_DA = 210;

/** Schritte seit dem ersten Betreten, je bröselndem Brett. */
export type Broesel = ReadonlyMap<string, number>;

/** Weicher Weg hin und zurück: an den Enden langsam, in der Mitte schnell. */
function unterwegs(
  { ort, weg, dauer }: Pick<Fahrbrett, 'ort' | 'weg' | 'dauer'>,
  uhr: number,
): Punkt {
  const anteil = (1 - Math.cos((uhr / dauer) * 2 * Math.PI)) / 2;
  return { x: ort.x + weg.x * anteil, y: ort.y + weg.y * anteil };
}

/** Linkes Ende der Oberkante zur Zeit `uhr`, gemessen in Zeitschritten seit Levelbeginn. */
export function ortDesFahrbretts(brett: Fahrbrett, uhr: number): Punkt {
  return unterwegs(brett, uhr);
}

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

/** Die Welt in diesem Augenblick, mit allem, was fährt, bröselt oder nur durch Zauber da ist. */
export function weltImAugenblick(
  welt: Welt,
  teile: Bauteile,
  { uhr, broesel, zaubert }: { uhr: number; broesel: Broesel; zaubert: boolean },
): Welt {
  const linien = [
    ...teile.trampoline.map(({ flaeche }) => linie(flaeche.links, flaeche.rechts, flaeche.oben)),
    ...teile.fahrbretter.map((brett) => fahrlinie(brett, uhr)),
    ...teile.broeselbretter
      .filter(({ id }) => traegtNoch(broesel, id))
      .map(({ links, rechts, oben }) => linie(links, rechts, oben)),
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
