import Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { ZAUBERDAUER } from '../kern/spielfigur.ts';
import { SCHRITT_MS, Zeitschritt } from '../kern/zeitschritt.ts';
import { Bauteilschau } from './bauteile/bauteilschau.ts';
import { Belebung } from './belebung.ts';
import { Bewegungsschau } from './bewegungsschau.ts';
import { Buehne } from './buehne.ts';
import { Effekte } from './effekte.ts';
import { Ereignisschau } from './ereignisschau.ts';
import { Fundstuecke } from './fundstuecke.ts';
import { stelleAufsKaertchen } from './heimkehr.ts';
import { Kumpelreihe } from './kumpelreihe.ts';
import { baueLevelAuf, findeFerne } from './levelbau.ts';
import type { Levelumgebung } from './levelumgebung.ts';
import { Mitwirkender } from './mitwirkender.ts';
import { WELTBILDER } from './papier/welten/index.ts';
import { Teamhilfe } from './teamhilfe.ts';
import { Stimmung } from './stimmung.ts';
import { Sichtfeld } from './sichtfeld.ts';
import { Spielzeug, SPIELZEUGPHYSIK } from './spielzeug.ts';
import { meldeBereit, meldeLevelort } from './testspuren.ts';

const LAENGSTES_BILD_S = 0.1;

interface Aufbau {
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
  readonly stimmung: Stimmung;
  readonly ereignisse: Ereignisschau;
  readonly bewegungen: Bewegungsschau;
}

/** Zeichnet einen Durchgang und treibt ihn im festen Takt voran. Alle Regeln stehen im Spielkern. */
export class Levelszene extends Phaser.Scene {
  readonly #umgebung: Levelumgebung;
  readonly #zeit = new Zeitschritt();
  #aufbau: Aufbau | undefined;

  constructor(umgebung: Levelumgebung) {
    super({ key: 'level', physics: SPIELZEUGPHYSIK });
    this.#umgebung = umgebung;
  }

  create(): void {
    const { neuerDurchgang, beobachter, anhalter } = this.#umgebung;
    const durchgang = neuerDurchgang();
    this.#aufbau = this.#baueAuf(durchgang);
    // Danach gibt es die Bilder nicht mehr, Funde anderer Geräte kommen aber weiter an
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.#umgebung.melder.zauber(0);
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
    const aufbau = this.#aufbau;
    const { durchgang, buehne, belebung, spielzeug, fundstuecke, bauteile, kumpel, spieler } =
      aufbau;
    this.#umgebung.qualitaet.pruefe(deltaMs, (stufe) => buehne.setzeStufe(stufe));
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      this.#schreite(aufbau);
    }
    const { anteil } = this.#zeit;
    const vergangenS = Math.min(deltaMs / 1000, LAENGSTES_BILD_S);
    const gezeigt = spieler.zeige(durchgang.welt, anteil, vergangenS);
    kumpel.zeige(durchgang.welt, anteil, vergangenS);
    buehne.folge(gezeigt.x);
    fundstuecke.zeige(this.cameras.main.worldView, zeitMs / 1000, vergangenS);
    const { broesel, ritte, lagen, koerper, zauber: rest } = durchgang.spieler.figur;
    // Am Ziel ist der Zauber vorbei, auch wenn er noch nicht abgelaufen war
    const zauber = durchgang.zustand.geschafft ? 0 : rest;
    // Wie die Figuren hinkt alles Bewegliche höchstens einen Schritt hinterher
    const uhr = Math.max(0, durchgang.uhr - 1 + anteil);
    bauteile.zeige({
      uhr,
      sekunden: zeitMs / 1000,
      broesel,
      ritte,
      lagen,
      gast: { griff: koerper.griff, griffzeit: Math.max(0, koerper.griffzeit - 1 + anteil) },
      zaubert: zauber > 0,
      figurX: gezeigt.x,
      vergangenS,
    });
    belebung.zeige(zeitMs / 1000, this.cameras.main.scrollX, buehne.sichtbreite);
    aufbau.sichtfeld.zeige(this.cameras.main.scrollX, buehne.sichtbreite);
    spielzeug.zeige();
    aufbau.teamhilfe.zeige(durchgang, zeitMs / 1000);
    aufbau.stimmung.zeige(gezeigt, durchgang.zustand.stifte.size, zeitMs / 1000);
    this.#umgebung.melder.zauber(zauber / ZAUBERDAUER);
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
      this.#umgebung.melder.figur(durchgang);
    }
  }

  /** Ohne Angabe kommt an die Reihe, wer gebraucht wird oder als Nächstes dran ist. */
  wechsle(zu?: Figurkennung): void {
    const { durchgang, ereignisse } = this.#aufbau ?? {};
    if (durchgang !== undefined && !durchgang.zustand.geschafft) {
      ereignisse?.zeigeWechsel(durchgang.wechsle(zu));
    }
  }

  /** Was zuerst entsteht, liegt hinten. */
  #baueAuf(durchgang: Durchgang): Aufbau {
    const { wahl, klang, qualitaet, melder } = this.#umgebung;
    const { level, zustand } = durchgang;
    const weltbild = WELTBILDER[wahl.eintrag.welt];
    const buehne = new Buehne(this, level.welt.breite, findeFerne(weltbild));
    const belebung = new Belebung(this, weltbild.leben);
    baueLevelAuf(this, level, weltbild);
    const sichtfeld = Sichtfeld.allerFesten(this);
    const bauteile = new Bauteilschau(this, level, zustand, weltbild);
    const fundstuecke = new Fundstuecke(this, level, zustand);
    const effekte = new Effekte(this);
    const spielzeug = new Spielzeug(this, level, durchgang.welt);
    const kumpel = new Kumpelreihe(this, durchgang.spieler.auftritt);
    const teamhilfe = new Teamhilfe(this, level, melder);
    const spieler = new Mitwirkender(this, durchgang.spieler);
    bauteile.stelleVorneAuf();
    buehne.stelleVorneAuf(qualitaet.stufe, weltbild.wetter);
    const stimmung = new Stimmung(this, weltbild);
    const teile = {
      belebung,
      sichtfeld,
      spielzeug,
      durchgang,
      fundstuecke,
      bauteile,
      kumpel,
      teamhilfe,
      stimmung,
      spieler,
    };
    const mittel = { bauteile, spieler, effekte, klang, teile: level.teile };
    const ereignisse = new Ereignisschau({ ...teile, effekte, klang, melder });
    return { ...teile, buehne, ereignisse, bewegungen: new Bewegungsschau(mittel) };
  }

  #schreite({ durchgang, spielzeug, spieler, kumpel, ereignisse, bewegungen }: Aufbau): void {
    spieler.merke();
    if (durchgang.zustand.geschafft) {
      return;
    }
    const neue = durchgang.schreite();
    spielzeug.schreite(durchgang.spieler.auftritt, durchgang.welt);
    kumpel.schreite(durchgang.spieler.auftritt, durchgang.welt);
    const { vorfaelle, zauber } = durchgang.spieler.figur;
    bewegungen.zeige(spieler.schritt, vorfaelle, zauber > 0);
    ereignisse.zeige(neue);
    if (durchgang.zustand.geschafft) {
      spieler.verbirg();
      kumpel.verbirg();
      this.#kehreHeim(durchgang);
    }
  }

  #kehreHeim(durchgang: Durchgang): void {
    const { klang, beobachter } = this.#umgebung;
    klang.spiele('ziel');
    beobachter.geschafft();
    const dauerMs = stelleAufsKaertchen(this, durchgang);
    this.time.delayedCall(dauerMs + 40 * SCHRITT_MS, () => {
      beobachter.angekommen(durchgang);
    });
  }
}
