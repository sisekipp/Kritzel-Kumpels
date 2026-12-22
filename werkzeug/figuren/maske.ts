interface Flaeche {
  readonly breite: number;
  readonly hoehe: number;
}

export interface Maske extends Flaeche {
  /** 1 gehört dazu, 0 nicht. */
  readonly punkte: Uint8Array;
}

const FERN = 1e9;

interface Huelle {
  readonly mitten: Int32Array;
  readonly grenzen: Float64Array;
}

/** Untere Hülle aller Parabeln einer Zeile (Felzenszwalb und Huttenlocher). */
function baueHuelle(werte: Float64Array): Huelle {
  const mitten = new Int32Array(werte.length);
  const grenzen = new Float64Array(werte.length + 1).fill(FERN);
  grenzen[0] = -FERN;
  const wert = (i: number) => (werte[i] ?? FERN) + i * i;
  const schnitt = (q: number, p = 0) => (wert(q) - wert(p)) / (2 * q - 2 * p);
  let k = 0;
  for (let q = 1; q < werte.length; q += 1) {
    while (schnitt(q, mitten[k]) <= Number(grenzen[k])) {
      k -= 1;
    }
    grenzen[k + 1] = schnitt(q, mitten[k]);
    k += 1;
    mitten[k] = q;
    grenzen[k + 1] = FERN;
  }
  return { mitten, grenzen };
}

/** Quadrierter Abstand entlang einer Zeile. */
function abstaendeInZeile(werte: Float64Array): Float64Array {
  const { mitten, grenzen } = baueHuelle(werte);
  let k = 0;
  return werte.map((_, q) => {
    while (Number(grenzen[k + 1]) < q) {
      k += 1;
    }
    const p = mitten[k] ?? 0;
    return (q - p) ** 2 + (werte[p] ?? FERN);
  });
}

/** Abstand jedes Bildpunkts zum nächsten Punkt der Maske. */
export function abstand({ breite, hoehe, punkte }: Maske): Float64Array {
  const feld = Float64Array.from(punkte, (punkt) => (punkt === 1 ? 0 : FERN));
  for (let y = 0; y < hoehe; y += 1) {
    const zeile = feld.subarray(y * breite, (y + 1) * breite);
    zeile.set(abstaendeInZeile(zeile));
  }
  for (let x = 0; x < breite; x += 1) {
    const spalte = Float64Array.from({ length: hoehe }, (_, y) => feld[y * breite + x] ?? FERN);
    abstaendeInZeile(spalte).forEach((wert, y) => {
      feld[y * breite + x] = Math.sqrt(wert);
    });
  }
  return feld;
}

export function umkehren(maske: Maske): Maske {
  return { ...maske, punkte: maske.punkte.map((punkt) => 1 - punkt) };
}

/** Vergrößert die Maske rundum, bei negativem Radius verkleinert sie sich. */
export function erweitere(maske: Maske, radius: number): Maske {
  if (radius < 0) {
    return umkehren(erweitere(umkehren(maske), -radius));
  }
  const punkte = Uint8Array.from(abstand(maske), (weite) => (weite <= radius ? 1 : 0));
  return { ...maske, punkte };
}

/** Sammelt alle zusammenhängenden Punkte ab einem Startpunkt. */
function fuelle(maske: Maske, start: number, besucht: Uint8Array): number[] {
  const { breite, punkte } = maske;
  const gefunden = [start];
  besucht[start] = 1;
  for (const i of gefunden) {
    const x = i % breite;
    const nachbarn = [i - breite, i + breite, x > 0 ? i - 1 : -1, x < breite - 1 ? i + 1 : -1];
    for (const j of nachbarn) {
      if (punkte[j] === 1 && besucht[j] === 0) {
        besucht[j] = 1;
        gefunden.push(j);
      }
    }
  }
  return gefunden;
}

/** Schließt Löcher. Die Maske darf den oberen linken Bildpunkt nicht bedecken. */
export function ohneLoecher(maske: Maske): Maske {
  const aussen = umkehren(maske);
  const punkte = new Uint8Array(maske.punkte.length).fill(1);
  for (const i of fuelle(aussen, 0, new Uint8Array(punkte.length))) {
    punkte[i] = 0;
  }
  return { ...maske, punkte };
}
