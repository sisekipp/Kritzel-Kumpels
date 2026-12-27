import Phaser from 'phaser';
import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Durchgang } from '../kern/durchgang.ts';
import { ZAUBERDAUER } from '../kern/spielfigur.ts';
import { SCHRITT_MS, Zeitschritt } from '../kern/zeitschritt.ts';
import { stelleAufsKaertchen } from './heimkehr.ts';
import type { Levelumgebung } from './levelumgebung.ts';
import { SPIELZEUGPHYSIK } from './spielzeug.ts';
import { meldeBereit, meldeLevelort } from './testspuren.ts';
import { baueAuf } from './levelaufbau.ts';
import type { Aufbau } from './levelaufbau.ts';

const LAENGSTES_BILD_S = 0.1;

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
    this.#aufbau = baueAuf(this, this.#umgebung, durchgang);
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
    const [{ anteil }, { welt }] = [this.#zeit, durchgang];
    const vergangenS = Math.min(deltaMs / 1000, LAENGSTES_BILD_S);
    const gezeigt = spieler.zeige(welt, anteil, vergangenS);
    kumpel.zeige(welt, anteil, vergangenS);
    aufbau.spielart.zeige(gezeigt, { welt, anteil, vergangenS, sekunden: zeitMs / 1000 });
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

  #schreite(aufbau: Aufbau): void {
    const { durchgang, spielzeug, spieler, kumpel, ereignisse, bewegungen, spielart } = aufbau;
    spieler.merke();
    if (durchgang.zustand.geschafft) {
      return;
    }
    const neue = durchgang.schreite();
    spielzeug.schreite(durchgang.spieler.auftritt, durchgang.welt);
    kumpel.schreite(durchgang.spieler.auftritt, durchgang.welt);
    spielart.schreite(durchgang.spieler.auftritt, durchgang.welt);
    const { vorfaelle, zauber } = durchgang.spieler.figur;
    bewegungen.zeige(spieler.schritt, vorfaelle, zauber > 0);
    ereignisse.zeige(neue);
    if (durchgang.zustand.geschafft) {
      spieler.verbirg();
      kumpel.verbirg();
      spielart.beende();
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
