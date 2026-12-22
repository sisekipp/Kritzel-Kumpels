import type { Tonwahl } from '../kern/ablage.ts';
import { baueHalteknopf } from './halteknopf.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';

interface Auswahl {
  readonly album: () => void;
  readonly eltern: () => void;
  readonly toene: (wahl: Tonwahl) => void;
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

/** Pause mit Tonschaltern, Album und dem Zugang für Eltern. */
export class Pausenmenue {
  readonly fenster = baueFenster('pausenmenue', 'Pause');

  constructor(tonwahl: Tonwahl, { album, eltern, toene }: Auswahl) {
    let wahl = tonwahl;
    const aendere = (teil: Partial<Tonwahl>) => {
      wahl = { ...wahl, ...teil };
      toene(wahl);
    };
    const weiter = baueKnopf('Weiterspielen', () => this.fenster.close(), 'knopf wichtig');
    weiter.autofocus = true;
    this.fenster.append(
      weiter,
      baueKnopf('Album', album),
      baue(
        'div',
        'knopfreihe',
        baueSchalter('Musik', wahl.musik, (musik) => aendere({ musik })),
        baueSchalter('Geräusche', wahl.geraeusche, (geraeusche) => aendere({ geraeusche })),
      ),
      baueHalteknopf('Für Eltern: 3 Sekunden halten', eltern),
      baue(
        'p',
        'tastenhilfe',
        'Laufen: ← → oder A D · Springen: Leertaste · Fähigkeit: E · Wechseln: Q · Pause: Esc',
      ),
    );
  }

  oeffne(): void {
    if (!this.fenster.open) {
      this.fenster.showModal();
    }
  }
}
