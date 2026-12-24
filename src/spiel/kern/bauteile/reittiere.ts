import { linienhoehe, STUFE } from '../welt.ts';
import type { Hoehenlinie, Kasten } from '../welt.ts';
import type { Bauteile, Reittier } from './teile.ts';

/** Höhe und Breite der Fläche, auf der man steht. */
const RUECKEN = { breite: 190, tier: 130, lore: 66 } as const;
const REITTEMPO = { tier: 330, lore: 520 } as const;
/** So lange läuft es nach einem Sprung der Figur noch unter ihr mit. */
const WARTET_AUF_LANDUNG = 80;
/** Danach trottet es an seinen Platz zurück. */
export const KEHRT_UM = 240;

interface Ritt {
  /** Zurückgelegter Weg in Welteinheiten. */
  readonly weg: number;
  /** Schritte, seit niemand mehr darauf steht. */
  readonly leer: number;
}

/** Solange jemand aufsitzt oder gerade darüber springt, bleibt das Tier genau unter ihm. */
export const laeuftMit = ({ leer }: Ritt): boolean => leer < WARTET_AUF_LANDUNG;

/** Wie weit jedes Reittier unterwegs ist. Wer fehlt, wartet an seinem Platz. */
export type Ritte = ReadonlyMap<string, Ritt>;
export const KEINE_RITTE: Ritte = new Map();

export const ortDesReittiers = ({ id, ort }: Reittier, ritte: Ritte): number =>
  ort.x + (ritte.get(id)?.weg ?? 0);

const bauart = ({ gleis }: Reittier) => (gleis === undefined ? 'tier' : 'lore');

/** Boden oder Schiene unter dem Reittier. */
export function bodenhoehe(tier: Reittier, ritte: Ritte): number {
  return tier.gleis === undefined
    ? tier.ort.y
    : linienhoehe(tier.gleis, ortDesReittiers(tier, ritte));
}

const rueckenhoehe = (tier: Reittier, ritte: Ritte): number =>
  bodenhoehe(tier, ritte) + RUECKEN[bauart(tier)];

/** Rücken aller Reittiere als Flächen, die von oben tragen. */
export function reitlinien({ reittiere }: Bauteile, ritte: Ritte): Hoehenlinie[] {
  return reittiere.map((tier) => {
    const [x, y] = [ortDesReittiers(tier, ritte), rueckenhoehe(tier, ritte)];
    return [
      { x: x - RUECKEN.breite / 2, y },
      { x: x + RUECKEN.breite / 2, y },
    ];
  });
}

const mitteVon = ({ links, rechts }: Kasten): number => (links + rechts) / 2;

function sitztAuf(tier: Reittier, ritte: Ritte, fuesse: Kasten): boolean {
  const abstand = Math.abs(mitteVon(fuesse) - ortDesReittiers(tier, ritte));
  const hoch = Math.abs(fuesse.unten - rueckenhoehe(tier, ritte));
  if (tier.gleis === undefined) {
    return hoch < 1 && abstand < RUECKEN.breite;
  }
  // Auf schrägen Schienen hinken die Füße ein kleines Stück hinterher
  const halb = (fuesse.rechts - fuesse.links) / 2;
  return hoch < 2 * STUFE && abstand < RUECKEN.breite / 2 + halb;
}

/** Tempo, mit dem ein Reittier seinen Gast nach vorne trägt; am Ende seines Wegs hält es an. */
export function reittempo({ reittiere }: Bauteile, ritte: Ritte, fuesse: Kasten): number {
  const traeger = reittiere.find(
    (tier) => sitztAuf(tier, ritte, fuesse) && (ritte.get(tier.id)?.weg ?? 0) < tier.laenge,
  );
  return traeger === undefined ? 0 : REITTEMPO[bauart(traeger)];
}

/** Wer springt, will wieder auf dem Rücken landen: Solange läuft das Tier unter ihm mit. */
function laufeMit(tier: Reittier, ritt: Ritt, unterGast: number): Ritt {
  const { weg, leer } = ritt;
  return laeuftMit(ritt)
    ? { weg: Math.min(tier.laenge, Math.max(0, unterGast)), leer: leer + 1 }
    : { weg, leer: leer + 1 };
}

interface Gast {
  readonly flaeche: Kasten;
  readonly amBoden: boolean;
}

function reiteWeiter(tier: Reittier, ritte: Ritte, { flaeche, amBoden }: Gast): Ritt | undefined {
  const bisher = ritte.get(tier.id);
  const unterGast = mitteVon(flaeche) - tier.ort.x;
  if (amBoden && sitztAuf(tier, ritte, flaeche)) {
    return { ...laufeMit(tier, { weg: 0, leer: 0 }, unterGast), leer: 0 };
  }
  if (bisher === undefined || bisher.leer >= KEHRT_UM) {
    return undefined;
  }
  // Wer woanders steht, ist abgestiegen
  const leer = amBoden ? Math.max(bisher.leer, WARTET_AUF_LANDUNG) : bisher.leer;
  return laufeMit(tier, { ...bisher, leer }, unterGast);
}

/** Bewegt alle Reittiere einen Schritt weiter, nachdem sich die Figur bewegt hat. */
export function reite({ reittiere }: Bauteile, ritte: Ritte, figur: Gast): Ritte {
  if (reittiere.length === 0) {
    return ritte;
  }
  return new Map(
    reittiere.flatMap((tier) => {
      const ritt = reiteWeiter(tier, ritte, figur);
      return ritt === undefined ? [] : [[tier.id, ritt] as const];
    }),
  );
}
