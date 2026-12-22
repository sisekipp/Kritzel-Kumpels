# Spec Delta

## Purpose

Beschreibt, welche Figuren es im Spiel gibt, wie treu sie den gezeichneten Vorlagen bleiben, was sie können und wie sie gefunden und gesammelt werden.

## ADDED Requirements

### Requirement: Echte Zeichnungen
Das Spiel SHALL jede Figur aus ihrer eingereichten Zeichnung darstellen. Strichführung, Farben und Proportionen der Vorlage MUST erkennbar erhalten bleiben. Figuren MUST NOT neu gezeichnet oder durch generierte Bilder ersetzt werden.

#### Scenario: Vergleich mit der Vorlage
- **WHEN** eine Figur im Album neben ihre Vorlage gehalten wird
- **THEN** stimmen Umrisse, Farben und Proportionen überein
- **AND** vom Foto-Hintergrund, von Schneidelinien des Bogens und von Beschriftungen ist nichts zu sehen

#### Scenario: Papierkante
- **WHEN** eine Figur in der Spielwelt erscheint
- **THEN** wirkt sie wie ein Papierausschnitt mit weißem Rand

### Requirement: Figurenbestand
Das Spiel SHALL genau 40 Figuren führen: 4 Originalzeichnungen, 12 aus „Figuren“, 12 aus „neue Figuren“ und 12 aus „Quatsch-Figuren“. Die vier unbemalten Vorlagen des ersten Bogens MUST NOT als eigene Figuren zählen.

#### Scenario: Vollständiges Album
- **WHEN** das Album geöffnet wird
- **THEN** zeigt es 40 Plätze

### Requirement: Startfigur
Eine neue Spielrunde SHALL mit der Originalzeichnung mit der roten Mütze beginnen, die laufen und einfach springen kann.

#### Scenario: Neues Spiel
- **WHEN** ein Spiel ohne vorhandenen Spielstand gestartet wird
- **THEN** steht die Figur mit der roten Mütze am Levelanfang

### Requirement: Figuren finden
Eine versteckte Figur SHALL durch Berühren eingesammelt werden und danach dauerhaft im Album stehen.

#### Scenario: Figur berührt
- **WHEN** die Spielfigur eine versteckte Figur berührt
- **THEN** wird der Fund mit Bild, Klang und Name gefeiert
- **AND** die Figur ist im Album freigeschaltet

#### Scenario: Bereits gefundene Figur
- **WHEN** das Level erneut gespielt wird
- **THEN** ist eine schon gefundene Figur als gefunden erkennbar und zählt nicht doppelt

### Requirement: Sammelalbum
Das Album SHALL gefundene Figuren farbig mit Namen und noch fehlende als Schattenriss zeigen.

#### Scenario: Teilweise gefülltes Album
- **WHEN** drei Figuren gefunden wurden und das Album geöffnet wird
- **THEN** erscheinen diese drei farbig mit Namen
- **AND** die übrigen 37 als Schattenriss ohne Namen

### Requirement: Figur wechseln
Das Spiel SHALL den Wechsel zwischen der Startfigur und den gefundenen Figuren mit Fähigkeit jederzeit im Level erlauben.

#### Scenario: Wechsel im Level
- **WHEN** der Superhund gefunden ist und ausgewählt wird
- **THEN** ersetzt er die aktuelle Figur an derselben Stelle, ohne in Hindernissen zu stecken

#### Scenario: Zu wenig Platz
- **WHEN** die gewählte Figur an der aktuellen Stelle nicht hineinpasst
- **THEN** bleibt die bisherige Figur aktiv und ein kurzer Hinweis erscheint

### Requirement: Superhund fliegt
Der Superhund SHALL für begrenzte Zeit fliegen können. Seine Flugkraft MUST sich am Boden wieder auffüllen.

#### Scenario: Flugkraft verbraucht
- **WHEN** die Flugkraft in der Luft aufgebraucht ist
- **THEN** gleitet der Superhund langsam zu Boden

#### Scenario: Landung
- **WHEN** der Superhund auf festem Boden steht
- **THEN** ist die Flugkraft nach höchstens einer Sekunde wieder voll

### Requirement: Pups-Mann springt doppelt
Der Pups-Mann SHALL in der Luft genau einen zweiten Sprung mit sichtbarer Pupswolke und passendem Geräusch ausführen können.

#### Scenario: Zweiter Sprung
- **WHEN** der Pups-Mann in der Luft ist und erneut springt
- **THEN** steigt er ein zweites Mal
- **AND** ein dritter Sprung ist erst nach der Landung möglich

### Requirement: Müllmann räumt auf
Der Müllmann SHALL dafür gekennzeichnete Hindernisse aus dem Weg räumen können. Andere Figuren MUST NOT dies können.

#### Scenario: Müllhaufen im Weg
- **WHEN** der Müllmann vor einem Müllhaufen seine Fähigkeit nutzt
- **THEN** verschwindet der Haufen in der Tonne und der Weg ist frei
