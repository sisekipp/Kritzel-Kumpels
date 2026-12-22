# Abnahme von Level 1

Stand vom 22. Dezember 2026, veröffentlicht unter
<https://kritzel-kumpels.kipping-sebastian.workers.dev/>.

**Live** heißt: auf dieser Adresse geprüft, mit den Browsertests aus `tests/e2e` in Chromium. **Test**
heißt: durch Unit- oder Property-Tests der Spielregeln belegt. **Sicht** heißt: auf Bildschirmfotos
angesehen, ohne automatischen Test. Safari und iPad wurden noch nie geprüft.

## Darstellung

| Szenario               | Ergebnis | Nachweis                                                 |
| ---------------------- | -------- | -------------------------------------------------------- |
| Laufen durch das Level | erfüllt  | Sicht                                                    |
| Landung                | erfüllt  | Sicht; Verformung durch Test                             |
| Prüfung der Herkunft   | erfüllt  | `docs/herkunft.md`                                       |
| Messlauf durch Level 1 | offen    | nur auf dem iPad möglich                                 |
| Dauerbetrieb           | offen    | nur auf dem iPad möglich                                 |
| 120-Hz-Gerät           | erfüllt  | Test                                                     |
| Langsames Gerät        | erfüllt  | Test, dazu auf einem Rechner ohne Grafikkarte beobachtet |
| Erster Besuch          | offen    | live in Chromium nach 2,4 Sekunden spielbar, iPad fehlt  |
| Hochformat             | erfüllt  | Live                                                     |

## Figuren

| Szenario                  | Ergebnis | Nachweis                                |
| ------------------------- | -------- | --------------------------------------- |
| Vergleich mit der Vorlage | erfüllt  | Sicht, alle 36 Figuren und vier Fotos   |
| Papierkante               | erfüllt  | Sicht                                   |
| Vollständiges Album       | erfüllt  | Live                                    |
| Neues Spiel               | erfüllt  | Live                                    |
| Figur berührt             | erfüllt  | Live; den Klang hat noch niemand gehört |
| Bereits gefundene Figur   | erfüllt  | Test und Sicht                          |
| Teilweise gefülltes Album | erfüllt  | Live                                    |
| Wechsel im Level          | erfüllt  | Live                                    |
| Zu wenig Platz            | erfüllt  | Live                                    |
| Flugkraft verbraucht      | erfüllt  | Test                                    |
| Landung des Superhunds    | erfüllt  | Test                                    |
| Zweiter Sprung            | erfüllt  | Test                                    |
| Müllhaufen im Weg         | erfüllt  | Live                                    |

## Spielstand

| Szenario                             | Ergebnis | Nachweis                               |
| ------------------------------------ | -------- | -------------------------------------- |
| Seite geschlossen                    | erfüllt  | Live                                   |
| Server nicht erreichbar              | erfüllt  | Live, Verbindung im Test unterbrochen  |
| Neues Gerät                          | erfüllt  | Live                                   |
| Unbekannter Code                     | erfüllt  | Live                                   |
| Zwei Geräte                          | erfüllt  | Live                                   |
| Inhalt eines gesicherten Spielstands | erfüllt  | Live                                   |
| Löschen durch Eltern                 | erfüllt  | Live                                   |
| Löschen ohne Verbindung              | erfüllt  | Live                                   |
| Versehentliches Tippen               | erfüllt  | Live                                   |
| Manipulierter Spielstand             | erfüllt  | Live, unmittelbar an der Schnittstelle |

## Spielwelt

| Szenario                            | Ergebnis | Nachweis                                                 |
| ----------------------------------- | -------- | -------------------------------------------------------- |
| Erster Start                        | erfüllt  | Live                                                     |
| Überspringen                        | erfüllt  | Live                                                     |
| Durchspielen nur mit der Startfigur | erfüllt  | Test mit aufgezeichnetem Durchgang                       |
| Alles finden                        | erfüllt  | Test und Live mit aufgezeichnetem Durchgang bis ins Ziel |
| Geheimweg des Müllmanns             | erfüllt  | Live                                                     |
| Buntstift berührt                   | erfüllt  | Test und Sicht; den Klang hat noch niemand gehört        |
| Sturz in eine Lücke                 | erfüllt  | Live                                                     |
| Rücksetzpunkt erreicht              | erfüllt  | Test und Sicht                                           |
| Ziel erreicht                       | erfüllt  | Live                                                     |

## Steuerung

| Szenario                         | Ergebnis | Nachweis                                                    |
| -------------------------------- | -------- | ----------------------------------------------------------- |
| Laufen und springen gleichzeitig | erfüllt  | Live, mit nachgeahmten Fingern                              |
| Keine Browser-Gesten             | erfüllt  | Live in Chromium; Safari verhält sich hier womöglich anders |
| Spielen am Computer              | erfüllt  | Live                                                        |
| Knapp zu spät gesprungen         | erfüllt  | Test                                                        |
| App gewechselt                   | erfüllt  | Live, App-Wechsel nachgeahmt                                |
| Musik aus                        | erfüllt  | Live; gehört hat es noch niemand                            |

## App (`als-app-spielen`)

Stand vor der Veröffentlichung. **Lokal** heißt: Browsertest in Chromium mit dem gebauten Spiel.

| Szenario                           | Ergebnis | Nachweis                                              |
| ---------------------------------- | -------- | ----------------------------------------------------- |
| Vom Browser angebotene Einrichtung | offen    | Lokal mit nachgeahmtem Angebot; echte Rückfrage fehlt |
| Einrichten auf iPad und iPhone     | offen    | Lokal mit nachgeahmtem Gerät; echtes Gerät fehlt      |
| Start als App                      | offen    | Lokal nachgeahmt; echtes Gerät fehlt                  |
| Erste Berührung                    | offen    | Lokal mit nachgeahmtem Finger; Android-Gerät fehlt    |
| Vollbild auf Knopfdruck            | erfüllt  | Lokal                                                 |
| Vollbild endet von außen           | erfüllt  | Lokal                                                 |
| Kein Vollbild möglich              | erfüllt  | Lokal                                                 |
| Öffnen nach einer Veröffentlichung | erfüllt  | Lokal mit zwei Fassungen                              |
| Neue Fassung während des Spiels    | erfüllt  | Lokal mit zwei Fassungen                              |
| Sofort übernehmen                  | erfüllt  | Lokal mit zwei Fassungen                              |
| Ohne Verbindung öffnen             | erfüllt  | Lokal, Server angehalten                              |
