import type Phaser from 'phaser';
import { zeichneWeich } from './unschaerfe.ts';

/** Bildpunkte je Welteinheit in allen gezeichneten Bildern. */
export const FEINHEIT = 1.5;

export type Stift = CanvasRenderingContext2D;

export interface Blattmasse {
  readonly breite: number;
  readonly hoehe: number;
  /** Radius der Unschärfe in Welteinheiten; ohne Angabe bleibt das Bild scharf. */
  readonly unschaerfe?: number;
}

/** Legt ein Bild an, lässt es in Welteinheiten bemalen und lädt es in den Grafikspeicher. */
export function bemale(
  texturen: Phaser.Textures.TextureManager,
  name: string,
  { breite, hoehe, unschaerfe = 0 }: Blattmasse,
  male: (stift: Stift) => void,
): Phaser.Textures.CanvasTexture {
  const bild = texturen.createCanvas(name, breite * FEINHEIT, hoehe * FEINHEIT);
  if (bild === null) {
    throw new Error(`Bild „${name}“ gibt es schon`);
  }
  zeichneWeich(bild.getContext(), unschaerfe * FEINHEIT, (stift) => {
    stift.scale(FEINHEIT, FEINHEIT);
    stift.lineCap = 'round';
    stift.lineJoin = 'round';
    male(stift);
  });
  bild.refresh();
  return bild;
}
