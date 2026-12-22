type Stift = CanvasRenderingContext2D;

function neuesBlatt(breite: number, hoehe: number): Stift {
  const blatt = document.createElement('canvas');
  blatt.width = Math.ceil(breite);
  blatt.height = Math.ceil(hoehe);
  const stift = blatt.getContext('2d');
  if (stift === null) {
    throw new Error('Kein Zeichenblatt verfügbar');
  }
  stift.imageSmoothingQuality = 'high';
  return stift;
}

function uebertrage({ canvas }: Stift, breite: number, hoehe: number): Stift {
  const kopie = neuesBlatt(breite, hoehe);
  kopie.drawImage(canvas, 0, 0, kopie.canvas.width, kopie.canvas.height);
  return kopie;
}

/** Schrittweise verkleinert und wieder vergrößert: Jede Stufe macht das Bild weicher. */
function verwische(scharf: Stift, radius: number): Stift {
  const { width, height } = scharf.canvas;
  const stufen = Math.max(1, Math.round(Math.log2(radius)));
  const faktor = Math.max(1.2, radius) ** (1 / stufen);
  let bild = scharf;
  for (let i = 1; i <= stufen; i += 1) {
    bild = uebertrage(bild, width / faktor ** i, height / faktor ** i);
  }
  for (let i = stufen - 1; i >= 0; i -= 1) {
    bild = uebertrage(bild, width / faktor ** i, height / faktor ** i);
  }
  return bild;
}

/**
 * Zeichnet unscharf wie ein Foto mit geringer Tiefenschärfe. Safari 16 kennt `filter` auf der
 * Zeichenfläche nicht, deshalb entsteht die Unschärfe durch Verkleinern.
 */
export function zeichneWeich(ziel: Stift, radius: number, male: (stift: Stift) => void): void {
  if (radius === 0) {
    male(ziel);
    return;
  }
  const { width, height } = ziel.canvas;
  const rand = Math.ceil(radius * 3);
  const scharf = neuesBlatt(width + 2 * rand, height + 2 * rand);
  scharf.translate(rand, rand);
  male(scharf);
  ziel.drawImage(verwische(scharf, radius).canvas, -rand, -rand);
}
