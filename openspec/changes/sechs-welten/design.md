# Design

## Context

Budget sind 40 Zeichenaufrufe je Bild und 160 MB Texturen. Alle Regeln stehen im Spielkern und sind ohne Browser prüfbar.

## Goals / Non-Goals

**Goals:** Jedes Level ist allein mit der Startfigur zu schaffen; alles Versteckte ist erreichbar.

**Non-Goals:** Gegner, die schaden; Punkte, Leben oder Zeitdruck.

## Decisions

### 1. Bewegung hängt nur von der Uhr ab
Tiere und fahrende Bretter haben keinen Zustand, ihr Ort folgt aus den Zeitschritten seit Levelbeginn. So bleiben Aufzeichnungen gültig, und zwei Geräte könnten dasselbe sehen.

### 2. Vorfälle neben Ereignissen
Ereignisse ändern den Levelzustand und zählen einmal. Vorfälle wie „gefedert“ dürfen sich wiederholen und dienen nur der Ansicht.

### 3. Weltbild als Datensatz
Eine Welt ist ein Objekt aus Malern und Farben (`Weltbild`). Die Szene kennt keine einzelne Welt.

### 4. Ein Level im Grafikspeicher
Alle sechs Welten zusammen passen nicht ins Budget. Während die Titelkarte steht, werden die alten Bilder entfernt und die neuen gemalt.

### 5. Sterne als Bits
Jeder Goldstern hat ein festes Bit. Funde zweier Geräte lassen sich so ohne Verlust vereinigen.

### 6. Suche statt Augenmaß
`pnpm durchlauf` sucht für jedes Level zwei Wege: nur mit der Startfigur und zu allen Funden. Die Tests spielen beide nach.

## Risks / Trade-offs

- [Malen dauert auf dem iPad länger] → Die Titelkarte überbrückt es; Messung steht aus.
- [Zu viel auf einmal für Kinder] → Neue Bauteile kommen einzeln und mit Schild; Stürze kosten nur eine Sekunde.
