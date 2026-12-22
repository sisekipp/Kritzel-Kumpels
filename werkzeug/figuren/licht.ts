import type { Bild } from './bild.ts';
import type { Maske } from './maske.ts';

const ZELLE = 34;
const UMKREIS = 1;
const STRICHSTAERKE = 1.7;

type Gitter = (spalte: number, zeile: number) => number;

/** Hellster üblicher Wert je Zelle: das Papier, auch wenn Striche darüber laufen. */
function papierwerte({ breite, hoehe, farben }: Bild, maske: Maske, kanal: number): Gitter {
  const spalten = Math.ceil(breite / ZELLE);
  const zellen = Array.from({ length: spalten * Math.ceil(hoehe / ZELLE) }, (): number[] => []);
  for (let i = 0; i < breite * hoehe; i += 1) {
    if (maske.punkte[i] === 1) {
      const zelle =
        Math.floor(Math.floor(i / breite) / ZELLE) * spalten + Math.floor((i % breite) / ZELLE);
      zellen[zelle]?.push(farben[i * 3 + kanal] ?? 0);
    }
  }
  const hell = zellen.map((werte) => werte.sort((a, b) => a - b)[Math.floor(werte.length * 0.8)]);
  return (spalte, zeile) =>
    spalte < 0 || spalte >= spalten ? 0 : (hell[zeile * spalten + spalte] ?? 0);
}

function hellsteUmgebung(gitter: Gitter): Gitter {
  return (spalte, zeile) => {
    let hell = 0;
    for (let dy = -UMKREIS; dy <= UMKREIS; dy += 1) {
      for (let dx = -UMKREIS; dx <= UMKREIS; dx += 1) {
        hell = Math.max(hell, gitter(spalte + dx, zeile + dy));
      }
    }
    return hell;
  };
}

function mischeZwischen(gitter: Gitter, x: number, y: number): number {
  const [gx, gy] = [x / ZELLE - 0.5, y / ZELLE - 0.5];
  const [sx, sy] = [Math.floor(gx), Math.floor(gy)];
  const [ax, ay] = [gx - sx, gy - sy];
  const oben = gitter(sx, sy) * (1 - ax) + gitter(sx + 1, sy) * ax;
  const unten = gitter(sx, sy + 1) * (1 - ax) + gitter(sx + 1, sy + 1) * ax;
  return oben * (1 - ay) + unten * ay;
}

/** Entfernt Schatten und Farbstich aus einem Foto, sodass das Papier überall weiß ist. */
export function gleicheLichtAus(bild: Bild, maske: Maske): Bild {
  const farben = new Uint8Array(bild.farben.length);
  for (let kanal = 0; kanal < 3; kanal += 1) {
    const gitter = hellsteUmgebung(papierwerte(bild, maske, kanal));
    for (let i = 0; i < bild.breite * bild.hoehe; i += 1) {
      const papier = mischeZwischen(gitter, i % bild.breite, Math.floor(i / bild.breite));
      const anteil = Math.min(1, ((bild.farben[i * 3 + kanal] ?? 0) / Math.max(60, papier)) * 1.14);
      farben[i * 3 + kanal] = 255 * anteil ** STRICHSTAERKE;
    }
  }
  return { ...bild, farben };
}
