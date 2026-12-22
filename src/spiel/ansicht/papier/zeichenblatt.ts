import type Phaser from 'phaser';

/** Bildpunkte je Welteinheit in allen gezeichneten Bildern. */
export const FEINHEIT = 1.5;

export type Stift = CanvasRenderingContext2D;

/** Legt ein Bild an, lässt es in Welteinheiten bemalen und lädt es in den Grafikspeicher. */
export function bemale(
  texturen: Phaser.Textures.TextureManager,
  name: string,
  masse: { readonly breite: number; readonly hoehe: number },
  male: (stift: Stift) => void,
): Phaser.Textures.CanvasTexture {
  const bild = texturen.createCanvas(name, masse.breite * FEINHEIT, masse.hoehe * FEINHEIT);
  if (bild === null) {
    throw new Error(`Bild „${name}“ gibt es schon`);
  }
  const stift = bild.getContext();
  stift.scale(FEINHEIT, FEINHEIT);
  stift.lineCap = 'round';
  stift.lineJoin = 'round';
  male(stift);
  bild.refresh();
  return bild;
}
