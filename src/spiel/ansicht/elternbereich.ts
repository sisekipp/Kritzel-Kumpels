import { leseSpielcode, zeigeSpielcode } from '../../protokoll/spielcode.ts';
import type { Fortschritt } from '../netz/fortschritt.ts';
import { DATENSCHUTZ } from './datenschutz.ts';
import { baueEinrichtung } from './einrichtung.ts';
import { baueLoeschbereich } from './loeschbereich.ts';
import { baue, baueFenster, baueKnopf } from './seitenteile.ts';

const MELDUNGEN = {
  stand: 'Geladen. Der Fortschritt beider Geräte ist jetzt zusammengelegt.',
  unbekannt: 'Diesen Spielcode gibt es nicht. Auf diesem Gerät hat sich nichts geändert.',
  geloescht: 'Dieser Spielstand wurde gelöscht. Auf diesem Gerät hat sich nichts geändert.',
  fehler: 'Gerade keine Verbindung. Bitte später noch einmal versuchen.',
  ungueltig:
    'Das ist kein vollständiger Spielcode. Er hat 12 Zeichen, zum Beispiel 7K3M Q9TX 2BWD.',
} as const;

/** Spielcode, Laden, Löschen und Datenschutz, nur für Erwachsene gedacht. */
export class Elternbereich {
  readonly #fortschritt: Fortschritt;
  readonly #fenster = baueFenster('eltern', 'Für Eltern');
  readonly #code = baue('output', 'spielcode');
  readonly #erklaerung = baue('p', '');
  readonly #neuerCode = baueKnopf('Neuen Spielcode erstellen', () => this.#erneuere());
  readonly #eingabe = baue('input', '');
  readonly #meldung = baue('p', 'meldung');

  /** `neuBeginnen` läuft, nachdem alles gelöscht wurde. */
  constructor(fortschritt: Fortschritt, neuBeginnen: () => void) {
    this.#fortschritt = fortschritt;
    this.#code.ariaLabel = 'Spielcode';
    this.#meldung.role = 'status';
    this.#fenster.append(
      baue('h3', '', 'Spielcode'),
      this.#code,
      this.#erklaerung,
      this.#neuerCode,
      baue('h3', '', 'Auf diesem Gerät weiterspielen'),
      this.#baueEingabe(),
      this.#meldung,
      baueEinrichtung(),
      baueLoeschbereich(fortschritt, neuBeginnen),
      baue('h3', '', 'Datenschutz'),
      ...DATENSCHUTZ.map((absatz) => baue('p', '', absatz)),
      baueKnopf('Zurück', () => this.#fenster.close()),
    );
  }

  /** Sichert sofort, damit der angezeigte Code auf einem anderen Gerät gleich gilt. */
  oeffne(): void {
    this.#meldung.textContent = '';
    this.#fortschritt.gleicheAb();
    this.#zeigeCode();
    this.#fenster.showModal();
  }

  #zeigeCode(): void {
    const { codeGeloescht, code } = this.#fortschritt;
    this.#code.value = zeigeSpielcode(code);
    this.#code.hidden = codeGeloescht;
    this.#neuerCode.hidden = !codeGeloescht;
    this.#erklaerung.textContent = codeGeloescht
      ? 'Der Spielstand zu diesem Code wurde auf einem anderen Gerät gelöscht. Hier ist er noch da, wird aber nicht mehr online gesichert.'
      : 'Mit diesem Code geht es auf einem anderen Gerät weiter. Wer ihn kennt, kann den Spielstand laden und löschen.';
  }

  #erneuere(): void {
    this.#fortschritt.beginneMitNeuemCode();
    this.#fortschritt.gleicheAb();
    this.#zeigeCode();
  }

  #baueEingabe(): HTMLFormElement {
    this.#eingabe.ariaLabel = 'Spielcode eingeben';
    this.#eingabe.placeholder = 'XXXX XXXX XXXX';
    this.#eingabe.autocomplete = 'off';
    this.#eingabe.autocapitalize = 'characters';
    this.#eingabe.spellcheck = false;
    this.#eingabe.maxLength = 20;
    const laden = baue('button', 'knopf', 'Laden');
    const formular = baue('form', 'knopfreihe', this.#eingabe, laden);
    formular.addEventListener('submit', (ereignis) => {
      ereignis.preventDefault();
      void this.#lade();
    });
    return formular;
  }

  async #lade(): Promise<void> {
    const code = leseSpielcode(this.#eingabe.value);
    this.#meldung.textContent = 'Einen Moment …';
    const ergebnis = code === undefined ? 'ungueltig' : await this.#fortschritt.uebernimm(code);
    this.#meldung.textContent = MELDUNGEN[ergebnis];
    this.#zeigeCode();
  }
}
