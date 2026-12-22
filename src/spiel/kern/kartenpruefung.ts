import { STIFTE_JE_LEVEL } from '../../protokoll/spielstand.ts';
import { ALLE_FIGUREN, figurdaten, STARTFIGUR } from './figurendaten.ts';
import type { Level } from './level.ts';
import { istFrei, standhoehe, umriss } from './welt.ts';
import type { Punkt } from './welt.ts';

const FIGUREN_JE_LEVEL = 8;
const MIN_RUECKSETZPUNKTE = 3;

function traegt(level: Level, ort: Punkt): boolean {
  return standhoehe(level.welt, umriss(ort, figurdaten(STARTFIGUR))) > -Infinity;
}

function pruefeAnzahlen({ stifte, verstecke, ruecksetzpunkte }: Level): string[] {
  const kennungen = verstecke.map(({ kennung }) => kennung);
  const alleFaehigkeiten = ALLE_FIGUREN.filter(({ faehigkeit }) => faehigkeit !== undefined);
  const regeln: [erfuellt: boolean, fehler: string][] = [
    [
      stifte.length === STIFTE_JE_LEVEL,
      `Es sind ${stifte.length} statt ${STIFTE_JE_LEVEL} Buntstifte`,
    ],
    [
      kennungen.length === FIGUREN_JE_LEVEL,
      `Es sind ${kennungen.length} statt ${FIGUREN_JE_LEVEL} Figuren`,
    ],
    [new Set(kennungen).size === kennungen.length, 'Eine Figur ist doppelt versteckt'],
    [!kennungen.includes(STARTFIGUR), 'Die Startfigur darf nicht versteckt sein'],
    [
      alleFaehigkeiten.every(({ kennung }) => kennungen.includes(kennung)),
      'Es fehlt eine Figur mit Fähigkeit',
    ],
    [
      ruecksetzpunkte.length >= MIN_RUECKSETZPUNKTE,
      `Es sind nur ${ruecksetzpunkte.length} Rücksetzpunkte`,
    ],
  ];
  return regeln.filter(([erfuellt]) => !erfuellt).map(([, fehler]) => fehler);
}

function pruefeOrte(level: Level): string[] {
  const { welt, start, ziel, ruecksetzpunkte, stifte } = level;
  const stehend = [start, ziel, ...ruecksetzpunkte];
  // Nach einem Sturz muss jede spielbare Figur an ihrem Rücksetzpunkt Platz haben
  const spielbare = ALLE_FIGUREN.filter(
    ({ kennung, faehigkeit }) => kennung === STARTFIGUR || faehigkeit !== undefined,
  );
  return [
    ...stehend
      .filter((ort) => !traegt(level, ort))
      .map(({ x }) => `Unter dem Ort bei x = ${x} fehlt der Boden`),
    ...[start, ...ruecksetzpunkte]
      .filter((ort) => !spielbare.every((figur) => istFrei(welt, umriss(ort, figur))))
      .map(({ x }) => `Bei x = ${x} ist zu wenig Platz für alle spielbaren Figuren`),
    ...stifte
      .filter((stift) => !istFrei(welt, umriss(stift, { breite: 1, hoehe: 1 })))
      .map(({ id }) => `Der Buntstift ${id} steckt in einem Hindernis`),
  ];
}

/** Alle Mängel einer Karte als Sätze. Eine leere Liste heißt: Das Level darf ins Spiel. */
export function pruefeKarte(level: Level): string[] {
  return [...pruefeAnzahlen(level), ...pruefeOrte(level)];
}
