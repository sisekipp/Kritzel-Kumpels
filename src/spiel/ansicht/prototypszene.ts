import Phaser from 'phaser';
import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { schreite, starte } from '../kern/bewegung.ts';
import type { Laeufer } from '../kern/bewegung.ts';
import { WELTHOEHE } from '../kern/leinwand.ts';
import { mischeZustand } from '../kern/mischen.ts';
import { Zeitschritt } from '../kern/zeitschritt.ts';
import type { Verbindung } from '../netz/verbindung.ts';
import { FIGURENANZAHL, HINTERGRUND, legeBilderAn, VORDERGRUND } from './bilder.ts';
import { Papierfigur } from './papierfigur.ts';
import { lasseSchnipselRegnen } from './schnipselregen.ts';
import { meldeBereit, meldeMitspieler } from './testspuren.ts';
import { Tiefenebenen } from './tiefenebenen.ts';

const WELTBREITE = 3600;
const BODEN = 872;
const STRECKE = { von: 200, bis: WELTBREITE - 200 };

/** Belastungsszene für den Messlauf: Tiefenebenen, 40 Figuren, 150 Schnipsel, bis zu zwei Läufer. */
export class Prototypszene extends Phaser.Scene {
  readonly #einstellungen: Einstellungen;
  readonly #verbindung: Verbindung | undefined;
  readonly #zeit = new Zeitschritt();
  readonly #zuschauer: Papierfigur[] = [];
  #ebenen: Tiefenebenen[] = [];
  #eigene: Papierfigur | undefined;
  #andere: Papierfigur | undefined;
  #vorher: Laeufer = starte(STRECKE);
  #jetzt: Laeufer = starte(STRECKE);
  #springt = false;

  constructor(einstellungen: Einstellungen, verbindung: Verbindung | undefined) {
    super('prototyp');
    this.#einstellungen = einstellungen;
    this.#verbindung = verbindung;
  }

  create(): void {
    legeBilderAn(this.textures);
    this.#ebenen = [new Tiefenebenen(this, HINTERGRUND)];
    this.#stelleFigurenAuf();
    if (this.#einstellungen.stufe === 1) {
      lasseSchnipselRegnen(this, WELTBREITE, WELTHOEHE);
      this.#ebenen.push(new Tiefenebenen(this, [VORDERGRUND]));
    }
    this.#passeAn();
    this.scale.on(Phaser.Scale.Events.RESIZE, () => this.#passeAn());
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => {
      this.#springt = true;
    });
    meldeBereit();
  }

  override update(zeitMs: number, deltaMs: number): void {
    for (let i = this.#zeit.vergangen(deltaMs); i > 0; i -= 1) {
      this.#vorher = this.#jetzt;
      this.#jetzt = schreite(this.#jetzt, STRECKE, this.#springt);
      this.#springt = false;
    }
    const eigener = mischeZustand(this.#vorher, this.#jetzt, this.#zeit.anteil);
    const sekunden = zeitMs / 1000;
    this.#eigene?.zeige(eigener, BODEN, sekunden);
    this.#zuschauer.forEach((figur, i) => {
      const x = ((i + 0.5) * WELTBREITE) / this.#zuschauer.length;
      figur.zeige({ x, y: 0, blick: 1 }, BODEN - 30 - (i % 3) * 22, sekunden);
    });
    this.#gleicheAb(eigener, sekunden);
    this.#folge(eigener.x);
  }

  #stelleFigurenAuf(): void {
    for (let nummer = 0; nummer < FIGURENANZAHL; nummer += 1) {
      this.#zuschauer.push(new Papierfigur(this, nummer, nummer));
    }
    this.#andere = new Papierfigur(this, 1);
    this.#eigene = new Papierfigur(this, 0);
  }

  #gleicheAb(eigener: Figurzustand, sekunden: number): void {
    const uhr = performance.now();
    this.#verbindung?.sende(eigener, uhr);
    const anderer = this.#verbindung?.mitspieler(uhr);
    this.#andere?.setzeSichtbar(anderer !== undefined);
    if (anderer !== undefined) {
      this.#andere?.zeige(anderer, BODEN, sekunden);
    }
    meldeMitspieler(anderer);
  }

  #passeAn(): void {
    const kamera = this.cameras.main;
    kamera.setOrigin(0).setZoom(this.scale.height / WELTHOEHE);
    for (const ebenen of this.#ebenen) {
      ebenen.passeAn(this.scale.width / kamera.zoom);
    }
  }

  #folge(x: number): void {
    const kamera = this.cameras.main;
    const sichtbreite = this.scale.width / kamera.zoom;
    const rechts = Math.max(0, WELTBREITE - sichtbreite);
    kamera.scrollX = Phaser.Math.Clamp(x - sichtbreite / 2, 0, rechts);
    for (const ebenen of this.#ebenen) {
      ebenen.verschiebe(kamera.scrollX);
    }
  }
}
