# Spec Delta

## Purpose

Beschreibt die sechs Level, ihre Welten und den Fortschritt darin.

## ADDED Requirements

### Requirement: Sechs spielbare Level
Das Spiel SHALL sechs Level in verschiedenen Welten enthalten. Jedes MUST mit der Startfigur allein zu schaffen sein und 100 Buntstifte sowie drei Goldsterne enthalten.

#### Scenario: Nur mit der Startfigur
- **WHEN** ein Level ohne andere Figuren begonnen wird
- **THEN** gibt es einen Weg bis zum Ziel

#### Scenario: Level betreten
- **WHEN** eine offene Station betreten wird
- **THEN** nennt eine Titelkarte Nummer, Name und Lied, und danach beginnt das Level in seiner Welt

### Requirement: Fortschritt je Level
Der Spielstand SHALL für jedes Level Bestmarke, Goldsterne und Abschluss getrennt speichern. Ältere Spielstände MUST erhalten bleiben.

#### Scenario: Goldstern gefunden
- **WHEN** ein Goldstern eingesammelt und das Level danach verlassen wird
- **THEN** zeigt die Karte ihn weiterhin an

#### Scenario: Alter Spielstand
- **WHEN** ein Spielstand aus der Zeit vor den sechs Leveln geladen wird
- **THEN** gilt sein Fortschritt für Level 1
