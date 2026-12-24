import type Phaser from 'phaser';
import { BODENLINIE } from '../../kern/karte.ts';
import { SAEULENBREITE, Wasserflaeche } from '../../kern/wasserflaeche.ts';
import type { Kasten, Punkt } from '../../kern/welt.ts';

const WASSERFARBE = 0x3f_b4_dc;
const KAMMFARBE = 0x9f_e2_f2;
const SCHAUMFARBE = 0xf2_fc_ff;
/** Reicht unter die Laufkante, damit auch der vordere Bodenstreifen nass aussieht. */
const WASSERTIEFE = 46;
const KAMMTIEFE = 17;
const SCHAUMBREITE = 6;

interface Becken {
  readonly kasten: Kasten;
  readonly flaeche: Wasserflaeche;
}

/** Durchscheinendes Wasser vor den Figuren, das beim Eintauchen Wellen schlägt. */
export class Wasserschau {
  readonly #kamera: Phaser.Cameras.Scene2D.Camera;
  readonly #zeichnung: Phaser.GameObjects.Graphics;
  readonly #becken: readonly Becken[];

  constructor(szene: Phaser.Scene, gewaesser: readonly Kasten[]) {
    this.#kamera = szene.cameras.main;
    this.#zeichnung = szene.add.graphics();
    this.#becken = gewaesser.map((kasten) => ({
      kasten,
      flaeche: new Wasserflaeche(kasten.links, kasten.rechts),
    }));
  }

  platsche({ x }: Punkt, tempo: number): void {
    this.#becken.forEach(({ flaeche }) => flaeche.stosse(x, tempo));
  }

  zeige(sekunden: number, vergangenS: number): void {
    const { left, right } = this.#kamera.worldView;
    this.#zeichnung.clear();
    for (const becken of this.#becken) {
      if (becken.kasten.rechts > left && becken.kasten.links < right) {
        becken.flaeche.schwinge(vergangenS);
        this.#male(becken, sekunden, { left, right });
      }
    }
  }

  #male({ kasten, flaeche }: Becken, sekunden: number, bild: { left: number; right: number }) {
    const { links, rechts, unten, oben } = kasten;
    const erste = Math.max(0, Math.floor((bild.left - links) / SAEULENBREITE));
    const letzte = Math.min(flaeche.anzahl - 1, Math.ceil((bild.right - links) / SAEULENBREITE));
    const kante = Array.from({ length: Math.max(0, letzte - erste + 1) }, (_, i) => ({
      x: Math.min(rechts, links + (erste + i) * SAEULENBREITE),
      y: BODENLINIE - oben - flaeche.hoehe(erste + i, sekunden),
    }));
    const grund = BODENLINIE - unten + WASSERTIEFE;
    this.#zeichnung.fillStyle(WASSERFARBE, 0.42);
    this.#fuelle(kante, () => grund);
    this.#zeichnung.fillStyle(KAMMFARBE, 0.55);
    this.#fuelle(kante, (y) => y + KAMMTIEFE);
    this.#zeichnung.fillStyle(SCHAUMFARBE, 0.9);
    this.#fuelle(kante, (y) => y + SCHAUMBREITE);
  }

  /** Füllt zwischen der Wasserkante und einer Linie darunter, Säule für Säule. */
  #fuelle(kante: readonly Punkt[], bis: (y: number) => number): void {
    kante.slice(1).forEach((b, i) => {
      const a = kante[i] ?? b;
      this.#zeichnung.fillTriangle(a.x, a.y, b.x, b.y, a.x, bis(a.y));
      this.#zeichnung.fillTriangle(b.x, b.y, b.x, bis(b.y), a.x, bis(a.y));
    });
  }
}
