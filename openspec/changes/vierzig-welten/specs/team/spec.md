# Spec Delta

## Purpose

Beschreibt Level, für die man mehrere Figuren braucht.

## ADDED Requirements

### Requirement: Team im Level
Ein Team-Level SHALL seine Figuren von Anfang an bereitstellen, unabhängig von früheren Funden.

#### Scenario: Noch nichts gefunden
- **WHEN** ein Kind ein Team-Level betritt, ohne dessen Figuren gefunden zu haben
- **THEN** kann es zu jeder Figur des Teams wechseln

### Requirement: Wechsel ist nötig
Ein Team-Level MUST ohne Wechsel der Figur nicht zu schaffen sein.

#### Scenario: Nur mit der Startfigur
- **WHEN** die Startfigur vor der ersten Stelle eines Teammitglieds steht
- **THEN** führt kein Weg vorbei

### Requirement: Hinweis ohne Text
Das Spiel SHALL an jeder offenen Kumpelstelle zeigen, welche Figur gebraucht wird, und sie als Nächste anbieten.

#### Scenario: Vor dem Feuer
- **WHEN** die Startfigur vor einem Feuer steht
- **THEN** zeigen Schild und Wechselknopf den Feuerwehrmann

#### Scenario: Schon gewechselt
- **WHEN** die gebrauchte Figur an dieser Stelle schon dran war
- **THEN** bietet der Wechselknopf reihum alle anderen an
