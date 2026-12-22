import { baue, baueFenster } from './seitenteile.ts';

/** Bittet im Hochformat mit einem Bild ums Zurückdrehen und meldet jede Änderung. */
export function ueberwacheFormat(beiHochformat: (hochkant: boolean) => void): void {
  const fenster = baueFenster('drehhinweis', 'Bitte drehen');
  fenster.append(baue('div', 'drehbild'));
  fenster.addEventListener('cancel', (ereignis) => ereignis.preventDefault());
  const hochformat = matchMedia('(orientation: portrait)');
  const pruefe = () => {
    beiHochformat(hochformat.matches);
    if (hochformat.matches) {
      fenster.showModal();
    } else {
      fenster.close();
    }
  };
  hochformat.addEventListener('change', pruefe);
  if (hochformat.matches) {
    pruefe();
  }
}
