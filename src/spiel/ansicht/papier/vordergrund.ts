import { erzeugeZufall, zwischen } from '../../kern/zufall.ts';
import { ueberDieNaht } from './kachel.ts';
import type { Stift } from './zeichenblatt.ts';

function halmpfad(x: number, unten: number, laenge: number, neigung: number): Path2D {
  const halm = new Path2D();
  halm.moveTo(x - 17, unten + 20);
  halm.quadraticCurveTo(x - 10, unten - laenge * 0.5, x + neigung, unten - laenge);
  halm.quadraticCurveTo(x + 18, unten - laenge * 0.4, x + 20, unten + 20);
  halm.closePath();
  return halm;
}

function stelleBlume(stift: Stift, x: number, y: number, farbe: string): void {
  stift.fillStyle = farbe;
  for (let i = 0; i < 6; i += 1) {
    const winkel = (i / 6) * 2 * Math.PI;
    stift.beginPath();
    stift.arc(x + Math.cos(winkel) * 19, y + Math.sin(winkel) * 19, 15, 0, 2 * Math.PI);
    stift.fill();
  }
  stift.fillStyle = '#ffd84d';
  stift.beginPath();
  stift.arc(x, y, 14, 0, 2 * Math.PI);
  stift.fill();
}

/** Unscharfe Papierhalme und Blumen ganz vorne, dicht an der Kamera. */
export function maleVordergrund(stift: Stift, hoehe: number): void {
  ueberDieNaht(stift, (versetzt) => {
    const zufall = erzeugeZufall(41);
    for (const mitte of [110, 760]) {
      for (let i = 0; i < 9; i += 1) {
        versetzt.fillStyle = i % 2 === 0 ? '#2f8a43' : '#56b352';
        const x = mitte + zwischen(zufall, -90, 90);
        versetzt.fill(halmpfad(x, hoehe, zwischen(zufall, 50, 112), zwischen(zufall, -28, 28)));
      }
      stelleBlume(versetzt, mitte + 30, hoehe - 84, mitte > 500 ? '#f0708a' : '#8f6ad0');
    }
  });
}

/** Warmes Licht von links oben und dunklere Ecken, einmal gemalt und über das ganze Bild gelegt. */
export function maleLicht(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
): void {
  const warm = stift.createRadialGradient(0, 0, 0, 0, 0, breite * 0.9);
  warm.addColorStop(0, 'rgb(255 236 170 / 34%)');
  warm.addColorStop(1, 'rgb(255 236 170 / 0%)');
  stift.fillStyle = warm;
  stift.fillRect(0, 0, breite, hoehe);
  const mitte = [breite * 0.48, hoehe * 0.5] as const;
  const ecken = stift.createRadialGradient(...mitte, hoehe * 0.55, ...mitte, breite * 0.72);
  ecken.addColorStop(0, 'rgb(35 20 70 / 0%)');
  ecken.addColorStop(1, 'rgb(35 20 70 / 38%)');
  stift.fillStyle = ecken;
  stift.fillRect(0, 0, breite, hoehe);
}

/** Weicher Schatten unter den Füßen, damit die Figuren auf der Bühne stehen und nicht schweben. */
export function maleBodenschatten(
  stift: Stift,
  { breite, hoehe }: { breite: number; hoehe: number },
): void {
  stift.scale(1, hoehe / breite);
  const halb = breite / 2;
  const dunkel = stift.createRadialGradient(halb, halb, 0, halb, halb, halb);
  dunkel.addColorStop(0, 'rgb(40 30 60 / 62%)');
  dunkel.addColorStop(0.5, 'rgb(40 30 60 / 34%)');
  dunkel.addColorStop(1, 'rgb(40 30 60 / 0%)');
  stift.fillStyle = dunkel;
  stift.fillRect(0, 0, breite, breite);
}
