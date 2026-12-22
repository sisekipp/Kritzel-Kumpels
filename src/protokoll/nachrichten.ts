import { MAX_NACHRICHT_ZEICHEN, WELT_GRENZE } from './grenzen.ts';

export type Blick = -1 | 1;

export interface Figurzustand {
  readonly x: number;
  readonly y: number;
  readonly blick: Blick;
}

interface Zustandsnachricht extends Figurzustand {
  readonly art: 'zustand';
}

/** Kommt unverändert vom Raum zurück und misst so die Umlaufzeit. */
interface Echonachricht {
  readonly art: 'echo';
  readonly gesendet: number;
}

interface Abschiedsnachricht {
  readonly art: 'abschied';
}

export type Nachricht = Zustandsnachricht | Echonachricht | Abschiedsnachricht;

type Felder = Readonly<Record<string, unknown>>;

function istFelder(wert: unknown): wert is Felder {
  return typeof wert === 'object' && wert !== null;
}

function istOrt(wert: unknown): wert is number {
  return typeof wert === 'number' && Math.abs(wert) <= WELT_GRENZE;
}

function istBlick(wert: unknown): wert is Blick {
  return wert === 1 || wert === -1;
}

function leseZustand({ x, y, blick }: Felder): Zustandsnachricht | undefined {
  return istOrt(x) && istOrt(y) && istBlick(blick) ? { art: 'zustand', x, y, blick } : undefined;
}

function leseEcho({ gesendet }: Felder): Echonachricht | undefined {
  return typeof gesendet === 'number' ? { art: 'echo', gesendet } : undefined;
}

function leseFelder(felder: Felder): Nachricht | undefined {
  switch (felder['art']) {
    case 'zustand':
      return leseZustand(felder);
    case 'echo':
      return leseEcho(felder);
    case 'abschied':
      return { art: 'abschied' };
    default:
      return undefined;
  }
}

/** Prüft Text aus dem Netz. Unbekanntes, Übergroßes und Kaputtes ergibt `undefined`. */
export function leseNachricht(text: string): Nachricht | undefined {
  if (text.length > MAX_NACHRICHT_ZEICHEN) {
    return undefined;
  }
  try {
    const wert: unknown = JSON.parse(text);
    return istFelder(wert) ? leseFelder(wert) : undefined;
  } catch {
    return undefined;
  }
}

export function schreibeNachricht(nachricht: Nachricht): string {
  return JSON.stringify(nachricht);
}
