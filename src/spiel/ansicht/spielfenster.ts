import Phaser from 'phaser';
import type { Einstellungen } from '../kern/einstellungen.ts';
import { berechneLeinwand } from '../kern/leinwand.ts';
import type { Leinwand } from '../kern/leinwand.ts';
import type { Verbindung } from '../netz/verbindung.ts';
import { Prototypszene } from './prototypszene.ts';

function passendeLeinwand({ stufe }: Einstellungen): Leinwand {
  const fenster = { breite: innerWidth, hoehe: innerHeight };
  return berechneLeinwand(fenster, devicePixelRatio, stufe);
}

/** Startet Phaser. Die Größe auf dem Bildschirm bestimmt das Stylesheet, hier zählt nur die Auflösung. */
export function oeffneSpielfenster(
  einstellungen: Einstellungen,
  verbindung: Verbindung | undefined,
): Phaser.Game {
  const { breite, hoehe } = passendeLeinwand(einstellungen);
  const spiel = new Phaser.Game({
    type: Phaser.WEBGL,
    parent: 'spiel',
    backgroundColor: '#a9d6ee',
    scale: { mode: Phaser.Scale.NONE, width: breite, height: hoehe },
    render: { powerPreference: 'high-performance', antialias: true },
    scene: new Prototypszene(einstellungen, verbindung),
  });
  addEventListener('resize', () => {
    const neu = passendeLeinwand(einstellungen);
    spiel.scale.resize(neu.breite, neu.hoehe);
  });
  return spiel;
}
