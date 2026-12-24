import type { Hoehenlinie, Kasten } from '../welt.ts';
import type { Bauteile, Reittier } from './teile.ts';

/** Höhe und Breite des Rückens, auf dem man steht. */
const REITTIER = { ruecken: 130, breite: 190 } as const;
const REITTEMPO = 330;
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

/** Rücken aller Reittiere als Flächen, die von oben tragen. */
export function reitlinien({ reittiere }: Bauteile, ritte: Ritte): Hoehenlinie[] {
  return reittiere.map((tier) => {
    const [x, y] = [ortDesReittiers(tier, ritte), tier.ort.y + REITTIER.ruecken];
    return [
      { x: x - REITTIER.breite / 2, y },
      { x: x + REITTIER.breite / 2, y },
    ];
  });
}

const mitteVon = ({ links, rechts }: Kasten): number => (links + rechts) / 2;

function sitztAuf(tier: Reittier, ritte: Ritte, fuesse: Kasten): boolean {
  const abstand = Math.abs(mitteVon(fuesse) - ortDesReittiers(tier, ritte));
  const hoch = fuesse.unten - tier.ort.y - REITTIER.ruecken;
  return Math.abs(hoch) < 1 && abstand < REITTIER.breite;
}

/** Tempo, mit dem ein Reittier seinen Gast nach vorne trägt; am Ende seines Wegs hält es an. */
export function reittempo({ reittiere }: Bauteile, ritte: Ritte, fuesse: Kasten): number {
  const traegt = reittiere.some(
    (tier) => sitztAuf(tier, ritte, fuesse) && (ritte.get(tier.id)?.weg ?? 0) < tier.laenge,
  );
  return traegt ? REITTEMPO : 0;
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
