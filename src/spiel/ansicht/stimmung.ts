import type Phaser from 'phaser';
import { BODENLINIE } from '../kern/karte.ts';
import type { Punkt } from '../kern/welt.ts';
import { STIFTE_JE_LEVEL } from '../../protokoll/spielstand.ts';
import type { Weltbild } from './papier/welten/weltbild.ts';

const LAMPE = 'lampenschein';
/** Kleines Bild, stark vergrößert: Dunkelheit braucht keine scharfen Kanten. */
const LAMPENBLATT = 256;
/** Reicht in jeder Lage über den ganzen Bildschirm hinaus. */
const LAMPENGROESSE = 5200;
/** So weit leuchtet die Lampe, als Anteil des halben Bilds. */
const HELL = { innen: 0.07, aussen: 0.23 } as const;
const NACHT = '12, 8, 40';
/** Mit so vielen Stiften ist das Malbuch fertig ausgemalt. */
const GENUG = STIFTE_JE_LEVEL * 0.7;
const BLEICH = 0.8;

function maleSchein(textur: Phaser.Textures.CanvasTexture): void {
  const halb = LAMPENBLATT / 2;
  const { context } = textur;
  const schein = context.createRadialGradient(halb, halb, 0, halb, halb, halb);
  schein.addColorStop(0, `rgba(${NACHT}, 0)`);
  schein.addColorStop(HELL.innen, `rgba(${NACHT}, 0.04)`);
  schein.addColorStop(HELL.aussen, `rgba(${NACHT}, 0.58)`);
  schein.addColorStop(1, `rgba(${NACHT}, 0.68)`);
  context.fillStyle = schein;
  context.fillRect(0, 0, LAMPENBLATT, LAMPENBLATT);
  textur.refresh();
}

/** Licht und Farbe über dem ganzen Bild: eine Lampe im Dunkeln oder ein Malbuch, das bunt wird. */
export class Stimmung {
  readonly #szene: Phaser.Scene;
  readonly #lampe: Phaser.GameObjects.Image | undefined;
  readonly #faerbung: Phaser.Filters.ColorMatrix | undefined;
  #bunt = 0;

  constructor(szene: Phaser.Scene, { stimmung }: Pick<Weltbild, 'stimmung'>) {
    this.#szene = szene;
    if (stimmung === 'dunkel') {
      const textur = szene.textures.exists(LAMPE)
        ? null
        : szene.textures.createCanvas(LAMPE, LAMPENBLATT, LAMPENBLATT);
      if (textur !== null) {
        maleSchein(textur);
      }
      this.#lampe = szene.add.image(0, 0, LAMPE).setDisplaySize(LAMPENGROESSE, LAMPENGROESSE);
    }
    if (stimmung === 'wirdBunt') {
      this.#faerbung = szene.cameras.main.filters.external.addColorMatrix();
      this.#faerbung.colorMatrix.saturate(-BLEICH);
    }
  }

  zeige({ x, y }: Punkt, stifte: number, sekunden: number): void {
    // Die Flamme flackert ein wenig
    const groesse =
      LAMPENGROESSE * (1 + Math.sin(sekunden * 7) * 0.008 + Math.sin(sekunden * 3) * 0.012);
    this.#lampe?.setPosition(x, BODENLINIE - y - 90).setDisplaySize(groesse, groesse);
    if (this.#faerbung?.active === true) {
      this.#faerbe(this.#faerbung, Math.min(1, stifte / GENUG));
    }
  }

  /** Die Farbe fließt langsam nach, und ganz am Ende braucht es den Filter nicht mehr. */
  #faerbe(faerbung: Phaser.Filters.ColorMatrix, ziel: number): void {
    this.#bunt = Math.min(ziel, this.#bunt + 0.004);
    faerbung.colorMatrix.reset();
    faerbung.colorMatrix.saturate(-BLEICH * (1 - this.#bunt));
    if (this.#bunt === 1) {
      faerbung.setActive(false);
      this.#szene.cameras.main.filters.external.remove(faerbung);
    }
  }
}
