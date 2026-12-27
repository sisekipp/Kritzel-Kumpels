import Phaser from 'phaser';
import { erstelleBericht } from '../../kern/bericht.ts';
import type { Einstellungen } from '../../kern/einstellungen.ts';
import { Messreihe } from '../../kern/messreihe.ts';
import type { Verbindung } from '../../netz/verbindung.ts';
import { Tafel } from './tafel.ts';
import { Zeichenzaehler } from './zeichenzaehler.ts';

const VORLAUF_MS = 3000;
const HOECHSTRATE = 130;

class Messung {
  readonly #tafel = new Tafel();
  readonly #abstaende: Messreihe;
  readonly #rechenzeiten: Messreihe;
  readonly #zaehler: Zeichenzaehler;
  #schrittbeginn = 0;
  #meisteAufrufe = 0;

  constructor(
    private readonly spiel: Phaser.Game,
    private readonly einstellungen: Einstellungen,
    private readonly verbindung: Verbindung | undefined,
  ) {
    const platz = Math.ceil(einstellungen.dauerSekunden * HOECHSTRATE);
    this.#abstaende = new Messreihe(platz);
    this.#rechenzeiten = new Messreihe(platz);
    if (!(spiel.renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer)) {
      throw new TypeError('Die Messung braucht WebGL');
    }
    this.#zaehler = new Zeichenzaehler(spiel.renderer.gl);
  }

  beginne(): void {
    const { events } = this.spiel;
    const { PRE_STEP, POST_RENDER } = Phaser.Core.Events;
    events.on(PRE_STEP, () => {
      this.#schrittbeginn = performance.now();
      this.#zaehler.nimm();
    });
    events.on(POST_RENDER, () => {
      this.#rechenzeiten.merke(performance.now() - this.#schrittbeginn);
      this.#meisteAufrufe = Math.max(this.#meisteAufrufe, this.#zaehler.nimm());
    });
    requestAnimationFrame((start) => this.#messeBild(start, start));
  }

  #messeBild(start: number, vorher: number): void {
    requestAnimationFrame((jetzt) => {
      this.#abstaende.merke(jetzt - vorher);
      const laeuftNoch = jetzt - start < this.einstellungen.dauerSekunden * 1000;
      // Ein überlasteter Rechner zeichnet in dieser Zeit vielleicht noch gar nichts
      if (laeuftNoch || this.#meisteAufrufe === 0) {
        this.#messeBild(start, jetzt);
      } else {
        this.#beende();
      }
    });
  }

  #beende(): void {
    const { width, height } = this.spiel.scale;
    this.#tafel.zeigeErgebnis(erstelleBericht(this.#abstaende, this.#rechenzeiten), {
      stufe: this.einstellungen.stufe,
      aufloesung: `${width} × ${height}`,
      zeichenaufrufe: this.#meisteAufrufe,
      umlaufzeitMs: this.verbindung?.umlaufzeitMs,
    });
  }
}

/** Misst nach kurzem Vorlauf, damit Laden und erstes Zeichnen das Ergebnis nicht verfälschen. */
export function starteMessung(
  spiel: Phaser.Game,
  einstellungen: Einstellungen,
  verbindung: Verbindung | undefined,
): void {
  spiel.events.once(Phaser.Core.Events.READY, () => {
    setTimeout(() => new Messung(spiel, einstellungen, verbindung).beginne(), VORLAUF_MS);
  });
}
