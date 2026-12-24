import { erzeugeZufall, zwischen } from '../../../kern/zufall.ts';
import { legePappe, rechteck } from '../papier.ts';
import type { Rahmen } from '../papier.ts';
import { RAND } from '../pappteile.ts';
import type { Groesse } from '../pappteile.ts';
import type { Stift } from '../zeichenblatt.ts';

interface Material {
  readonly farbe: string;
  readonly kante: string;
  readonly rundung: number;
  /** Malt das Muster; außerhalb des Blocks wird nichts davon sichtbar. */
  readonly muster: (stift: Stift, rahmen: Rahmen) => void;
}

/** Fester Block, dessen Oberfläche zur Welt passt. */
export const klotzAus =
  ({ farbe, kante, rundung, muster }: Material) =>
  (stift: Stift, { breite, hoehe }: Groesse): void => {
    const rahmen = { x: RAND, y: RAND, breite, hoehe };
    const pfad = rechteck(rahmen, rundung);
    const zufall = erzeugeZufall(breite + hoehe);
    legePappe(stift, { pfad, rahmen, farbe, dicke: 5, kante, zufall });
    stift.save();
    stift.clip(pfad);
    muster(stift, rahmen);
    stift.restore();
  };

/** Unregelmäßige Flecken wie auf einem Kieselstein. */
export function sprenkle(farben: readonly string[]): Material['muster'] {
  return (stift, { x, y, breite, hoehe }) => {
    const zufall = erzeugeZufall(breite * 3 + hoehe);
    const anzahl = Math.round((breite * hoehe) / 1800);
    for (let i = 0; i < anzahl; i += 1) {
      stift.fillStyle = farben[i % farben.length] ?? '#fff';
      stift.beginPath();
      const [mx, my] = [x + zufall() * breite, y + zufall() * hoehe];
      const groesse = zwischen(zufall, 5, 16);
      stift.ellipse(mx, my, groesse, groesse * 0.6, zufall() * 3, 0, 2 * Math.PI);
      stift.fill();
    }
  };
}

/** Versetzte Steine mit hellen Fugen. */
export function mauere(fuge: string, hell: string): Material['muster'] {
  return (stift, { x, y, breite, hoehe }) => {
    const [lang, hoch] = [62, 32];
    for (let reihe = 0; reihe * hoch < hoehe; reihe += 1) {
      for (let stein = -1; stein * lang < breite; stein += 1) {
        const links = x + stein * lang + (reihe % 2) * (lang / 2);
        stift.strokeStyle = fuge;
        stift.lineWidth = 4;
        stift.strokeRect(links, y + reihe * hoch, lang, hoch);
        if ((stein * 3 + reihe * 5) % 4 === 0) {
          stift.fillStyle = hell;
          stift.fillRect(links + 4, y + reihe * hoch + 4, lang - 8, hoch - 8);
        }
      }
    }
  };
}

/** Hausfassade mit leuchtenden Fenstern und einem Dachstreifen. */
export function setzeFenster(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.fillStyle = '#7d5a78';
  stift.fillRect(x, y, breite, 18);
  const spalten = Math.max(1, Math.floor((breite - 20) / 58));
  const abstand = breite / spalten;
  for (let reihe = 0; 40 + reihe * 70 < hoehe - 34; reihe += 1) {
    for (let spalte = 0; spalte < spalten; spalte += 1) {
      const [links, oben] = [x + (spalte + 0.5) * abstand - 16, y + 38 + reihe * 70];
      stift.fillStyle = '#fffaf0';
      stift.fillRect(links - 4, oben - 4, 40, 48);
      stift.fillStyle = (reihe + spalte * 2) % 3 === 0 ? '#ffd86b' : '#8fc9e8';
      stift.fillRect(links, oben, 32, 40);
      stift.fillStyle = '#fffaf0';
      stift.fillRect(links + 14, oben, 4, 40);
    }
  }
}

/** Glanzstreifen und eine Haube aus Schnee. */
export function vereise(stift: Stift, { x, y, breite, hoehe }: Rahmen): void {
  stift.strokeStyle = 'rgb(255 255 255 / 65%)';
  stift.lineWidth = 9;
  for (let i = 0; i < breite + hoehe; i += 74) {
    stift.beginPath();
    stift.moveTo(x + i, y);
    stift.lineTo(x + i - hoehe * 0.5, y + hoehe);
    stift.stroke();
  }
  stift.fillStyle = '#ffffff';
  stift.beginPath();
  stift.moveTo(x, y);
  for (let i = 0; i <= breite; i += 26) {
    stift.quadraticCurveTo(x + i + 13, y + 34, x + i + 26, y + 14);
  }
  stift.lineTo(x + breite, y);
  stift.fill();
}
