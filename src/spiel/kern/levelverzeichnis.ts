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
  { nummer: 11, name: 'Im Korallenriff', welt: 'riff' },
  { nummer: 12, name: 'Das Kristallbergwerk', welt: 'bergwerk' },
  { nummer: 13, name: 'Über den Wolken', welt: 'wolken' },
  { nummer: 14, name: 'Auf dem Piratenschiff', welt: 'piraten' },
  { nummer: 15, name: 'Die Spielzeugfabrik', welt: 'fabrik' },
  { nummer: 16, name: 'Im Garten der Riesen', welt: 'garten' },
  { nummer: 17, name: 'Der Boden ist Lava', welt: 'vulkan' },
  { nummer: 18, name: 'Im Zauberwald', welt: 'zauberwald' },
  { nummer: 19, name: 'Musikland', welt: 'musikland' },
  { nummer: 20, name: 'Das große Traumfest', welt: 'traumland' },
  { nummer: 21, name: 'Auf dem Bauernhof', welt: 'hof' },
  { nummer: 22, name: 'Bei der Feuerwehr', welt: 'feuerwache' },
  { nummer: 23, name: 'Im Wilden Westen', welt: 'western' },
  { nummer: 24, name: 'Im Ritterland', welt: 'ritterland' },
  { nummer: 25, name: 'Unter der Stadt', welt: 'kanal' },
  { nummer: 26, name: 'Auf der Großbaustelle', welt: 'baustelle' },
  { nummer: 27, name: 'Im Uhrwerk', welt: 'uhrwerk' },
  { nummer: 28, name: 'Die Leuchthöhle', welt: 'leuchthoehle' },
  { nummer: 29, name: 'Am Drachenberg', welt: 'drachenberg' },
  { nummer: 30, name: 'Im Weihnachtsdorf', welt: 'weihnachten' },
  { nummer: 31, name: 'Im Malbuch', welt: 'malbuch' },
  { nummer: 32, name: 'In der Wüste', welt: 'wueste' },
  { nummer: 33, name: 'Im Kinderzimmer', welt: 'kinderzimmer' },
  { nummer: 34, name: 'In der Roboterstadt', welt: 'roboterstadt' },
  { nummer: 35, name: 'Manege frei!', welt: 'zirkus' },
  { nummer: 36, name: 'Die versunkene Stadt', welt: 'tiefsee' },
  { nummer: 37, name: 'Im Bienenstock', welt: 'bienenstock' },
  { nummer: 38, name: 'In der Monsterschule', welt: 'monsterschule' },
  { nummer: 39, name: 'In der Riesenküche', welt: 'riesenkueche' },
  { nummer: 40, name: 'Das große Kumpelfest', welt: 'kumpelfest' },
];

export function findeLevel(nummer: number): Leveleintrag | undefined {
  return LEVELVERZEICHNIS.find((eintrag) => eintrag.nummer === nummer);
}
