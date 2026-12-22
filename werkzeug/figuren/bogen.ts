import sharp from 'sharp';

export interface Teil {
  readonly name: string;
  readonly bild: Buffer;
  readonly breite: number;
  readonly hoehe: number;
}

export interface Platz {
  readonly teil: Teil;
  readonly x: number;
  readonly y: number;
}

const BOGENKANTE = 2048;
const ABSTAND = 3;

/** Ordnet Teile zeilenweise an, die höchsten zuerst. Passt etwas nicht, bricht der Lauf ab. */
export function ordneAn(teile: readonly Teil[]): Platz[] {
  const plaetze: Platz[] = [];
  let [x, y, zeile] = [ABSTAND, ABSTAND, 0];
  for (const teil of [...teile].sort((a, b) => b.hoehe - a.hoehe)) {
    if (x + teil.breite + ABSTAND > BOGENKANTE) {
      [x, y, zeile] = [ABSTAND, y + zeile + ABSTAND, 0];
    }
    plaetze.push({ teil, x, y });
    x += teil.breite + ABSTAND;
    zeile = Math.max(zeile, teil.hoehe);
  }
  if (y + zeile + ABSTAND > BOGENKANTE) {
    throw new Error(`Die Figuren brauchen ${y + zeile} statt ${BOGENKANTE} Bildpunkte Höhe`);
  }
  return plaetze;
}

/** Beschreibung des Bogens in der Form, die Phaser als Atlas lädt. */
export function beschreibe(plaetze: readonly Platz[]): string {
  const eintraege = plaetze.map(({ teil, x, y }) => {
    const frame = { x, y, w: teil.breite, h: teil.hoehe };
    return [teil.name, { frame }] as const;
  });
  return JSON.stringify({ frames: Object.fromEntries(eintraege) });
}

export async function druckeBogen(plaetze: readonly Platz[], ziel: string): Promise<void> {
  await sharp({
    create: { width: BOGENKANTE, height: BOGENKANTE, channels: 4, background: '#ffffff00' },
  })
    .composite(plaetze.map(({ teil, x, y }) => ({ input: teil.bild, left: x, top: y })))
    .webp({ quality: 90, alphaQuality: 95 })
    .toFile(ziel);
}
