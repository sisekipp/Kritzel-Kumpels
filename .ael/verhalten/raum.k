# Nachrichten, Raum und Netzverbindung: vom eigenen Gerät zum anderen.
import ael
import ael.impl
import ael.ref

ael.Invariant("eingaben_geprueft") {
    category = "security"
    title = "Netzeingaben immer geprüft"
    statement = "Kein Text aus dem Netz wirkt auf Spiel oder Raum, bevor leseNachricht ihn als bekannte Nachricht erkannt hat."
    description = "Unbekanntes, Übergroßes und Kaputtes ergibt undefined. Zusätzliche Felder fallen weg, damit niemand Text an das andere Gerät schmuggelt."
    scope = [ref.component("protokoll"), ref.component("worker"), ref.component("netz")]
}

ael.Invariant("hoechstens_zwei") {
    category = "security"
    title = "Höchstens zwei Geräte"
    statement = "Ein Raum hält nie mehr als zwei Verbindungen gleichzeitig und gibt einen Platz nach dem Abschied wieder frei."
    scope = [ref.component("worker")]
}

ael.Operation(ref.component("protokoll"), "lies_nachricht") {
    interface = ref.interface("raumnachrichten")
    title = "Nachricht lesen"
    statement = "Wandelt Text in eine geprüfte Nachricht um oder liefert undefined, ohne je einen Fehler zu werfen."
    post = ["Das Ergebnis enthält nur die bekannten Felder seiner Art."]
    effects = {forbids = ["blocking", "io"]}
    preserves = [ref.invariant("eingaben_geprueft")]
}

ael.State(ref.component("worker"), "verbindungen") {
    form = "pool"
    persistence = "memory"
    access = "owner_only"
    concurrency = "single_owner"
    title = "Verbindungen im Raum"
    statement = "Das Durable Object kennt die offenen WebSockets seines Raums und zählt je Verbindung die Nachrichten."
    description = "Die Zähler liegen nur im Arbeitsspeicher. Schläft das Durable Object ein, beginnt die Zählung neu; die Verbindungen bleiben bestehen."
    preserves = [ref.invariant("hoechstens_zwei")]
}

ael.Operation(ref.component("worker"), "betrete_raum") {
    interface = ref.interface("raumnachrichten")
    title = "Raum betreten"
    statement = "Nimmt eine WebSocket-Verbindung in den Raum auf, solange dort weniger als zwei Geräte sind."
    reads = [ref.component("worker").state("verbindungen")]
    writes = [ref.component("worker").state("verbindungen")]
    effects = ["io"]
    errors = {
        "404" = "Der Pfad enthält keinen gültigen Raumnamen. Es entsteht kein Durable Object."
        "409" = "Der Raum ist voll. Das Gerät spielt allein weiter."
        "426" = "Die Anfrage ist keine WebSocket-Anfrage."
    }
    preserves = [ref.invariant("hoechstens_zwei")]
}

ael.Operation(ref.component("worker"), "leite_weiter") {
    interface = ref.interface("raumnachrichten")
    title = "Nachricht weiterleiten"
    statement = "Reicht einen Zustand an das andere Gerät weiter und schickt ein Echo nur an den Absender zurück."
    calls = [ref.component("protokoll").operation("lies_nachricht")]
    reads = [ref.component("worker").state("verbindungen")]
    writes = [ref.component("worker").state("verbindungen")]
    effects = ["io"]
    errors = {
        "1008" = "Ungültige Nachricht oder mehr als 30 je Sekunde: Die Verbindung wird getrennt, das andere Gerät erhält einen Abschied."
    }
    satisfies = [ref.requirement("zu_zweit_sichtbar")]
    preserves = [ref.invariant("eingaben_geprueft")]
}

ael.Operation(ref.component("worker"), "melde_abschied") {
    interface = ref.interface("raumnachrichten")
    title = "Abschied melden"
    statement = "Teilt dem verbliebenen Gerät mit, dass die andere Verbindung beendet ist, damit deren Figur verschwindet."
    reads = [ref.component("worker").state("verbindungen")]
    writes = [ref.component("worker").state("verbindungen")]
    effects = ["io"]
    satisfies = [ref.requirement("zu_zweit_sichtbar")]
}

ael.Operation(ref.component("netz"), "sende_zustand") {
    interface = ref.interface("raumnachrichten")
    title = "Eigenen Zustand senden"
    statement = "Sendet höchstens 15 Zustände und ein Echo je Sekunde, auch wenn der Aufruf in jedem Bild erfolgt."
    description = "Zusammen bleibt das unter der Grenze von 30 Nachrichten, ab der der Raum trennt. Ohne offene Verbindung geschieht nichts."
    effects = {has = ["io"], forbids = ["blocking"]}
    satisfies = [ref.requirement("allein_spielbar")]
}

ael.Operation(ref.component("netz"), "lies_mitspieler") {
    title = "Mitspieler lesen"
    statement = "Liefert die geglättete Figur des anderen Geräts oder undefined, wenn niemand verbunden ist."
    calls = [ref.component("kern").operation("mische_zustand")]
    effects = {forbids = ["blocking", "io"]}
    satisfies = [ref.requirement("zu_zweit_sichtbar"), ref.requirement("allein_spielbar")]
}

ael.Flow("figur_beim_anderen_geraet") {
    mode = "pipeline"
    trigger = "Die eigene Figur bewegt sich"
    title = "Figur beim anderen Gerät"
    statement = "Ein Figurzustand wandert gedrosselt durch den Raum und erscheint beim anderen Gerät geglättet mit 150 ms Verzug."
    steps = [
        ref.component("netz").operation("sende_zustand")
        ref.component("worker").operation("leite_weiter")
        ref.component("protokoll").operation("lies_nachricht")
        ref.component("netz").operation("lies_mitspieler")
    ]
    satisfies = [ref.requirement("zu_zweit_sichtbar")]
    preserves = [ref.invariant("eingaben_geprueft")]
}

# --------------------------------------------------------------- Bindungen

impl.Bind(ref.interface("raumnachrichten")) {
    code = [
        impl.symbol("Nachricht", file = "src/protokoll/nachrichten.ts")
        impl.symbol("raumpfad", file = "src/protokoll/raum.ts")
        impl.symbol("istRaumname", file = "src/protokoll/raum.ts")
    ]
}

impl.Bind(ref.component("protokoll").operation("lies_nachricht")) {
    code = [impl.symbol("leseNachricht")]
    verified_by = [
        impl.symbol("lesenachricht::liest_jede_geschriebene_nachricht_unver_ndert_zur_ck", file = "tests/protokoll/nachrichten.test.ts", purpose = "Schreibt beliebige gültige Nachrichten und erwartet beim Lesen genau dieselben.")
        impl.symbol("lesenachricht::nimmt_genau_die_h_chstl_nge_an_und_ein_zeichen_mehr_nicht", file = "tests/protokoll/nachrichten.test.ts", purpose = "Prüft die Längengrenze auf beiden Seiten.")
    ]
}

impl.Bind(ref.invariant("eingaben_geprueft")) {
    verified_by = [
        impl.symbol("lesenachricht::wirft_bei_beliebigem_text_nie_einen_fehler", file = "tests/protokoll/nachrichten.test.ts", purpose = "Übergibt beliebigen Text und JSON und erwartet nie einen Fehler.")
        impl.symbol("lesenachricht::bernimmt_keine_zus_tzlichen_felder", file = "tests/protokoll/nachrichten.test.ts", purpose = "Hängt ein fremdes Feld an und erwartet, dass es verschwindet.")
        impl.symbol("weiterleitung::trennt_ger_te_die_ung_ltiges_senden", file = "tests/worker/weiterleitung.test.ts", purpose = "Sendet eine unbekannte Art und erwartet die Trennung mit 1008.")
    ]
    unverified = [
        impl.Gap {reason = "Die Tabelle einzelner Ablehnungsfälle in nachrichten.test.ts läuft, ist als parametrisierter Test aber nicht einzeln gebunden; ihr Wegfall bliebe hier unbemerkt."}
        impl.Gap {reason = "Kein Test prüft, dass die Verbindung im Browser ungültige Nachrichten eines Servers verwirft."}
    ]
}

impl.Bind(ref.invariant("hoechstens_zwei")) {
    verified_by = [
        impl.symbol("weiterleitung::nimmt_h_chstens_zwei_ger_te_auf", file = "tests/worker/weiterleitung.test.ts", purpose = "Betritt einen Raum dreimal nacheinander und erwartet beim dritten Mal 409.")
        impl.symbol("weiterleitung::meldet_dem_anderen_ger_t_den_abschied_und_gibt_den_platz_frei", file = "tests/worker/weiterleitung.test.ts", purpose = "Schließt eine Verbindung und erwartet danach einen freien Platz.")
    ]
    unverified = [impl.Gap {reason = "Kein Test lässt mehrere Geräte gleichzeitig beitreten; ein Wettlauf nach einer Umstellung auf asynchronen Beitritt bliebe unbemerkt."}]
}

impl.Bind(ref.component("worker").state("verbindungen")) {
    code = [impl.symbol("Weiterleitung", file = "src/worker/weiterleitung.ts")]
}

impl.Bind(ref.component("worker").operation("betrete_raum")) {
    code = [impl.symbol("Weiterleitung::fetch", file = "src/worker/weiterleitung.ts")]
    verified_by = [
        impl.symbol("http_schnittstelle::antwortet_auf_unbekannte_pfade_mit_404", file = "tests/worker/weiterleitung.test.ts", purpose = "Ruft einen fremden Pfad auf und erwartet 404.")
        impl.symbol("http_schnittstelle::verlangt_eine_websocket_verbindung", file = "tests/worker/weiterleitung.test.ts", purpose = "Ruft einen Raum ohne Upgrade auf und erwartet 426.")
        impl.symbol("raumnamen::findet_jeden_g_ltigen_namen_im_eigenen_pfad_wieder", file = "tests/protokoll/raum.test.ts", purpose = "Bildet Pfade aus beliebigen gültigen Namen und liest denselben Namen zurück.")
    ]
}

impl.Bind(ref.component("worker").operation("leite_weiter")) {
    code = [impl.symbol("Weiterleitung::webSocketMessage", file = "src/worker/weiterleitung.ts")]
    verified_by = [
        impl.symbol("weiterleitung::reicht_zust_nde_an_das_andere_ger_t_weiter", file = "tests/worker/weiterleitung.test.ts", purpose = "Sendet einen Zustand und erwartet ihn unverändert beim anderen Gerät.")
        impl.symbol("weiterleitung::schickt_ein_echo_nur_an_den_absender_zur_ck", file = "tests/worker/weiterleitung.test.ts", purpose = "Sendet Echo und Zustand; das andere Gerät darf nur den Zustand sehen.")
        impl.symbol("weiterleitung::trennt_verschiedene_r_ume", file = "tests/worker/weiterleitung.test.ts", purpose = "Ein Gerät in einem fremden Raum darf nichts empfangen.")
        impl.symbol("weiterleitung::trennt_ger_te_die_zu_oft_senden", file = "tests/worker/weiterleitung.test.ts", purpose = "Überflutet den Raum und erwartet die Trennung mit 1008.")
    ]
    unverified = [impl.Gap {reason = "Kein Test prüft, dass die Drossel nach dem Einschlafen des Durable Objects neu zählt."}]
}

impl.Bind(ref.component("worker").operation("melde_abschied")) {
    code = [impl.symbol("Weiterleitung::webSocketClose", file = "src/worker/weiterleitung.ts")]
    verified_by = [impl.symbol("weiterleitung::meldet_dem_anderen_ger_t_den_abschied_und_gibt_den_platz_frei", file = "tests/worker/weiterleitung.test.ts", purpose = "Schließt eine Verbindung und erwartet beim anderen Gerät die Nachricht abschied.")]
    unverified = [impl.Gap {reason = "Getestet ist nur sauberes Schließen; bei plötzlichem Verbindungsabbruch könnte die fremde Figur stehen bleiben."}]
}

impl.Bind(ref.component("netz").operation("sende_zustand")) {
    code = [impl.symbol("Verbindung::sende", file = "src/spiel/netz/verbindung.ts")]
    unverified = [impl.Gap {reason = "Kein Test misst die Senderate im Browser; eine zu hohe Rate fiele erst durch die Trennung im Raum auf."}]
}

impl.Bind(ref.component("netz").operation("lies_mitspieler")) {
    code = [impl.symbol("Verbindung::mitspieler", file = "src/spiel/netz/verbindung.ts")]
}

impl.Bind(ref.requirement("zu_zweit_sichtbar")) {
    verified_by = [impl.symbol("zwei_browser_sehen_einander_und_bemerken_den_abschied", file = "tests/e2e/zu-zweit.spec.ts", purpose = "Öffnet zwei Browser im selben Raum, schließt einen und erwartet das Verschwinden der Figur.")]
    unverified = [impl.Gap {reason = "Nur in Chromium und lokal geprüft, nicht in Safari und nicht über das Internet."}]
}

impl.Bind(ref.requirement("allein_spielbar")) {
    verified_by = [impl.symbol("spielt_allein_weiter_wenn_der_raum_voll_ist", file = "tests/e2e/zu-zweit.spec.ts", purpose = "Ein drittes Gerät erhält keinen Platz und zeigt trotzdem das Spiel ohne Mitspieler.")]
    unverified = [impl.Gap {reason = "Kein Test trennt die Verbindung mitten im Spiel."}]
}
