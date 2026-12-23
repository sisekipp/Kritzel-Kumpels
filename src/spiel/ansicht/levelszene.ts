import Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { SCHRITT_MS, Zeitschritt } from '../kern/zeitschritt.ts';
import type { Anhalter } from './anhalter.ts';
import { Buehne } from './buehne.ts';
import { Effekte } from './effekte.ts';
import { Ereignisschau } from './ereignisschau.ts';
import { Fundstuecke } from './fundstuecke.ts';
import type { Klangquelle } from './geraeusch.ts';
import { stelleAufsKaertchen } from './heimkehr.ts';
import { baueLevelAuf, FERNE } from './levelbau.ts';
import { Mitwirkender } from './mitwirkender.ts';
import type { Qualitaet } from './qualitaetssteuerung.ts';
import { meldeBereit, meldeLevelort } from './testspuren.ts';

const LAENGSTES_BILD_S = 0.1;
/** Im Level regnet es weniger Schnipsel als in der Belastungsszene, damit alles gut zu sehen ist. */
const SCHNIPSELDICHTE = 0.35;

/** Was außerhalb der Szene auf das Spiel reagiert: Anzeigen, Speichern und Menüs. */
export interface Levelbeobachter {
  beginnt(durchgang: Durchgang): void;
  stift(anzahl: number): void;
  fund(kennung: Figurkennung): void;
  figur(durchgang: Durchgang): void;
  zuEng(): void;
  geschafft(): void;
  angekommen(durchgang: Durchgang): void;
}

export interface Levelumgebung {
  readonly neuerDurchgang: () => Durchgang;
  readonly beobachter: Levelbeobachter;
  readonly klang: Klangquelle;
  readonly anhalter: Anhalter;
  readonly qualitaet: Qualitaet;
}

interface Aufbau {
  readonly durchgang: Durchgang;
  readonly buehne: Buehne;
  readonly fundstuecke: Fundstuecke;
  readonly spieler: Mitwirkender;
  readonly schau: Ereignisschau;
}

/** Zeichnet einen Durchgang und treibt ihn im festen Takt voran. Alle Regeln stehen im Spielkern. */
export class Levelszene extends Phaser.Scene {
  readonly #umgebung: Levelumgebung;
  readonly #zeit = new Zeitschritt();
  #aufbau: Aufbau | undefined;

  constructor(umgebung: Levelumgebung) {
    super('level');
    this.#umgebung = umgebung;
  }

  create(): void {
    const { neuerDurchgang, beobachter, klang, anhalter, qualitaet } = this.#umgebung;
    const durchgang = neuerDurchgang();
    const { level, zustand } = durchgang;
    const buehne = new Buehne(this, level.welt.breite, FERNE);
    baueLevelAuf(this, level);
    const fundstuecke = new Fundstuecke(this, level, zustand);
    const effekte = new Effekte(this);
    const spieler = new Mitwirkender(this, durchgang.spieler);
    buehne.stelleVorneAuf(qualitaet.stufe, SCHNIPSELDICHTE);
    const schau = new Ereignisschau({ durchgang, fundstuecke, effekte, klang, beobachter });
    this.#aufbau = { durchgang, buehne, fundstuecke, spieler, schau };
    // Danach gibt es die Bilder nicht mehr, Funde anderer Geräte kommen aber weiter an
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.#aufbau = undefined;
    });
    beobachter.beginnt(durchgang);
    meldeBereit('level');
    anhalter.begleite(this);
  }

  override update(zeitMs: number, deltaMs: number): void {
    if (this.#aufbau === undefined) {
      return;
    }
    const { durchgang, buehne, fundstuecke, spieler, schau } = this.#aufbau;
    this.#umgebung.qualitaet.pruefe(deltaMs, (stufe) => buehne.setzeStufe(stufe));
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      spieler.merke();
      const ereignisse = durchgang.zustand.geschafft ? [] : durchgang.schreite();
      schau.zeige(ereignisse, spieler.schritt);
      if (ereignisse.some(({ art }) => art === 'ziel')) {
        spieler.verbirg();
        this.#kehreHeim(durchgang);
      }
    }
    const vergangenS = Math.min(deltaMs / 1000, LAENGSTES_BILD_S);
    const gezeigt = spieler.zeige(durchgang.welt, this.#zeit.anteil, vergangenS);
    buehne.folge(gezeigt.x);
    fundstuecke.zeige(this.cameras.main.worldView, zeitMs / 1000, vergangenS);
    meldeLevelort(gezeigt);
  }

  /** Holt Figuren dazu, die auf einem anderen Gerät gefunden wurden. */
  uebernimmFunde(kennungen: readonly Figurkennung[]): void {
    const durchgang = this.#aufbau?.durchgang;
    for (const id of kennungen) {
      if (durchgang?.melde({ art: 'fund', id }) === true) {
        this.#aufbau?.fundstuecke.nimmFigur(id);
      }
    }
    if (durchgang !== undefined) {
      this.#umgebung.beobachter.figur(durchgang);
    }
  }

  wechsle(): void {
    const { durchgang, schau } = this.#aufbau ?? {};
    if (durchgang !== undefined && !durchgang.zustand.geschafft) {
      schau?.zeigeWechsel(durchgang.wechsle());
    }
  }

  #kehreHeim(durchgang: Durchgang): void {
    const dauerMs = stelleAufsKaertchen(this, durchgang);
    this.time.delayedCall(dauerMs + 40 * SCHRITT_MS, () => {
      this.#umgebung.beobachter.angekommen(durchgang);
    });
  }
}
