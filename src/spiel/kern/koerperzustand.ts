import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import { FLUGKRAFT_VOLL } from './faehigkeiten/flugkraft.ts';
import type { Punkt } from './welt.ts';

/** Alles, was eine gesteuerte Figur für ihren nächsten Schritt braucht. */
export interface Koerper extends Figurzustand {
  readonly kennung: Figurkennung;
  /** Geschwindigkeit nach oben in Welteinheiten je Sekunde. */
  readonly steigen: number;
  readonly amBoden: boolean;
  /** Schritte, seit die Figur den Boden verlassen hat. */
  readonly luftschritte: number;
  readonly sprungwunsch: number;
  /** Rest der Flugkraft zwischen 0 und 1. */
  readonly flugkraft: number;
  readonly luftsprungFrei: boolean;
  /** Setzt die Figur gerade sichtbar ihre Fähigkeit ein? */
  readonly einsatz: boolean;
  /** Eigenes Tempo zur Seite; auf Eis hält es an, auch ohne Taste. */
  readonly schwung: number;
  /** Tempo aus der Kanone, bis zur Landung. */
  readonly wurf: number;
  /** Kennung der Liane oder des Ballons, an dem die Figur hängt; sonst leer. */
  readonly griff: string;
  /** Schritte, seit sie daran hängt; davon hängt ab, wie weit eine Reise schon ist. */
  readonly griffzeit: number;
  /** Schritte, bis die Figur nach dem Loslassen wieder zugreift. */
  readonly griffpause: number;
}

export function stelleAuf(kennung: Figurkennung, { x, y }: Punkt): Koerper {
  return {
    kennung,
    x,
    y,
    blick: 1,
    steigen: 0,
    amBoden: true,
    luftschritte: 0,
    sprungwunsch: 0,
    flugkraft: FLUGKRAFT_VOLL,
    luftsprungFrei: true,
    einsatz: false,
    schwung: 0,
    wurf: 0,
    griff: '',
    griffzeit: 0,
    griffpause: 0,
  };
}
