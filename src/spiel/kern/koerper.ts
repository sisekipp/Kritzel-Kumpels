import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Eingabe } from './eingabe.ts';
import { figurdaten } from './figurendaten.ts';
import { FLUGKRAFT_VOLL } from './faehigkeiten/flugkraft.ts';
import { tempoDurchFaehigkeit } from './faehigkeiten/index.ts';
import { luftDarueber, schiebe, standhoehe, STUFE, umriss } from './welt.ts';
import type { Punkt, Welt } from './welt.ts';
import { SCHRITT_MS } from './zeitschritt.ts';

const SCHRITT_S = SCHRITT_MS / 1000;
const LAUFTEMPO = 420;
const SPRUNGTEMPO = 1150;
const SCHWERKRAFT = 3000;
const SCHNELLSTER_FALL = -1500;
/** 100 ms: So lange nach der Kante zählt ein Sprung noch wie vom Boden. */
const KARENZ = 6;
/** Ein 100 ms vor der Landung gedrückter Sprung wirkt noch im ersten Schritt am Boden. */
const SPRUNGPUFFER = 8;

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
  };
}

function springe(koerper: Koerper, eingabe: Eingabe): Koerper {
  const sprungwunsch = eingabe.springt ? SPRUNGPUFFER : Math.max(0, koerper.sprungwunsch - 1);
  if (sprungwunsch > 0 && koerper.luftschritte <= KARENZ) {
    return { ...koerper, steigen: SPRUNGTEMPO, luftschritte: KARENZ + 1, sprungwunsch: 0 };
  }
  return tempoDurchFaehigkeit({ ...koerper, sprungwunsch }, eingabe);
}

function laufe(koerper: Koerper, laufen: Eingabe['laufen'], welt: Welt): Koerper {
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  return {
    ...koerper,
    x: koerper.x + schiebe(welt, flaeche, laufen * LAUFTEMPO * SCHRITT_S),
    blick: laufen === 0 ? koerper.blick : laufen,
  };
}

function lande(koerper: Koerper, y: number): Koerper {
  return { ...koerper, y, steigen: 0, amBoden: true, luftschritte: 0, luftsprungFrei: true };
}

/** Im Stehen folgt die Figur Hügeln, im Fallen landet sie auf der höchsten Fläche unter ihr. */
function folgeSchwerkraft(koerper: Koerper, welt: Welt): Koerper {
  const flaeche = umriss(koerper, figurdaten(koerper.kennung));
  const weg = Math.min(koerper.steigen * SCHRITT_S, luftDarueber(welt, flaeche));
  const boden = standhoehe(welt, flaeche);
  const haftung = koerper.luftschritte === 0 ? STUFE : 0;
  if (koerper.steigen <= 0 && koerper.y + weg <= boden + haftung) {
    return lande(koerper, boden);
  }
  const gestossen = weg < koerper.steigen * SCHRITT_S;
  const tempo = gestossen ? 0 : koerper.steigen - SCHWERKRAFT * SCHRITT_S;
  return {
    ...koerper,
    y: koerper.y + weg,
    steigen: Math.max(SCHNELLSTER_FALL, tempo),
    amBoden: false,
    luftschritte: koerper.luftschritte + 1,
  };
}

/** Ein fester Zeitschritt. Dieselben Eingaben ergeben immer denselben Weg. */
export function bewege(koerper: Koerper, eingabe: Eingabe, welt: Welt): Koerper {
  return folgeSchwerkraft(laufe(springe(koerper, eingabe), eingabe.laufen, welt), welt);
}
