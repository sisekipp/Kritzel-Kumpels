# Design

## Context

Das Spiel hat ein Level, und die Welt besteht aus gemalten Texturen. Budget sind 40 Zeichenaufrufe je Bild und 160 MB Texturen.

## Goals / Non-Goals

**Goals:** Kinder finden ohne Lesen ins Level; neue Level kommen als Daten auf die Karte.

**Non-Goals:** Abzweigungen, geheime Wege, Figurenwechsel auf der Karte.

## Decisions

### 1. Eine Linie statt freier Bewegung
Der Weg ist eine Kurve durch alle Stationen, Orte darauf sind Weiten vom Anfang. So genügen Links und Rechts, und niemand verläuft sich. Freies Laufen bräuchte Hindernisse und vier Richtungen, die es auf dem Bildschirm nicht gibt.

### 2. Ein Druck, eine Station
Auch bei gehaltener Taste endet der Weg an der nächsten Station, damit niemand an einem Level vorbeiläuft. Antippen führt auch über mehrere Stationen. Ein zweiter Tipp betritt die Station.

### 3. Insel als fertiges Bild
Landschaft und Weg werden beim Laden in Blätter gemalt. Beweglich sind nur Stationen, Wegmarken, Figur und Wolken. Messläufe lassen die Karte weg.

### 4. Offene Stationen zählen von vorne
Offen sind alle geschafften Stationen und die nächste danach.

### 5. Ein neues Level ergänzen
Die Schritte stehen in der [README](../../../README.md#ein-level-ergänzen).

## Risks / Trade-offs

- [Mehr Speicher auf dem iPad] → Rund 38 MB; der Messlauf auf dem Gerät muss es bestätigen.
