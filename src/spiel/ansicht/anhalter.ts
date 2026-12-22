import type Phaser from 'phaser';

/** Hält das Spiel an, auch wenn die nächste Szene erst während der Pause beginnt. */
export class Anhalter {
  #szene: Phaser.Scene | undefined;
  #haelt = false;

  /** Von jeder Szene am Ende ihres Aufbaus gerufen. */
  begleite(szene: Phaser.Scene): void {
    this.#szene = szene;
    if (this.#haelt) {
      szene.scene.pause();
    }
  }

  setze(haelt: boolean): void {
    if (haelt === this.#haelt) {
      return;
    }
    this.#haelt = haelt;
    if (haelt) {
      this.#szene?.scene.pause();
    } else {
      this.#szene?.scene.resume();
    }
  }

  get haelt(): boolean {
    return this.#haelt;
  }
}
