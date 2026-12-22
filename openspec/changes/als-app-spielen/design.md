# Design

## Context

Alle Spieldateien sind statisch, zusammen rund 2,6 MB, und tragen einen Prüfwert im Namen. Nur `index.html` behält ihren Namen.

## Goals / Non-Goals

**Goals:** mehr Platz für das Spiel, neue Fassungen ohne Zutun, kein Verlust im laufenden Level.

**Non-Goals:** Vollbild auf Geräten erzwingen, deren Browser es nicht anbietet.

## Decisions

### 1. Eigener kleiner Service Worker statt einer Bibliothek
Ein Bauschritt trägt Dateiliste und Prüfwert der Auslieferung ein. Workbox wäre für eine feste Liste von Dateien mehr Abhängigkeit als Nutzen.

### 2. Seite zuerst aus dem Netz, Dateien zuerst vom Gerät
Beim Öffnen fragt der Service Worker bis zu drei Sekunden lang das Netz nach der Seite. So bekommt jeder Start mit Netz sofort die neueste Fassung. Ohne Netz gilt die gemerkte Seite. Dateien mit Prüfwert ändern sich nie und kommen vom Gerät.

### 3. Übernehmen erst, wenn alles geladen ist
Ein neuer Service Worker wartet, bis die Seite alle Dateien geladen hat. Sonst könnte er Dateien löschen, die eine startende alte Fassung noch braucht.

### 4. Neu laden nur nach dem Level
Ob eine Seite veraltet ist, erkennt sie daran, dass ihre eigenen Dateien nicht mehr zur gemerkten Fassung gehören. Sie lädt dann beim nächsten „Nochmal spielen“ neu. In der Pause gibt es zusätzlich einen Knopf. Funde sind gespeichert, der Ort im Level nicht.

### 5. Vollbild je Gerät
- **Android:** von selbst nach der ersten Berührung, denn Browser verlangen dafür eine Berührung.
- **iPad:** nur auf Knopfdruck. Safari beendet Vollbild bei einem Wisch nach unten, das würde beim Spielen stören. Die App auf dem Home-Bildschirm hat das Problem nicht.
- **iPhone:** Safari bietet dort kein Vollbild. Der Weg ist die App auf dem Home-Bildschirm.
- **Computer:** auf Knopfdruck.

Endet das Vollbild von außen, etwa mit Escape, geht das Spiel in die Pause.

Quelle: [MDN, requestFullscreen](https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen#browser_compatibility)

## Risks / Trade-offs

- Auf iPad und iPhone hat die App womöglich einen eigenen Speicher, getrennt von Safari ([WebKit 181849](https://bugs.webkit.org/show_bug.cgi?id=181849)) → Der Elternbereich weist auf den Spielcode hin.
- Ein fehlerhafter Service Worker bliebe auf Geräten hängen → Er gibt alles, was er nicht kennt, unverändert ans Netz weiter, und Browsertests prüfen den Wechsel der Fassung.
