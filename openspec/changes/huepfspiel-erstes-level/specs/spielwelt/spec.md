# Spec Delta

## Purpose

Beschreibt Geschichte, Aufbau und Ablauf der Level in der Bastelwelt, einschließlich Buntstiften, Rücksetzpunkten und Levelziel.

## ADDED Requirements

### Requirement: Geschichte ohne Lesen
Das Spiel SHALL beim ersten Start in höchstens 20 Sekunden bildlich erzählen, dass ein Windstoß die Figuren aus dem Kärtchen gepustet hat. Die Szene MUST ohne Lesen verständlich und überspringbar sein.

#### Scenario: Erster Start
- **WHEN** ein neues Spiel beginnt
- **THEN** läuft die Szene, und danach erscheint die Karte mit dem Weg zu Level 1

#### Scenario: Überspringen
- **WHEN** während der Szene getippt oder eine Taste gedrückt wird
- **THEN** erscheint die Karte sofort

### Requirement: Erstes Level
Level 1 SHALL vom Start bis zum Ziel durchgehend spielbar sein und acht versteckte Figuren enthalten, darunter Superhund, Pups-Mann und Müllmann.

#### Scenario: Durchspielen nur mit der Startfigur
- **WHEN** das Level ausschließlich mit der Startfigur gespielt wird
- **THEN** ist das Ziel erreichbar

#### Scenario: Alles finden
- **WHEN** die drei Fähigkeiten eingesetzt werden, die im Level zu finden sind
- **THEN** sind alle acht Figuren und alle Buntstifte in einem einzigen Durchgang erreichbar

### Requirement: Fähigkeiten lohnen sich
Level 1 SHALL für jede der drei Fähigkeiten mindestens eine Stelle bieten, an der nur sie zu einer Belohnung führt.

#### Scenario: Geheimweg des Müllmanns
- **WHEN** eine andere Figur vor dem Müllhaufen zum Geheimweg steht
- **THEN** ist der Weg versperrt, der Hauptweg zum Ziel aber frei

### Requirement: Buntstifte sammeln
Im Level SHALL es 100 Buntstifte geben. Der aktuelle Stand MUST während des Spiels sichtbar sein.

#### Scenario: Buntstift berührt
- **WHEN** die Spielfigur einen Buntstift berührt
- **THEN** verschwindet er mit Klang und der Zähler steigt um eins

### Requirement: Sanftes Scheitern
Das Spiel MUST NOT ein „Game Over“ oder begrenzte Leben haben. Nach einem Sturz oder dem Kontakt mit einer Gefahr SHALL die Figur am letzten Rücksetzpunkt weitermachen.

#### Scenario: Sturz in eine Lücke
- **WHEN** die Spielfigur aus dem Level fällt
- **THEN** steht sie nach höchstens zwei Sekunden am letzten Rücksetzpunkt
- **AND** gefundene Figuren und Buntstifte bleiben erhalten

### Requirement: Rücksetzpunkte
Level 1 SHALL mindestens drei Rücksetzpunkte haben, die sich beim Vorbeilaufen sichtbar aktivieren.

#### Scenario: Rücksetzpunkt erreicht
- **WHEN** die Spielfigur einen Rücksetzpunkt passiert
- **THEN** ändert er sichtbar sein Aussehen und gilt für den nächsten Sturz

### Requirement: Levelabschluss
Das Ziel SHALL das Kärtchen sein, auf das die gefundenen Figuren zurückkehren. Danach MUST eine Übersicht gefundene Figuren und Buntstifte zeigen.

#### Scenario: Ziel erreicht
- **WHEN** die Spielfigur das Kärtchen erreicht
- **THEN** kleben sich die gefundenen Figuren sichtbar auf das Kärtchen
- **AND** das Level lässt sich erneut spielen oder das Album öffnen
