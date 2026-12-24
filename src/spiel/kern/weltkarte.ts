import { levelstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';
import type { Punkt } from './welt.ts';

/** Ein Halt auf der Weltkarte. `x` und `y` zählen hier wie im Bild von links oben. */
export interface Station extends Punkt {
  readonly art: 'zuhause' | 'level';
  /** Nummer des Levels; das Zuhause hat die 0. */
  readonly nummer: number;
  /** Bögen auf dem Weg von der Station davor bis hierher. */
  readonly ueber?: readonly Punkt[];
}

export const KARTENBREITE = 18715;

/** Von links nach rechts in Spielreihenfolge. */
export const STATIONEN: readonly Station[] = [
  { art: 'zuhause', nummer: 0, x: 270, y: 700 },
  { art: 'level', nummer: 1, x: 660, y: 770, ueber: [{ x: 460, y: 790 }] },
  { art: 'level', nummer: 2, x: 1060, y: 540, ueber: [{ x: 900, y: 720 }] },
  { art: 'level', nummer: 3, x: 1510, y: 740, ueber: [{ x: 1290, y: 560 }] },
  { art: 'level', nummer: 4, x: 1960, y: 530, ueber: [{ x: 1760, y: 730 }] },
  { art: 'level', nummer: 5, x: 2400, y: 690, ueber: [{ x: 2190, y: 540 }] },
  { art: 'level', nummer: 6, x: 2830, y: 540, ueber: [{ x: 2620, y: 710 }] },
  { art: 'level', nummer: 7, x: 3290, y: 740, ueber: [{ x: 3070, y: 560 }] },
  { art: 'level', nummer: 8, x: 3740, y: 530, ueber: [{ x: 3530, y: 740 }] },
  { art: 'level', nummer: 9, x: 4190, y: 700, ueber: [{ x: 3970, y: 540 }] },
  { art: 'level', nummer: 10, x: 4640, y: 540, ueber: [{ x: 4430, y: 720 }] },
  { art: 'level', nummer: 11, x: 5170, y: 650, ueber: [{ x: 4900, y: 660 }] },
  { art: 'level', nummer: 12, x: 5720, y: 540, ueber: [{ x: 5440, y: 610 }] },
  { art: 'level', nummer: 13, x: 6145, y: 720, ueber: [{ x: 5932, y: 560 }] },
  { art: 'level', nummer: 14, x: 6570, y: 540, ueber: [{ x: 6357, y: 710 }] },
  { art: 'level', nummer: 15, x: 6995, y: 720, ueber: [{ x: 6782, y: 560 }] },
  { art: 'level', nummer: 16, x: 7420, y: 540, ueber: [{ x: 7207, y: 710 }] },
  { art: 'level', nummer: 17, x: 7845, y: 720, ueber: [{ x: 7632, y: 560 }] },
  { art: 'level', nummer: 18, x: 8270, y: 540, ueber: [{ x: 8057, y: 710 }] },
  { art: 'level', nummer: 19, x: 8695, y: 720, ueber: [{ x: 8482, y: 560 }] },
  { art: 'level', nummer: 20, x: 9120, y: 540, ueber: [{ x: 8907, y: 710 }] },
  { art: 'level', nummer: 21, x: 9680, y: 720, ueber: [{ x: 9510, y: 640 }] },
  { art: 'level', nummer: 22, x: 10105, y: 540, ueber: [{ x: 9892, y: 710 }] },
  { art: 'level', nummer: 23, x: 10530, y: 720, ueber: [{ x: 10317, y: 560 }] },
  { art: 'level', nummer: 24, x: 10955, y: 540, ueber: [{ x: 10742, y: 710 }] },
  { art: 'level', nummer: 25, x: 11380, y: 720, ueber: [{ x: 11167, y: 560 }] },
  { art: 'level', nummer: 26, x: 11805, y: 540, ueber: [{ x: 11592, y: 710 }] },
  { art: 'level', nummer: 27, x: 12230, y: 720, ueber: [{ x: 12017, y: 560 }] },
  { art: 'level', nummer: 28, x: 12655, y: 540, ueber: [{ x: 12442, y: 710 }] },
  { art: 'level', nummer: 29, x: 13080, y: 720, ueber: [{ x: 12867, y: 560 }] },
  { art: 'level', nummer: 30, x: 13505, y: 540, ueber: [{ x: 13292, y: 710 }] },
  { art: 'level', nummer: 31, x: 14490, y: 720, ueber: [{ x: 13995, y: 640 }] },
  { art: 'level', nummer: 32, x: 14915, y: 540, ueber: [{ x: 14702, y: 710 }] },
  { art: 'level', nummer: 33, x: 15340, y: 720, ueber: [{ x: 15127, y: 560 }] },
  { art: 'level', nummer: 34, x: 15765, y: 540, ueber: [{ x: 15552, y: 710 }] },
  { art: 'level', nummer: 35, x: 16190, y: 720, ueber: [{ x: 15977, y: 560 }] },
  { art: 'level', nummer: 36, x: 16615, y: 540, ueber: [{ x: 16402, y: 710 }] },
  { art: 'level', nummer: 37, x: 17040, y: 720, ueber: [{ x: 16827, y: 560 }] },
  { art: 'level', nummer: 38, x: 17465, y: 540, ueber: [{ x: 17252, y: 710 }] },
  { art: 'level', nummer: 39, x: 17890, y: 720, ueber: [{ x: 17677, y: 560 }] },
  { art: 'level', nummer: 40, x: 18315, y: 540, ueber: [{ x: 18102, y: 710 }] },
];

export function istGeschafft({ art, nummer }: Station, stand: Spielstand): boolean {
  return art === 'zuhause' || levelstand(stand, nummer).geschafft;
}

/** So viele Stationen sind von vorne an erreichbar: alle geschafften und die nächste danach. */
export function zaehleOffene(stationen: readonly Station[], stand: Spielstand): number {
  const naechste = stationen.findIndex((station) => !istGeschafft(station, stand));
  return naechste === -1 ? stationen.length : naechste + 1;
}

/**
 * Hier geht es beim Öffnen des Spiels weiter: am letzten Level, bis zu dem alles geschafft ist, sonst
 * am ersten. Weiter hinten wäre die Figur zwischen versperrten Stationen gefangen.
 */
export function findeAnfang(stationen: readonly Station[], stand: Spielstand): number {
  const naechste = stationen.findIndex((station) => !istGeschafft(station, stand));
  return Math.max(1, (naechste === -1 ? stationen.length : naechste) - 1);
}

interface Sicht {
  readonly links: number;
  readonly rechts: number;
}

interface Blattwahl {
  readonly nummern: readonly number[];
  /** Zu sehen und deshalb sofort zu malen. */
  readonly eilig: boolean;
}

/** Wie weit ein Blatt vom sichtbaren Ausschnitt entfernt liegt. */
const entferne = (nummer: number, breite: number, { links, rechts }: Sicht): number =>
  Math.max(0, nummer * breite - rechts, links - (nummer + 1) * breite);

/** Blätter, die so weit weg sind, dass ihr Speicher frei werden darf. */
export const findeFerne = (
  gemalt: Iterable<number>,
  breite: number,
  sicht: Sicht,
): readonly number[] =>
  [...gemalt].filter((nummer) => entferne(nummer, breite, sicht) > breite * 2.5);

/**
 * Welche Blätter der Landschaft jetzt zu malen sind: alle sichtbaren auf einmal, danach einzeln, was
 * höchstens eineinhalb Blätter entfernt liegt. Der Rest wartet, bis die Figur in seine Nähe kommt.
 */
export function waehleBlaetter(
  fehlend: ReadonlySet<number>,
  breite: number,
  sicht: Sicht,
): Blattwahl {
  const weg = (nummer: number) => entferne(nummer, breite, sicht);
  const kuerzester = Math.min(...[...fehlend].map(weg));
  const naechste = [...fehlend].filter((nummer) => weg(nummer) === kuerzester);
  if (kuerzester === 0) {
    return { nummern: naechste, eilig: true };
  }
  return { nummern: kuerzester < breite * 1.5 ? naechste.slice(0, 1) : [], eilig: false };
}

const TIPPWEITE = 130;

/** Nummer der Station, die ein Tipp an diesem Ort meint. */
export function findeStation(stationen: readonly Station[], { x, y }: Punkt): number | undefined {
  const weiten = stationen.map((station) => Math.hypot(station.x - x, station.y - y));
  const kleinste = Math.min(...weiten);
  return kleinste < TIPPWEITE ? weiten.indexOf(kleinste) : undefined;
}
