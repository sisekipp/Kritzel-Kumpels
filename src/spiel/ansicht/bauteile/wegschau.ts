import type Phaser from 'phaser';
import { istReise, ortDesGriffs } from '../../kern/bauteile/griffe.ts';
import type { Reise, Taktbrett } from '../../kern/bauteile/neuteile.ts';
import { findeTaktlage } from '../../kern/bauteile/taktbretter.ts';
import type { Bauteile } from '../../kern/bauteile/teile.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { stelle } from '../levelbau.ts';
import { SEILKACHEL } from '../papier/wegteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import type { Gast } from './reiseschau.ts';
import { taktbild, WEGBILD } from './wegbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** So hoch über dem Griff läuft das Seil. */
const SEILHOEHE = 62;
/** Mitte eines Portals über den Füßen. */
const PORTALMITTE = 118;
const PORTALFARBEN = [0x5c_c4_ff, 0xff_8a_d0, 0x8f_e0_6e, 0xff_b8_4a];
const RUECKWEG_S = 0.9;

interface Rolle {
  readonly reise: Reise;
  readonly bild: Bild;
  letzter: number;
  freiSeit: number;
}

/** Seilbahnen, Portale und Bretter, die im Takt auftauchen. */
export class Wegschau {
  readonly #rollen: readonly Rolle[];
  readonly #portale: readonly Bild[];
  readonly #bretter: readonly { brett: Taktbrett; bild: Bild }[];

  constructor(szene: Phaser.Scene, { griffe, taktbretter }: Bauteile) {
    const reisen = griffe.filter(istReise);
    this.#portale = reisen
      .filter(({ art }) => art === 'portal')
      .flatMap(({ ort, weg }, nummer) =>
        [0, 1].map((anteil) =>
          szene.add
            .image(
              ort.x + weg.x * anteil,
              BODENLINIE - ort.y - weg.y * anteil - PORTALMITTE,
              WEGBILD.portal,
            )
            .setTint(PORTALFARBEN[nummer % PORTALFARBEN.length] ?? 0xff_ff_ff),
        ),
      );
    this.#rollen = reisen
      .filter(({ art }) => art === 'seilbahn')
      .map((reise) => {
        const { ort, weg } = reise;
        szene.add
          .tileSprite(
            ort.x - 20,
            BODENLINIE - ort.y - SEILHOEHE,
            Math.hypot(weg.x, weg.y) + 40,
            SEILKACHEL.hoehe,
            WEGBILD.seil,
          )
          .setOrigin(0, 0.5)
          .setTileScale(MASS)
          .setRotation(-Math.atan2(weg.y, weg.x));
        const bild = szene.add.image(0, 0, WEGBILD.rolle).setOrigin(0.5, 0.24).setScale(MASS);
        return { reise, bild, letzter: 0, freiSeit: -Infinity };
      });
    this.#bretter = taktbretter.map((brett) => ({
      brett,
      bild: stelle(szene, taktbild(brett), brett),
    }));
  }

  zeige({ griff, griffzeit }: Gast, uhr: number, sekunden: number): void {
    for (const rolle of this.#rollen) {
      this.#bewegeRolle(rolle, rolle.reise.id === griff ? griffzeit : undefined, sekunden);
    }
    this.#portale.forEach((bild, i) => {
      const puls = 1 + Math.sin(sekunden * 3 + i) * 0.04;
      bild
        .setScale(MASS * puls, MASS * (2 - puls))
        .setFlipX(Math.floor(sekunden * 5 + i) % 2 === 0);
    });
    for (const { brett, bild } of this.#bretter) {
      const lage = findeTaktlage(brett, Math.floor(uhr));
      const deckt = { da: 1, flackert: Math.floor(uhr / 5) % 2 === 0 ? 0.45 : 1, fort: 0.16 };
      bild.setAlpha(deckt[lage]);
    }
  }

  /** Nach der Fahrt rollt der Griff von selbst zurück an den Anfang. */
  #bewegeRolle(rolle: Rolle, faehrt: number | undefined, sekunden: number): void {
    const { reise, bild } = rolle;
    if (faehrt !== undefined) {
      rolle.letzter = Math.min(faehrt, reise.dauer);
      rolle.freiSeit = sekunden;
    }
    const zurueck = Math.min(1, (sekunden - rolle.freiSeit) / RUECKWEG_S);
    const { x, y } = ortDesGriffs(reise, 0, rolle.letzter * (1 - zurueck));
    bild.setPosition(x, BODENLINIE - y - SEILHOEHE);
  }
}
