import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from './antrieb.ts';
import type { Aufzeichnung } from './aufzeichnung.ts';
import { Durchgang } from './durchgang.ts';
import type { Level } from './level.ts';
import { Selbstlauf } from './selbstlauf.ts';

/** So weit läuft der Freund voraus, dann bleibt er stehen und schaut sich um. */
const VORSPRUNG = 620;
/** Ist er so weit zurück, legt er einen Zahn zu. */
const RUECKSTAND = 500;
/** Kurz vor dem Ziel lässt er der Spielfigur den Vortritt. */
const VOR_DEM_ZIEL = 330;

/**
 * Ein Freund läuft um die Wette. Er folgt einem aufgezeichneten Weg durch dasselbe Level, wartet
 * aber, wenn er zu weit vorne ist. So bleibt es knapp, und jedes Kind kann gewinnen.
 */
export class Wettlauf {
  readonly #durchgang: Durchgang;
  readonly #kennung: Figurkennung;
  readonly #ende: number;
  #wartet = false;

  constructor(level: Level, kennung: Figurkennung, aufzeichnung: Aufzeichnung) {
    const eingaben = new Selbstlauf(aufzeichnung, (zu) => void this.#durchgang.wechsle(zu));
    this.#durchgang = new Durchgang(level, { eingaben, funde: [] });
    this.#kennung = kennung;
    this.#ende = level.ziel.x - VOR_DEM_ZIEL;
  }

  get auftritt(): Auftritt {
    const { auftritt } = this.#durchgang.spieler;
    const kennung = this.#kennung;
    return this.#wartet
      ? { ...auftritt, kennung, blick: -1, laeuft: false, amBoden: true }
      : { ...auftritt, kennung };
  }

  schreite(vorne: number): void {
    const { auftritt, figur } = this.#durchgang.spieler;
    const { x, amBoden } = auftritt;
    // Mit dem Hüpfzauber federt ihn der Boden sofort wieder ab; auch dann hat er ihn gerade berührt
    const huepft = figur.vorfaelle.some(({ art, id }) => art === 'gefedert' && id === '');
    // In der Luft bleibt niemand stehen, also wartet er erst nach der Landung
    this.#wartet = (amBoden || huepft) && (x > vorne + VORSPRUNG || x > this.#ende);
    if (this.#wartet) {
      return;
    }
    this.#durchgang.schreite();
    if (x < vorne - RUECKSTAND) {
      this.#durchgang.schreite();
    }
  }
}
