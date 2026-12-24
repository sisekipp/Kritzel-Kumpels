import Phaser from 'phaser';
import { ladeFigurenbogen } from './figurenbogen.ts';
import { ladeGliederbogen } from './figur/gliederbogen.ts';
import { Malschlange } from './malschlange.ts';

/** Das Laden aus dem Netz füllt die erste Hälfte des Balkens, das Malen die zweite. */
const ANTEIL_NETZ = 0.5;

interface Ladeauftrag {
  readonly auftraege: (texturen: Phaser.Textures.TextureManager) => readonly (() => void)[];
  readonly zeige: (anteil: number) => void;
  readonly fertig: (szene: Phaser.Scene) => void;
}

/** Lädt den Figurenbogen und malt danach die ersten Bilder. */
export class Ladeszene extends Phaser.Scene {
  readonly #auftrag: Ladeauftrag;
  #schlange = new Malschlange([]);

  constructor(auftrag: Ladeauftrag) {
    super('laden');
    this.#auftrag = auftrag;
  }

  preload(): void {
    this.load.on(Phaser.Loader.Events.PROGRESS, (anteil: number) => {
      this.#auftrag.zeige(anteil * ANTEIL_NETZ);
    });
    ladeFigurenbogen(this.load);
    ladeGliederbogen(this.load);
  }

  create(): void {
    this.#schlange = new Malschlange(this.#auftrag.auftraege(this.textures));
  }

  override update(): void {
    const gemalt = this.#schlange.maleWeiter();
    this.#auftrag.zeige(ANTEIL_NETZ + gemalt * (1 - ANTEIL_NETZ));
    if (gemalt === 1) {
      this.#auftrag.fertig(this);
    }
  }
}
