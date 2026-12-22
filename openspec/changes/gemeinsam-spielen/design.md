# Design

## Context

Voraussetzung ist `huepfspiel-erstes-level`. Dessen Design (Entscheidung 9) trennt bereits Figur und Antrieb, führt den Levelzustand als wiederholbare Ereignisse und hat zwei Figuren über das Netz im Prototyp auf dem iPad gemessen. Vorhanden sind außerdem Worker, Tests in der Workers-Laufzeit und das Durable Object für Spielstände. Schichten, Dateigrößen und Teststrategie (dort Entscheidungen 10 und 11) gelten hier unverändert.

Zielgruppe sind Kinder, die womöglich noch nicht lesen, und ihnen bekannte Mitspieler.

## Goals / Non-Goals

**Goals:**
- Schlechtes Netz darf nie die eigene Figur oder die Bildrate bremsen.
- Ohne Lesen vor Ort beitreten; aus der Ferne mit einem Link.
- Im kostenlosen Cloudflare-Tarif für den Familiengebrauch auskommen.

**Non-Goals:**
- Schutz vor Schummeln durch die eigenen Mitspieler.
- Sprachübertragung. Wer sich aus der Ferne unterhalten möchte, telefoniert nebenher.
- Übertragung eines Raums zwischen Regionen oder mehr als zwei Personen.

## Decisions

### 1. Jedes Gerät steuert seine Figur, der Raum entscheidet Gemeinsames

```
Gerät A                      Spielraum                     Gerät B
eigene Figur --Zustand-->   weiterreichen   --Zustand-->  zweite Figur
Fund         --Ereignis->   prüfen, merken  --Ereignis->  Feier, Album
```

- **Zustand** (Position, Bewegung, Figur, Fähigkeit): höchstens 15-mal pro Sekunde und nur bei Änderung. Flüchtig; geht etwas verloren, gilt der nächste.
- **Ereignisse** (Figur gefunden, Buntstift, Hindernis, Geste, Ziel): einzeln und in Reihenfolge. Dauerhafte Ereignisse werden vor dem Weiterreichen gespeichert.

Ein Server, der alle Bewegungen berechnet, verhindert Schummeln, verzögert aber jeden Sprung oder verlangt aufwendige Vorhersage. Direkte Verbindungen (WebRTC) wären etwas schneller, scheitern aber in manchen Netzen und verraten der Gegenseite die Netzadresse. Beides lohnt sich hier nicht.

### 2. Zweite Figur leicht verzögert und interpoliert
Das Gerät zeigt die andere Figur 150 ms in der Vergangenheit und interpoliert zwischen den letzten Zuständen. Fehlen Daten, läuft sie höchstens 200 ms in ihrer Bewegung weiter und bleibt dann stehen. Große Sprünge, etwa nach einem Rücksetzen, werden nicht interpoliert.

Da sich die Figuren durchdringen, fällt die Verzögerung im Spiel nicht ins Gewicht. Verarbeitet wird die Nachricht außerhalb des Bildaufbaus, ohne dabei neue Objekte in jedem Bild anzulegen.

### 3. Ein Durable Object je Raum
Der Bildcode adressiert das Durable Object. Beim Öffnen prüft das Objekt, ob es frei ist; sonst würfelt der Worker einen neuen Code. Räume und Spielstände sind getrennte Klassen, weil Lebensdauer und Zugriffsrechte verschieden sind.

- WebSockets nutzen die Hibernation API. Ohne sie fielen Kosten für die gesamte Verbindungsdauer an ([Cloudflare](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)). Der Raum verwendet deshalb keine Timer; Lebenszeichen laufen über automatische Antworten.
- Nach dem Aufwachen wird der Zustand aus SQLite und den Verbindungsanhängen wiederhergestellt. Positionen dürfen dabei verloren gehen.
- Ein Alarm erledigt Ablauf und Löschung.

**Abschätzung für den kostenlosen Tarif:** Zwei Geräte senden zusammen höchstens 30 Nachrichten pro Sekunde, also 108.000 pro Stunde. Eingehende Nachrichten zählen im Verhältnis 20:1, das sind 5.400 Anfragen pro Stunde; ausgehende sind kostenlos ([Preise](https://developers.cloudflare.com/durable-objects/platform/pricing/)). Bei 100.000 Anfragen pro Tag reicht das für rund 18 Raumstunden täglich. Bei der Laufzeit (13.000 GB-s, 0,125 GB je Objekt) sind es rund 28 Stunden. Das ist eine Rechnung, keine Messung.

### 4. Bildcode, Link und Hereinlassen
- **Bildcode:** vier aus 40 Figuren mit Wiederholung, also 2,56 Millionen Möglichkeiten. Das allein ist kein starkes Geheimnis. Sicher wird es durch die kurze Gültigkeit, die Begrenzung der Versuche und vor allem das Hereinlassen per Fingertipp.
- **Bilder statt Namen:** Die Auswahl zeigt alle 40 Figuren ohne Namen. Noch nicht gefundene Figuren sind dort also zu sehen; im Album bleiben sie Schattenrisse.
- **Link:** Er trägt Raumcode und 128-Bit-Geheimnis hinter dem `#`, sodass beides nicht in Serverprotokollen landet. Geteilt wird über das Teilen-Menü des Geräts, ersatzweise über Kopieren. Er liegt im Elternbereich, weil er die Wohnung verlässt.
- **Öffnen reicht nicht:** Erst ein Tipp auf „Mitspielen“ verbindet, damit Linkvorschauen nichts auslösen.
- **Zugang:** Nach dem Hereinlassen erhält jedes Gerät ein zufälliges Rückkehrgeheimnis. Gespeichert werden davon nur Prüfwerte (SHA-256).

Verworfen: Ziffern- oder Buchstabencodes (für Leseanfänger schwer) und die automatische Suche im WLAN (im Browser nicht möglich).

### 5. Zusammenführen nach Abbruch
Dauerhafte Ereignisse tragen die Kennung aus der Karte. Das Gerät puffert sie ohne Verbindung und sendet sie beim Wiederkommen erneut; der Raum bildet die Vereinigung und schickt den vollständigen Levelzustand zurück. Doppelte Ereignisse ändern nichts, daher braucht es keine Konfliktlösung.

Als abgebrochen gilt eine Verbindung nach 5 Sekunden ohne Lebenszeichen. Neue Versuche folgen nach 1, 2, 4 und dann alle 8 Sekunden mit etwas Streuung.

### 6. Funde bleiben im eigenen Spielstand
Jedes Gerät übernimmt gemeinsame Funde selbst in seinen Spielstand und sichert sie wie bisher. Der Raum kennt keine Spielcodes, und kein Gerät erfährt den Spielcode des anderen. Öffnet eine Person einen Raum, behält das Level ihren aktuellen Zustand.

### 7. Nachrichtenformat
Kompakte JSON-Nachrichten mit Protokollversion beim Verbinden. JSON ist gut prüfbar und bei dieser Menge klein genug; ein Binärformat lohnt erst, wenn Messungen es zeigen. Grenzen: 1 KB je Nachricht, 30 Nachrichten pro Sekunde und Gerät.

## Risks / Trade-offs

- [Bildrate auf dem alten iPad sinkt durch Netzverarbeitung] → Prototypmessung in der ersten Änderung, erneuter Messlauf mit dem fertigen Level.
- [Ein Fremder errät einen Bildcode] → Kurze Gültigkeit, Begrenzung der Versuche, Hereinlassen; danach ist der Raum nicht mehr auffindbar.
- [Ein Kind lässt versehentlich jemanden herein] → Es gibt weder Text noch Sprache oder Namen; der Raum lässt sich jederzeit verlassen.
- [Der Link wird weitergegeben] → Nur ein Platz, 2 Stunden gültig, Hereinlassen nötig.
- [iPadOS trennt Verbindungen im Hintergrund] → Die Figur schläft, das Wiederkommen läuft automatisch.
- [Tageslimit im kostenlosen Tarif erreicht] → Das Spiel allein bleibt spielbar; gemeinsames Spielen meldet verständlich, dass es gerade nicht geht.
- [Drosselung nach Netzadresse trifft Geräte hinter demselben Anschluss gemeinsam] → 10 Versuche pro Minute genügen für zwei Geräte.

## Migration Plan

1. Auf der Vorschauversion mit zwei Geräten prüfen.
2. Das neue Durable Object per Migration ergänzen; bestehende Spielstände bleiben unberührt.
3. „Zusammen spielen“ erst nach bestandener Abnahme einblenden.
4. Zurückrollen heißt, den Einstieg auszublenden; das Spiel allein hängt nicht davon ab.

## Open Questions

- Sollen später eigene Gesten aus Kinderzeichnungen hinzukommen? Das wäre eine reine Datenergänzung.
