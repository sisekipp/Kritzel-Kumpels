import type { Haltung } from '../haltung.ts';
import { Feder } from './feder.ts';
import type { Gliedrolle } from './glieder.ts';
import { blinzelt, findeRegung } from './regungen.ts';
import { findeZiel } from './zielstellung.ts';
import type { Gliederlage, Zielstellung } from './zielstellung.ts';

/** Drehung im Uhrzeigersinn, solange die Figur nach rechts schaut, und Hub in Welteinheiten. */
export interface Gliedstellung {
  readonly dreh: number;
  readonly hub: number;
}

export type Gliederstellung = Readonly<Record<Gliedrolle, Gliedstellung>> & {
  readonly blinzelt: boolean;
};

export type Regungslage = Pick<
  Gliederlage,
  'haltung' | 'steigen' | 'schwimmt' | 'fliegt' | 'haengt' | 'jubelt' | 'balanciert'
> & {
  /** Zurückgelegter Weg in Welteinheiten, für alles, was rollt. */
  readonly weg: number;
};

const RADUMFANG = 34;
/** So weit hebt sich der Rumpf beim Laufen, damit die Beine länger wirken. */
const HOCHBEINIG = 9;
const KNIEHUB = 13;
const LANDESTOSS = 5;

/** Glieder, die keine eigene Absicht haben und nur mitgenommen werden. */
function schleife(haltung: Haltung, zeit: number, weg: number) {
  const { schritt, laufen, flug } = haltung;
  const wind = 0.5 * laufen + 0.7 * flug;
  return {
    rad: { dreh: weg / RADUMFANG, hub: 0 },
    schweif: { dreh: Math.sin(zeit * 9) * (0.12 + 0.2 * laufen) + flug * 0.3, hub: 0 },
    umhang: { dreh: wind * 0.55 + Math.sin(zeit * 13) * 0.12 * wind, hub: 0 },
    begleiter: {
      dreh: Math.sin(schritt) * 0.09 * laufen,
      hub: Math.abs(Math.sin(schritt)) * 13 * laufen + flug * 9,
    },
    schwebt: { dreh: Math.sin(zeit * 1.7) * 0.12, hub: Math.sin(zeit * 2.3) * 6 },
  };
}

/** Bewegt Arme, Beine und Kopf einer Figur passend zu dem, was sie gerade tut. */
export class Gliederspiel {
  readonly #versatz: number;
  readonly #federn = {
    beinVorn: new Feder(7, 0.75),
    beinHinten: new Feder(7, 0.75),
    arm: new Feder(3.4, 0.38),
    kopf: new Feder(3, 0.42),
  };
  #zeit = 0;
  #steht = 0;
  #landung = 0;

  /** `versatz` sorgt dafür, dass nicht alle Figuren zugleich blinzeln und winken. */
  constructor(versatz = 0) {
    this.#versatz = versatz;
  }

  folge(lage: Regungslage, vergangenS: number): Gliederstellung {
    const { haltung, weg } = lage;
    const { schritt, laufen, landung } = haltung;
    this.#zeit += vergangenS;
    this.#steht =
      laufen > 0.1 || haltung.flug > 0.1 || lage.balanciert ? 0 : this.#steht + vergangenS;
    if (landung > this.#landung) {
      this.#federn.kopf.stosse(LANDESTOSS);
      this.#federn.arm.stosse(-LANDESTOSS * 1.6);
    }
    this.#landung = landung;
    const regung = findeRegung(this.#steht, this.#versatz);
    const { beinVorn, beinHinten, arm, kopf } = this.#schwinge(
      findeZiel({ ...lage, zeit: this.#zeit, regung }),
      vergangenS,
    );
    const heben = Math.cos(schritt) * KNIEHUB * laufen;
    return {
      ...schleife(haltung, this.#zeit, weg),
      rumpf: { dreh: 0, hub: (HOCHBEINIG + Math.abs(Math.cos(schritt)) * 5) * laufen },
      kopf: { dreh: kopf, hub: 0 },
      arm: { dreh: -arm, hub: 0 },
      // Das Bein, das nach vorne schwingt, hebt sich vom Boden
      beinVorn: { dreh: -beinVorn, hub: Math.max(0, heben) },
      beinHinten: { dreh: -beinHinten, hub: Math.max(0, -heben) },
      blinzelt: regung.regung === 'schlafen' || blinzelt(this.#zeit, this.#versatz * 1.3),
    };
  }

  #schwinge(ziel: Zielstellung, vergangenS: number): Zielstellung {
    const { beinVorn, beinHinten, arm, kopf } = this.#federn;
    return {
      beinVorn: beinVorn.folge(ziel.beinVorn, vergangenS),
      beinHinten: beinHinten.folge(ziel.beinHinten, vergangenS),
      arm: arm.folge(ziel.arm, vergangenS),
      kopf: kopf.folge(ziel.kopf, vergangenS),
    };
  }
}
