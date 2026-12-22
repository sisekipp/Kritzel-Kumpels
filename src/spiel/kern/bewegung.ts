import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Eingabe } from './eingabe.ts';
import { SCHRITT_MS } from './zeitschritt.ts';

const SCHRITT_S = SCHRITT_MS / 1000;
const LAUFTEMPO = 420;
const SPRUNGTEMPO = 1150;
const SCHWERKRAFT = 3000;

export interface Laeufer extends Figurzustand {
  /** Geschwindigkeit nach oben in Welteinheiten je Sekunde. */
  readonly steigen: number;
}

export interface Strecke {
  readonly von: number;
  readonly bis: number;
}

export function starte({ von }: Strecke): Laeufer {
  return { x: von, y: 0, blick: 1, steigen: 0 };
}

function laufe({ x, blick }: Laeufer, { von, bis }: Strecke): Pick<Laeufer, 'x' | 'blick'> {
  const ziel = x + blick * LAUFTEMPO * SCHRITT_S;
  if (ziel >= bis) {
    return { x: bis, blick: -1 };
  }
  return ziel <= von ? { x: von, blick: 1 } : { x: ziel, blick };
}

function springe({ y, steigen }: Laeufer, springt: boolean): Pick<Laeufer, 'y' | 'steigen'> {
  const tempo = springt && y === 0 ? SPRUNGTEMPO : steigen;
  const hoehe = y + tempo * SCHRITT_S;
  return hoehe <= 0 ? { y: 0, steigen: 0 } : { y: hoehe, steigen: tempo - SCHWERKRAFT * SCHRITT_S };
}

/** Ein fester Zeitschritt. Die Testfigur pendelt selbst über die Strecke, damit Messläufe vergleichbar sind. */
export function schreite(laeufer: Laeufer, strecke: Strecke, springt: boolean): Laeufer {
  return { ...laufe(laeufer, strecke), ...springe(laeufer, springt) };
}

/** Ein fester Zeitschritt der gespielten Figur. Ohne Laufrichtung bleibt sie stehen. */
export function steuere(laeufer: Laeufer, strecke: Strecke, eingabe: Eingabe): Laeufer {
  const { laufen, springt } = eingabe;
  const ziel = laeufer.x + laufen * LAUFTEMPO * SCHRITT_S;
  return {
    x: Math.min(strecke.bis, Math.max(strecke.von, ziel)),
    blick: laufen === 0 ? laeufer.blick : laufen,
    ...springe(laeufer, springt),
  };
}
