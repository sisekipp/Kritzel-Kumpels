import Phaser from 'phaser';
import { ladeFigurenbogen } from './figurenbogen.ts';

/** Das Laden aus dem Netz füllt die erste Hälfte des Balkens, das Malen die zweite. */
const ANTEIL_NETZ = 0.5;
const MALZEIT_MS = 12;

interface Ladeauftrag {
  readonly auftraege: (texturen: Phaser.Textures.TextureManager) => readonly (() => void)[];
  readonly zeige: (anteil: number) => void;
  readonly fertig: (szene: Phaser.Scene) => void;
}

/** Lädt den Figurenbogen und malt danach alle Bilder, verteilt auf mehrere Bilder der Anzeige. */
export class Ladeszene extends Phaser.Scene {
  readonly #auftrag: Ladeauftrag;
  #offen: (() => void)[] = [];
  #anzahl = 1;

  constructor(auftrag: Ladeauftrag) {
    super('laden');
    this.#auftrag = auftrag;
  }

  preload(): void {
    this.load.on(Phaser.Loader.Events.PROGRESS, (anteil: number) => {
      this.#auftrag.zeige(anteil * ANTEIL_NETZ);
    });
    ladeFigurenbogen(this.load);
  }

  create(): void {
    this.#offen = [...this.#auftrag.auftraege(this.textures)];
    this.#anzahl = this.#offen.length;
  }

  override update(): void {
    const ende = performance.now() + MALZEIT_MS;
    while (this.#offen.length > 0 && performance.now() < ende) {
      this.#offen.shift()?.();
    }
    const gemalt = 1 - this.#offen.length / this.#anzahl;
    this.#auftrag.zeige(ANTEIL_NETZ + gemalt * (1 - ANTEIL_NETZ));
    if (this.#offen.length === 0) {
      this.#auftrag.fertig(this);
    }
  }
}
