# Design

## Context

Das Repository enthält bisher nur OpenSpec. Motivation und Umfang stehen in proposal.md, die überprüfbaren Grenzwerte in `specs/darstellung/spec.md`.

**Vorlagen**
- Vier Fotos von Originalzeichnungen (Papier auf dunklem Stoff, ungleichmäßig beleuchtet).
- Drei PDF-Bögen mit je zwölf Figuren als einzeln eingebettete JPEGs (600 ppi, ca. 520–1460 px Kantenlänge). Der Bogen „Figuren“ enthält zusätzlich vier unbemalte Vorlagen.
- Alle menschlichen Figuren teilen denselben Aufbau: Profil nach rechts, ein seitlich abstehendes Auge, gerader Mund, Strichärmchen, zwei kurze runde Füße. Hunde, Taxi, Alien, Schneemann, Roboter und Kaktus weichen davon ab.

**Referenzgerät iPad Pro, 1. Generation (12,9″)**
- A9X, 2732 × 2048 Pixel ([Apple](https://support.apple.com/112024)). Das 9,7″-Modell von 2016 zählt ebenfalls zur 1. Generation; es ist in den Budgets mitgedacht, weil es weniger Arbeitsspeicher hat.
- iPadOS 17 wird nicht mehr unterstützt, es bleibt also bei iPadOS 16 ([MacRumors](https://www.macrumors.com/2023/06/06/ipados-17-drops-support-these-ipads/)).
- WebGPU gibt es in Safari erst ab Version 26 ([web.dev](https://web.dev/blog/webgpu-supported-major-browsers)). Es bleibt WebGL.
- Annahme, auf dem Gerät zu prüfen: Der Bildschirm arbeitet mit 60 Hz. 60 fps sind damit Ziel und Obergrenze zugleich, pro Bild stehen 16,7 ms zur Verfügung.

**Plattform:** Safari kann lokal gespeicherte Daten nach sieben Tagen ohne Besuch löschen; für Web-Apps auf dem Home-Bildschirm gilt ein eigener Zähler ([Bericht mit WebKit-Klarstellung](https://www.osnews.com/story/131566/apple-just-killed-offline-web-apps-while-purporting-to-protect-your-privacy/)). Deshalb reicht lokales Speichern allein nicht.

## Goals / Non-Goals

**Goals:**
- Hohe Bildqualität durch vorab aufbereitete Grafik statt teurer Berechnung zur Laufzeit.
- Bildrate ab dem ersten Prototyp auf dem echten Gerät messen.
- Weitere Level und Figuren als Daten ergänzen, ohne Spielcode zu ändern.
- Das Spiel zu zweit (`gemeinsam-spielen`) später ergänzen, ohne Spielfigur, Fähigkeiten oder Levelzustand umzubauen.

**Non-Goals:**
- 3D, Echtzeitlicht oder bildschirmfüllende Nachbearbeitungseffekte.
- Serverseitige Spiellogik. Der Server speichert in dieser Änderung nur Spielstände.
- Spielräume, Beitritt und Gesten; sie gehören zu `gemeinsam-spielen`.

## Decisions

### 1. Phaser 4 mit TypeScript, Vite+ und pnpm
Phaser bringt Kamera, Eingabe, Ton, Animation, Partikel und einfache Physik mit und rendert gebündelt über WebGL.
- **PixiJS:** schlanker Renderer, aber Physik, Kamera, Ton und Szenen müssten selbst gebaut werden.
- **Phaser 3:** länger erprobt, aber die ältere Linie. Es ist der Rückfallweg.
- **Three.js:** unnötige Komplexität für eine 2D-Papierwelt.

Phaser 4 ist noch jung, und eine offizielle Aussage zu iPadOS 16 wurde nicht gefunden. Darum steht am Anfang ein Technik-Prototyp auf dem echten iPad. Besteht er nicht, wird vor allen weiteren Arbeiten auf Phaser 3 gewechselt. Das Build-Ziel ist `safari16`.

Paketverwaltung ist pnpm. Vite+ bündelt Entwicklungsserver, Build, Vitest, Linter (Oxlint), Formatierer (Oxfmt) und Typprüfung in einem Werkzeug und ist auch die Grundlage von Cloudflares eigenem Startprojekt. ESLint und Prettier entfallen dadurch.

### 2. Schöne Grafik durch Vorberechnung
Papierstruktur, Schatten, Kanten und Buntstiftschraffur werden beim Build in Texturen eingerechnet. Zur Laufzeit werden nur texturierte Rechtecke verschoben, gedreht und skaliert. Weiche Schatten sind eigene halbtransparente Bilder.

Laufzeit-Filter (Unschärfe, Leuchten, Licht) sähen ähnlich aus, kosten aber gerade bei der hohen Auflösung des iPads viel Füllrate.

**Budgets auf dem Referenzgerät:**

| Größe | Grenze |
|---|---|
| Interne Auflösung, höchste Stufe | 2048 × 1536, danach hochskaliert |
| Rechenzeit JavaScript pro Bild | 6 ms |
| Zeichenaufrufe pro Bild | 40 |
| Durchschnittliche Überzeichnung | 3-fach |
| Gleichzeitige Partikel | 150 |
| Texturspeicher | 160 MB |
| Einzelner Atlas | 2048 × 2048 |
| Download bis Level 1 spielbar | 12 MB |

Qualitätsstufen: (1) alles, (2) weniger Partikel und Vordergrundschmuck, (3) 1600 × 1200, (4) 1366 × 1024. Hochgeschaltet wird nur beim Neuladen, damit die Qualität nicht pendelt.

### 3. Figuren als Papierpuppen
Eine Aufbereitungskette schneidet jede Zeichnung frei, gleicht bei den Fotos Beleuchtung und Weißpunkt aus und ergänzt die weiße Papierkante.
- **Fotos:** Freistellen über den Kontrast zum dunklen Stoff, Ergebnis von Hand geprüft.
- **PDF-Bögen:** Die eingebetteten Bilder direkt entnehmen; nicht die gerenderte Seite verwenden, sonst kämen Schneidelinien mit.

Bewegung entsteht, indem der ganze Ausschnitt kippt, wippt, gestaucht und gestreckt wird, wie bei Papiertheater. So bleibt jede Zeichnung unangetastet, und alle 40 Figuren funktionieren ohne Einzelanimation. Für die vier spielbaren Figuren dürfen Teile wie Umhang oder Pupswolke als eigene Ausschnitte bewegt werden.

Verworfen: Einzelbild-Animationen (müssten neu gezeichnet werden) und Skelett-Animation für alle (hoher Aufwand, fremdes Aussehen).

Figuren sind Daten: Kennung, Name, Bild, Trefferfläche, Fähigkeit. Fähigkeiten sind eigene Module. Namen lassen sich dadurch ohne Codeänderung anpassen.

### 4. Physik mit festem Zeitschritt
Eigene Bewegungs- und Sprungregeln im reinen Kern (`src/spiel/kern`) rechnen mit festen 1/60 s, die Darstellung interpoliert. Damit verhält sich das Spiel bei 60 und 120 Hz gleich. Rechteckige Trefferflächen genügen; schräge Hügel werden als einfache Höhenlinien behandelt.

- **Phasers Arcade-Physik:** war zuerst vorgesehen, braucht aber eine laufende Phaser-Szene. Mit eigenen Regeln prüfen Tests ohne Browser, ob das Level schaffbar ist und jeder Fund erreichbar bleibt.
- **Matter:** eine vollwertige Physik-Engine wäre langsamer und für präzise Sprünge schwerer abzustimmen.

### 5. Level als Tiled-Karten
Level werden mit [Tiled](https://www.mapeditor.org/) gebaut und als JSON geladen. Ein Test prüft jede Karte: Anzahl Buntstifte und Figuren, gültige Kennungen, Start, Ziel, Rücksetzpunkte.

### 6. Cloudflare: ein Worker, statische Dateien, ein Durable Object je Spielcode
„Double Object“ in der Anforderung wird als **Durable Object** verstanden.

- Das Spiel selbst sind statische Dateien. Ihre Auslieferung über Workers ist kostenlos und unbegrenzt ([Cloudflare](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)). Nur `/api/*` ruft den Worker auf.
- Jeder Spielcode hat ein eigenes Durable Object mit SQLite. Im kostenlosen Tarif sind nur SQLite-Objekte verfügbar, mit 100.000 Anfragen pro Tag ([Preise](https://developers.cloudflare.com/durable-objects/platform/pricing/)).
- Ein Durable Object verarbeitet Zugriffe auf einen Code nacheinander; dadurch ist das Zusammenführen zweier Geräte ohne Wettlauf möglich. Workers KV böte das nicht. D1 ginge ebenfalls, entspricht aber nicht der Vorgabe.
- Werkzeuge: `cf` CLI mit `cloudflare.config.ts` und `@cloudflare/vite-plugin`. Cloudflare empfiehlt `cf` für neue Projekte; Wrangler wird nicht zusätzlich eingerichtet.

**Schnittstelle** (der Code steht im `Authorization`-Header, nie in der Adresse, damit er nicht in Protokollen landet):

| Aufruf | Wirkung |
|---|---|
| `GET /api/spielstand` | Stand laden; 404 bei unbekanntem Code, ohne etwas anzulegen |
| `PUT /api/spielstand` | Stand zusammenführen, Ergebnis zurückgeben |
| `DELETE /api/spielstand` | Stand vollständig löschen |

- Der Spielcode wird im Browser mit `crypto.getRandomValues` erzeugt: 12 Zeichen Crockford-Base32 (60 Bit), angezeigt in Vierergruppen.
- Zusammenführen heißt Vereinigung der Figuren und Maximum der Bestmarken. Das ist beliebig wiederholbar, ein doppelt gesendeter Aufruf schadet nicht.
- Nach dem Löschen erzeugt das löschende Gerät einen neuen Code. Ein zweites Gerät mit dem alten Code könnte den Stand neu anlegen; deshalb hinterlässt das Löschen eine leere Löschmarke, die `PUT` mit 410 beantwortet und die nach 12 Monaten verfällt.
- Ein Alarm löscht das Objekt 12 Monate nach der letzten Nutzung.
- Drosselung über das Rate-Limiting-Binding von Workers.

### 7. Messung statt Vermutung
Mit `?messung=1` zeigt das Spiel mittlere Bildrate, Anteil der Bildabstände über 20 ms, Qualitätsstufe und Zeichenaufrufe und am Ende eine Zusammenfassung zum Abfotografieren. Der Chromium-Test in der CI prüft nur Budgets (Zeichenaufrufe, Größen) und Funktion; über das iPad sagt er nichts aus.

### 8. Vorname und Originalbilder
Titel ist „Kritzel-Kumpels“. Das Repository ist öffentlich, darum enthalten Code und Dokumentation keinen Vornamen. Originalfotos und PDFs liegen in einem von Git ignorierten Ordner `vorlagen/`. Die aufbereiteten Figuren werden erst nach Zustimmung eingecheckt, vorher nutzt das Repository Platzhalter. Alternativ wird das Repository privat gestellt; auch dann sind die Figuren im veröffentlichten Spiel für alle sichtbar, die die Adresse kennen.

### 9. Von Anfang an für zwei Figuren gebaut
Gemeinsames Spielen auf zwei Geräten ist ein Kernwunsch, wird aber getrennt geliefert, damit Level 1 früh spielbar ist. Drei Regeln verhindern einen späteren Umbau:
- **Figur und Antrieb getrennt:** Eine Figur wird entweder durch Eingaben oder durch empfangene Zustände bewegt. Darstellung und Bewegungen sind in beiden Fällen dieselben.
- **Levelzustand als Ereignisse:** Gefundene Figur, eingesammelter Buntstift und geräumtes Hindernis sind Ereignisse mit fester Kennung aus der Karte. Doppelt angewandt ändern sie nichts.
- **Kein globales „der Spieler“:** Kamera, Rücksetzpunkt und Fähigkeit gehören zur jeweiligen Figur.

Der Prototyp enthält eine einfache Weiterleitung über ein Durable Object, damit das größte Risiko vor dem Ausbau geprüft ist: eine zweite Figur über das Netz bei 60 fps auf dem Referenzgerät. Sie wird nach der Messung entfernt.

Verworfen: Das Zusammenspiel erst nach Level 1 zu bedenken (teurer Umbau) oder beides in einer Änderung zu liefern (erstes spielbares Ergebnis deutlich später).

### 10. Kleine Dateien und klare Schichten

```
src/protokoll/     Nachrichten und Prüfungen, von Spiel und Worker genutzt
src/worker/        HTTP-Schnittstelle und Durable Objects
src/spiel/kern/    reine Spielregeln, ohne Phaser, Browser oder Netz
src/spiel/netz/    Verbindung
src/spiel/ansicht/ Phaser-Szenen, Bilder, Bildschirmelemente
```

- Abhängigkeiten zeigen nur nach unten: `ansicht` und `netz` nutzen `kern` und `protokoll`, nie umgekehrt. `kern` importiert weder Phaser noch Browser-Schnittstellen. Zyklen sind verboten.
- Eine Datei hat eine Aufgabe und höchstens 200 Zeilen, eine Funktion höchstens 40 Zeilen und eine zyklomatische Komplexität von höchstens 8.
- Der Linter erzwingt diese Regeln; ein Verstoß lässt die CI fehlschlagen.

Je mehr Regeln im reinen Kern liegen, desto mehr lässt sich in Millisekunden und ohne Browser prüfen.

### 11. Teststrategie

| Art | Werkzeug | Prüft |
|---|---|---|
| Unit-Tests | Vitest | einzelne Regeln mit konkreten Beispielen |
| Property-Tests | fast-check | Regeln, die für alle Eingaben gelten, z. B. gleiche Bewegung bei jeder Bildrate |
| Worker-Tests | Vitest in der Workers-Laufzeit | HTTP-Schnittstelle, WebSockets und Durable Objects |
| End-to-End-Tests | Playwright | das gebaute Spiel im Browser, auch mit zwei Browsern zugleich |
| Mutationstests | Stryker | ob die Tests für `kern` und `protokoll` Fehler tatsächlich bemerken |
| Ungenutzter Code | Knip | tote Dateien, Exporte und Abhängigkeiten |

Mindestwerte für `kern` und `protokoll`: 95 % Zeilen- und Zweigabdeckung, Mutationswert 85 %. Für Phaser-Ansichten gelten keine Prozentwerte; sie werden über End-to-End-Tests geprüft, weil Unit-Tests dort vor allem Attrappen testen würden.

## Risks / Trade-offs

- [Phaser 4 läuft auf iPadOS 16 nicht sauber] → Prototyp auf dem echten Gerät als erster Meilenstein, Rückfall auf Phaser 3.
- [Kein Referenzgerät in der Entwicklungsumgebung] → Messanzeige einbauen; Messläufe übernimmt die Familie an drei festen Meilensteinen.
- [Gealterter Akku oder Hitze drosselt das iPad] → Budgets lassen Reserve; Dauerlauf von 20 Minuten gehört zur Abnahme; Stromsparmodus für Messungen ausschalten.
- [Safari beendet die Seite wegen Speichermangels] → Atlanten begrenzen und beim Szenenwechsel freigeben.
- [Fotos der vier Originale sehen neben den sauberen Bögen unruhig aus] → Weißabgleich, gleiche Papierkante und gleiche Schatten für alle.
- [Der Spielcode ist der einzige Schutz] → Bei 60 Bit und Drosselung nicht zu erraten; gespeichert ist nichts Persönliches.
- [Ein verlorener Code lässt sich nicht wiederherstellen] → Hinweis im Elternbereich zum Notieren oder Abfotografieren.

## Migration Plan

1. Vorschauversion bereitstellen und auf dem iPad prüfen.
2. Nach bestandener Abnahme produktiv auf eine `workers.dev`-Adresse veröffentlichen.
3. Zurückrollen über die vorherige Worker-Version. Das Format der Spielstände trägt eine Versionsnummer, ältere Stände bleiben lesbar.

## Open Questions

- Wie heißen die vier Originalfiguren, und was halten zwei von ihnen in der Hand? Bis zur Antwort tragen sie neutrale Namen in den Figurendaten.
- Welche fünf weiteren Figuren sollen in Level 1 versteckt sein? Vorschlag: König, Bananen-Mann, Hot-Dog-Hund, Roboter, Schlafwandler. Das ist eine reine Datenänderung.
- Soll später eine eigene Domain verwendet werden?
