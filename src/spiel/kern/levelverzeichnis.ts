import type { Spielort } from './musik/lieder.ts';

/** Welten, in denen Level spielen. Aussehen und Musik richten sich danach. */
export type Weltname = Exclude<Spielort, 'karte'>;

export interface Leveleintrag {
  readonly nummer: number;
  readonly name: string;
  readonly welt: Weltname;
}

/** Alle Level in Spielreihenfolge. */
export const LEVELVERZEICHNIS: readonly [Leveleintrag, ...Leveleintrag[]] = [
  { nummer: 1, name: 'Bastelwiese', welt: 'wiese' },
  { nummer: 2, name: 'Am Strand', welt: 'strand' },
  { nummer: 3, name: 'In der Stadt', welt: 'stadt' },
  { nummer: 4, name: 'Schnee und Eis', welt: 'winter' },
  { nummer: 5, name: 'Die Geisterburg', welt: 'burg' },
  { nummer: 6, name: 'Im Weltraum', welt: 'weltraum' },
  { nummer: 7, name: 'Im Dschungel', welt: 'dschungel' },
  { nummer: 8, name: 'Naschland', welt: 'naschland' },
  { nummer: 9, name: 'Auf dem Jahrmarkt', welt: 'jahrmarkt' },
  { nummer: 10, name: 'Dinotal', welt: 'dinotal' },
];

export function findeLevel(nummer: number): Leveleintrag | undefined {
  return LEVELVERZEICHNIS.find((eintrag) => eintrag.nummer === nummer);
}
