# Spec Delta

## Purpose

Beschreibt, wie bewegliche und berührbare Teile im Level auf die Figur wirken.

## ADDED Requirements

### Requirement: Antwort auf Berührung
Trampoline, Kanonen, Wunderkisten, Schalter und Tiere SHALL auf Berührung sichtbar und hörbar reagieren. Tiere MUST harmlos sein.

#### Scenario: Trampolin
- **WHEN** die Figur auf einem Trampolin landet und dabei springt
- **THEN** fliegt sie höher als ohne Sprung

#### Scenario: Wunderkiste
- **WHEN** die Figur von unten gegen eine volle Wunderkiste stößt
- **THEN** fliegt der Inhalt heraus und zählt, und die Kiste bleibt leer

#### Scenario: Schalter
- **WHEN** die Figur einen Schalter berührt
- **THEN** öffnet sich das Tor in derselben Farbe

### Requirement: Bewegte Umgebung
Fahrende Bretter und Laufbänder SHALL die Figur mitnehmen. Bröselbretter MUST nach kurzer Zeit nachgeben und später zurückkehren.

#### Scenario: Schwimmen
- **WHEN** im Wasser wiederholt gesprungen wird
- **THEN** steigt die Figur mit jedem Druck ein Stück

### Requirement: Zauberstern
Ein Zauberstern SHALL die Bewegung der Figur für zwölf Sekunden verändern. Die Restzeit MUST sichtbar sein.

#### Scenario: Zauber endet
- **WHEN** die Zeit abläuft, das Ziel erreicht oder das Level verlassen wird
- **THEN** enden Wirkung, Anzeige und Trommeln
