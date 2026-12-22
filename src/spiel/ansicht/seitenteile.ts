/** Baut ein Element mit Klasse und Inhalt. Text landet immer als Text, nie als HTML. */
export function baue<Art extends keyof HTMLElementTagNameMap>(
  art: Art,
  klasse: string,
  ...inhalt: (Node | string)[]
): HTMLElementTagNameMap[Art] {
  const element = document.createElement(art);
  element.className = klasse;
  element.append(...inhalt);
  return element;
}

export function baueKnopf(text: string, beiKlick: () => void, klasse = 'knopf'): HTMLButtonElement {
  const knopf = baue('button', klasse, text);
  knopf.type = 'button';
  knopf.addEventListener('click', beiKlick);
  return knopf;
}

/** Einfarbiges Zeichen aus einem festen Pfad in einem Feld von 100 × 100. */
export function baueZeichen(pfad: string, drehung = 0): SVGSVGElement {
  const raum = 'http://www.w3.org/2000/svg';
  const bild = document.createElementNS(raum, 'svg');
  bild.setAttribute('viewBox', '0 0 100 100');
  bild.setAttribute('aria-hidden', 'true');
  const form = document.createElementNS(raum, 'path');
  form.setAttribute('d', pfad);
  form.setAttribute('transform', `rotate(${drehung} 50 50)`);
  bild.append(form);
  return bild;
}

/** Fenster über dem Spiel. Der Browser hält Tastatur und Vorlesehilfe darin fest. */
export function baueFenster(klasse: string, titel: string): HTMLDialogElement {
  const ueberschrift = baue('h2', '', titel);
  const fenster = baue('dialog', `fenster ${klasse}`, ueberschrift);
  fenster.ariaLabel = titel;
  document.body.append(fenster);
  return fenster;
}

export function istFensterOffen(): boolean {
  return document.querySelector('dialog[open]') !== null;
}
