# Kritzel-Kumpels

Ein Hüpfspiel im Browser mit selbst gezeichneten Figuren. Was gebaut wird und warum, steht in [`openspec/changes`](openspec/changes).

Ein Windstoß hat die Figuren von ihrem Kärtchen gepustet. In vierzig Welten sind 39 davon versteckt, dazu in jedem Level 100 Buntstifte und drei Goldsterne. Acht Figuren können etwas Besonderes:

| Figur              | Fähigkeit                               |
| ------------------ | --------------------------------------- |
| Superhund          | fliegt eine Weile                       |
| Pups-Mann          | springt in der Luft ein zweites Mal     |
| Müllmann           | räumt Müllhaufen weg                    |
| Feuerwehrmann      | löscht Feuer                            |
| Rockstar           | weckt schlafende Riesen mit der Gitarre |
| Bauarbeiter        | baut Brücken                            |
| Ritter             | geht in seiner Rüstung durch Dornen     |
| Extralanger Dackel | kriecht durch niedrige Tunnel           |

In neun Team-Leveln stehen die passenden Figuren von Anfang an bereit, und nur wer an der richtigen Stelle wechselt, kommt weiter. Schilder und der gelb leuchtende Wechselknopf zeigen, wer gebraucht wird.

Zwischen den Leveln liegt eine Karte: Die Figur läuft darauf von Station zu Station. Ein geschafftes Level öffnet das nächste.

| Level | Welt                  | Besonderes                                             |
| ----- | --------------------- | ------------------------------------------------------ |
| 1     | Bastelwiese           | Wunderkisten, Trampolin                                |
| 2     | Am Strand             | Schwimmen, Wasserbälle, fahrende und bröselnde Bretter |
| 3     | In der Stadt          | Laufbänder, Hydrant mit Aufwind, Kanone, Schalter      |
| 4     | Schnee und Eis        | glattes Eis, Eisschollen, Gondel, Kanone               |
| 5     | Die Geisterburg       | Schalter und Tore, freundliche Geister, Aufwind        |
| 6     | Im Weltraum           | geringe Schwerkraft, Kanone, Strahl nach oben          |
| 7     | Im Dschungel          | an Lianen über Schluchten schwingen                    |
| 8     | Naschland             | wackelnde Puddinge, Brausegeysire                      |
| 9     | Auf dem Jahrmarkt     | Riesenrad fahren, an Luftballons fliegen               |
| 10    | Dinotal               | auf dem Dino reiten, Geysire, Flugsaurier              |
| 11    | Im Korallenriff       | Unterwasserströmung, in Seifenblasen reisen            |
| 12    | Das Kristallbergwerk  | mit der Lore über Schluchten springen                  |
| 13    | Über den Wolken       | federnde und sinkende Wolken, Rückenwind               |
| 14    | Auf dem Piratenschiff | Wippen, Kanone, Tau zum Schwingen                      |
| 15    | Die Spielzeugfabrik   | durch Glasrohre sausen, Laufbänder                     |
| 16    | Im Garten der Riesen  | Riesenpilze, Pusteblumen, sinkende Seerosen            |
| 17    | Der Boden ist Lava    | sinkende Steine, bröselnde Bretter, Lore               |
| 18    | Im Zauberwald         | hohle Bäume, Lianen, Leuchtpilze, Pusteblumen          |
| 19    | Musikland             | Riesenklavier und Trommeln, die klingen                |
| 20    | Das große Traumfest   | von allem etwas                                        |
| 21    | Auf dem Bauernhof     | Traktor fahren, Magnetstern                            |
| 22    | Bei der Feuerwehr     | Team: Feuerwehrmann, Pups-Mann                         |
| 23    | Im Wilden Westen      | mit der Westernbahn über Schluchten springen, Kanone   |
| 24    | Im Ritterland         | Team: Ritter, Superhund                                |
| 25    | Unter der Stadt       | Team: Dackel, Müllmann; Rohre                          |
| 26    | Auf der Großbaustelle | Team: Bauarbeiter, Pups-Mann                           |
| 27    | Im Uhrwerk            | Bretter, die im Takt erscheinen und verschwinden       |
| 28    | Die Leuchthöhle       | dunkel, eine Lampe leuchtet rund um die Figur          |
| 29    | Am Drachenberg        | Team: Rockstar, Ritter                                 |
| 30    | Im Weihnachtsdorf     | Schlittenfahrt, glattes Eis                            |
| 31    | Im Malbuch            | wird mit jedem Buntstift bunter                        |
| 32    | In der Wüste          | auf dem Kamel reiten                                   |
| 33    | Im Kinderzimmer       | Seilbahnen                                             |
| 34    | In der Roboterstadt   | Portale                                                |
| 35    | Manege frei!          | Team: Pups-Mann, Superhund, Dackel                     |
| 36    | Die versunkene Stadt  | Tauchen, Strömungen, Seifenblase                       |
| 37    | Im Bienenstock        | Honig, der an den Füßen klebt; Pusteblumen             |
| 38    | In der Monsterschule  | Team: Rockstar, Dackel, Müllmann                       |
| 39    | In der Riesenküche    | Team: Superhund, Feuerwehrmann, Bauarbeiter            |
| 40    | Das große Kumpelfest  | Team aus allen acht Figuren                            |

In jedem Level macht ein Zauberstern für zwölf Sekunden alles anders: Man schwebt, flitzt, hüpft von selbst oder zieht Buntstifte an. Tiere sind harmlos, auf ihnen kann man hüpfen. Gefundene Kumpel laufen hinterher. Alle Figuren bewegen Kopf, Arme, Beine und Füße. Bälle, Dosen und Bauklötze lassen sich umrennen. Woher die Ideen stammen, steht in [docs/recherche.md](docs/recherche.md).

Dass alles auf einem iPad Pro der 1. Generation mit 60 Bildern pro Sekunde läuft, ist das Ziel, aber dort noch nicht gemessen.

## Loslegen

Benötigt werden Node.js 22 (ab 22.20) oder 24 und [pnpm](https://pnpm.io/).

```bash
pnpm install
```

```bash
pnpm dev
```

## Musik

Jede Welt hat eine eigene Playlist mit drei Liedern, die Karte zwei. Die Titelkarte vor dem Level nennt das Lied, „Nächstes Lied“ in der Pause wechselt es. Alle Lieder sind für dieses Spiel gesetzt und stehen als Noten in `src/spiel/kern/musik`; Tondateien gibt es nicht.

## Bedienung

| Aktion    | Touch                                                             | Tastatur                          |
| --------- | ----------------------------------------------------------------- | --------------------------------- |
| Laufen    | gelbe Pfeiltasten                                                 | Pfeiltasten oder A und D          |
| Springen  | rote Taste oder Tipp aufs Bild                                    | Leertaste, Pfeil nach oben oder W |
| Fähigkeit | grüne Taste mit Stern                                             | E                                 |
| Wechseln  | runder Knopf mit Figur, im Team auch die Leiste mit allen Figuren | Q                                 |
| Pause     | runder Knopf oben rechts                                          | Escape                            |

Auf der Karte führt Laufen zur nächsten Station, Springen oder Enter betritt sie. Antippen geht auch: einmal zum Hinlaufen, noch einmal zum Betreten.

Spielcode, Löschen und Datenschutz liegen im Elternbereich: Pause öffnen und „Für Eltern“ drei Sekunden halten.

## Gezeichnete Figuren

Alle Figuren sind echte Zeichnungen, siehe [docs/herkunft.md](docs/herkunft.md):

- `zeichnungen/figuren/<name>.jpg`: gescannte Zeichnungen auf weißem Grund
- `zeichnungen/fotos/<name>.jpg` mit `<name>.txt`: Fotos und die Schnittkante als Punktliste
- `zeichnungen/bogen/`: der fertige Bogen, den das Spiel lädt

Nach einer Änderung schneidet `pnpm figuren` alles neu aus. Neue Fotos vorher von Metadaten wie dem
Aufnahmeort befreien, denn das Repository ist öffentlich.

## Befehle

| Befehl                | Zweck                                                    |
| --------------------- | -------------------------------------------------------- |
| `pnpm dev`            | Spiel und Worker lokal starten                           |
| `pnpm build`          | Auslieferung bauen                                       |
| `pnpm preview`        | gebaute Fassung lokal ansehen                            |
| `pnpm budget`         | prüft nach dem Bauen die Downloadgröße                   |
| `pnpm durchlauf`      | rechnet nach Änderungen am Level die Durchgänge neu aus  |
| `pnpm check`          | Formatierung, Linter, Typen und ungenutzter Code         |
| `pnpm format`         | behebbare Verstöße beheben                               |
| `pnpm test`           | Unit-, Property- und Worker-Tests                        |
| `pnpm test:abdeckung` | dasselbe mit Mindestwerten für die Testabdeckung         |
| `pnpm test:mutation`  | Mutationstests; Bericht in `reports/mutation/index.html` |
| `pnpm test:e2e`       | Browser-Tests, vorher `pnpm build` ausführen             |

Für die Browser-Tests wird einmalig ein Browser benötigt:

```bash
pnpm exec playwright install chromium
```

## Veröffentlichen

Einmalig bei Cloudflare anmelden:

```bash
pnpm exec cf auth login
```

Danach bauen und veröffentlichen. Das `run` ist nötig, weil `pnpm deploy` ein eigener pnpm-Befehl ist:

```bash
pnpm build && pnpm run deploy
```

Gespielt wird unter <https://kritzel-kumpels.kipping-sebastian.workers.dev/>. Was auf `main` landet, veröffentlicht Cloudflare von selbst.

## App, Vollbild und neue Versionen

- **Als App:** Der Elternbereich (Pause, dann „Für Eltern“ halten) erklärt den Weg. Auf iPad und iPhone führt er in Safari über „Teilen“ zu „Zum Home-Bildschirm“.
- **Vollbild im Browser:** auf Android nach der ersten Berührung, sonst mit dem Knopf in der Pause. Auf dem iPhone geht es nur als App.
- **Neue Versionen:** Beim Öffnen mit Netz startet die neueste. Ein laufendes Spiel lädt sie im Hintergrund und übernimmt sie nach dem Level oder in der Pause mit „Neue Version laden“.
- **Ohne Netz:** Nach dem ersten Besuch startet das Spiel auch offline. Zuständig ist der Service Worker in `src/spiel/dienst`; im Entwicklungsserver ist er aus.

## Level bearbeiten

Die Karten `karten/level1.json` bis `level40.json` lassen sich mit [Tiled](https://www.mapeditor.org/) öffnen. Danach `pnpm durchlauf` ausführen: Es sucht einen Weg nur mit der Startfigur (in Team-Leveln mit dem Team) und einen zu allen Funden. Findet es keinen, ist das Level nicht schaffbar.

### Ein Level ergänzen

1. Karte `karten/level41.json` anlegen; `tests/kern/kartenpruefung.test.ts` sagt, was fehlt.
2. In `src/spiel/kern/levelverzeichnis.ts` Name und Welt eintragen, in `weltkarte.ts` die Station, `LEVELZAHL` in `src/protokoll/spielstand.ts` erhöhen.
3. `pnpm durchlauf 41` ausführen, dann Karte und Aufzeichnung in `ansicht/levelwahl.ts` und `ansicht/durchgangsbau.ts` einbinden.
4. Eine neue Welt braucht außerdem ein Weltbild in `ansicht/papier/welten` mit Farben für die Titelkarte in `menue.css` und Lieder in `kern/musik`.

### Ein Team-Level bauen

Der Boden darf auf verschiedenen Höhen liegen: Rechtecke in der Ebene `boden` reichen von ihrer Oberkante bis zum unteren Rand, Stufen sollen höchstens 150 hoch sein. Wie Bretter aussehen, bestimmt das Feld `brett` der Welt in `src/spiel/ansicht/papier/welten/`.

Die Karteneigenschaft `team` nennt die Figuren, etwa `ritter,superhund`. Die Ebene `hindernisse` enthält Feuer, Schläfer und Bauplätze, die Ebene `kumpelstellen` die Bereiche, in denen eine Figur gebraucht wird; sie sollen an beiden Enden etwa 150 über das Hindernis hinausreichen. `tests/durchlauf/team.test.ts` weist nach, dass die Startfigur allein nicht vorbeikommt.

Umfallendes Spielzeug kommt in die Punktebene `spielzeug`, erlaubt sind `ball`, `dose` und `klotz`. Es wird mit Matter.js berechnet und darf für keinen Weg nötig sein, denn die Spielregeln kennen es nicht.

## Messlauf

An die Adresse des Spiels lassen sich Angaben anhängen:

| Angabe             | Bedeutung                                                                                                                          |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `?messung=1`       | misst 60 Sekunden lang und zeigt danach das Ergebnis                                                                               |
| `&level=3`         | misst in Level 3, das sich dabei von selbst spielt, statt in der Belastungsszene; ohne Messung überspringt es Geschichte und Karte |
| `?ort=9600`        | beginnt an dieser Stelle im Level, ohne Geschichte                                                                                 |
| `&dauer=1200`      | andere Dauer in Sekunden, höchstens 1800                                                                                           |
| `&stufe=3`         | Qualitätsstufe 1 (beste) bis 4                                                                                                     |
| `&raum=wohnzimmer` | verbindet zwei Geräte; 4 bis 32 Kleinbuchstaben oder Ziffern                                                                       |

Ein Messlauf im Level verändert den gespeicherten Spielstand nicht.

## Aufbau

```
src/protokoll/     Nachrichten und Prüfungen, von Spiel und Worker genutzt
src/worker/        HTTP-Schnittstelle und Durable Objects
src/spiel/kern/    reine Spielregeln, ohne Phaser, Browser oder Netz
src/spiel/netz/    Verbindung und Abgleich des Spielstands
src/spiel/dienst/  Service Worker für neue Versionen und Start ohne Netz
src/spiel/ansicht/ Phaser-Szenen, Bilder, Klang, Menüs, Messanzeige
karten/            Level und aufgezeichnete Durchgänge
tests/             gleiche Aufteilung, dazu tests/e2e für den Browser
                   und tests/durchlauf für die Erreichbarkeit
public/            Manifest und App-Symbole
werkzeug/          Regeln für Linter und Formatierer, Bauschritt, Figurenaufbereitung
```

Abhängigkeiten zeigen nur nach unten. Dateien haben höchstens 200, Funktionen höchstens 40 Zeilen. Der Linter erzwingt beides.
