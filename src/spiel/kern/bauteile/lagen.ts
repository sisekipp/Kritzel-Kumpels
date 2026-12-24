import { linienhoehe, STUFE } from '../welt.ts';
import type { Hoehenlinie, Kasten } from '../welt.ts';
import type { Sinkbrett, Wippe } from './neuteile.ts';
import type { Bauteile } from './teile.ts';

/**
 * Wie weit Wippen gekippt und Sinkbretter gesunken sind, je Kennung. Wippen stehen zwischen -1
 * (links unten) und 1 (rechts unten), Sinkbretter zählen Welteinheiten. Wer fehlt, ruht.
 */
export type Lagen = ReadonlyMap<string, number>;
export const RUHELAGE: Lagen = new Map();

/** Höhenunterschied je Welteinheit bei ganz gekippter Wippe. */
const NEIGUNG = 0.42;
/** Schon auf halbem Weg zum Rand kippt sie ganz. */
const HEBEL = 1.5;
/** Anteil des Wegs, den eine Wippe je Schritt zurücklegt. */
const KIPPTEMPO = 0.05;
const SINKEN = 1.7;
const STEIGEN = 2.6;
/** Darunter ist die Bewegung nicht mehr zu sehen, und das Teil gilt wieder als ruhend. */
const RUHT = 0.004;

/** Bogenmaß im Uhrzeigersinn, wie es gezeichnet wird. */
export const kippwinkel = (lage: number): number => Math.atan(lage * NEIGUNG);

export function wippenlinie({ id, drehpunkt, breite }: Wippe, lagen: Lagen): Hoehenlinie {
  const halb = breite / 2;
  const hub = (lagen.get(id) ?? 0) * NEIGUNG * halb;
  const { x, y } = drehpunkt;
  return [
    { x: x - halb, y: y + hub },
    { x: x + halb, y: y - hub },
  ];
}

export function sinklinie({ id, links, rechts, oben }: Sinkbrett, lagen: Lagen): Hoehenlinie {
  const y = oben - (lagen.get(id) ?? 0);
  return [
    { x: links, y },
    { x: rechts, y },
  ];
}

/** Oberflächen aller Teile, die unter Gewicht nachgeben. */
export const nachgiebige = ({ wippen, sinkbretter }: Bauteile, lagen: Lagen): Hoehenlinie[] => [
  ...wippen.map((wippe) => wippenlinie(wippe, lagen)),
  ...sinkbretter.map((brett) => sinklinie(brett, lagen)),
];

/** Solange sich eine Fläche bewegt, stehen die Füße bis zu einer Stufe daneben. */
function stehtAuf(linie: Hoehenlinie, fuesse: Kasten | undefined): boolean {
  if (fuesse === undefined) {
    return false;
  }
  const { links, rechts, unten } = fuesse;
  const beruehrt = rechts > (linie[0]?.x ?? Infinity) && links < (linie.at(-1)?.x ?? -Infinity);
  return beruehrt && Math.abs(unten - linienhoehe(linie, (links + rechts) / 2)) < STUFE;
}

function kippe(wippe: Wippe, lagen: Lagen, fuesse: Kasten | undefined): number {
  const lage = lagen.get(wippe.id) ?? 0;
  const { drehpunkt, breite } = wippe;
  const quer =
    fuesse !== undefined && stehtAuf(wippenlinie(wippe, lagen), fuesse)
      ? ((fuesse.links + fuesse.rechts) / 2 - drehpunkt.x) / (breite / 2)
      : 0;
  const ziel = Math.max(-1, Math.min(1, quer * HEBEL));
  return lage + (ziel - lage) * KIPPTEMPO;
}

function sinke(brett: Sinkbrett, lagen: Lagen, fuesse: Kasten | undefined): number {
  const lage = lagen.get(brett.id) ?? 0;
  return stehtAuf(sinklinie(brett, lagen), fuesse)
    ? Math.min(brett.tiefe, lage + SINKEN)
    : Math.max(0, lage - STEIGEN);
}

/** Bewegt alle nachgiebigen Teile einen Schritt weiter. `fuesse` ist der Umriss, der steht. */
export function gibNach(teile: Bauteile, lagen: Lagen, fuesse: Kasten | undefined): Lagen {
  const { wippen, sinkbretter } = teile;
  if (wippen.length + sinkbretter.length === 0) {
    return lagen;
  }
  const neue = [
    ...wippen.map((wippe) => [wippe.id, kippe(wippe, lagen, fuesse)] as const),
    ...sinkbretter.map((brett) => [brett.id, sinke(brett, lagen, fuesse)] as const),
  ];
  return new Map(neue.filter(([, lage]) => Math.abs(lage) > RUHT));
}
