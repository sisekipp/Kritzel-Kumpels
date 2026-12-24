# Spec Delta

## Purpose

Beschreibt die zehn Level und ihre belebten Kulissen.

## ADDED Requirements

### Requirement: Zehn spielbare Level
Das Spiel SHALL zehn Level in verschiedenen Welten enthalten. Jedes MUST mit der Startfigur allein zu schaffen sein und 100 Buntstifte sowie drei Goldsterne enthalten.

#### Scenario: Nur mit der Startfigur
- **WHEN** eines der Level 7 bis 10 ohne andere Figuren begonnen wird
- **THEN** gibt es einen Weg bis zum Ziel

#### Scenario: Spielstand aus der Zeit mit sechs Leveln
- **WHEN** ein Stand mit sechs Leveln geladen wird
- **THEN** bleibt alles erhalten, und Level 7 bis 10 sind noch nicht geschafft

### Requirement: Belebte Kulisse
Jede Welt SHALL im Hintergrund Dinge zeigen, die sich von selbst bewegen. Sie MUST ohne Einfluss auf die Figur bleiben.

#### Scenario: Stehen bleiben
- **WHEN** die Figur nichts tut
- **THEN** bewegt sich in der Kulisse trotzdem etwas
