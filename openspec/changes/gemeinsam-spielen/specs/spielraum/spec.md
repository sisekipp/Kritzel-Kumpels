# Spec Delta

## Purpose

Beschreibt, wie zwei Personen zu Hause oder aus der Ferne sicher in einen gemeinsamen Raum finden, dort bleiben und ihn wieder verlassen.

## ADDED Requirements

### Requirement: Raum öffnen
Das Spiel SHALL das Öffnen eines gemeinsamen Raums anbieten und dafür einen Bildcode aus vier Figuren in fester Reihenfolge zeigen. Während des Wartens MUST allein weitergespielt werden können.

#### Scenario: Raum geöffnet
- **WHEN** „Zusammen spielen“ und „Raum öffnen“ gewählt werden
- **THEN** erscheinen vier große Figurenbilder als Code

#### Scenario: Keine Verbindung
- **WHEN** ein Raum ohne Internetverbindung geöffnet werden soll
- **THEN** erklärt ein Bild mit kurzem Text das Problem und das Spiel allein bleibt möglich

### Requirement: Beitritt mit Bildcode
Das Spiel SHALL den Beitritt durch Antippen der vier Figurenbilder in der gezeigten Reihenfolge erlauben. Der Vorgang MUST ohne Lesen verständlich sein.

#### Scenario: Richtiger Code
- **WHEN** die vier Bilder richtig angetippt werden
- **THEN** klopft das Gerät beim Raum an

#### Scenario: Falscher oder abgelaufener Code
- **WHEN** kein offener Raum zum Code gehört
- **THEN** schüttelt sich die Eingabe sichtbar und lässt sich sofort wiederholen
- **AND** es ist nicht erkennbar, ob es den Raum je gab

### Requirement: Einladungslink
Im Elternbereich SHALL sich zu einem offenen Raum ein Einladungslink teilen oder kopieren lassen. Der Link MUST ein Geheimnis mit mindestens 128 Bit Zufall enthalten.

#### Scenario: Einladung aus der Ferne
- **WHEN** eine Person den Link in einem anderen Netz öffnet und auf „Mitspielen“ tippt
- **THEN** klopft ihr Gerät ohne Codeeingabe beim Raum an

#### Scenario: Abgelaufener Link
- **WHEN** ein abgelaufener Link geöffnet wird
- **THEN** erscheint eine verständliche Meldung und das Spiel allein ist erreichbar

### Requirement: Hereinlassen
Ein anklopfendes Gerät SHALL erst mitspielen, nachdem die Person, die den Raum geöffnet hat, es per Fingertipp hereingelassen hat.

#### Scenario: Gast hereinlassen
- **WHEN** ein Gerät anklopft und das Hereinlassen angetippt wird
- **THEN** erscheinen beide Figuren im selben Level

#### Scenario: Gast ablehnen
- **WHEN** das Anklopfen abgelehnt wird oder 60 Sekunden unbeantwortet bleibt
- **THEN** kommt das Gerät nicht in den Raum und sieht nichts vom Spiel

### Requirement: Höchstens zwei Personen
Ein Raum SHALL höchstens zwei Personen aufnehmen. Sobald zwei Personen verbunden sind, MUST der Raum für weitere Geräte nicht auffindbar sein.

#### Scenario: Drittes Gerät
- **WHEN** ein drittes Gerät Code oder Link eines vollen Raums benutzt
- **THEN** wird es wie bei einem unbekannten Code abgewiesen

### Requirement: Ablauf
Der Bildcode SHALL nach 15 Minuten und der Einladungslink nach 2 Stunden ungültig werden. Ein Raum MUST spätestens 10 Minuten nach dem Weggang der letzten Person samt Inhalt gelöscht sein, sofern kein gültiger Einladungslink mehr besteht.

#### Scenario: Neuer Bildcode
- **WHEN** der Bildcode abläuft, bevor jemand beigetreten ist
- **THEN** lässt sich mit einem Fingertipp ein neuer erzeugen

### Requirement: Wiederkommen
Nach einem Verbindungsabbruch SHALL ein Gerät bis zu 10 Minuten lang selbstständig und ohne erneutes Anklopfen in denselben Raum zurückkehren.

#### Scenario: WLAN kurz weg
- **WHEN** die Verbindung 30 Sekunden ausfällt und wiederkommt
- **THEN** sind beide ohne Zutun wieder im selben Raum

### Requirement: Raum verlassen
Beide Personen SHALL den Raum jederzeit verlassen können. Das Spiel MUST für die verbleibende Person ohne Unterbrechung weitergehen.

#### Scenario: Gast geht
- **WHEN** der Gast den Raum verlässt
- **THEN** winkt seine Figur zum Abschied und verschwindet
- **AND** beide behalten ihre Funde

### Requirement: Schutz des Raums
Der Server SHALL Beitrittsversuche auf höchstens 10 pro Minute und Netzadresse begrenzen. Er MUST ungültige, zu große oder zu häufige Nachrichten verwerfen und bei Wiederholung die Verbindung trennen.

#### Scenario: Codes durchprobieren
- **WHEN** von einer Adresse mehr als 10 Beitrittsversuche in einer Minute kommen
- **THEN** werden weitere Versuche vorübergehend abgewiesen

### Requirement: Keine Vermittlung an Fremde
Das Spiel MUST NOT offene Räume auflisten oder zufällige Mitspieler vermitteln. Räume MUST NOT Namen, Freitext oder Netzadressen speichern oder der anderen Person anzeigen.

#### Scenario: Inhalt eines Raums
- **WHEN** die gespeicherten Daten eines Raums geprüft werden
- **THEN** enthalten sie nur Spielzustand, Ablaufzeiten und Prüfwerte der Zugangsgeheimnisse

### Requirement: Gleiche Spielversion
Zwei Geräte mit unverträglichen Spielversionen MUST NOT gemeinsam spielen.

#### Scenario: Veraltete Version
- **WHEN** ein Gerät mit veralteter Version beitreten will
- **THEN** wird das Neuladen angeboten und danach der Beitritt fortgesetzt
