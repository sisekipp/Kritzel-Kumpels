import type { Figurzustand } from '../../protokoll/nachrichten.ts';

const wurzel = document.documentElement;
let zuletztSichtbar: boolean | undefined;

/** Zustände am Dokument, an denen End-to-End-Tests das gezeichnete Spiel erkennen. */
export function meldeBereit(): void {
  wurzel.dataset['spiel'] = 'bereit';
}

export function meldeMitspieler(zustand: Figurzustand | undefined): void {
  const sichtbar = zustand !== undefined;
  if (sichtbar !== zuletztSichtbar) {
    zuletztSichtbar = sichtbar;
    wurzel.dataset['mitspieler'] = sichtbar ? 'da' : 'weg';
  }
}
