import type { Tonwahl } from '../kern/ablage.ts';
import { baueHalteknopf } from './halteknopf.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';
import type { Vollbild } from './vollbild.ts';

interface Auswahl {
  readonly album: () => void;
  readonly eltern: () => void;
  readonly zurKarte: () => void;
  /** Ergebnis ist der Titel des neuen Liedes. */
  readonly naechstesLied: () => string;
  readonly toene: (wahl: Tonwahl) => void;
  readonly ladeNeueFassung: () => void;
  readonly vollbild: Vollbild;
}

function baueSchalter(name: string, an: boolean, schalte: (an: boolean) => void) {
  const knopf = baueKnopf(name, () => {
    const neu = knopf.ariaPressed !== 'true';
    knopf.ariaPressed = String(neu);
    schalte(neu);
  });
  knopf.classList.add('schalter');
  knopf.ariaPressed = String(an);
  return knopf;
}

const TASTENHILFE =
  'Laufen: ← → oder A D · Springen: Leertaste · Fähigkeit: E · Wechseln: Q · Pause: Esc';

/** Rückgabewert des Fensters. Erst nach dem Schließen ist die Pause vorbei und die Szene darf wechseln. */
const ZUR_KARTE = 'karte';

/** Schaltet das Vollbild ein und spielt gleich weiter, denn es würde das offene Fenster verdecken. */
function baueVollbildknopf(vollbild: Vollbild, schliesse: () => void): HTMLButtonElement {
  const beschrifte = (an: boolean) => {
    knopf.textContent = an ? 'Vollbild beenden' : 'Vollbild';
  };
  const knopf = baueKnopf('', () => {
    if (vollbild.an) {
      vollbild.beende();
    } else {
      schliesse();
      vollbild.beginne();
    }
  });
  knopf.hidden = !vollbild.moeglich;
  beschrifte(vollbild.an);
  vollbild.beobachte(beschrifte);
  return knopf;
}

function baueTonschalter(tonwahl: Tonwahl, toene: Auswahl['toene']): HTMLElement {
  let wahl = tonwahl;
  const aendere = (teil: Partial<Tonwahl>) => {
    wahl = { ...wahl, ...teil };
    toene(wahl);
  };
  return baue(
    'div',
    'knopfreihe',
    baueSchalter('Musik', wahl.musik, (musik) => aendere({ musik })),
    baueSchalter('Geräusche', wahl.geraeusche, (geraeusche) => aendere({ geraeusche })),
  );
}

/** Pause mit Tonschaltern, Album, Vollbild und dem Zugang für Eltern. */
export class Pausenmenue {
  readonly fenster = baueFenster('pausenmenue', 'Pause');
  readonly #neueFassung: HTMLButtonElement;
  readonly #lied = baue('p', 'liedtitel');
  readonly #zurKarte = baueKnopf('Zur Karte', () => this.fenster.close(ZUR_KARTE));

  constructor(tonwahl: Tonwahl, auswahl: Auswahl) {
    const { album, eltern, zurKarte, toene, naechstesLied, ladeNeueFassung, vollbild } = auswahl;
    const weiter = baueKnopf('Weiterspielen', () => this.fenster.close(), 'knopf wichtig');
    weiter.autofocus = true;
    this.#neueFassung = baueKnopf('Neue Version laden', ladeNeueFassung);
    this.#neueFassung.hidden = true;
    this.fenster.addEventListener('close', () => {
      if (this.fenster.returnValue === ZUR_KARTE) {
        zurKarte();
      }
    });
    this.fenster.append(
      weiter,
      this.#zurKarte,
      this.#neueFassung,
      baue(
        'div',
        'knopfreihe',
        baueKnopf('Album', album),
        baueVollbildknopf(vollbild, () => this.fenster.close()),
      ),
      baueTonschalter(tonwahl, toene),
      baue(
        'div',
        'knopfreihe liedwahl',
        this.#lied,
        baueKnopf('Nächstes Lied', () => this.#nenneLied(naechstesLied())),
      ),
      baueHalteknopf('Für Eltern: 3 Sekunden halten', eltern),
      baue('p', 'tastenhilfe', TASTENHILFE),
    );
  }

  bieteNeueFassungAn(): void {
    this.#neueFassung.hidden = false;
  }

  /** Auf der Karte selbst führt kein Knopf dorthin. */
  bieteKarteAn(an: boolean): void {
    this.#zurKarte.hidden = !an;
  }

  oeffne(liedtitel: string): void {
    if (!this.fenster.open) {
      this.#nenneLied(liedtitel);
      this.fenster.returnValue = '';
      this.fenster.showModal();
    }
  }

  #nenneLied(titel: string): void {
    this.#lied.textContent = `♪ ${titel}`;
  }
}
