import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Bauteile } from './bauteile/teile.ts';
import type { Hindernis } from './faehigkeiten/hindernisse.ts';
import type { Kumpelstelle } from './team.ts';
import type { Kasten, Punkt, Welt } from './welt.ts';

interface Fundort extends Punkt {
  readonly id: string;
}

interface Versteck extends Punkt {
  readonly kennung: Figurkennung;
}

interface Deko extends Punkt {
  readonly bild: string;
}

/** Ein geprüftes Level. Alle Kennungen kommen aus der Karte und bleiben zwischen Durchgängen gleich. */
export interface Level {
  readonly welt: Welt;
  readonly boden: readonly Kasten[];
  readonly kisten: readonly Kasten[];
  readonly hindernisse: readonly Hindernis[];
  /** Figuren, die dieses Level mitbringt. Leer heißt: Es gelten die gefundenen. */
  readonly team: readonly Figurkennung[];
  readonly kumpelstellen: readonly Kumpelstelle[];
  readonly gefahren: readonly Kasten[];
  readonly stifte: readonly Fundort[];
  readonly verstecke: readonly Versteck[];
  readonly ruecksetzpunkte: readonly Fundort[];
  readonly deko: readonly Deko[];
  /** Kullert zum Spaß herum und zählt für keine Regel. */
  readonly spielzeug: readonly Deko[];
  readonly teile: Bauteile;
  readonly start: Punkt;
  readonly ziel: Punkt;
}

/** Ereignisse mit Kennung, die der Zustand je Art in einer eigenen Menge sammelt. */
const FAECHER = {
  stift: 'stifte',
  geraeumt: 'geraeumt',
  stern: 'sterne',
  gestossen: 'gestossen',
  geschaltet: 'geschaltet',
  gehuepft: 'gehuepft',
  kueken: 'kueken',
} as const;

type Sammelart = keyof typeof FAECHER;

export type Ereignis =
  | { readonly art: Sammelart; readonly id: string }
  | { readonly art: 'fund'; readonly id: Figurkennung }
  | { readonly art: 'ziel' };

/** Gemeinsamer Zustand des Levels. Wer welche Figur steuert, steht hier absichtlich nicht. */
export interface Levelzustand extends Readonly<
  Record<(typeof FAECHER)[Sammelart], ReadonlySet<string>>
> {
  readonly funde: ReadonlySet<Figurkennung>;
  readonly geschafft: boolean;
}

export function beginneLevel(bekannteFiguren: readonly Figurkennung[] = []): Levelzustand {
  return {
    stifte: new Set(),
    funde: new Set(bekannteFiguren),
    geraeumt: new Set(),
    sterne: new Set(),
    gestossen: new Set(),
    geschaltet: new Set(),
    gehuepft: new Set(),
    kueken: new Set(),
    geschafft: false,
  };
}

/** Doppelt gemeldete Ereignisse ändern nichts; dann kommt derselbe Zustand zurück. */
export function wendeAn(zustand: Levelzustand, ereignis: Ereignis): Levelzustand {
  switch (ereignis.art) {
    case 'ziel':
      return zustand.geschafft ? zustand : { ...zustand, geschafft: true };
    case 'fund':
      return zustand.funde.has(ereignis.id)
        ? zustand
        : { ...zustand, funde: new Set([...zustand.funde, ereignis.id]) };
    default: {
      const fach = FAECHER[ereignis.art];
      const bisher = zustand[fach];
      return bisher.has(ereignis.id)
        ? zustand
        : { ...zustand, [fach]: new Set([...bisher, ereignis.id]) };
    }
  }
}

/** So viele Buntstifte gibt es im Level, auch die in den Wunderkisten. */
export function zaehleStifte({ stifte, teile }: Level): number {
  return teile.wunderkisten.reduce((summe, kiste) => summe + kiste.stifte.length, stifte.length);
}

/** Die Welt samt allem, was noch im Weg ist, und den schon gebauten Brücken. */
export function begehbareWelt(
  { welt, hindernisse, teile }: Level,
  { geraeumt, geschaltet }: Levelzustand,
): Welt {
  const imWeg = [
    ...hindernisse.filter(({ id, art }) => art !== 'bauplatz' && !geraeumt.has(id)),
    ...teile.tore.filter(({ gruppe }) => !geschaltet.has(gruppe)),
  ].map(({ flaeche }) => flaeche);
  const bruecken = hindernisse
    .filter(({ id, art }) => art === 'bauplatz' && geraeumt.has(id))
    .map(({ flaeche: { links, rechts, oben } }) => [
      { x: links, y: oben },
      { x: rechts, y: oben },
    ]);
  return imWeg.length + bruecken.length === 0
    ? welt
    : { ...welt, kaesten: [...welt.kaesten, ...imWeg], linien: [...welt.linien, ...bruecken] };
}
