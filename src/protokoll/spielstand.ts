import { FIGURENKENNUNGEN, istFigurkennung } from './figuren.ts';
import type { Figurkennung } from './figuren.ts';

export const SPIELSTANDPFAD = '/api/spielstand';
export const MAX_SPIELSTAND_BYTES = 8 * 1024;
export const STIFTE_JE_LEVEL = 100;
const FORMAT = 1;
/** Eine falsch gestellte Uhr darf höchstens so weit in die Zukunft zeigen. */
const SPAETESTER_ZEITPUNKT = Date.UTC(2100, 0);

/** Alles, was gespeichert wird: keine Namen, kein Freitext, keine Gerätekennung. */
export interface Spielstand {
  readonly format: typeof FORMAT;
  readonly figuren: readonly Figurkennung[];
  /** Meiste Buntstifte in einem Durchgang von Level 1. */
  readonly stifte: number;
  readonly geschafft: boolean;
  /** Letzte Änderung in Millisekunden seit 1970. */
  readonly zeitpunkt: number;
}

export const LEERER_SPIELSTAND: Spielstand = {
  format: FORMAT,
  figuren: [],
  stifte: 0,
  geschafft: false,
  zeitpunkt: 0,
};

const FELDER = Object.keys(LEERER_SPIELSTAND);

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

function hatNurBekannteFelder(wert: unknown): wert is object {
  return (
    typeof wert === 'object' &&
    wert !== null &&
    Object.keys(wert).every((feld) => FELDER.includes(feld))
  );
}

/** Nimmt nur genau die erwarteten Felder mit möglichen Werten an, sonst `undefined`. */
export function pruefeSpielstand(wert: unknown): Spielstand | undefined {
  if (!hatNurBekannteFelder(wert)) {
    return undefined;
  }
  const felder = new Map<string, unknown>(Object.entries(wert));
  const [stifte, geschafft, zeitpunkt] = ['stifte', 'geschafft', 'zeitpunkt'].map((feld) =>
    felder.get(feld),
  );
  const figuren = sammleFiguren(felder.get('figuren'));
  const plausibel =
    felder.get('format') === FORMAT &&
    figuren !== undefined &&
    istGanzzahl(stifte, STIFTE_JE_LEVEL) &&
    typeof geschafft === 'boolean' &&
    istGanzzahl(zeitpunkt, SPAETESTER_ZEITPUNKT);
  return plausibel ? { format: FORMAT, figuren, stifte, geschafft, zeitpunkt } : undefined;
}

export function leseSpielstand(text: string): Spielstand | undefined {
  try {
    return pruefeSpielstand(JSON.parse(text));
  } catch {
    return undefined;
  }
}

/** Ohne Verlust und beliebig wiederholbar: alle Figuren aus beiden Ständen, jeweils die höhere Bestmarke. */
export function vereinige(a: Spielstand, b: Spielstand): Spielstand {
  return {
    format: FORMAT,
    figuren: FIGURENKENNUNGEN.filter(
      (kennung) => a.figuren.includes(kennung) || b.figuren.includes(kennung),
    ),
    stifte: Math.max(a.stifte, b.stifte),
    geschafft: a.geschafft || b.geschafft,
    zeitpunkt: Math.max(a.zeitpunkt, b.zeitpunkt),
  };
}

/** Gleicher Fortschritt, unabhängig von Zeitpunkt und Reihenfolge der Figuren. */
export function istGleichWeit(a: Spielstand, b: Spielstand): boolean {
  return (
    a.stifte === b.stifte &&
    a.geschafft === b.geschafft &&
    a.figuren.length === b.figuren.length &&
    a.figuren.every((kennung) => b.figuren.includes(kennung))
  );
}
