import Phaser from 'phaser';
import { WELTHOEHE } from '../kern/leinwand.ts';
import type { Stufe } from '../kern/leinwand.ts';
import { SCHNIPSEL_JE_STUFE } from '../kern/qualitaet.ts';
import type { Punkt } from '../kern/welt.ts';
import { LICHT } from './bilder.ts';
import type { Ebene } from './papier/welten/weltbild.ts';
import { KONFETTI, lasseSchnipselRegnen } from './schnipselregen.ts';
import { Tiefenebenen } from './tiefenebenen.ts';
import { Vordergrund } from './vordergrund.ts';

/** Kamera und alles, was sich mit ihr verschiebt: Hintergründe, Büschel und Licht. */
export class Buehne {
  readonly #szene: Phaser.Scene;
  readonly #weltbreite: number;
  readonly #hinten: Tiefenebenen;
  #vorne: Vordergrund | undefined;
  #licht: Phaser.GameObjects.Image | undefined;
  #schnipsel: Phaser.GameObjects.Particles.ParticleEmitter | undefined;

  constructor(szene: Phaser.Scene, weltbreite: number, ebenen: readonly Ebene[]) {
    this.#szene = szene;
    this.#weltbreite = weltbreite;
    this.#hinten = new Tiefenebenen(szene, ebenen);
    const passeAn = () => this.passeAn();
    szene.scale.on(Phaser.Scale.Events.RESIZE, passeAn);
    szene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      szene.scale.off(Phaser.Scale.Events.RESIZE, passeAn);
    });
    this.passeAn();
  }

  /** Erst nach allen Figuren aufrufen, damit Halme und Licht davor liegen. */
  stelleVorneAuf(stufe: Stufe, wetter = KONFETTI): void {
    this.#schnipsel = lasseSchnipselRegnen(this.#szene, {
      breite: this.#weltbreite,
      hoehe: WELTHOEHE,
      wetter,
    });
    this.#vorne = new Vordergrund(this.#szene, stufe);
    this.#licht = this.#szene.add.image(0, 0, LICHT).setOrigin(0).setScrollFactor(0);
    this.setzeStufe(stufe);
    this.passeAn();
  }

  setzeStufe(stufe: Stufe): void {
    this.#vorne?.setzeStufe(stufe);
    this.#licht?.setVisible(stufe < 4);
    if (this.#schnipsel !== undefined) {
      this.#schnipsel.maxAliveParticles = SCHNIPSEL_JE_STUFE[stufe];
      this.#schnipsel.setVisible(stufe < 4);
    }
  }

  get sichtbreite(): number {
    return this.#szene.scale.width / this.#szene.cameras.main.zoom;
  }

  /** Ort in der Welt unter einem Finger, gemessen in Bildpunkten des Fensters. */
  ortUnter(fensterX: number, fensterY: number): Punkt {
    const links = this.#szene.cameras.main.scrollX;
    return {
      x: links + (fensterX / innerWidth) * this.sichtbreite,
      y: (fensterY / innerHeight) * WELTHOEHE,
    };
  }

  passeAn(): void {
    const kamera = this.#szene.cameras.main;
    kamera.setOrigin(0).setZoom(this.#szene.scale.height / WELTHOEHE);
    this.#hinten.passeAn(this.sichtbreite);
    this.#licht?.setDisplaySize(this.sichtbreite, WELTHOEHE);
  }

  /** Hält die Stelle x in der Bildmitte, ohne über die Ränder der Welt hinauszuschauen. */
  folge(x: number): void {
    const rechts = Math.max(0, this.#weltbreite - this.sichtbreite);
    const kameraX = Phaser.Math.Clamp(x - this.sichtbreite / 2, 0, rechts);
    this.#szene.cameras.main.scrollX = kameraX;
    this.#hinten.verschiebe(kameraX);
    this.#vorne?.verschiebe(kameraX);
  }
}
