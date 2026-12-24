# Spec Delta

## Purpose

Beschreibt die zwanzig Level und ihre Karte.

## ADDED Requirements

### Requirement: Zwanzig spielbare Level
Das Spiel SHALL zwanzig Level in verschiedenen Welten enthalten. Jedes MUST mit der Startfigur allein zu schaffen sein und 100 Buntstifte sowie drei Goldsterne enthalten.

#### Scenario: Nur mit der Startfigur
- **WHEN** eines der Level 11 bis 20 ohne andere Figuren begonnen wird
- **THEN** gibt es einen Weg bis zum Ziel

#### Scenario: Spielstand aus der Zeit mit zehn Leveln
- **WHEN** ein Stand mit zehn Leveln geladen wird
- **THEN** bleibt alles erhalten, und Level 11 bis 20 sind noch nicht geschafft

### Requirement: Anfang auf der Karte
Beim Öffnen SHALL die Figur am letzten Level stehen, bis zu dem alles geschafft ist.

#### Scenario: Erster Start
- **WHEN** noch kein Level geschafft ist
- **THEN** steht die Figur an Level 1
