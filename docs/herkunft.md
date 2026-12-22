# Herkunft aller Inhalte

Das Spiel enthält keine Figuren, Grafiken, Musik, Klänge oder Namen von Nintendo und keine Dateien
aus fremden Sammlungen.

## Zeichnungen

Die 40 Figuren stammen aus einer Familie: vier fotografierte Originalzeichnungen und 36 Figuren aus
drei Bögen.

- **Entscheidung vom 22. Dezember 2026:** Die Zeichnungen dürfen in dieses öffentliche Repository.
- Der Vorname des Kindes ist davon nicht erfasst und kommt weder in Code noch Dokumentation vor.
- Die Bilddateien enthalten keine Metadaten wie Aufnahmeort oder Gerät.

| Datei                         | Herkunft                                                                 |
| ----------------------------- | ------------------------------------------------------------------------ |
| `zeichnungen/figuren/*.jpg`   | 36 Zeichnungen aus den drei Bögen der Familie                            |
| `zeichnungen/fotos/*.jpg`     | Fotos der vier Originalzeichnungen                                       |
| `zeichnungen/fotos/*.txt`     | von Hand gesetzte Schnittkanten zu den Fotos                             |
| `public/symbole/*.png`        | App-Symbole, mit `pnpm figuren` aus der Zeichnung der Startfigur erzeugt |
| `zeichnungen/bogen/figuren.*` | mit `pnpm figuren` aus den Zeichnungen erzeugt, wird ausgeliefert        |

## Bastelwelt

Landschaft und Bastelsachen sind keine Bilddateien. Das Spiel malt sie beim Laden mit eigenem Code in
`src/spiel/ansicht/papier/`.

| Datei                                                                          | Was sie malt                                               |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| `himmel.ts`                                                                    | Himmel aus Fotokarton, Papptellersonne, Wattewolken        |
| `ballon.ts`                                                                    | Heißluftballon                                             |
| `landschaft.ts`                                                                | ferne Hügel und Dorf                                       |
| `haus.ts`                                                                      | Häuser aus Pappe                                           |
| `baum.ts`                                                                      | Papierbäume mit Papprollen als Stamm                       |
| `boden.ts`                                                                     | Wiese und Wellpappe unter den Füßen                        |
| `kleinkram.ts`                                                                 | Buntstiftzaun, Becher, Kiste                               |
| `pappteile.ts`                                                                 | Kartons, Bretter, Wattewolke zum Betreten, Hügel, Abgründe |
| `fundsachen.ts`                                                                | Buntstifte, Müllhaufen, Reißzwecken, Fähnchen              |
| `kaertchen.ts`                                                                 | das Kärtchen, von dem die Figuren gepustet werden          |
| `luftiges.ts`                                                                  | Papierstaub, Pupswolken und Windstriche                    |
| `vordergrund.ts`                                                               | Halme und Blumen vor der Kamera, Licht und Schatten        |
| `bastelteile.ts`, `papier.ts`, `kachel.ts`, `unschaerfe.ts`, `zeichenblatt.ts` | gemeinsame Werkzeuge                                       |

## Level

| Datei                     | Herkunft                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------- |
| `karten/level1.json`      | eigens gebaut, im Format von [Tiled](https://doc.mapeditor.org/en/stable/reference/json-map-format/) |
| `karten/durchlauf/*.json` | mit `pnpm durchlauf` errechnete Durchgänge für Tests und Messläufe                                   |

## Musik und Geräusche

Es gibt keine Tondateien. Der Browser erzeugt alles selbst mit der
[Web Audio API](https://developer.mozilla.org/docs/Web/API/Web_Audio_API).

| Datei                                | Inhalt                                       |
| ------------------------------------ | -------------------------------------------- |
| `src/spiel/kern/melodie.ts`          | die Melodie, eigens für dieses Spiel gesetzt |
| `src/spiel/ansicht/klangerzeuger.ts` | alle Geräusche aus Tönen und Rauschen        |

## Schrift und Programmteile

Das Spiel nutzt nur Schriften, die auf dem Gerät schon vorhanden sind. Ausgeliefert wird außerdem
[Phaser](https://github.com/phaserjs/phaser/blob/master/LICENSE.md) unter der MIT-Lizenz.
