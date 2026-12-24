import { FIGURENKENNUNGEN, istFigurkennung } from './figuren.ts';
import type { Figurkennung } from './figuren.ts';

export const SPIELSTANDPFAD = '/api/spielstand';
export const MAX_SPIELSTAND_BYTES = 8 * 1024;
export const STIFTE_JE_LEVEL = 100;
const STERNE_JE_LEVEL = 3;
export const LEVELZAHL = 40;
const FORMAT = 2;
/** Mit diesem Kopf sagt ein Gerät, welches Format es versteht. Ohne ihn ist es das alte. */
export const FORMATKOPF = { name: 'Spielstand-Format', wert: `${FORMAT}.${LEVELZAHL}` } as const;
/** So viele Level kennen Seiten, die noch von früher offen sind; die ersten schickten keine Zahl. */
const FRUEHERE_KOEPFE: ReadonlyMap<string | null, number> = new Map([
  [String(FORMAT), 6],
  [`${FORMAT}.10`, 10],
  [`${FORMAT}.20`, 20],
]);
/** Bis zur Weltkarte gab es nur Level 1. Solche Stände liegen noch auf Geräten und online. */
const ALTES_FORMAT = 1;
/** Eine falsch gestellte Uhr darf höchstens so weit in die Zukunft zeigen. */
const SPAETESTER_ZEITPUNKT = Date.UTC(2100, 0);
const ALLE_STERNE = 2 ** STERNE_JE_LEVEL - 1;

/** Was in einem einzelnen Level erreicht ist. */
export interface Levelstand {
  /** Meiste Buntstifte in einem Durchgang. */
  readonly stifte: number;
  /** Gefundene Goldsterne als Bits, damit sich zwei Geräte ergänzen können. */
  readonly sterne: number;
  readonly geschafft: boolean;
}

/** Alles, was gespeichert wird: keine Namen, kein Freitext, keine Gerätekennung. */
export interface Spielstand {
  readonly format: typeof FORMAT;
  readonly figuren: readonly Figurkennung[];
  /** Ein Eintrag je Level in Spielreihenfolge. */
  readonly level: readonly Levelstand[];
  /** Letzte Änderung in Millisekunden seit 1970. */
  readonly zeitpunkt: number;
}

export const LEERES_LEVEL: Levelstand = { stifte: 0, sterne: 0, geschafft: false };

/** Füllt fehlende Level auf, damit gleiche Stände immer gleich aussehen. */
const alleLevel = (eintrag: (nummer: number) => Levelstand | undefined): Levelstand[] =>
  Array.from({ length: LEVELZAHL }, (_, i) => eintrag(i + 1) ?? LEERES_LEVEL);

export const LEERER_SPIELSTAND: Spielstand = {
  format: FORMAT,
  figuren: [],
  level: alleLevel(() => undefined),
  zeitpunkt: 0,
};

/** Antwort in der Fassung, die das fragende Gerät laut seinem Kopf versteht. */
export function fuerGeraet(stand: Spielstand, kopf: string | null): object {
  if (kopf === FORMATKOPF.wert) {
    return stand;
  }
  const level = FRUEHERE_KOEPFE.get(kopf);
  return level === undefined
    ? inAltesFormat(stand)
    : { ...stand, level: stand.level.slice(0, level) };
}

/** Für Seiten, die beim Veröffentlichen von Format 2 noch offen waren. */
function inAltesFormat(stand: Spielstand): object {
  const { stifte, geschafft } = levelstand(stand, 1);
  const { figuren, zeitpunkt } = stand;
  return { format: ALTES_FORMAT, figuren, stifte, geschafft, zeitpunkt };
}

/** Stand eines Levels; die Zählung beginnt wie auf der Karte bei 1. */
export function levelstand({ level }: Spielstand, nummer: number): Levelstand {
  return level[nummer - 1] ?? LEERES_LEVEL;
}

/** Fortschritt in einem einzigen Level, bereit zum Vereinigen mit dem bisherigen Stand. */
export function nurLevel(nummer: number, neues: Partial<Levelstand>): Spielstand {
  const level = alleLevel((i) => (i === nummer ? { ...LEERES_LEVEL, ...neues } : undefined));
  return { ...LEERER_SPIELSTAND, level };
}

export function zaehleSterne(sterne: number): number {
  return Array.from({ length: STERNE_JE_LEVEL }, (_, i) => (sterne >> i) & 1).reduce(
    (summe, stern) => summe + stern,
    0,
  );
}

function istGanzzahl(wert: unknown, hoechstens: number): wert is number {
  return Number.isInteger(wert) && Number(wert) >= 0 && Number(wert) <= hoechstens;
}

function sammleFiguren(wert: unknown): Figurkennung[] | undefined {
  if (!Array.isArray(wert)) {
    return undefined;
  }
  const bekannte = wert.filter((eintrag) => istFigurkennung(eintrag));
  const vollstaendig = bekannte.length === wert.length && new Set(wert).size === wert.length;
  return vollstaendig ? bekannte : undefined;
}

type Felder = ReadonlyMap<string, unknown>;

/** Die Werte eines Objekts, wenn es keine anderen als die erwarteten Felder hat. */
function oeffne(wert: unknown, ...erwartet: string[]): Felder | undefined {
  if (typeof wert !== 'object' || wert === null) {
    return undefined;
  }
  const felder = new Map<string, unknown>(Object.entries(wert));
  return [...felder.keys()].every((feld) => erwartet.includes(feld)) ? felder : undefined;
}

function pruefeLevel(wert: unknown): Levelstand | undefined {
  const felder = oeffne(wert, 'stifte', 'sterne', 'geschafft');
  const [stifte, sterne, geschafft] = ['stifte', 'sterne', 'geschafft'].map((f) => felder?.get(f));
  const plausibel =
    istGanzzahl(stifte, STIFTE_JE_LEVEL) &&
    istGanzzahl(sterne, ALLE_STERNE) &&
    typeof geschafft === 'boolean';
  return plausibel ? { stifte, sterne, geschafft } : undefined;
}

function sammleLevel(wert: unknown): Levelstand[] | undefined {
  if (!Array.isArray(wert) || wert.length > LEVELZAHL) {
    return undefined;
  }
  const gueltige = wert.map(pruefeLevel);
  return gueltige.includes(undefined) ? undefined : alleLevel((nummer) => gueltige[nummer - 1]);
}

/** Der alte Stand kannte nur Level 1 und keine Sterne. */
function liesAltesLevel(felder: Felder): Levelstand[] | undefined {
  return sammleLevel([
    { stifte: felder.get('stifte'), sterne: 0, geschafft: felder.get('geschafft') },
  ]);
}

function liesLevel(wert: unknown): readonly [Felder | undefined, Levelstand[] | undefined] {
  const neu = oeffne(wert, 'format', 'figuren', 'level', 'zeitpunkt');
  if (neu?.get('format') === FORMAT) {
    return [neu, sammleLevel(neu.get('level'))];
  }
  const alt = oeffne(wert, 'format', 'figuren', 'stifte', 'geschafft', 'zeitpunkt');
  return alt?.get('format') === ALTES_FORMAT ? [alt, liesAltesLevel(alt)] : [undefined, undefined];
}

/** Nimmt nur genau die erwarteten Felder mit möglichen Werten an, sonst `undefined`. */
export function pruefeSpielstand(wert: unknown): Spielstand | undefined {
  const [felder, level] = liesLevel(wert);
  const figuren = sammleFiguren(felder?.get('figuren'));
  const zeitpunkt = felder?.get('zeitpunkt');
  const plausibel =
    level !== undefined && figuren !== undefined && istGanzzahl(zeitpunkt, SPAETESTER_ZEITPUNKT);
  return plausibel ? { format: FORMAT, figuren, level, zeitpunkt } : undefined;
}

export function leseSpielstand(text: string): Spielstand | undefined {
  try {
    return pruefeSpielstand(JSON.parse(text));
  } catch {
    return undefined;
  }
}

function vereinigeLevel(a: Levelstand, b: Levelstand): Levelstand {
  return {
    stifte: Math.max(a.stifte, b.stifte),
    sterne: a.sterne | b.sterne,
    geschafft: a.geschafft || b.geschafft,
  };
}

/** Ohne Verlust und beliebig wiederholbar: alles aus beiden Ständen, jeweils die höhere Bestmarke. */
export function vereinige(a: Spielstand, b: Spielstand): Spielstand {
  return {
    format: FORMAT,
    figuren: FIGURENKENNUNGEN.filter(
      (kennung) => a.figuren.includes(kennung) || b.figuren.includes(kennung),
    ),
    level: alleLevel((nummer) => vereinigeLevel(levelstand(a, nummer), levelstand(b, nummer))),
    zeitpunkt: Math.max(a.zeitpunkt, b.zeitpunkt),
  };
}

/** Gleicher Fortschritt, unabhängig von Zeitpunkt und Reihenfolge der Figuren. */
export function istGleichWeit(a: Spielstand, b: Spielstand): boolean {
  const gleich = alleLevel(() => undefined).every((_, i) => {
    const [x, y] = [levelstand(a, i + 1), levelstand(b, i + 1)];
    return x.stifte === y.stifte && x.sterne === y.sterne && x.geschafft === y.geschafft;
  });
  return (
    gleich &&
    a.figuren.length === b.figuren.length &&
    a.figuren.every((kennung) => b.figuren.includes(kennung))
  );
}
