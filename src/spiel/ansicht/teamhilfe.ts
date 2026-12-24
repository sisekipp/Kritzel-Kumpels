import type Phaser from 'phaser';
import type { Durchgang } from '../kern/durchgang.ts';
import { BODENLINIE } from '../kern/karte.ts';
import type { Level } from '../kern/level.ts';
import { findeGebrauchten } from '../kern/team.ts';
import type { Kumpelstelle } from '../kern/team.ts';
import { HINDERNISBILD } from './bauteile/hindernisbilder.ts';
import { FIGURENBOGEN } from './figurenbogen.ts';
import type { Levelmelder } from './levelmeldung.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const MASS = 1 / FEINHEIT;
/** So hoch über der Stelle hängt das Schild. */
const HOEHE = 400;
const EINRUECKEN = 90;
/** Größe des Bildes im Schild. */
const BILDGROESSE = 104;

interface Schild {
  readonly stelle: Kumpelstelle;
  readonly tafel: Phaser.GameObjects.Image;
  readonly bild: Phaser.GameObjects.Image;
}

/** Runde Schilder zeigen, wer an einer Stelle gebraucht wird, und der Wechselknopf bietet ihn an. */
export class Teamhilfe {
  readonly #level: Level;
  readonly #melder: Pick<Levelmelder, 'figur'>;
  readonly #schilder: readonly Schild[];
  #gemeldet: string | undefined;

  constructor(szene: Phaser.Scene, level: Level, melder: Pick<Levelmelder, 'figur'>) {
    this.#level = level;
    this.#melder = melder;
    this.#schilder = level.kumpelstellen.map((stelle) => {
      const tafel = szene.add.image(0, 0, HINDERNISBILD.schild).setOrigin(0.5, 0.44);
      const bild = szene.add.image(0, 0, FIGURENBOGEN, stelle.kennung);
      bild.setScale(BILDGROESSE / Math.max(bild.width, bild.height));
      return { stelle, tafel, bild };
    });
  }

  zeige(durchgang: Durchgang, sekunden: number): void {
    const { naechste, gebraucht } = durchgang;
    const stand = `${naechste} ${gebraucht}`;
    if (stand !== this.#gemeldet) {
      this.#gemeldet = stand;
      this.#melder.figur(durchgang);
    }
    for (const schild of this.#schilder) {
      this.#bewege(schild, durchgang, sekunden);
    }
  }

  /** Ist die Figur schon da, oder ist alles erledigt, verschwindet das Schild. */
  #bewege({ stelle, tafel, bild }: Schild, durchgang: Durchgang, sekunden: number): void {
    const { flaeche, kennung } = stelle;
    const nurHier = { hindernisse: this.#level.hindernisse, kumpelstellen: [stelle] };
    const offen =
      kennung !== durchgang.spieler.auftritt.kennung &&
      findeGebrauchten(nurHier, durchgang.zustand, flaeche) !== undefined;
    const wiegt = Math.sin(sekunden * 2.4 + flaeche.links);
    const x = flaeche.links + EINRUECKEN;
    const y = BODENLINIE - Math.max(0, flaeche.unten) - HOEHE + wiegt * 9;
    tafel
      .setVisible(offen)
      .setPosition(x, y)
      .setScale(MASS * (1 + Math.sin(sekunden * 5) * 0.03));
    bild
      .setVisible(offen)
      .setPosition(x, y)
      .setRotation(wiegt * 0.08);
  }
}
