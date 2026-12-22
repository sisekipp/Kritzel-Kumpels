# Spec Delta

## Purpose

Beschreibt, wie der Fortschritt auf dem Gerät und online erhalten bleibt, ohne Konto und ohne persönliche Daten von Kindern zu erheben.

## ADDED Requirements

### Requirement: Automatisches Speichern auf dem Gerät
Das Spiel SHALL gefundene Figuren, die Bestmarke der Buntstifte und den Levelabschluss sofort auf dem Gerät speichern.

#### Scenario: Seite geschlossen
- **WHEN** eine Figur gefunden, die Seite geschlossen und wieder geöffnet wird
- **THEN** steht die Figur im Album

### Requirement: Online-Sicherung
Das Spiel SHALL Änderungen am Spielstand innerhalb von 10 Sekunden online sichern, sofern eine Verbindung besteht.

#### Scenario: Server nicht erreichbar
- **WHEN** beim Sichern keine Verbindung besteht
- **THEN** läuft das Spiel ohne Unterbrechung weiter
- **AND** die Sicherung wird später nachgeholt

### Requirement: Spielcode
Zu jedem Spielstand SHALL ein zufälliger Spielcode mit mindestens 60 Bit Zufall gehören, der im Elternbereich angezeigt wird. Mit ihm MUST sich der Spielstand auf einem anderen Gerät laden lassen.

#### Scenario: Neues Gerät
- **WHEN** ein gültiger Spielcode auf einem zweiten Gerät eingegeben wird
- **THEN** erscheint dort derselbe Fortschritt

#### Scenario: Unbekannter Code
- **WHEN** ein nicht vergebener Code eingegeben wird
- **THEN** erscheint eine verständliche Meldung
- **AND** der vorhandene Spielstand auf dem Gerät bleibt unverändert

### Requirement: Zusammenführen ohne Verlust
Treffen zwei Stände desselben Spielcodes aufeinander, SHALL das Ergebnis alle in einem der beiden gefundenen Figuren und die jeweils höhere Bestmarke enthalten.

#### Scenario: Zwei Geräte
- **WHEN** auf zwei Geräten ohne Verbindung verschiedene Figuren gefunden und danach beide gesichert werden
- **THEN** enthält der Spielstand auf beiden nach dem nächsten Abgleich alle Figuren

### Requirement: Keine persönlichen Daten
Das Spiel MUST NOT Namen, E-Mail-Adressen, Freitext oder Gerätekennungen abfragen oder online speichern und MUST NOT Werbung oder Analyse-Dienste Dritter einbinden.

#### Scenario: Inhalt eines gesicherten Spielstands
- **WHEN** ein online gespeicherter Spielstand geprüft wird
- **THEN** enthält er nur Figuren-Kennungen, Bestmarken, Levelabschluss, Formatversion und Zeitpunkt

### Requirement: Löschen
Ein Spielstand SHALL im Elternbereich nach Rückfrage auf dem Gerät und online gelöscht werden können. Online-Stände MUST nach 12 Monaten ohne Nutzung automatisch gelöscht werden.

#### Scenario: Löschen durch Eltern
- **WHEN** das Löschen bestätigt wurde
- **THEN** ist der Fortschritt auf dem Gerät und unter dem Spielcode weg

#### Scenario: Löschen ohne Verbindung
- **WHEN** das Löschen bestätigt wird, der Server aber nicht erreichbar ist
- **THEN** sagt das Spiel, dass online noch nicht gelöscht wurde, und bietet einen neuen Versuch an

### Requirement: Elternbereich
Spielcode, Codeeingabe und Löschen SHALL in einem Elternbereich liegen, der sich nur nach drei Sekunden Gedrückthalten öffnet.

#### Scenario: Versehentliches Tippen
- **WHEN** der Zugang zum Elternbereich nur kurz angetippt wird
- **THEN** öffnet er sich nicht

### Requirement: Schutz vor ungültigen Daten
Der Server SHALL Spielstände mit unbekannten Kennungen, unplausiblen Werten oder mehr als 8 KB ablehnen und bei auffällig vielen Anfragen drosseln.

#### Scenario: Manipulierter Spielstand
- **WHEN** ein Spielstand mit einer nicht existierenden Figur gesendet wird
- **THEN** wird er abgelehnt und der gespeicherte Stand bleibt unverändert
