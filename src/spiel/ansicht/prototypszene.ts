import Phaser from 'phaser';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { schreite, starte, steuere } from '../kern/bewegung.ts';
import type { Laeufer, Strecke } from '../kern/bewegung.ts';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { mischeZustand } from '../kern/mischen.ts';
import { GRUPPENABSTAND, stelleDicht, stelleInGruppen } from '../kern/publikum.ts';
import { Zeitschritt } from '../kern/zeitschritt.ts';
import type { Verbindung } from '../netz/verbindung.ts';
import { HINTERGRUND, legeBilderAn, LICHT, VORDERGRUND } from './bilder.ts';
import { FIGURENANZAHL, ladeFigurenbogen } from './figurenbogen.ts';
import { stelleKulisseAuf } from './kulisse.ts';
import { Papierfigur } from './papierfigur.ts';
import { Publikum } from './publikum.ts';
import { lasseSchnipselRegnen } from './schnipselregen.ts';
import { Steuerung } from './steuerung.ts';
import { meldeBereit, meldeBewegung, meldeMitspieler } from './testspuren.ts';
import { Tiefenebenen } from './tiefenebenen.ts';

const BODEN = 872;
/** So weit bleibt die Figur vom Weltrand weg, damit auf dem Handy keine Taste sie verdeckt. */
const TASTENRAND = 620;
const ENG = 3600;
const WEIT = Math.ceil(FIGURENANZAHL / 3 + 1) * GRUPPENABSTAND;

/**
 * Alle Figuren stehen am Wegrand Spalier. Im Messlauf rücken sie zur Belastungsszene zusammen:
 * Tiefenebenen, 40 Figuren, 150 Schnipsel und bis zu zwei Läufer.
 */
export class Prototypszene extends Phaser.Scene {
  readonly #einstellungen: Einstellungen;
  readonly #verbindung: Verbindung | undefined;
  readonly #zeit = new Zeitschritt();
  readonly #weltbreite: number;
  readonly #strecke: Strecke;
  #publikum: Publikum | undefined;
  #licht: Phaser.GameObjects.Image | undefined;
  #ebenen: Tiefenebenen[] = [];
  #eigene: Papierfigur | undefined;
  #andere: Papierfigur | undefined;
  #vorher: Laeufer;
  #jetzt: Laeufer;
  #steuerung: Steuerung | undefined;

  constructor(einstellungen: Einstellungen, verbindung: Verbindung | undefined) {
    super('prototyp');
    this.#einstellungen = einstellungen;
    this.#verbindung = verbindung;
    this.#weltbreite = einstellungen.messung ? ENG : WEIT;
    const rand = einstellungen.messung ? 200 : TASTENRAND;
    this.#strecke = { von: rand, bis: this.#weltbreite - rand };
    this.#vorher = starte(this.#strecke);
    this.#jetzt = this.#vorher;
  }

  preload(): void {
    ladeFigurenbogen(this.load);
  }

  create(): void {
    legeBilderAn(this.textures);
    this.#ebenen = [new Tiefenebenen(this, HINTERGRUND)];
    this.#stelleFigurenAuf();
    if (this.#einstellungen.stufe === 1) {
      lasseSchnipselRegnen(this, this.#weltbreite, WELTHOEHE);
      this.#ebenen.push(new Tiefenebenen(this, [VORDERGRUND]));
      this.#licht = this.add.image(0, 0, LICHT).setOrigin(0).setScrollFactor(0);
    }
    this.#passeAn();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.#passeAn());
    if (!this.#einstellungen.messung) {
      this.#steuerung = new Steuerung(this.game.canvas);
    }
    meldeBereit();
  }

  override update(zeitMs: number, deltaMs: number): void {
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      this.#vorher = this.#jetzt;
      this.#jetzt = this.#bewege();
    }
    const eigener = mischeZustand(this.#vorher, this.#jetzt, this.#zeit.anteil);
    const vergangenS = Math.min(deltaMs / 1000, 0.1);
    const blick = { spieler: eigener.x, boden: BODEN, sicht: this.cameras.main.worldView };
    this.#publikum?.zeige(blick, zeitMs / 1000, vergangenS);
    this.#eigene?.zeige(eigener, BODEN, vergangenS);
    this.#gleicheAb(eigener, vergangenS);
    this.#folge(eigener.x);
  }

  /** Im Messlauf pendelt die Figur von selbst, damit Messungen vergleichbar bleiben. */
  #bewege(): Laeufer {
    if (this.#steuerung === undefined) {
      return schreite(this.#jetzt, this.#strecke, false);
    }
    const eingabe = this.#steuerung.stand.naechste();
    meldeBewegung(eingabe);
    return steuere(this.#jetzt, this.#strecke, eingabe);
  }

  #stelleFigurenAuf(): void {
    if (this.#einstellungen.messung) {
      this.#publikum = new Publikum(this, stelleDicht(FIGURENANZAHL, this.#weltbreite), 0);
    } else {
      stelleKulisseAuf(this, this.#weltbreite, BODEN);
      const spielend = this.#verbindung === undefined ? 1 : 2;
      this.#publikum = new Publikum(this, stelleInGruppen(FIGURENANZAHL - spielend), spielend);
    }
    this.#andere = new Papierfigur(this, 1);
    this.#eigene = new Papierfigur(this, 0);
  }

  #gleicheAb(eigener: Figurzustand, vergangenS: number): void {
    const uhr = performance.now();
    this.#verbindung?.sende(eigener, uhr);
    const anderer = this.#verbindung?.mitspieler(uhr);
    this.#andere?.setzeSichtbar(anderer !== undefined);
    if (anderer !== undefined) {
      this.#andere?.zeige(anderer, BODEN, vergangenS);
    }
    meldeMitspieler(anderer);
  }

  #passeAn(): void {
    const kamera = this.cameras.main;
    kamera.setOrigin(0).setZoom(this.scale.height / WELTHOEHE);
    for (const ebenen of this.#ebenen) {
      ebenen.passeAn(this.scale.width / kamera.zoom);
    }
    this.#licht?.setDisplaySize(this.scale.width / kamera.zoom, WELTHOEHE);
  }

  #folge(x: number): void {
    const kamera = this.cameras.main;
    const sichtbreite = this.scale.width / kamera.zoom;
    const rechts = Math.max(0, this.#weltbreite - sichtbreite);
    kamera.scrollX = Phaser.Math.Clamp(x - sichtbreite / 2, 0, rechts);
    for (const ebenen of this.#ebenen) {
      ebenen.verschiebe(kamera.scrollX);
    }
  }
}
