import Phaser from 'phaser';
import { FIGURENKENNUNGEN } from '../../protokoll/figuren.ts';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import { schreite, starte } from '../kern/bewegung.ts';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import type { Bewegungsbild } from '../kern/haltung.ts';
import { BODENLINIE } from '../kern/karte.ts';
import { bewege } from '../kern/koerper.ts';
import { stelleAuf } from '../kern/koerperzustand.ts';
import { mischeZustand } from '../kern/mischen.ts';
import { GRUPPENABSTAND, stelleDicht, stelleInGruppen } from '../kern/publikum.ts';
import { Zeitschritt } from '../kern/zeitschritt.ts';
import type { Verbindung } from '../netz/verbindung.ts';
import { HINTERGRUND, malauftraege } from './bilder.ts';
import { Buehne } from './buehne.ts';
import { figurNummer, ladeFigurenbogen } from './figurenbogen.ts';
import { ladeGliederbogen } from './figur/gliederbogen.ts';
import { stelleKulisseAuf } from './kulisse.ts';
import { Papierfigur } from './papierfigur.ts';
import { Publikum } from './publikum.ts';
import { Steuerung } from './steuerung.ts';
import { meldeBereit, meldeBewegung, meldeMitspieler } from './testspuren.ts';

const FIGURENANZAHL = FIGURENKENNUNGEN.length;
/** So weit bleibt die Figur vom Weltrand weg, damit auf dem Handy keine Taste sie verdeckt. */
const TASTENRAND = 620;
const ENG = 3600;
const WEIT = Math.ceil(FIGURENANZAHL / 3 + 1) * GRUPPENABSTAND;

const zeigeStand = (zustand: Figurzustand): Bewegungsbild => ({
  ...zustand,
  amBoden: zustand.y === 0,
  einsatz: false,
});

/** Im Messlauf pendelt die Figur von selbst, damit Messungen vergleichbar bleiben. */
function pendle(weltbreite: number): () => Bewegungsbild {
  const strecke = { von: 200, bis: weltbreite - 200 };
  let laeufer = starte(strecke);
  return () => {
    laeufer = schreite(laeufer, strecke, false);
    return zeigeStand(laeufer);
  };
}

function lassSteuern(weltbreite: number, buehne: HTMLElement): () => Bewegungsbild {
  const { stand } = new Steuerung(buehne);
  const boden = { links: 0, rechts: weltbreite, unten: -100, oben: 0 };
  const welt = { breite: weltbreite, decke: BODENLINIE, kaesten: [boden], linien: [] };
  let koerper = stelleAuf(STARTFIGUR, { x: TASTENRAND, y: 0 });
  return () => {
    const eingabe = stand.naechste();
    meldeBewegung(eingabe);
    koerper = bewege(koerper, eingabe, welt);
    return koerper;
  };
}

/**
 * Belastungsszene für Messläufe: Tiefenebenen, 40 Figuren, 150 Schnipsel und bis zu zwei Läufer.
 * Mit einem Raum in der Adresse prüft sie das Spielen auf zwei Geräten.
 */
export class Prototypszene extends Phaser.Scene {
  readonly #einstellungen: Einstellungen;
  readonly #verbindung: Verbindung | undefined;
  readonly #zeit = new Zeitschritt();
  readonly #weltbreite: number;
  #publikum: Publikum | undefined;
  #buehne: Buehne | undefined;
  #eigene: Papierfigur | undefined;
  #andere: Papierfigur | undefined;
  #schritt: (() => Bewegungsbild) | undefined;
  #vorher: Bewegungsbild | undefined;
  #jetzt: Bewegungsbild | undefined;

  constructor(einstellungen: Einstellungen, verbindung: Verbindung | undefined) {
    super('prototyp');
    this.#einstellungen = einstellungen;
    this.#verbindung = verbindung;
    this.#weltbreite = einstellungen.messung ? ENG : WEIT;
  }

  preload(): void {
    ladeFigurenbogen(this.load);
    ladeGliederbogen(this.load);
  }

  create(): void {
    malauftraege(this.textures).forEach((male) => male());
    this.#buehne = new Buehne(this, this.#weltbreite, HINTERGRUND);
    this.#stelleFigurenAuf();
    this.#buehne.stelleVorneAuf(this.#einstellungen.stufe);
    this.#schritt = this.#einstellungen.messung
      ? pendle(this.#weltbreite)
      : lassSteuern(this.#weltbreite, this.game.canvas);
    this.#jetzt = this.#schritt();
    meldeBereit('prototyp');
  }

  override update(zeitMs: number, deltaMs: number): void {
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      this.#vorher = this.#jetzt;
      this.#jetzt = this.#schritt?.();
    }
    if (this.#jetzt === undefined) {
      return;
    }
    const eigener = mischeZustand(this.#vorher ?? this.#jetzt, this.#jetzt, this.#zeit.anteil);
    const vergangenS = Math.min(deltaMs / 1000, 0.1);
    this.#buehne?.folge(eigener.x);
    const blick = { spieler: eigener.x, boden: BODENLINIE, sicht: this.cameras.main.worldView };
    this.#publikum?.zeige(blick, zeitMs / 1000, vergangenS);
    this.#eigene?.zeige(eigener, { boden: BODENLINIE }, vergangenS);
    this.#gleicheAb(eigener, vergangenS);
  }

  #stelleFigurenAuf(): void {
    if (this.#einstellungen.messung) {
      this.#publikum = new Publikum(this, stelleDicht(FIGURENANZAHL, this.#weltbreite), 0);
    } else {
      stelleKulisseAuf(this, this.#weltbreite, BODENLINIE);
      this.#publikum = new Publikum(this, stelleInGruppen(FIGURENANZAHL - 2), 2);
    }
    this.#andere = new Papierfigur(this, figurNummer(1), 1);
    this.#eigene = new Papierfigur(this, STARTFIGUR);
  }

  #gleicheAb(eigener: Figurzustand, vergangenS: number): void {
    const uhr = performance.now();
    this.#verbindung?.sende(eigener, uhr);
    const anderer = this.#verbindung?.mitspieler(uhr);
    this.#andere?.setzeSichtbar(anderer !== undefined);
    if (anderer !== undefined) {
      this.#andere?.zeige(zeigeStand(anderer), { boden: BODENLINIE }, vergangenS);
    }
    meldeMitspieler(anderer);
  }
}
