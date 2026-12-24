import type { Figurkennung } from '../../protokoll/figuren.ts';
import type { Auftritt } from './antrieb.ts';

/** So viele Schritte läuft jeder Kumpel hinter dem vorigen. */
const ABSTAND = 16;
const HOECHSTENS = 4;
/** Welteinheiten je Schritt, mit denen ein wartender Kumpel zu Boden schwebt. */
const FALLTEMPO = 12;
/** Schneller als jeder Kanonenschuss, damit auf der Spur niemand zurückfällt. */
const AUFHOLTEMPO = 40;
/** Weiter weg ist die Spur nur, wenn die Figur nach einem Sturz woanders weitermacht. */
const SPRUNGWEITE = 700;

type Bodensuche = (ort: Auftritt) => number;

function naehere(von: Auftritt, ziel: Auftritt): Auftritt {
  const [quer, hoch] = [ziel.x - von.x, ziel.y - von.y];
  const weite = Math.hypot(quer, hoch);
  if (!von.sichtbar || weite <= AUFHOLTEMPO || weite > SPRUNGWEITE) {
    return ziel;
  }
  const anteil = AUFHOLTEMPO / weite;
  const [x, y] = [von.x + quer * anteil, von.y + hoch * anteil];
  return {
    ...ziel,
    x,
    y,
    amBoden: false,
    fliegt: false,
    haengt: false,
    rutscht: false,
    schwimmt: von.schwimmt,
  };
}

/** Zuletzt gefundene Kumpel laufen der Spielfigur auf ihrer eigenen Spur hinterher. */
export class Parade {
  readonly #spur: Auftritt[] = [];
  #orte: readonly Auftritt[] = [];
  /** So viele Schritte ist jeder gerade hinter der Spielfigur. */
  readonly #luecken: number[] = [];
  #kumpel: readonly Figurkennung[] = [];

  /** Neue stellen sich vorne an; ist die Reihe voll, bleibt hinten jemand zurück. */
  schliesseAn(kennung: Figurkennung): void {
    this.#kumpel = [kennung, ...this.#kumpel].slice(0, HOECHSTENS);
    if (this.#spur.length > 0) {
      this.#stelleAuf();
    }
  }

  /** `bodenUnter` nennt die Höhe, auf der ein Kumpel von diesem Ort aus landen würde. */
  schreite(vorne: Auftritt, bodenUnter: Bodensuche): void {
    const letzter = this.#spur.at(0);
    // Wer steht, wird nicht eingeholt: Die Reihe hält ihren Abstand
    const steht = letzter?.x === vorne.x && letzter.y === vorne.y && vorne.amBoden;
    if (!steht) {
      this.#spur.unshift(vorne);
      this.#spur.length = Math.min(this.#spur.length, ABSTAND * HOECHSTENS + 1);
    }
    this.#stelleAuf();
    this.#orte = this.#orte.map((bisher, i) => {
      const ort = { ...bisher, kennung: this.#kumpel[i] ?? bisher.kennung };
      return steht ? this.#warte(i, ort, bodenUnter) : naehere(ort, this.#folge(i) ?? vorne);
    });
  }

  get reihe(): readonly Auftritt[] {
    return this.#orte.map((ort, i) => ({
      ...ort,
      kennung: this.#kumpel[i] ?? ort.kennung,
      einsatz: false,
    }));
  }

  /** Gibt allen einen Platz, die noch keinen haben. */
  #stelleAuf(): void {
    const dazu = this.#kumpel.slice(this.#orte.length).flatMap((_, i) => {
      const luecke = (this.#orte.length + i + 1) * ABSTAND;
      this.#luecken.push(luecke);
      return this.#spur[luecke] ?? this.#spur.at(-1) ?? [];
    });
    this.#orte = [...this.#orte, ...dazu];
  }

  /** Nächster Punkt auf der Spur; wer aufgeholt hat, wartet dort auf seinen Abstand. */
  #folge(stelle: number): Auftritt | undefined {
    const luecke = Math.min((this.#luecken[stelle] ?? 0) + 1, (stelle + 1) * ABSTAND);
    this.#luecken[stelle] = luecke;
    return this.#spur[luecke] ?? this.#spur.at(-1);
  }

  /** Während die Spielfigur steht, landet jeder dort, wo er gerade ist. */
  #warte(stelle: number, ort: Auftritt, bodenUnter: Bodensuche): Auftritt {
    if (!ort.sichtbar) {
      return this.#tauchAuf(stelle, ort);
    }
    if (ort.schwimmt) {
      return ort;
    }
    const boden = bodenUnter(ort);
    if (!Number.isFinite(boden)) {
      // Über einem Abgrund geht es auf der Spur weiter, bis Boden kommt
      const luecke = Math.max(0, Math.min(this.#luecken[stelle] ?? 0, this.#spur.length) - 1);
      this.#luecken[stelle] = luecke;
      return naehere(ort, this.#spur[luecke] ?? ort);
    }
    const y = Math.max(boden, ort.y - FALLTEMPO);
    // Die Liane ist längst weitergeschwungen, also hängt hier niemand mehr
    const ruhig = { fliegt: false, haengt: false, rutscht: false, laeuft: false };
    return { ...ort, y, amBoden: y === boden, ...ruhig };
  }

  /** Nach einem Sturz geht es gleich dort weiter, wo die Spur wieder sichtbar wird. */
  #tauchAuf(stelle: number, ort: Auftritt): Auftritt {
    const verborgen = this.#spur.findIndex(({ sichtbar }) => !sichtbar);
    const luecke = Math.min(this.#luecken[stelle] ?? 0, Math.max(0, verborgen - 1));
    this.#luecken[stelle] = luecke;
    return this.#spur[luecke] ?? ort;
  }
}
