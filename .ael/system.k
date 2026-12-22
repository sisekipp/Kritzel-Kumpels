# Architektur, Absicht und Entscheidungen von Kritzel-Kumpels.
# Verhalten von Raum, Netz und Kern steht in .ael/verhalten/.
import ael
import ael.impl
import ael.ref

# ---------------------------------------------------------------- Absicht

ael.Requirement("fluessig_auf_ipad") {
    title = "Flüssig auf dem iPad"
    statement = "Auf einem iPad Pro der 1. Generation läuft das Spiel in Safari mit 60 Bildern pro Sekunde."
    description = "Ein Messlauf besteht ab einer mittleren Bildrate von 59,5 und höchstens 1 % Bildabständen über 20 ms. Quelle: openspec, specs/darstellung."
    bounds = [
        ael.Bound {measure = ref.measure("bildrate"), op = ">=", limit = 59.5, workload = "Messlauf auf dem iPad Pro der 1. Generation"}
        ael.Bound {measure = ref.measure("anteil_langer_bilder"), op = "<=", limit = 1, workload = "Messlauf auf dem iPad Pro der 1. Generation"}
    ]
}

ael.Requirement("zu_zweit_sichtbar") {
    title = "Zu zweit sichtbar"
    statement = "Zwei Geräte im selben Raum sehen die Figur des jeweils anderen und bemerken dessen Abschied."
}

ael.Requirement("allein_spielbar") {
    title = "Allein spielbar"
    statement = "Das Spiel läuft ohne Raum, bei vollem Raum und nach einem Verbindungsabbruch allein weiter."
}

ael.Requirement("bastel_look") {
    title = "Bastel-Look"
    statement = "Die Welt wirkt wie aus Pappe, Tonpapier, Watte und Buntstiftstrichen gebaut und zeigt Tiefe beim Laufen."
}

ael.Measure("bildrate") {
    title = "Mittlere Bildrate"
    statement = "Die mittlere Bildrate ist der Kehrwert des durchschnittlichen Abstands zweier Bilder in einem Messlauf."
    scope = [ref.component("messanzeige")]
    unit = "Bilder/s"
}

ael.Measure("anteil_langer_bilder") {
    title = "Anteil langer Bilder"
    statement = "Der Anteil langer Bilder zählt Bildabstände über 20 ms im Verhältnis zu allen Abständen eines Messlaufs."
    scope = [ref.component("messanzeige")]
    unit = "%"
}

ael.Measure("zeichenaufrufe") {
    title = "Zeichenaufrufe je Bild"
    statement = "Zeichenaufrufe zählen die WebGL-Befehle drawElements und drawArrays, die ein einzelnes Bild auslöst."
    scope = [ref.component("ansicht")]
    unit = "Aufrufe"
}

ael.Constraint("grafikbudget") {
    category = "resource"
    title = "Grafikbudget je Bild"
    statement = "Jedes Bild der Belastungsszene kommt mit höchstens 40 Zeichenaufrufen aus, damit das Referenzgerät mithält."
    description = "Weitere Budgets stehen in design.md, Entscheidung 2: 6 ms JavaScript, 150 Partikel, 160 MB Texturen, Atlas bis 2048 × 2048."
    scope = [ref.component("ansicht"), ref.component("papier")]
    bounds = [ael.Bound {measure = ref.measure("zeichenaufrufe"), op = "<=", limit = 40, workload = "Belastungsszene mit 40 Figuren und 150 Schnipseln"}]
}

ael.Constraint("safari_16") {
    category = "platform"
    title = "Safari 16 und WebGL"
    statement = "Der ausgelieferte Code läuft in Safari 16 und zeichnet mit WebGL, weil das Referenzgerät nichts Neueres erhält."
    scope = [ref.component("start"), ref.component("ansicht"), ref.component("papier"), ref.component("kern"), ref.component("netz"), ref.component("dienst"), ref.component("messanzeige")]
}

ael.Constraint("nichts_persoenliches") {
    category = "policy"
    title = "Nichts Persönliches im Repository"
    statement = "Code, Dokumentation und Bilddateien enthalten weder den Vornamen des Kindes noch Metadaten wie Aufnahmeort oder Gerät."
    description = "Das Repository ist öffentlich. Die Zeichnungen selbst sind seit dem 22. Dezember 2026 freigegeben, siehe docs/herkunft.md."
    scope = [ref.component("papier"), ref.component("ansicht")]
}

# ------------------------------------------------------------ Architektur

ael.Component("protokoll") {
    title = "Gemeinsames Protokoll"
    statement = "Das Protokoll legt Nachrichten, Raumnamen, Spielcode und Spielstand fest, die Spiel und Worker gleich verstehen müssen."
    runtime = "browser_und_worker"
    implements = [ref.interface("raumnachrichten"), ref.interface("spielstandablage")]
    preserves = [ref.invariant("eingaben_geprueft")]
    forbids = [
        ael.Forbid(ref.component("worker")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("spiel")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("phaser")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("workers_laufzeit")) {reason = "Das Spiel lädt dieselben Dateien im Browser, wo es diese Module nicht gibt."}
    ]
}

ael.Component("worker") {
    title = "Worker, Raum und Spielstand"
    statement = "Der Worker nimmt Anfragen unter /api/ an, verbindet je Raum höchstens zwei Geräte und bewahrt je Spielcode einen Spielstand auf."
    runtime = "cloudflare_worker"
    implements = [ref.interface("raumnachrichten"), ref.interface("spielstandablage")]
    satisfies = [ref.requirement("zu_zweit_sichtbar")]
    preserves = [ref.invariant("eingaben_geprueft"), ref.invariant("hoechstens_zwei")]
    uses = [
        ael.Use(ref.component("protokoll")) {via = [ref.interface("raumnachrichten"), ref.interface("spielstandablage")], purpose = "Prüft Raumnamen, Nachrichten, Spielcode und Spielstand"}
        ael.Use(ref.component("workers_laufzeit")) {purpose = "Durable Objects und WebSockets"}
    ]
    forbids = [
        ael.Forbid(ref.component("spiel")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("phaser")) {per = [ref.decision("klare_schichten")]}
    ]
}

ael.Component("spiel") {
    title = "Spiel im Browser"
    statement = "Das Spiel umfasst alles, was im Browser läuft, von den reinen Regeln bis zur gezeichneten Welt."
    runtime = "browser"
    satisfies = [ref.requirement("allein_spielbar")]
    forbids = [ael.Forbid(ref.component("worker")) {per = [ref.decision("klare_schichten")]}]
}

ael.Component("start") {
    parent = ref.component("spiel")
    title = "Einstieg"
    statement = "Der Einstieg liest die Adresszeile und verdrahtet Verbindung, Spielfenster und Messung miteinander."
    uses = [
        ael.Use(ref.component("kern")) {parts = [ref.component("kern").operation("lies_einstellungen")]}
        ael.Use(ref.component("netz")) {purpose = "Öffnet die Verbindung, wenn ein Raum angegeben ist"}
        ael.Use(ref.component("ansicht")) {purpose = "Startet das Spielfenster"}
        ael.Use(ref.component("messanzeige")) {purpose = "Startet auf Wunsch den Messlauf"}
    ]
}

ael.Component("kern") {
    parent = ref.component("spiel")
    title = "Spielkern"
    statement = "Der Kern enthält die Spielregeln und Berechnungen als reinen Code ohne Phaser, Browser oder Netz."
    description = "Eine eigene TypeScript-Konfiguration ohne DOM-Typen verhindert Browser-Zugriffe schon beim Prüfen."
    satisfies = [ref.requirement("fluessig_auf_ipad")]
    preserves = [ref.invariant("gleiches_tempo"), ref.invariant("aufloesung_begrenzt")]
    uses = [ael.Use(ref.component("protokoll")) {purpose = "Teilt Figurzustand, Raumnamen, Figurenliste und Spielstand"}]
    forbids = [
        ael.Forbid(ref.component("netz")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("ansicht")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("papier")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("messanzeige")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("start")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("phaser")) {per = [ref.decision("klare_schichten")]}
    ]
}

ael.Component("netz") {
    parent = ref.component("spiel")
    title = "Netzverbindung"
    statement = "Die Netzverbindung tauscht Figurzustände mit dem anderen Gerät aus und gleicht den Spielstand mit dem Worker ab."
    consumes = [ref.interface("raumnachrichten"), ref.interface("spielstandablage")]
    satisfies = [ref.requirement("zu_zweit_sichtbar"), ref.requirement("allein_spielbar")]
    uses = [
        ael.Use(ref.component("protokoll")) {via = [ref.interface("raumnachrichten"), ref.interface("spielstandablage")], purpose = "Schreibt und prüft Nachrichten und Spielstände"}
        ael.Use(ref.component("kern")) {purpose = "Puffert fremde Zustände, plant Sicherungen und liest die Ablage im Gerät"}
    ]
    forbids = [
        ael.Forbid(ref.component("ansicht")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("papier")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("messanzeige")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("phaser")) {per = [ref.decision("klare_schichten")]}
    ]
}

ael.Component("dienst") {
    parent = ref.component("spiel")
    title = "Service Worker"
    statement = "Der Service Worker hält die Spieldateien einer Fassung auf dem Gerät bereit und fasst Anfragen unter /api/ nicht an."
    description = "Die Seite kommt zuerst aus dem Netz, Dateien kommen zuerst vom Gerät. Eine neue Fassung übernimmt erst, wenn die Seite fertig geladen ist."
    satisfies = [ref.requirement("allein_spielbar")]
    uses = [ael.Use(ref.component("protokoll")) {purpose = "Wählt je Anfrage den Weg über Netz oder Gerät"}]
    forbids = [
        ael.Forbid(ref.component("kern")) {reason = "Was Spiel und Service Worker teilen, landet beim Bauen in einer eigenen Datei, die der Service Worker nicht laden kann."}
        ael.Forbid(ref.component("netz")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("ansicht")) {per = [ref.decision("klare_schichten")]}
        ael.Forbid(ref.component("phaser")) {per = [ref.decision("klare_schichten")]}
    ]
}

ael.Component("ansicht") {
    parent = ref.component("spiel")
    title = "Phaser-Ansicht"
    statement = "Die Ansicht zeigt Level, Papierfiguren und Menüs, spielt Musik und Geräusche und reicht Eingaben an den Kern."
    satisfies = [ref.requirement("bastel_look"), ref.requirement("fluessig_auf_ipad")]
    uses = [
        ael.Use(ref.component("kern")) {purpose = "Zeitschritte, Spielregeln, Level und Auflösung"}
        ael.Use(ref.component("netz")) {purpose = "Tauscht Figuren aus und sichert den Fortschritt"}
        ael.Use(ref.component("protokoll")) {purpose = "Nutzt Figurzustand, Figurenliste und Spielcode"}
        ael.Use(ref.component("papier")) {purpose = "Malt alle Bilder einmal beim Start"}
        ael.Use(ref.component("phaser")) {purpose = "Kamera, Bildausgabe, Partikel und Eingabe"}
    ]
}

ael.Component("papier") {
    parent = ref.component("spiel")
    title = "Papiermalerei"
    statement = "Die Papiermalerei malt Landschaft und Bastelsachen aus Pappe, Papier und Watte mit Fasern und Schatten in Texturen."
    satisfies = [ref.requirement("bastel_look")]
    uses = [
        ael.Use(ref.component("kern")) {purpose = "Wiederholbarer Zufall für gleichbleibende Bilder"}
        ael.Use(ref.component("phaser")) {purpose = "Legt gemalte Bilder als Texturen ab"}
    ]
}

ael.Component("messanzeige") {
    parent = ref.component("spiel")
    title = "Messanzeige"
    statement = "Die Messanzeige misst Bildabstände, Rechenzeit und Zeichenaufrufe und zeigt am Ende ein Ergebnis zum Abfotografieren."
    satisfies = [ref.requirement("fluessig_auf_ipad")]
    uses = [
        ael.Use(ref.component("kern")) {parts = [ref.component("kern").operation("erstelle_bericht")]}
        ael.Use(ref.component("netz")) {purpose = "Liest die gemessene Umlaufzeit"}
        ael.Use(ref.component("phaser")) {purpose = "Hängt sich an Beginn und Ende jedes Bildes"}
    ]
}

ael.Component("werkzeug") {
    title = "Bau und Prüfregeln"
    statement = "Die Werkzeugdateien legen Veröffentlichung, Testläufe und die vom Linter erzwungenen Codegrenzen fest."
    uses = [ael.Use(ref.component("worker")) {purpose = "Meldet Einstiegspunkt und Durable Object bei Cloudflare an"}]
}

ael.Component("phaser") {
    external = True
    title = "Phaser 4"
    statement = "Phaser liefert Spielschleife, Kamera, Partikel und gebündelte WebGL-Ausgabe."
}

ael.Component("workers_laufzeit") {
    external = True
    title = "Cloudflare Workers"
    statement = "Die Workers-Laufzeit stellt Durable Objects und WebSockets auf dem Server bereit."
}

ael.Interface("raumnachrichten") {
    mechanism = "wire"
    title = "Nachrichten im Raum"
    statement = "Geräte tauschen über WebSocket JSON-Nachrichten der Arten zustand, echo und abschied aus."
    description = "Beitritt über /api/prototyp/<raum>. Raumnamen haben 4 bis 32 Kleinbuchstaben oder Ziffern."
    compatibility = "Nur für den Prototyp. Spiel und Worker werden gemeinsam veröffentlicht, ältere Fassungen werden nicht unterstützt."
    preserves = [ref.invariant("eingaben_geprueft")]
}

ael.Interface("spielstandablage") {
    mechanism = "wire"
    title = "Spielstand online"
    statement = "Unter /api/spielstand lädt GET, vereint PUT und löscht DELETE den Spielstand, den der Spielcode im Kopf Authorization benennt."
    description = "PUT vereint zwei Stände, ohne Funde zu verlieren. Fehler: 400 ungültig, 404 unbekannt, 405 Methode, 410 gelöscht, 413 über 8 KB, 429 gedrosselt. Stand und Löschmarke verfallen nach zwölf Monaten ohne Nutzung."
    compatibility = "Der Spielstand trägt eine Formatnummer. Spiel und Worker werden gemeinsam veröffentlicht."
}

# ----------------------------------------------------------- Begründungen

ael.Decision("klare_schichten") {
    title = "Kleine Dateien, klare Schichten"
    statement = "Abhängigkeiten zeigen nur nach unten: Ansicht und Netz nutzen Kern und Protokoll, nie umgekehrt."
    description = "Zusätzlich gelten höchstens 200 Zeilen je Datei, 40 je Funktion, Komplexität 8 und keine Zyklen. Oxlint erzwingt das in werkzeug/lint.ts."
    rationale = "Je mehr Regeln im reinen Kern liegen, desto mehr lässt sich in Millisekunden und ohne Browser prüfen."
    governs = [ref.component("protokoll"), ref.component("worker"), ref.component("kern"), ref.component("netz"), ref.component("ansicht"), ref.component("werkzeug")]
}

ael.Decision("phaser_4") {
    title = "Phaser 4 mit Rückfallweg"
    statement = "Das Spiel nutzt Phaser 4; besteht der Prototyp auf dem iPad nicht, wechselt es vor weiteren Arbeiten zu Phaser 3."
    rationale = "Phaser bringt Kamera, Eingabe, Ton, Partikel und gebündelte WebGL-Ausgabe mit, die sonst selbst gebaut werden müssten."
    motivated_by = [ref.requirement("fluessig_auf_ipad"), ref.constraint("safari_16")]
    governs = [ref.component("ansicht"), ref.component("papier"), ref.component("messanzeige")]
    assumes = [ref.assumption("phaser_4_auf_ipados_16")]
    rejected_alternatives = {
        pixijs = "Physik, Kamera, Ton und Szenen müssten selbst gebaut werden."
        three_js = "Unnötige Komplexität für eine flache Papierwelt."
    }
}

ael.Decision("vorberechnete_grafik") {
    title = "Grafik vorab malen"
    statement = "Papierstruktur, Schatten und Schraffur werden vorab in Texturen gemalt; zur Laufzeit bewegen sich nur texturierte Rechtecke."
    description = "Im Prototyp malt der Browser die Texturen beim Start. design.md sieht dafür später den Build vor."
    rationale = "Laufzeit-Filter kosten bei der hohen Auflösung des iPads zu viel Füllrate."
    motivated_by = [ref.requirement("bastel_look"), ref.constraint("grafikbudget")]
    governs = [ref.component("papier"), ref.component("ansicht")]
    rejected_alternatives = {laufzeitfilter = "Unschärfe, Leuchten und Licht sehen ähnlich aus, belasten aber die Füllrate des Referenzgeräts."}
}

ael.Decision("raum_als_durable_object") {
    title = "Ein Durable Object je Raum"
    statement = "Jeder Raumname führt zu genau einem Durable Object, das Nachrichten nur zwischen seinen Geräten weiterreicht."
    description = "Die Weiterleitung ist ein Prototyp und wird nach dem Messlauf durch den Spielraum aus gemeinsam-spielen ersetzt."
    rationale = "Eine zweite Figur über das Netz bei 60 Bildern pro Sekunde ist das größte Risiko und soll vor dem Ausbau geprüft sein."
    motivated_by = [ref.requirement("zu_zweit_sichtbar")]
    governs = [ref.component("worker"), ref.component("netz")]
    rejected_alternatives = {spaeter_bedenken = "Zusammenspiel erst nach Level 1 einzuplanen würde einen teuren Umbau verlangen."}
}

ael.Assumption("phaser_4_auf_ipados_16") {
    title = "Phaser 4 auf iPadOS 16"
    statement = "Phaser 4 läuft in Safari auf iPadOS 16 fehlerfrei und schnell genug."
    if_broken = "Das Spiel zeigt auf dem Referenzgerät Fehler oder ruckelt; Ansicht, Papiermalerei und Messanzeige müssen auf Phaser 3 umgestellt werden."
}

ael.Assumption("ipad_60_hz") {
    title = "iPad-Bildschirm mit 60 Hz"
    statement = "Der Bildschirm des iPad Pro der 1. Generation arbeitet mit 60 Hz."
    if_broken = "Das Ziel von 59,5 Bildern pro Sekunde wäre unerreichbar oder zu niedrig angesetzt."
}

ael.Decision("messen_statt_vermuten") {
    title = "Messen statt vermuten"
    statement = "Über die Bildrate entscheidet nur ein Messlauf auf dem echten iPad; Browser-Tests prüfen Funktion und Budgets."
    rationale = "Der Chromium-Test in der CI sagt über die Leistung des iPads nichts aus."
    motivated_by = [ref.requirement("fluessig_auf_ipad")]
    governs = [ref.component("messanzeige"), ref.component("kern").operation("erstelle_bericht")]
    assumes = [ref.assumption("ipad_60_hz")]
}

# --------------------------------------------------------------- Bindungen

impl.Bind(ref.component("protokoll")) {owns = [impl.glob("src/protokoll/**")]}
impl.Bind(ref.component("worker")) {owns = [impl.glob("src/worker/**")]}
impl.Bind(ref.component("start")) {owns = [impl.glob("src/spiel/start.ts")]}
impl.Bind(ref.component("kern")) {owns = [impl.glob("src/spiel/kern/**")]}
impl.Bind(ref.component("netz")) {owns = [impl.glob("src/spiel/netz/**")]}
impl.Bind(ref.component("dienst")) {owns = [impl.glob("src/spiel/dienst/**")]}
impl.Bind(ref.component("ansicht")) {owns = [impl.glob("src/spiel/ansicht/*.ts")]}
impl.Bind(ref.component("papier")) {owns = [impl.glob("src/spiel/ansicht/papier/**")]}
impl.Bind(ref.component("messanzeige")) {owns = [impl.glob("src/spiel/ansicht/messanzeige/**")]}
impl.Bind(ref.component("werkzeug")) {
    owns = [
        impl.glob("werkzeug/**")
        impl.glob("cloudflare.config.ts")
        impl.glob("playwright.config.ts")
        impl.glob("vitest.*.config.ts")
    ]
}
impl.Bind(ref.component("phaser")) {packages = ["phaser"]}
impl.Bind(ref.component("workers_laufzeit")) {packages = ["cloudflare:workers"]}
