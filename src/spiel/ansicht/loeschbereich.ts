import type { Fortschritt } from '../netz/fortschritt.ts';
import { baue, baueKnopf } from './seitenteile.ts';

const FRAGE = 'Wirklich alles löschen? Figuren, Buntstifte und Spielcode sind dann weg.';
const NUR_HIER =
  'Auf diesem Gerät ist alles gelöscht. Online ist der Spielstand noch nicht gelöscht, weil die Verbindung fehlt.';

/** Löschen mit Rückfrage. Fehlt die Verbindung, bleibt das sichtbar und lässt sich wiederholen. */
export function baueLoeschbereich(fortschritt: Fortschritt, neuBeginnen: () => void): HTMLElement {
  const frage = baue('p', 'meldung');
  frage.role = 'status';
  const knoepfe = baue('div', 'knopfreihe');
  const zeige = (text: string, ...auswahl: HTMLButtonElement[]) => {
    frage.textContent = text;
    knoepfe.replaceChildren(...auswahl);
  };
  const beende = (erledigt: boolean) => {
    if (erledigt) {
      zeige('Alles gelöscht.', baueKnopf('Neu beginnen', neuBeginnen));
    } else {
      const nochmal = () => void fortschritt.holeLoeschenNach().then(beende);
      zeige(
        NUR_HIER,
        baueKnopf('Noch einmal versuchen', nochmal),
        baueKnopf('Neu beginnen', neuBeginnen),
      );
    }
  };
  const loesche = () => {
    zeige('Einen Moment …');
    void fortschritt.loesche().then(beende);
  };
  const ruhe = () => {
    zeige(
      '',
      baueKnopf('Spielstand löschen', () => {
        zeige(FRAGE, baueKnopf('Ja, löschen', loesche, 'knopf gefahr'), baueKnopf('Nein', ruhe));
      }),
    );
  };
  ruhe();
  return baue('section', '', baue('h3', '', 'Löschen'), frage, knoepfe);
}
