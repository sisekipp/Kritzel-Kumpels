import type { Figurkennung } from '../../src/protokoll/figuren.ts';
import type { Eingabe } from '../../src/spiel/kern/eingabe.ts';
import { STARTFIGUR } from '../../src/spiel/kern/figurendaten.ts';
import { stelleAuf } from '../../src/spiel/kern/koerperzustand.ts';
import { beginneLevel, begehbareWelt, wendeAn } from '../../src/spiel/kern/level.ts';
import type { Level, Levelzustand } from '../../src/spiel/kern/level.ts';
import { setzeEin, spieleSchritt } from '../../src/spiel/kern/spielfigur.ts';
import type { Spielfigur } from '../../src/spiel/kern/spielfigur.ts';
import { spielbareFiguren, wechsle } from '../../src/spiel/kern/wechsel.ts';

/** Ein Durchgang mit genau einer Figur, nur aus Spielregeln und ohne Browser. */
export interface Partie {
  readonly figur: Spielfigur;
  readonly zustand: Levelzustand;
  /** Zeitschritte seit Beginn; davon hängt ab, wo die fahrenden Teile sind. */
  readonly uhr: number;
}

export function neuePartie(level: Level, bekannte: readonly Figurkennung[] = []): Partie {
  const figur = setzeEin(stelleAuf(STARTFIGUR, level.start));
  return { figur, zustand: beginneLevel(bekannte), uhr: 0 };
}

export function spiele(level: Level, partie: Partie, eingabe: Eingabe): Partie {
  const { figur, zustand } = partie;
  const uhr = partie.uhr + 1;
  const welt = begehbareWelt(level, zustand);
  const folge = spieleSchritt(figur, eingabe, { level, zustand, welt, uhr });
  return { figur: folge.figur, zustand: folge.ereignisse.reduce(wendeAn, zustand), uhr };
}

/** Wechselt nur zu Figuren, die in diesem Durchgang schon gefunden wurden. */
export function tausche(level: Level, partie: Partie, zu: Figurkennung): Partie {
  const { figur, zustand } = partie;
  const koerper = wechsle(figur.koerper, zu, begehbareWelt(level, zustand));
  if (koerper === undefined || !spielbareFiguren(zustand.funde, level.team).includes(zu)) {
    throw new Error(`Wechsel zu ${zu} ist bei x = ${figur.koerper.x} nicht möglich`);
  }
  return { ...partie, figur: { ...figur, koerper } };
}
