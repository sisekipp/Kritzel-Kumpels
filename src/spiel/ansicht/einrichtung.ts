import { waehleEinrichtung } from '../kern/geraet.ts';
import type { Einrichtung } from '../kern/geraet.ts';
import { liesGeraetelage } from './geraetelage.ts';
import { baue, baueKnopf } from './seitenteile.ts';

const TEXTE: Record<Einrichtung, string> = {
  fertig: '',
  knopf: 'Als App hat das Spiel ein eigenes Symbol, keine Browserleisten und startet ohne Netz.',
  apple:
    'In Safari auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“. Als App hat das Spiel keine Browserleisten und startet ohne Netz. Womöglich beginnt sie mit leerem Album: Dann den Spielcode von hier in der App eingeben.',
  browsermenue:
    'Im Menü des Browsers „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen. Dann hat das Spiel keine Browserleisten und startet ohne Netz.',
};

/** Die Rückfrage, mit der Chrome und Edge das Einrichten anbieten. Andere Browser kennen sie nicht. */
type Angebot = Event & { prompt(): unknown };

function istAngebot(ereignis: Event): ereignis is Angebot {
  return 'prompt' in ereignis && typeof ereignis.prompt === 'function';
}

/** Hilft Eltern, das Spiel als App auf den Home-Bildschirm zu legen. */
export function baueEinrichtung(): HTMLElement {
  let angebot: Angebot | undefined;
  const text = baue('p', '');
  const knopf = baueKnopf('Als App installieren', () => {
    void angebot?.prompt();
    // Der Browser erlaubt jedes Angebot nur einmal
    angebot = undefined;
    zeige();
  });
  const bereich = baue('section', '', baue('h3', '', 'Als App'), text, knopf);
  const zeige = () => {
    const weg = waehleEinrichtung(liesGeraetelage(), angebot !== undefined);
    bereich.hidden = weg === 'fertig';
    knopf.hidden = weg !== 'knopf';
    text.textContent = TEXTE[weg];
  };
  addEventListener('beforeinstallprompt', (ereignis) => {
    if (istAngebot(ereignis)) {
      ereignis.preventDefault();
      angebot = ereignis;
      zeige();
    }
  });
  zeige();
  return bereich;
}
