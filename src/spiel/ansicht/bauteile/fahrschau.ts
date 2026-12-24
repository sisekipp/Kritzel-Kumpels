import type Phaser from 'phaser';
import type { Riesenrad, Bauteile, Geysir, Reittier } from '../../kern/bauteile/teile.ts';
import { KEHRT_UM, laeuftMit } from '../../kern/bauteile/reittiere.ts';
import type { Ritte } from '../../kern/bauteile/reittiere.ts';
import { pustet } from '../../kern/bauteile/umgebung.ts';
import { BODENLINIE } from '../../kern/karte.ts';
import { BAUSCH } from '../levelbilder.ts';
import { DINOBLATT } from '../papier/fahrgeschaefte.ts';
import { RAND } from '../papier/pappteile.ts';
import { FEINHEIT } from '../papier/zeichenblatt.ts';
import { TEILBILD } from './bauteilbilder.ts';
import { FAHRBILD, geysirbild, kranzbild, staenderbild } from './fahrbilder.ts';

type Bild = Phaser.GameObjects.Image;

const MASS = 1 / FEINHEIT;
/** Beine von hinten nach vorne: Platz neben der Mitte und Versatz im Schritt. */
const BEINE = [
  { weit: -62, takt: 0 },
  { weit: 52, takt: Math.PI },
  { weit: -28, takt: Math.PI },
  { weit: 84, takt: 0 },
] as const;
const HUEFTHOEHE = 66;
/** Mitte des Rückens im gemalten Bild. */
const DINOMITTE = 149;
const SCHRITTWEITE = 42;
/** Davor steigen schon ein paar Blasen auf, damit man sich darauf einstellen kann. */
const VORWARNUNG = 0.12;
const BLASEN = 6;
/** So viele davon tanzen oben auf der Säule. */
const KRONE = 3;

interface Dinobild {
  readonly tier: Reittier;
  readonly rumpf: Bild;
  readonly beine: readonly Bild[];
}

interface Quelle {
  readonly geysir: Geysir;
  readonly saeule: Bild;
  readonly blasen: readonly Bild[];
}

interface Fahrlage {
  readonly uhr: number;
  readonly sekunden: number;
  readonly ritte: Ritte;
  /** Wo die Spielfigur gerade gezeichnet wird. */
  readonly figurX: number;
}

interface Blasenlage {
  /** Anteil des Wegs nach oben. */
  readonly hub: number;
  readonly mass: number;
  readonly deckt: number;
}

function gluckerbild(sekunden: number, nummer: number): Blasenlage {
  const hub = (sekunden * 1.1 + nummer / BLASEN) % 1;
  return { hub, mass: 0.5, deckt: 0.9 - hub * 0.6 };
}

function pustebild(sekunden: number, nummer: number): Blasenlage {
  const hub = (sekunden * 1.7 + nummer / BLASEN) % 1;
  return nummer < KRONE
    ? { hub: 0.96, mass: 1.8, deckt: 0.95 }
    : { hub, mass: 1 + hub, deckt: 0.9 - hub * 0.6 };
}

/** Riesenräder, Reittiere und Geysire. */
export class Fahrschau {
  readonly #szene: Phaser.Scene;
  readonly #kraenze: readonly { rad: Riesenrad; bild: Bild }[];
  readonly #dinos: readonly Dinobild[];
  readonly #quellen: readonly Quelle[];

  constructor(szene: Phaser.Scene, { riesenraeder, reittiere, geysire }: Bauteile, farbe: number) {
    this.#szene = szene;
    this.#kraenze = riesenraeder.map((rad) => ({ rad, bild: this.#stelleRad(rad) }));
    this.#quellen = geysire.map((geysir) => this.#fasseQuelle(geysir, farbe));
    this.#dinos = reittiere
      .filter(({ gleis }) => gleis === undefined)
      .map((tier) => ({
        tier,
        beine: BEINE.map(({ weit }) =>
          szene.add
            .image(0, 0, FAHRBILD.bein)
            .setOrigin(0.5, 0.1)
            .setScale(MASS)
            .setTint(Math.abs(weit) > 60 ? 0xc8_c8_d8 : 0xff_ff_ff),
        ),
        rumpf: szene.add
          .image(0, 0, FAHRBILD.dino)
          .setOrigin(DINOMITTE / DINOBLATT.breite, 1)
          .setScale(MASS),
      }));
  }

  zeige(lage: Fahrlage): void {
    for (const { rad, bild } of this.#kraenze) {
      bild.setRotation((lage.uhr / rad.dauer) * 2 * Math.PI);
    }
    this.#dinos.forEach((dino) => this.#zeigeDino(dino, lage));
    this.#quellen.forEach((quelle) => this.#zeigeQuelle(quelle, lage));
  }

  #stelleRad({ mitte, radius }: Riesenrad): Bild {
    const y = BODENLINIE - mitte.y;
    this.#szene.add
      .image(mitte.x, y - RAND - 10, staenderbild(mitte.y))
      .setOrigin(0.5, 0)
      .setScale(MASS);
    return this.#szene.add.image(mitte.x, y, kranzbild(radius)).setScale(MASS);
  }

  #fasseQuelle(geysir: Geysir, farbe: number): Quelle {
    const { links, rechts, unten, oben } = geysir.flaeche;
    const saeule = this.#szene.add
      .image((links + rechts) / 2, BODENLINIE - unten, TEILBILD.saeule)
      .setOrigin(0.5, 1)
      .setDisplaySize(rechts - links, oben - unten)
      .setTint(farbe);
    const blasen = Array.from({ length: BLASEN }, () =>
      this.#szene.add.image(0, 0, BAUSCH).setTint(farbe),
    );
    this.#szene.add
      .image((links + rechts) / 2, BODENLINIE - unten + RAND + 2, geysirbild(geysir))
      .setOrigin(0.5, 1)
      .setScale(MASS);
    return { geysir, saeule, blasen };
  }

  #zeigeDino({ tier, rumpf, beine }: Dinobild, { sekunden, ritte, figurX }: Fahrlage): void {
    const ritt = ritte.get(tier.id) ?? { weg: 0, leer: 0 };
    // Unter der gezeichneten Figur, sonst zitterte der Dino gegen ihre gemischte Bewegung
    const getragen = ritte.has(tier.id) && laeuftMit(ritt);
    const weg = getragen ? Math.min(tier.laenge, Math.max(0, figurX - tier.ort.x)) : ritt.weg;
    const schritt = weg / SCHRITTWEITE;
    const x = tier.ort.x + weg;
    const boden = BODENLINIE - tier.ort.y;
    const sichtbar = Math.min(1, (KEHRT_UM - ritt.leer) / 30);
    const atmet = Math.sin(sekunden * 2.4) * 0.012;
    rumpf
      .setPosition(x, boden)
      .setScale(MASS * (1 - atmet), MASS)
      .setAlpha(sichtbar);
    beine.forEach((bein, i) => {
      const { weit, takt } = BEINE[i] ?? BEINE[0];
      const phase = schritt + takt;
      bein
        .setPosition(x + weit - 8, boden - HUEFTHOEHE - Math.max(0, Math.cos(phase)) * 7)
        .setRotation(Math.sin(phase) * 0.42)
        .setAlpha(sichtbar);
    });
  }

  #zeigeQuelle({ geysir, saeule, blasen }: Quelle, { uhr, sekunden }: Fahrlage): void {
    const { flaeche, dauer } = geysir;
    const [mitte, hoch] = [(flaeche.links + flaeche.rechts) / 2, flaeche.oben - flaeche.unten];
    const anteil = (uhr % dauer) / dauer;
    const an = pustet(geysir, uhr);
    const druck = an ? Math.min(1, anteil * 12, (0.5 - anteil) * 12) : 0;
    const wallen = 1 + Math.sin(sekunden * 21) * 0.04;
    saeule
      .setVisible(an)
      .setDisplaySize((flaeche.rechts - flaeche.links) * 0.9 * wallen, hoch * druck)
      .setAlpha(0.95);
    const kuendigtAn = anteil > 1 - VORWARNUNG;
    const [steigt, schwankt] = an ? [hoch * druck, 34] : [70, 14];
    blasen.forEach((blase, i) => {
      const { hub, mass, deckt } = (an ? pustebild : gluckerbild)(sekunden, i);
      const x = mitte + Math.sin(sekunden * 7 + i * 2) * schwankt;
      blase
        .setVisible(an || kuendigtAn)
        .setPosition(x, BODENLINIE - flaeche.unten - 30 - hub * steigt)
        .setScale(MASS * mass)
        .setAlpha(deckt);
    });
  }
}
