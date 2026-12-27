import type Phaser from 'phaser';
import type { Durchgang } from '../kern/durchgang.ts';
import { Bauteilschau } from './bauteile/bauteilschau.ts';
import { Belebung } from './belebung.ts';
import { Bewegungsschau } from './bewegungsschau.ts';
import { Buehne } from './buehne.ts';
import { Effekte } from './effekte.ts';
import { Ereignisschau } from './ereignisschau.ts';
import { Fundstuecke } from './fundstuecke.ts';
import { Kumpelreihe } from './kumpelreihe.ts';
import { baueLevelAuf, findeFerne } from './levelbau.ts';
import type { Levelumgebung } from './levelumgebung.ts';
import { Mitwirkender } from './mitwirkender.ts';
import { WELTBILDER } from './papier/welten/index.ts';
import { Spielartschau } from './spielart/spielartschau.ts';
import { Teamhilfe } from './teamhilfe.ts';
import { Stimmung } from './stimmung.ts';
import { Sichtfeld } from './sichtfeld.ts';
import { Spielzeug } from './spielzeug.ts';

export interface Aufbau {
  readonly durchgang: Durchgang;
  readonly buehne: Buehne;
  readonly belebung: Belebung;
  readonly sichtfeld: Sichtfeld;
  readonly spielzeug: Spielzeug;
  readonly fundstuecke: Fundstuecke;
  readonly bauteile: Bauteilschau;
  readonly kumpel: Kumpelreihe;
  readonly spieler: Mitwirkender;
  readonly teamhilfe: Teamhilfe;
  readonly spielart: Spielartschau;
  readonly stimmung: Stimmung;
  readonly ereignisse: Ereignisschau;
  readonly bewegungen: Bewegungsschau;
}

/** Alles, was hinter der Spielfigur herläuft oder ihr den Weg zeigt. */
function stelleBegleitungAuf(
  szene: Phaser.Scene,
  { klang, melder, neuerWettlauf }: Levelumgebung,
  durchgang: Durchgang,
): Pick<Aufbau, 'kumpel' | 'teamhilfe' | 'spielart'> {
  const mittel = { durchgang, melder, klang, wettlauf: neuerWettlauf() };
  return {
    kumpel: new Kumpelreihe(szene, durchgang.spieler.auftritt),
    teamhilfe: new Teamhilfe(szene, durchgang.level, melder),
    spielart: new Spielartschau(szene, mittel),
  };
}

/** Was zuerst entsteht, liegt hinten. */
export function baueAuf(
  szene: Phaser.Scene,
  umgebung: Levelumgebung,
  durchgang: Durchgang,
): Aufbau {
  const { wahl, klang, qualitaet, melder } = umgebung;
  const { level, zustand } = durchgang;
  const weltbild = WELTBILDER[wahl.eintrag.welt];
  const buehne = new Buehne(szene, level.welt.breite, findeFerne(weltbild));
  const belebung = new Belebung(szene, weltbild.leben);
  baueLevelAuf(szene, level, weltbild);
  const sichtfeld = Sichtfeld.allerFesten(szene);
  const bauteile = new Bauteilschau(szene, level, zustand, weltbild);
  const fundstuecke = new Fundstuecke(szene, level, zustand);
  const effekte = new Effekte(szene);
  const spielzeug = new Spielzeug(szene, level, durchgang.welt);
  const begleitung = stelleBegleitungAuf(szene, umgebung, durchgang);
  const spieler = new Mitwirkender(szene, durchgang.spieler);
  bauteile.stelleVorneAuf();
  buehne.stelleVorneAuf(qualitaet.stufe, weltbild.wetter);
  const stimmung = new Stimmung(szene, weltbild, level.teile.strecken);
  const teile = {
    belebung,
    sichtfeld,
    spielzeug,
    durchgang,
    fundstuecke,
    bauteile,
    ...begleitung,
    stimmung,
    spieler,
  };
  const mittel = { bauteile, spieler, effekte, klang, teile: level.teile };
  const ereignisse = new Ereignisschau({ ...teile, effekte, klang, melder });
  return { ...teile, buehne, ereignisse, bewegungen: new Bewegungsschau(mittel) };
}
