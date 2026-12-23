import type { Figurzustand } from '../../protokoll/nachrichten.ts';
import type { Eingabe } from '../kern/eingabe.ts';

const wurzel = document.documentElement;
/** Der Ort im Level steht nur grob am Dokument, damit nicht jedes Bild eine Änderung auslöst. */
const ORTSRASTER = 50;
let zuletztSichtbar: boolean | undefined;
let zuletztGelaufen: Eingabe['laufen'] | undefined;
let inDerLuft = false;
let zuletztRaster: number | undefined;
let zuletztHoehe: number | undefined;

/** Zustände am Dokument, an denen End-to-End-Tests das gezeichnete Spiel erkennen. */
export function meldeBereit(szene: string): void {
  wurzel.dataset['szene'] = szene;
  wurzel.dataset['spiel'] = 'bereit';
}

interface Levelort {
  readonly x: number;
  readonly y: number;
  readonly amBoden: boolean;
}

export function meldeLevelort({ x, y, amBoden }: Levelort): void {
  if (amBoden === inDerLuft) {
    inDerLuft = !amBoden;
    wurzel.dataset['luft'] = inDerLuft ? 'ja' : 'nein';
  }
  const raster = Math.round(x / ORTSRASTER);
  if (raster !== zuletztRaster) {
    zuletztRaster = raster;
    wurzel.dataset['ort'] = String(raster * ORTSRASTER);
  }
  const hoehe = Math.floor(y / ORTSRASTER);
  if (hoehe !== zuletztHoehe) {
    zuletztHoehe = hoehe;
    wurzel.dataset['hoehe'] = String(hoehe * ORTSRASTER);
  }
}

/** Nummer der Station, auf der die Figur steht. */
export function meldeStation(station: number | undefined): void {
  wurzel.dataset['station'] = String(station ?? 'unterwegs');
}

export function meldeMitspieler(zustand: Figurzustand | undefined): void {
  const sichtbar = zustand !== undefined;
  if (sichtbar !== zuletztSichtbar) {
    zuletztSichtbar = sichtbar;
    wurzel.dataset['mitspieler'] = sichtbar ? 'da' : 'weg';
  }
}

export function meldeBewegung({ laufen, springt }: Eingabe): void {
  if (laufen !== zuletztGelaufen) {
    zuletztGelaufen = laufen;
    wurzel.dataset['laeuft'] = laufen === 0 ? 'nein' : laufen < 0 ? 'links' : 'rechts';
  }
  if (springt) {
    wurzel.dataset['gesprungen'] = 'ja';
  }
}
