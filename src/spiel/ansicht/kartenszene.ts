import Phaser from 'phaser';
import type { Eingabe } from '../kern/eingabe.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { Kartengang } from '../kern/kartengang.ts';
import type { Kartenereignis } from '../kern/kartengang.ts';
import { findeLevel } from '../kern/levelverzeichnis.ts';
import { mische } from '../kern/mischen.ts';
import { findeStation, KARTENBREITE, STATIONEN, zaehleOffene } from '../kern/weltkarte.ts';
import { Zeitschritt } from '../kern/zeitschritt.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import type { Anhalter } from './anhalter.ts';
import { Buehne } from './buehne.ts';
import type { Klangquelle } from './geraeusch.ts';
import { Kartenaufbau } from './kartenaufbau.ts';
import { KARTENWEG } from './kartenbilder.ts';
import type { Levelwahl } from './levelwahl.ts';
import { erklaereSperre, Kartenschild } from './kartenschild.ts';
import { Papierfigur } from './papierfigur.ts';
import type { Qualitaet } from './qualitaetssteuerung.ts';
import type { Steuerung } from './steuerung.ts';
import { meldeBereit, meldeStation } from './testspuren.ts';

const FIGURENMASS = 0.72;
/** So weit steht die Figur vor der Mitte des Wegs und verdeckt die Zahl auf der Scheibe. */
const VORNE = 14;
const LAENGSTES_BILD_S = 0.1;

/** Was außerhalb der Szene auf die Karte reagiert: Menüs und Hinweise. */
export interface Kartenbeobachter {
  karteBeginnt(): void;
  versperrt(grund: string): void;
  oeffneAlbum(): void;
}

interface Kartenumgebung {
  readonly beobachter: Kartenbeobachter;
  readonly klang: Klangquelle;
  readonly anhalter: Anhalter;
  readonly qualitaet: Qualitaet;
  readonly steuerung: Steuerung;
  readonly tasten: { naechste(): Eingabe };
  readonly fortschritt: Fortschritt;
  readonly wahl: Levelwahl;
}

interface Aufbau {
  readonly buehne: Buehne;
  readonly karte: Kartenaufbau;
  readonly figur: Papierfigur;
  readonly gang: Kartengang;
}

/** Die Weltkarte: Die Startfigur läuft von Station zu Station und betritt dort Level oder Album. */
export class Kartenszene extends Phaser.Scene {
  readonly #umgebung: Kartenumgebung;
  readonly #schild: Kartenschild;
  readonly #zeit = new Zeitschritt();
  #aufbau: Aufbau | undefined;
  #weiteVorher = 0;
  /** Zuletzt besuchte Station. Ein neues Spiel beginnt am Kärtchen. */
  #station: number | undefined;
  /** So viele offene Stationen waren zuletzt zu sehen; was dazukommt, wird gefeiert. */
  #offenGezeigt: number | undefined;

  constructor(umgebung: Kartenumgebung) {
    super('karte');
    this.#umgebung = umgebung;
    this.#schild = new Kartenschild(() => this.#geheZu(this.#aufbau?.gang.station));
  }

  create(): void {
    const { beobachter, anhalter, steuerung, fortschritt } = this.#umgebung;
    const mitWeg = this.#station === undefined && fortschritt.istNeu;
    const buehne = new Buehne(this, KARTENBREITE, []);
    const karte = new Kartenaufbau(this);
    const figur = new Papierfigur(this, STARTFIGUR);
    karte.lassWolkenZiehen();
    const gang = new Kartengang(KARTENWEG, this.#station ?? (mitWeg ? 0 : 1));
    this.#aufbau = { buehne, karte, figur, gang };
    this.#weiteVorher = gang.weite;
    this.#steheAuf(gang.station);
    this.frischeAuf();
    // Der Tastendruck, der hierher geführt hat, soll nicht gleich ein Level betreten
    steuerung.stand.lasseAllesLos();
    steuerung.beiTipp = (x, y) => this.#geheZu(findeStation(STATIONEN, buehne.ortUnter(x, y)));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.#aufbau = undefined;
      steuerung.beiTipp = undefined;
      steuerung.stand.lasseAllesLos();
    });
    beobachter.karteBeginnt();
    meldeBereit('karte');
    if (mitWeg) {
      this.#geheZu(1);
    }
    anhalter.begleite(this);
  }

  override update(_zeitMs: number, deltaMs: number): void {
    this.#umgebung.qualitaet.pruefe(deltaMs, () => undefined);
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      this.#schreite(this.#umgebung.tasten.naechste());
    }
    if (this.#aufbau !== undefined) {
      this.#zeigeFigur(this.#aufbau, Math.min(deltaMs / 1000, LAENGSTES_BILD_S));
    }
  }

  /** Auch von außen gerufen, wenn ein anderes Gerät weitergekommen ist. */
  frischeAuf(): void {
    if (this.#aufbau !== undefined) {
      const offen = this.#offen;
      this.#aufbau.karte.zeige(this.#umgebung.fortschritt.stand, this.#offenGezeigt);
      if (offen > (this.#offenGezeigt ?? offen)) {
        this.#umgebung.klang.spiele('faehnchen');
      }
      this.#offenGezeigt = offen;
      this.#zeigeSchild();
    }
  }

  get #offen(): number {
    return zaehleOffene(STATIONEN, this.#umgebung.fortschritt.stand);
  }

  #schreite(eingabe: Eingabe): void {
    const gang = this.#aufbau?.gang;
    this.#weiteVorher = gang?.weite ?? 0;
    this.#reagiere(gang?.schreite(eingabe, this.#offen));
  }

  #zeigeFigur({ buehne, figur, gang }: Aufbau, vergangenS: number): void {
    const { x, y } = KARTENWEG.ortBei(mische(this.#weiteVorher, gang.weite, this.#zeit.anteil));
    figur.zeige(
      { x, y: 0, blick: gang.blick, amBoden: true, einsatz: false },
      { boden: y + VORNE, mass: FIGURENMASS },
      vergangenS,
    );
    buehne.folge(x);
  }

  #geheZu(station: number | undefined): void {
    if (station !== undefined) {
      this.#reagiere(this.#aufbau?.gang.geheZu(station, this.#offen));
    }
  }

  #reagiere(ereignis: Kartenereignis | undefined): void {
    switch (ereignis?.art) {
      case 'aufbruch':
        this.#steheAuf(undefined);
        break;
      case 'ankunft':
        this.#umgebung.klang.spiele('landung');
        this.#steheAuf(ereignis.station);
        break;
      case 'betreten':
        this.#betrete(ereignis.station);
        break;
      case 'versperrt':
        this.#weiseAb(ereignis.station);
        break;
      default:
    }
  }

  #steheAuf(station: number | undefined): void {
    this.#station = station ?? this.#station;
    meldeStation(station);
    this.#zeigeSchild();
  }

  #zeigeSchild(): void {
    const { station = -1 } = this.#aufbau?.gang ?? {};
    this.#schild.zeige(STATIONEN[station], this.#umgebung.fortschritt.stand);
  }

  #betrete(station: number): void {
    const eintrag = findeLevel(STATIONEN[station]?.nummer ?? 0);
    if (eintrag === undefined) {
      this.#umgebung.beobachter.oeffneAlbum();
      return;
    }
    this.#umgebung.wahl.waehle(eintrag);
    this.#umgebung.klang.spiele('wechsel');
    this.scene.start('levelladen');
  }

  #weiseAb(station: number): void {
    this.#umgebung.klang.spiele('zu-eng');
    this.#aufbau?.karte.schuettle(station);
    this.#umgebung.beobachter.versperrt(erklaereSperre(STATIONEN[this.#offen - 1]));
  }
}
