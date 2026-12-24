import sharp from 'sharp';
import type { Figurgelenke, Gelenk } from './gelenke.ts';
import { abstand } from './maske.ts';

/** Weißer Papierrand an frisch geschnittenen Kanten. */
const SCHNITTRAND = 3.5;
/** So weit reicht der Hals unter den Kopf, in Prozent der Höhe. */
const HALSLAENGE = 5;
const PAPIER = [247, 243, 233] as const;

export interface Zeichnung {
  readonly breite: number;
  readonly hoehe: number;
  /** Rot, Grün, Blau und Deckkraft je Bildpunkt. */
  readonly punkte: Uint8Array;
}

/** Deckkraft je Bildpunkt zwischen 0 und 1. */
type Flaeche = Float64Array;

async function male(ecken: Gelenk['ecken'], { breite, hoehe }: Zeichnung): Promise<Flaeche> {
  const punkte = ecken.map(([x, y]) => `${(x / 100) * breite},${(y / 100) * hoehe}`).join(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}"><polygon points="${punkte}" fill="#fff"/></svg>`;
  const grau = await sharp(Buffer.from(svg)).ensureAlpha().extractChannel(3).raw().toBuffer();
  return Float64Array.from(grau, (wert) => wert / 255);
}

const vereine = (flaechen: readonly Flaeche[], groesse: number): Flaeche =>
  Float64Array.from({ length: groesse }, (_, i) =>
    Math.max(0, ...flaechen.map((flaeche) => flaeche[i] ?? 0)),
  );

/** Schneidet eine Fläche aus und klebt dort einen Papierrand an, wo ein anderes Glied fehlt. */
function schneide(bild: Zeichnung, flaeche: Flaeche, nebenan: Flaeche): Zeichnung {
  const deckt = (i: number) => (bild.punkte[i * 4 + 3] ?? 0) / 255;
  const maske = Uint8Array.from(flaeche, (wert, i) => (wert * deckt(i) > 0.5 ? 1 : 0));
  const weite = abstand({ ...bild, punkte: maske });
  const punkte = new Uint8Array(bild.punkte.length);
  flaeche.forEach((wert, i) => {
    const rand = Math.min(1, Math.max(0, SCHNITTRAND + 0.5 - (weite[i] ?? 0)));
    const papier = rand * (nebenan[i] ?? 0) * deckt(i);
    const farbe = wert * deckt(i);
    const alles = farbe + papier * (1 - farbe);
    PAPIER.forEach((weiss, kanal) => {
      const gemalt = (bild.punkte[i * 4 + kanal] ?? 0) * farbe;
      punkte[i * 4 + kanal] = alles === 0 ? weiss : (gemalt + weiss * (alles - farbe)) / alles;
    });
    punkte[i * 4 + 3] = alles * 255;
  });
  return { ...bild, punkte };
}

/** Anteil eines Glieds, der am Rumpf fehlt: Hüfte und Hals bleiben doppelt vorhanden. */
function fehltAmRumpf({ rolle, kante, drehpunkt }: Gelenk, hoch: number): boolean {
  if (kante !== undefined) {
    return hoch > kante;
  }
  return rolle !== 'kopf' || hoch < drehpunkt[1] - HALSLAENGE;
}

interface Glied {
  readonly gelenk: Gelenk;
  readonly flaeche: Flaeche;
}

function schneideRumpf(bild: Zeichnung, glieder: readonly Glied[], rand: Flaeche): Zeichnung {
  const punkte = Uint8Array.from(bild.punkte);
  const flaeche = Float64Array.from(rand);
  for (const { gelenk, flaeche: fehlt } of glieder) {
    fehlt.forEach((wert, i) => {
      const hoch = (Math.floor(i / bild.breite) / bild.hoehe) * 100;
      if (!fehltAmRumpf(gelenk, hoch)) {
        return;
      }
      if (gelenk.grund === true) {
        PAPIER.forEach((weiss, kanal) => {
          const alt = punkte[i * 4 + kanal] ?? 0;
          punkte[i * 4 + kanal] = alt + (weiss - alt) * wert;
        });
      } else {
        flaeche[i] = Math.max(0, (flaeche[i] ?? 0) - wert);
      }
    });
  }
  const offen = glieder.filter(
    ({ gelenk }) => gelenk.rolle !== 'kopf' && gelenk.kante === undefined,
  );
  const nebenan = vereine(
    offen.map((glied) => glied.flaeche),
    rand.length,
  );
  return schneide({ ...bild, punkte }, flaeche, nebenan);
}

/** Zerlegt eine Zeichnung in ihre Glieder. Das letzte Stück ist der Rumpf. */
export async function zerlege(
  bild: Zeichnung,
  { teile, rumpf, weg = [] }: Figurgelenke,
): Promise<Zeichnung[]> {
  const groesse = bild.breite * bild.hoehe;
  const glieder = await Promise.all(
    teile.map(async (gelenk) => ({ gelenk, flaeche: await male(gelenk.ecken, bild) })),
  );
  const reste = vereine(await Promise.all(weg.map((ecken) => male(ecken, bild))), groesse);
  const grenze = rumpf === undefined ? undefined : await male(rumpf, bild);
  const rand = Float64Array.from(reste, (rest, i) => Math.min(1 - rest, grenze?.[i] ?? 1));
  const stuecke = glieder.map((glied) => {
    const andere = glieder.filter((anderes) => anderes !== glied).map(({ flaeche }) => flaeche);
    return schneide(bild, glied.flaeche, vereine(andere, groesse));
  });
  return [...stuecke, schneideRumpf(bild, glieder, rand)];
}
