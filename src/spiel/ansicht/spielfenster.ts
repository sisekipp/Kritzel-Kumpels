import Phaser from 'phaser';
import { berechneLeinwand } from '../kern/leinwand.ts';
import type { Leinwand, Stufe } from '../kern/leinwand.ts';

export interface Spielfenster {
  /** Zeichnet ab sofort in der Auflösung dieser Stufe. */
  readonly setzeStufe: (stufe: Stufe) => void;
  readonly starte: (szenen: Phaser.Scene[]) => Phaser.Game;
}

/** Bereitet Phaser vor. Die Größe auf dem Bildschirm bestimmt das Stylesheet, hier zählt nur die Auflösung. */
export function oeffneSpielfenster(anfangsstufe: Stufe): Spielfenster {
  let stufe = anfangsstufe;
  let spiel: Phaser.Game | undefined;
  const passend = (): Leinwand =>
    berechneLeinwand({ breite: innerWidth, hoehe: innerHeight }, devicePixelRatio, stufe);
  const passeAn = () => {
    const { breite, hoehe } = passend();
    spiel?.scale.resize(breite, hoehe);
  };
  addEventListener('resize', passeAn);
  return {
    setzeStufe: (neue) => {
      stufe = neue;
      passeAn();
    },
    starte: (szenen) => {
      const { breite, hoehe } = passend();
      spiel = new Phaser.Game({
        type: Phaser.WEBGL,
        parent: 'spiel',
        backgroundColor: '#a9d6ee',
        scale: { mode: Phaser.Scale.NONE, width: breite, height: hoehe },
        render: { powerPreference: 'high-performance', antialias: true },
        audio: { noAudio: true },
        banner: false,
        scene: szenen,
      });
      return spiel;
    },
  };
}
