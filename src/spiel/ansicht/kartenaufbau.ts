import type Phaser from 'phaser';
import { levelstand } from '../../protokoll/spielstand.ts';
import type { Spielstand } from '../../protokoll/spielstand.ts';
import { STARTFIGUR } from '../kern/figurendaten.ts';
import { istGeschafft, KARTENBREITE, STATIONEN, zaehleOffene } from '../kern/weltkarte.ts';
import type { Station } from '../kern/weltkarte.ts';
import { FIGURENBOGEN } from './figurenbogen.ts';
import { kaertchenmass, platzAufKaertchen } from './heimkehr.ts';
import { BLAETTER, KARTENWEG, KARTENWOLKE, MARKENBILD, stationsbild } from './kartenbilder.ts';
import { KAERTCHENBILD, STERNBILD } from './levelbilder.ts';
import { KACHELBREITE } from './papier/kachel.ts';
import { SCHEIBENMITTE, STATIONSBLATT, STERNPLAETZE } from './papier/stationsbild.ts';
import type { Stationslage } from './papier/stationsbild.ts';
import { FEINHEIT } from './papier/zeichenblatt.ts';

const MARKENABSTAND = 44;
/** So viel Platz bleibt zwischen Wegmarken und Stationen. */
const STATIONSRAND = 84;
const KAERTCHENMASS = 0.5;
const PLAETZE = 9;
const AUFDECKEN_MS = 130;
/** Sehr breite Fenster schauen über den Kartenrand hinaus. */
const MEERBLAU = '#74bfe0';

interface Wegmarke {
  readonly bild: Phaser.GameObjects.Image;
  /** Station, zu der dieses Wegstück führt. */
  readonly nach: number;
}

function findeLage(station: Station, istOffen: boolean, stand: Spielstand): Stationslage {
  if (!istOffen) {
    return 'zu';
  }
  return istGeschafft(station, stand) ? 'geschafft' : 'offen';
}

/** Alles, was auf der Weltkarte liegt. Was sich mit dem Fortschritt ändert, frischt `zeige` auf. */
export class Kartenaufbau {
  readonly #szene: Phaser.Scene;
  readonly #marken: readonly Wegmarke[];
  readonly #scheiben: ReadonlyMap<Station, Phaser.GameObjects.Image>;
  readonly #sterne: Phaser.GameObjects.Layer;
  readonly #funde: Phaser.GameObjects.Layer;
  readonly #zuhause = STATIONEN[0] ?? { x: 0, y: 0 };

  constructor(szene: Phaser.Scene) {
    this.#szene = szene;
    szene.cameras.main.setBackgroundColor(MEERBLAU);
    BLAETTER.forEach((name, i) => {
      szene.add
        .image(i * KACHELBREITE, 0, name)
        .setOrigin(0)
        .setScale(1 / FEINHEIT);
    });
    this.#marken = this.#legeMarken();
    this.#scheiben = new Map(
      STATIONEN.filter(({ art }) => art !== 'zuhause').map((station) => [
        station,
        szene.add
          .image(station.x, station.y, stationsbild(station.nummer, 'zu'))
          .setOrigin(SCHEIBENMITTE.x / STATIONSBLATT.breite, SCHEIBENMITTE.y / STATIONSBLATT.hoehe)
          .setScale(1 / FEINHEIT),
      ]),
    );
    szene.add
      .image(this.#zuhause.x, this.#kaertchenfuss, KAERTCHENBILD)
      .setOrigin(0.5, 1)
      .setScale(KAERTCHENMASS / FEINHEIT);
    this.#sterne = szene.add.layer();
    this.#funde = szene.add.layer();
  }

  /** Stellt den Fortschritt dar. Stationen ab `neuAb` gehen mit einer kleinen Feier auf. */
  zeige(stand: Spielstand, neuAb = STATIONEN.length): void {
    const offen = zaehleOffene(STATIONEN, stand);
    const neue = this.#marken.filter(({ nach }) => nach >= neuAb && nach < offen);
    for (const { bild, nach } of this.#marken) {
      bild.setTexture(nach < offen ? MARKENBILD.offen : MARKENBILD.zu);
    }
    neue.forEach(({ bild }, i) => this.#lassAufgehen(bild, i * AUFDECKEN_MS));
    STATIONEN.forEach((station, i) => {
      const scheibe = this.#scheiben.get(station);
      scheibe?.setTexture(stationsbild(station.nummer, findeLage(station, i < offen, stand)));
      if (scheibe !== undefined && i >= neuAb && i < offen) {
        this.#lassAufgehen(scheibe, neue.length * AUFDECKEN_MS);
      }
    });
    this.#klebeSterne(stand);
    this.#klebeFunde(stand);
  }

  /** Die Scheibe schüttelt sich: Hier geht es noch nicht weiter. */
  schuettle(nummer: number): void {
    const station = STATIONEN[nummer];
    const scheibe = station && this.#scheiben.get(station);
    if (scheibe !== undefined) {
      this.#szene.tweens.killTweensOf(scheibe);
      scheibe.setRotation(-0.06).setScale(1 / FEINHEIT);
      this.#szene.tweens.add({
        targets: scheibe,
        rotation: 0.06,
        duration: 70,
        yoyo: true,
        repeat: 2,
        onComplete: () => scheibe.setRotation(0),
      });
    }
  }

  /** Watte zieht langsam über die Karte. Erst nach der Figur aufrufen, damit sie davor schwebt. */
  lassWolkenZiehen(): void {
    for (const [x, y, dauer] of [
      [300, 120, 90_000],
      [1350, 70, 120_000],
      [2150, 170, 105_000],
      [2900, 90, 110_000],
      [3600, 150, 95_000],
      [4300, 80, 80_000],
    ] as const) {
      const wolke = this.#szene.add
        .image(x, y, KARTENWOLKE)
        .setScale(1 / FEINHEIT)
        .setAlpha(0.92);
      this.#szene.tweens.add({
        targets: wolke,
        x: KARTENBREITE - 200,
        duration: dauer * (1 - x / KARTENBREITE),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  get #kaertchenfuss(): number {
    return this.#zuhause.y - 34;
  }

  #legeMarken(): Wegmarke[] {
    return KARTENWEG.halte.slice(1).flatMap((bis, i) => {
      const [von, ende] = [(KARTENWEG.halte[i] ?? 0) + STATIONSRAND, bis - STATIONSRAND];
      const anzahl = Math.floor((ende - von) / MARKENABSTAND) + 1;
      return Array.from({ length: anzahl }, (_, nummer) => {
        const ort = KARTENWEG.ortBei(von + ((ende - von) * nummer) / (anzahl - 1));
        const bild = this.#szene.add.image(ort.x, ort.y, MARKENBILD.zu).setScale(1 / FEINHEIT);
        return { bild, nach: i + 1 };
      });
    });
  }

  #lassAufgehen(bild: Phaser.GameObjects.Image, wartenMs: number): void {
    bild.setScale(0);
    this.#szene.tweens.add({
      targets: bild,
      scale: 1 / FEINHEIT,
      delay: 500 + wartenMs,
      duration: 380,
      ease: 'Back.easeOut',
    });
  }

  /** Über jedem geschafften Level zeigen drei Sterne, was noch zu holen ist. */
  #klebeSterne(stand: Spielstand): void {
    this.#sterne.removeAll(true);
    for (const { x, y, nummer } of STATIONEN) {
      const { geschafft, sterne } = levelstand(stand, nummer);
      const plaetze = geschafft ? STERNPLAETZE : [];
      plaetze.forEach((platz, i) => {
        const name = ((sterne >> i) & 1) === 1 ? STERNBILD.an : STERNBILD.aus;
        const bild = this.#szene.add.image(x + platz.x, y + platz.y, name);
        this.#sterne.add(bild.setScale(platz.mass / FEINHEIT));
      });
    }
  }

  /** Wer schon gefunden ist, klebt wieder auf dem Kärtchen, soweit dort Platz ist. */
  #klebeFunde({ figuren }: Spielstand): void {
    this.#funde.removeAll(true);
    const gefunden = figuren.filter((kennung) => kennung !== STARTFIGUR).slice(0, PLAETZE);
    gefunden.forEach((kennung, nummer) => {
      const platz = platzAufKaertchen(nummer);
      const [x, y] = [
        this.#zuhause.x + platz.x * KAERTCHENMASS,
        this.#kaertchenfuss + platz.y * KAERTCHENMASS,
      ];
      const bild = this.#szene.add.image(x, y, FIGURENBOGEN, kennung);
      bild.setScale(kaertchenmass(kennung, platz.hoehe) * KAERTCHENMASS);
      this.#funde.add(bild);
    });
  }
}
