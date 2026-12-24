# Spec Delta

## Purpose

Beschreibt die Weltkarte, auf der man zwischen den Leveln läuft, sie betritt und den Fortschritt sieht.

## ADDED Requirements

### Requirement: Karte als Ausgangspunkt
Das Spiel SHALL nach der Geschichte und bei jedem weiteren Öffnen die Weltkarte zeigen. Aus dem Levelabschluss und aus der Pause MUST ein Weg zurück zur Karte führen.

#### Scenario: Erster Start
- **WHEN** die Geschichte endet oder übersprungen wird
- **THEN** läuft die Startfigur auf der Karte vom Kärtchen zu Level 1

#### Scenario: Level verlassen
- **WHEN** in der Pause eines Levels „Zur Karte“ gedrückt wird
- **THEN** steht die Figur auf der Karte bei diesem Level, und alle Funde bleiben erhalten

### Requirement: Bewegung auf der Karte
Die Figur SHALL sich mit Tastatur, Bildschirmtasten und durch Antippen einer Station bewegen lassen. Ein Tastendruck MUST genau bis zur nächsten Station führen.

#### Scenario: Gehaltene Taste
- **WHEN** die Taste nach rechts gehalten wird
- **THEN** bleibt die Figur an der nächsten Station stehen

#### Scenario: Station antippen
- **WHEN** eine offene Station angetippt wird
- **THEN** läuft die Figur dorthin, und ein weiterer Tipp betritt die Station

### Requirement: Freischalten
Offen SHALL jede Station bis einschließlich der ersten nicht geschafften sein. Gesperrte Stationen MUST sich sichtbar unterscheiden.

#### Scenario: Weg versperrt
- **WHEN** Level 1 nicht geschafft ist und die Figur weitergehen soll
- **THEN** bleibt sie stehen, die gesperrte Station schüttelt sich, und ein Hinweis nennt Level 1

#### Scenario: Level geschafft
- **WHEN** Level 1 zum ersten Mal geschafft ist und die Karte erscheint
- **THEN** öffnet sich der Weg zur nächsten Station sichtbar

#### Scenario: Baustelle
- **WHEN** die Figur auf einer Station steht, deren Level es noch nicht gibt
- **THEN** zeigt das Schild, dass dort noch gebastelt wird, und die Station lässt sich nicht betreten

### Requirement: Fortschritt auf der Karte
Die Karte SHALL zu einem Level gefundene und fehlende Figuren sowie die Bestmarke der Buntstifte zeigen.

#### Scenario: Schild am Level
- **WHEN** die Figur bei Level 1 steht
- **THEN** sind gefundene Figuren bunt und fehlende als Schattenriss zu sehen

#### Scenario: Am Kärtchen
- **WHEN** die Figur das Kärtchen betritt
- **THEN** öffnet sich das Album
