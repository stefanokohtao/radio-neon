// Radio Neon · l'app per il Mac.
// Una finestra con la pagina radio.html e, dietro, un piccolo servitore locale (solo 127.0.0.1) che:
//  - serve la pagina, così l'audio arriva dalla stessa origine e l'equalizzatore (Web Audio) può lavorarci;
//  - ritrasmette lo stream della radio gratuita scelta (solo quelle dell'elenco stazioni.json) e ne legge il titolo in onda;
//    (DI.fm e ogni radio con iscrizione a pagamento sono state tolte il 16/12/2026, su richiesta dell'utente)
//  - salva le impostazioni in ~/Library/Application Support/Radio Neon/impostazioni.json (permessi 600).
//  - mostra alla pagina i video dell'utente (cartella Filmati/Radio Neon), che la pagina disegna a tempo di musica.
// Uso per le prove: Radio Neon --dati <cartella> --istantanea foto.png --esito esito.json [--prova-audio <url>] [--attesa s] [--scena nome]
//   [--sorgente <cartella del progetto>] pagina e visual dalla cartella invece che dall'app; --scena provino:<id> scrive <dati>/provino-<id>.jpg
//                   [--aggiungi-video <file>] (copia un video nella cartella dei video, che nelle prove è <dati>/video)
import Cocoa
import Network
import UniformTypeIdentifiers
import WebKit

let argomenti = CommandLine.arguments
func valore(_ nome: String) -> String? {
    guard let i = argomenti.firstIndex(of: nome), i + 1 < argomenti.count else { return nil }
    return argomenti[i + 1]
}

let FOTO = valore("--istantanea")
let ESITO = valore("--esito")
let PROVA_AUDIO = valore("--prova-audio")
let SCENA = valore("--scena")
let ATTESA = Double(valore("--attesa") ?? "7") ?? 7
let IN_PROVA = FOTO != nil || ESITO != nil
// solo nelle prove: pagina e visual letti dalla cartella del progetto (per provare le scene senza ricostruire l'app)
let SORGENTE = IN_PROVA ? valore("--sorgente").map { URL(fileURLWithPath: $0, isDirectory: true) } : nil
// Il pannello sulla scrivania (barretta a tendina). Nell'uso normale c'è sempre e parte chiuso; nelle prove solo se chiesto:
// --pannello aperto|chiuso [--fisso] [--foto-pannello foto.png] [--mosse "clic:tendina;volume:35;nascondi;…"] (una mossa ogni 1,2 secondi)
let PANNELLO: String? = IN_PROVA ? valore("--pannello") : "chiuso"
let FOTO_PANNELLO = IN_PROVA ? valore("--foto-pannello") : nil
let MOSSE: [String] = IN_PROVA ? (valore("--mosse") ?? "").split(separator: ";").map(String.init) : []
// --avvio: partenza all'accensione del Mac (16/12/2026, richiesta dell'utente): solo la barretta sulla scrivania,
// finestra grande chiusa, niente musica e niente icona nel Dock finché non si apre la radio grande.
let AVVIO = argomenti.contains("--avvio")
// Nelle prove le finestre sono trasparenti (27/12/2026, richiesta dell'utente: «quando stai lavorando sulla radio, fai in modo che sia
// in secondo piano così da poter lavorare su altro»): ci sono e disegnano (il Mac non le considera nascoste e WebKit non guarda se
// sono coperte), ma non si vedono e i clic passano attraverso. `--visibile` le mostra, per guardare una prova a occhio.
let INVISIBILE = IN_PROVA && !argomenti.contains("--visibile")
let DATI = valore("--dati").map { URL(fileURLWithPath: $0) }
    ?? FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/Radio Neon")
let FILE_IMPOSTAZIONI = DATI.appendingPathComponent("impostazioni.json")
let PORTA_BASE: UInt16 = 47821
// Le radio gratuite: l'elenco verificato dentro l'app (stazioni.json). La pagina può chiedere solo queste.
// --stazioni <file> ne usa un altro (serve a verifica.py per provare le candidate).
let FILE_STAZIONI = valore("--stazioni").map { URL(fileURLWithPath: $0) } ?? Bundle.main.url(forResource: "stazioni", withExtension: "json")
let STAZIONI: [String: [URL]] = {
    guard let f = FILE_STAZIONI, let d = try? Data(contentsOf: f),
          let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any], let elenco = j["stazioni"] as? [[String: Any]] else { return [:] }
    var m: [String: [URL]] = [:]
    for s in elenco {
        guard let id = s["id"] as? String, let u = s["url"] as? [String] else { continue }
        m[id] = u.compactMap { URL(string: $0) }.filter { $0.scheme == "http" || $0.scheme == "https" }
    }
    return m
}()
let coda = DispatchQueue(label: "radio.servitore")

// MARK: - Impostazioni

enum Impostazioni {
    static func leggi() -> [String: Any] {
        guard let d = try? Data(contentsOf: FILE_IMPOSTAZIONI),
              let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any] else { return [:] }
        return j
    }

    static func scrivi(_ d: [String: Any]) {
        try? FileManager.default.createDirectory(at: DATI, withIntermediateDirectories: true)
        guard let dati = try? JSONSerialization.data(withJSONObject: d, options: [.prettyPrinted, .sortedKeys]) else { return }
        try? dati.write(to: FILE_IMPOSTAZIONI, options: .atomic)
        try? FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: FILE_IMPOSTAZIONI.path)
    }

    /// Voci di quando c'era DI.fm (chiave d'ascolto e qualità): non servono più, non arrivano alla pagina e
    /// spariscono dal file al primo salvataggio.
    static let vecchie = ["chiave", "qualita"]

    /// Ciò che la pagina può vedere.
    static func pubbliche() -> [String: Any] {
        var d = leggi()
        for k in vecchie { d.removeValue(forKey: k) }
        return d
    }

    static func numero(_ v: Any?, _ min: Double, _ max: Double) -> Double? {
        guard let n = v as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID() else { return nil }
        let x = n.doubleValue
        return x.isFinite && x >= min && x <= max ? x : nil
    }

    /// Unisce i valori nuovi dopo averli controllati. Restituisce un messaggio se qualcosa non va (e allora non salva niente).
    static func aggiorna(_ nuovo: [String: Any]) -> String? {
        var d = leggi()
        for k in vecchie { d.removeValue(forKey: k) }
        for (k, v) in nuovo {
            switch k {
            case "volume":
                guard let x = numero(v, 0, 1) else { return "Volume non valido." }
                d[k] = x
            case "bilanciamento":
                guard let x = numero(v, -1, 1) else { return "Bilanciamento non valido." }
                d[k] = x
            case "eq":
                guard let e = v as? [String: Any], let bande = e["bande"] as? [Any], bande.count == 10,
                      bande.allSatisfy({ numero($0, -12, 12) != nil }), numero(e["preamp"], -12, 12) != nil,
                      e["attivo"] is Bool else { return "Equalizzatore non valido." }
                d[k] = ["bande": bande, "preamp": e["preamp"]!, "attivo": e["attivo"]!, "preset": (e["preset"] as? String) ?? ""]
            case "preferiti":
                guard let a = v as? [String], a.count <= 200,
                      a.allSatisfy({ $0.range(of: "^[a-z0-9_]{1,40}$", options: .regularExpression) != nil }) else { return "Preferiti non validi." }
                d[k] = a
            case "visual":
                guard let s = v as? String, s.range(of: "^[a-z0-9-]{1,30}$", options: .regularExpression) != nil else { return "Visual non valido." }
                d[k] = s
            case "tema":
                guard let s = v as? String, s.range(of: "^[a-z0-9-]{1,20}$", options: .regularExpression) != nil else { return "Colori non validi." }
                d[k] = s
            case "videoEffetto":
                guard let s = v as? String, ["nessuno", "battito", "caleido"].contains(s) else { return "Effetto non valido." }
                d[k] = s
            default:
                continue   // tutto il resto si ignora
            }
        }
        scrivi(d)
        return nil
    }
}

// MARK: - Ultimo errore dello stream (la pagina lo chiede quando l'audio si ferma)

enum ErroreStream {
    static var attuale: [String: Any] = ["codice": ""]
    static func imposta(_ codice: String, _ http: Int = 0) { attuale = ["codice": codice, "http": http, "quando": Date().timeIntervalSince1970] }
    static func azzera() { attuale = ["codice": ""] }
}

// MARK: - I video dell'utente

/// La cartella Filmati/Radio Neon (nelle prove <dati>/video). La pagina vede solo un codice per ogni video, mai percorsi.
enum Video {
    static let cartella: URL = valore("--dati") != nil ? DATI.appendingPathComponent("video")
        : FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Movies/Radio Neon")
    /// I formati che la pagina (WebKit) sa mostrare: AVI e MKV no.
    static let TIPI = ["mp4": "video/mp4", "m4v": "video/x-m4v", "mov": "video/quicktime", "webm": "video/webm"]
    // scelta e copia in corso: si toccano solo sulla coda del servitore
    static var pannello = false
    static var inCopia = 0
    static var esito: [String: Any] = ["n": 0]

    /// Un codice breve e sempre uguale per ogni nome di file (FNV-1a).
    static func id(_ nome: String) -> String {
        var h: UInt32 = 2166136261
        for b in nome.utf8 { h = (h ^ UInt32(b)) &* 16777619 }
        return String(h, radix: 36)
    }

    static func elenco() -> [(id: String, nome: String, url: URL, byte: Int64)] {
        let fm = FileManager.default
        guard let nomi = try? fm.contentsOfDirectory(atPath: cartella.path) else { return [] }
        return nomi.filter { !$0.hasPrefix(".") && TIPI[($0 as NSString).pathExtension.lowercased()] != nil }
            .sorted { $0.localizedStandardCompare($1) == .orderedAscending }
            .compactMap { n in
                let u = cartella.appendingPathComponent(n)
                guard let a = try? fm.attributesOfItem(atPath: u.path), (a[.type] as? FileAttributeType) == .typeRegular,
                      let b = (a[.size] as? NSNumber)?.int64Value, b > 0 else { return nil }
                return (id(n), n, u, b)
            }
    }

    static func pubblico() -> [String: Any] {
        ["cartella": cartella.path, "pannello": pannello, "inCopia": inCopia, "esito": esito,
         "video": elenco().map { ["id": $0.id, "nome": ($0.nome as NSString).deletingPathExtension, "file": $0.nome,
                                  "mb": Double($0.byte / 100_000) / 10] }]
    }

    /// Copia i file scelti nella cartella dei video: i formati che la pagina non sa mostrare si scartano,
    /// quelli già presenti (stesso nome e stessa grandezza) si saltano. Si chiama dalla coda del servitore
    /// (oppure all'avvio con subito: true, solo per le prove).
    static func copia(_ urls: [URL], subito: Bool = false) {
        inCopia += urls.count
        let lavoro = {
            let fm = FileManager.default
            var aggiunti: [String] = [], scartati: [String] = [], doppi: [String] = [], falliti: [String] = []
            try? fm.createDirectory(at: cartella, withIntermediateDirectories: true)
            let grandezza = { (p: String) -> Int64 in ((try? fm.attributesOfItem(atPath: p))?[.size] as? NSNumber)?.int64Value ?? -1 }
            for u in urls {
                let nome = u.lastPathComponent, est = u.pathExtension.lowercased()
                if TIPI[est] == nil { scartati.append(nome); continue }
                let base = (nome as NSString).deletingPathExtension, peso = grandezza(u.path)
                var dest = cartella.appendingPathComponent(nome), k = 2, doppio = false
                while fm.fileExists(atPath: dest.path) {
                    if dest.standardizedFileURL == u.standardizedFileURL || grandezza(dest.path) == peso { doppio = true; break }
                    dest = cartella.appendingPathComponent("\(base) \(k).\(est)"); k += 1
                }
                if doppio { doppi.append(nome); continue }
                do { try fm.copyItem(at: u, to: dest); aggiunti.append(dest.lastPathComponent) } catch { falliti.append(nome) }
            }
            let fatto = {
                inCopia -= urls.count
                esito = ["n": ((esito["n"] as? Int) ?? 0) + 1, "aggiunti": aggiunti, "scartati": scartati, "doppi": doppi, "falliti": falliti]
            }
            if subito { fatto() } else { coda.async(execute: fatto) }
        }
        if subito { lavoro() } else { DispatchQueue.global(qos: .utility).async(execute: lavoro) }
    }

    /// La solita finestra del Mac per scegliere i file. Si chiama dalla coda del servitore.
    static func scegli() {
        guard !pannello else { return }
        pannello = true
        DispatchQueue.main.async {
            let p = NSOpenPanel()
            p.title = "Scegli i video per Radio Neon"
            p.prompt = "Aggiungi"
            p.message = "Video MP4, MOV, M4V o WebM: ne faccio una copia nella cartella Filmati › Radio Neon."
            p.allowsMultipleSelection = true
            p.canChooseDirectories = false
            p.canChooseFiles = true
            p.allowedContentTypes = TIPI.keys.compactMap { UTType(filenameExtension: $0) }
            NSApp.activate(ignoringOtherApps: true)
            p.begin { risposta in
                let scelti = risposta == .OK ? p.urls : []
                coda.async { pannello = false; if !scelti.isEmpty { copia(scelti) } }
            }
        }
    }

    /// Toglie un video dalla radio mettendolo nel Cestino (si può sempre recuperare).
    static func togli(_ id: String) -> Bool {
        guard let v = elenco().first(where: { $0.id == id }) else { return false }
        return (try? FileManager.default.trashItem(at: v.url, resultingItemURL: nil)) != nil
    }
}

// MARK: - Richiesta HTTP

struct Richiesta {
    let metodo: String
    let percorso: String
    let query: [String: String]
    let intestazioni: [String: String]
    let corpo: Data
}

// MARK: - Servitore locale

final class Servitore {
    var porta = PORTA_BASE
    var ascoltatore: NWListener?
    var pronto: ((UInt16) -> Void)?
    private var avvisato = false

    func avvia(_ tentativo: Int = 0) {
        let par = NWParameters.tcp
        par.requiredLocalEndpoint = .hostPort(host: .ipv4(.loopback), port: NWEndpoint.Port(rawValue: porta)!)
        guard let a = try? NWListener(using: par) else { prossima(tentativo); return }
        a.newConnectionHandler = { c in Cliente(c).avvia() }
        a.stateUpdateHandler = { [weak self] stato in
            guard let self = self else { return }
            switch stato {
            case .ready:
                if !self.avvisato {
                    self.avvisato = true
                    let p = self.porta
                    // la porta usata, per le prove (se un'altra Radio Neon è accesa, questa ne prende un'altra)
                    try? FileManager.default.createDirectory(at: DATI, withIntermediateDirectories: true)
                    try? String(p).write(to: DATI.appendingPathComponent("porta.txt"), atomically: true, encoding: .utf8)
                    DispatchQueue.main.async { self.pronto?(p) }
                }
            case .failed, .waiting:
                if !self.avvisato { a.cancel(); self.prossima(tentativo) }
            default: break
            }
        }
        ascoltatore = a
        a.start(queue: coda)
    }

    private func prossima(_ tentativo: Int) {
        guard tentativo < 30 else { NSLog("Radio Neon: nessuna porta libera"); return }
        porta += 1
        coda.async { self.avvia(tentativo + 1) }
    }
}

final class Cliente {
    let c: NWConnection
    var buffer = Data()
    var chiusa = false
    var intestazioniRichiesta: [String: String] = [:]

    init(_ c: NWConnection) { self.c = c }

    func avvia() {
        c.stateUpdateHandler = { [self] s in
            switch s {
            case .failed, .cancelled: chiudi()
            default: break
            }
        }
        c.start(queue: coda)
        leggi()
    }

    func chiudi() {
        if chiusa { return }
        chiusa = true
        Sintonizzatore.unico.stacca(self)
        c.cancel()
    }

    private func leggi() {
        c.receive(minimumIncompleteLength: 1, maximumLength: 65536) { [self] data, _, fine, errore in
            if let d = data { buffer.append(d) }
            if let fineTesta = buffer.range(of: Data("\r\n\r\n".utf8)) {
                let testa = String(decoding: buffer[buffer.startIndex..<fineTesta.lowerBound], as: UTF8.self)
                var righe = testa.components(separatedBy: "\r\n")
                let prima = righe.removeFirst().split(separator: " ")
                guard prima.count >= 2 else { chiudi(); return }
                var intest: [String: String] = [:]
                for r in righe {
                    if let i = r.firstIndex(of: ":") {
                        intest[r[..<i].lowercased()] = r[r.index(after: i)...].trimmingCharacters(in: .whitespaces)
                    }
                }
                let lungo = min(Int(intest["content-length"] ?? "0") ?? 0, IN_PROVA ? 16_000_000 : 1_000_000)   // le prove mandano foto grandi
                let inizioCorpo = fineTesta.upperBound
                if buffer.endIndex - inizioCorpo < lungo {
                    if fine || errore != nil { chiudi() } else { leggi() }
                    return
                }
                let corpo = buffer.subdata(in: inizioCorpo..<(inizioCorpo + lungo))
                let comp = URLComponents(string: String(prima[1]))
                var q: [String: String] = [:]
                for item in comp?.queryItems ?? [] { q[item.name] = item.value ?? "" }
                intestazioniRichiesta = intest
                gestisci(Richiesta(metodo: String(prima[0]), percorso: comp?.path ?? "/", query: q, intestazioni: intest, corpo: corpo))
                return
            }
            if fine || errore != nil || buffer.count > (IN_PROVA ? 16_100_000 : 70_000) { chiudi(); return }
            leggi()
        }
    }

    /// Dopo l'inizio dello stream si resta in ascolto solo per accorgersi che la pagina ha chiuso.
    private func sorveglia() {
        c.receive(minimumIncompleteLength: 1, maximumLength: 4096) { [self] _, _, fine, errore in
            if fine || errore != nil { chiudi() } else { sorveglia() }
        }
    }

    func rispondi(_ codice: Int, _ tipo: String, _ corpo: Data) {
        let motivi = [200: "OK", 204: "No Content", 400: "Bad Request", 403: "Forbidden", 404: "Not Found", 416: "Range Not Satisfiable", 502: "Bad Gateway"]
        let testa = "HTTP/1.1 \(codice) \(motivi[codice] ?? "Error")\r\nContent-Type: \(tipo)\r\nContent-Length: \(corpo.count)\r\n"
            + "Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n"
        c.send(content: Data(testa.utf8) + corpo, completion: .contentProcessed { [self] _ in chiudi() })
    }

    func json(_ codice: Int, _ oggetto: Any) {
        let d = (try? JSONSerialization.data(withJSONObject: oggetto)) ?? Data("{}".utf8)
        rispondi(codice, "application/json; charset=utf-8", d)
    }

    /// Lunghezza finta di uno stream radio: circa 7 giorni a 320 kbps.
    static let FINTA: Int64 = 25_000_000_000
    var restanti: Int64 = -1   // byte ancora da mandare quando la pagina ne ha chiesto solo un pezzo (-1 = senza limite)

    func iniziaStream(_ tipo: String, _ lunghezza: Int64 = -1) {
        var testa: String
        if lunghezza > 0 {
            // un file vero (solo nelle prove): si passa così com'è
            testa = "HTTP/1.1 200 OK\r\nContent-Type: \(tipo)\r\nContent-Length: \(lunghezza)\r\n"
        } else {
            // Uno stream radio non ha fine, ma WebKit passa l'audio all'equalizzatore (Web Audio) solo se crede di avere
            // un file: allora si finge un file lunghissimo che accetta richieste «a pezzi» (Range). Il Mac chiede prima
            // un assaggio (bytes=0-1), poi il resto (bytes=0-): a ogni richiesta si danno i byte dal vivo.
            let totale = Cliente.FINTA
            var inizio: Int64 = 0, fine: Int64 = totale - 1, aPezzi = false
            if let r = intestazioniRichiesta["range"], r.hasPrefix("bytes=") {
                let parti = r.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false)
                if parti.count == 2, let a = Int64(parti[0]) {
                    aPezzi = true
                    inizio = min(a, totale - 1)
                    if let b = Int64(parti[1]) { fine = min(max(b, inizio), totale - 1) }
                }
            }
            let quanti = fine - inizio + 1
            if aPezzi {
                testa = "HTTP/1.1 206 Partial Content\r\nContent-Type: \(tipo)\r\nContent-Length: \(quanti)\r\n"
                    + "Content-Range: bytes \(inizio)-\(fine)/\(totale)\r\n"
                if fine < totale - 1 { restanti = quanti }
            } else {
                testa = "HTTP/1.1 200 OK\r\nContent-Type: \(tipo)\r\nContent-Length: \(totale)\r\n"
            }
            testa += "Accept-Ranges: bytes\r\n"
        }
        testa += "Cache-Control: no-store\r\nConnection: close\r\n\r\n"
        if IN_PROVA { NSLog("RadioNeon stream: range=%@ -> %@", intestazioniRichiesta["range"] ?? "-", testa.components(separatedBy: "\r\n")[0]) }
        mandaGrezzo(Data(testa.utf8))
        sorveglia()
    }

    var inViaggio = 0
    /// Byte dello stream: rispetta il limite del pezzo richiesto, poi chiude.
    func manda(_ d: Data) {
        if chiusa { return }
        if restanti >= 0 {
            let pezzo = d.prefix(Int(min(Int64(d.count), restanti)))
            restanti -= Int64(pezzo.count)
            mandaGrezzo(pezzo, chiudiDopo: restanti == 0)
            return
        }
        mandaGrezzo(d)
    }

    /// Chiude dopo aver spedito tutto ciò che è già in viaggio.
    func chiudiQuandoSpedito() {
        if chiusa { return }
        c.send(content: Data(), completion: .contentProcessed { [self] _ in chiudi() })
    }

    private func mandaGrezzo(_ d: Data, chiudiDopo: Bool = false) {
        if chiusa { return }
        inViaggio += d.count
        if inViaggio > 8_000_000 { chiudi(); return }   // la pagina non legge più: meglio chiudere che accumulare
        c.send(content: d, completion: .contentProcessed { [self] errore in
            inViaggio -= d.count
            if errore != nil || chiudiDopo { chiudi() }
        })
    }

    /// Un file vero (i video dell'utente), anche «a pezzi» (Range), come vuole il lettore video del Mac.
    /// Si legge mezzo mega alla volta e si manda il pezzo dopo solo quando il precedente è partito.
    func mandaFile(_ u: URL, _ tipo: String, _ totale: Int64) {
        guard totale > 0, let fh = try? FileHandle(forReadingFrom: u) else { rispondi(404, "text/plain", Data("non trovato".utf8)); return }
        var inizio: Int64 = 0, fine: Int64 = totale - 1, aPezzi = false
        if let r = intestazioniRichiesta["range"], r.hasPrefix("bytes="), !r.contains(",") {
            let parti = r.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
            if parti.count == 2 {
                if parti[0].isEmpty, let n = Int64(parti[1]), n > 0 {   // gli ultimi n byte
                    aPezzi = true; inizio = max(0, totale - n)
                } else if let a = Int64(parti[0]) {
                    guard a < totale else {
                        try? fh.close()
                        let testa = "HTTP/1.1 416 Range Not Satisfiable\r\nContent-Range: bytes */\(totale)\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
                        c.send(content: Data(testa.utf8), completion: .contentProcessed { [self] _ in chiudi() })
                        return
                    }
                    aPezzi = true; inizio = a
                    if let b = Int64(parti[1]) { fine = min(max(b, a), totale - 1) }
                }
            }
        }
        do { try fh.seek(toOffset: UInt64(inizio)) } catch { try? fh.close(); rispondi(404, "text/plain", Data("non trovato".utf8)); return }
        var testa = aPezzi ? "HTTP/1.1 206 Partial Content\r\nContent-Range: bytes \(inizio)-\(fine)/\(totale)\r\n" : "HTTP/1.1 200 OK\r\n"
        testa += "Content-Type: \(tipo)\r\nContent-Length: \(fine - inizio + 1)\r\nAccept-Ranges: bytes\r\n"
            + "Cache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n"
        c.send(content: Data(testa.utf8), completion: .contentProcessed { _ in })
        sorveglia()
        var restano = fine - inizio + 1
        func prossimo() {
            if chiusa { try? fh.close(); return }
            if restano <= 0 { try? fh.close(); chiudiQuandoSpedito(); return }
            let pezzo = (try? fh.read(upToCount: Int(min(restano, 524_288)))) ?? Data()
            if pezzo.isEmpty { try? fh.close(); chiudi(); return }
            restano -= Int64(pezzo.count)
            c.send(content: pezzo, completion: .contentProcessed { [self] errore in
                if errore != nil { try? fh.close(); chiudi() } else { prossimo() }
            })
        }
        prossimo()
    }

    // MARK: instradamento

    private func gestisci(_ r: Richiesta) {
        switch (r.metodo, r.percorso) {
        case ("GET", "/"), ("GET", "/radio.html"):
            guard let u = SORGENTE?.appendingPathComponent("radio.html") ?? Bundle.main.url(forResource: "radio", withExtension: "html"),
                  let d = try? Data(contentsOf: u) else {
                rispondi(404, "text/plain", Data("pagina mancante".utf8)); return
            }
            rispondi(200, "text/html; charset=utf-8", d)
        case ("GET", "/pannello"):
            guard let u = SORGENTE?.appendingPathComponent("pannello.html") ?? Bundle.main.url(forResource: "pannello", withExtension: "html"),
                  let d = try? Data(contentsOf: u) else {
                rispondi(404, "text/plain", Data("pagina mancante".utf8)); return
            }
            rispondi(200, "text/html; charset=utf-8", d)
        case ("GET", "/api/impostazioni"):
            json(200, Impostazioni.pubbliche())
        case ("POST", "/api/impostazioni"):
            // l'intestazione obbligatoria blocca le pagine di altri siti (non possono mandarla senza permesso)
            guard r.intestazioni["x-radio-neon"] == "1",
                  let j = try? JSONSerialization.jsonObject(with: r.corpo) as? [String: Any] else {
                json(400, ["errore": "Richiesta non valida."]); return
            }
            if let e = Impostazioni.aggiorna(j) { json(400, ["errore": e]) } else { json(200, Impostazioni.pubbliche()) }
        case ("GET", "/api/errore"):
            json(200, ErroreStream.attuale)
        case ("POST", "/api/provino") where IN_PROVA:   // solo prove: la pagina manda il provino di una scena (immagine JPEG)
            guard r.intestazioni["x-radio-neon"] == "1", let nome = r.query["nome"],
                  nome.range(of: "^[a-z0-9-]{1,40}$", options: .regularExpression) != nil else { json(400, ["errore": "nome"]); return }
            do { try r.corpo.write(to: DATI.appendingPathComponent("provino-\(nome).jpg")); json(200, ["ok": true]) }
            catch { json(500, ["errore": "\(error)"]) }
        case ("GET", "/api/fine") where IN_PROVA:   // la pagina ha finito una prova lunga: esito e foto subito
            json(200, ["ok": true])
            DispatchQueue.main.async { (NSApp.delegate as? Delegato)?.istantanea() }
        case ("GET", "/api/ora"):
            json(200, Sintonizzatore.unico.inOnda())
        case ("GET", "/api/stazioni"):
            if let f = FILE_STAZIONI, let d = try? Data(contentsOf: f) { rispondi(200, "application/json; charset=utf-8", d) }
            else { json(200, ["stazioni": []]) }
        case ("GET", "/stream"):
            stream(r)
        case ("GET", "/api/video"):
            json(200, Video.pubblico())
        case ("POST", "/api/video/aggiungi"), ("POST", "/api/video/cartella"), ("POST", "/api/video/togli"):
            guard r.intestazioni["x-radio-neon"] == "1" else { json(400, ["errore": "Richiesta non valida."]); return }
            switch r.percorso {
            case "/api/video/aggiungi":
                Video.scegli()
                json(200, Video.pubblico())
            case "/api/video/cartella":
                try? FileManager.default.createDirectory(at: Video.cartella, withIntermediateDirectories: true)
                DispatchQueue.main.async { NSWorkspace.shared.open(Video.cartella) }
                json(200, ["ok": true])
            default:
                guard let j = try? JSONSerialization.jsonObject(with: r.corpo) as? [String: Any], let id = j["id"] as? String,
                      Video.togli(id) else { json(404, ["errore": "Video non trovato."]); return }
                json(200, Video.pubblico())
            }
        case ("GET", "/video"):
            // solo i file della cartella dei video, chiesti con il loro codice
            guard let id = r.query["id"], let v = Video.elenco().first(where: { $0.id == id }),
                  let tipo = Video.TIPI[v.url.pathExtension.lowercased()] else { rispondi(404, "text/plain", Data("non trovato".utf8)); return }
            mandaFile(v.url, tipo, v.byte)
        case ("GET", let percorso) where percorso.hasPrefix("/visual/"):
            // i file dei visual dentro l'app: solo nomi semplici, niente cartelle
            let nome = String(percorso.dropFirst("/visual/".count))
            guard nome.range(of: "^[a-z]{1,30}\\.js$", options: .regularExpression) != nil,
                  let u = SORGENTE?.appendingPathComponent("visual/" + nome) ?? Bundle.main.url(forResource: String(nome.dropLast(3)), withExtension: "js", subdirectory: "visual"),
                  let d = try? Data(contentsOf: u) else { rispondi(404, "text/plain", Data("non trovato".utf8)); return }
            rispondi(200, "text/javascript; charset=utf-8", d)
        default:
            rispondi(404, "text/plain", Data("non trovato".utf8))
        }
    }

    private func stream(_ r: Richiesta) {
        let sint = Sintonizzatore.unico
        if let u = r.query["u"] {   // solo nelle prove: un audio locale al posto di una radio
            guard PROVA_AUDIO != nil, let url = URL(string: u), url.host == "127.0.0.1" else { json(403, ["errore": "vietato"]); return }
            sint.richiedi(self, nome: "prova:" + u) { pronto in pronto([url]) }
            return
        }
        if let id = r.query["stazione"] {   // una radio gratuita dell'elenco
            guard let urls = STAZIONI[id], !urls.isEmpty else { ErroreStream.imposta("canale-assente"); json(404, ["errore": "canale-assente"]); return }
            sint.richiedi(self, nome: "g:" + id) { pronto in pronto(urls) }
            return
        }
        // nient'altro: la pagina può chiedere solo le radio dell'elenco
        ErroreStream.imposta("canale-assente"); json(404, ["errore": "canale-assente"])
    }
}

// MARK: - Sintonizzatore: UN SOLO collegamento verso la radio, condiviso da tutte le richieste della pagina
//
// Per far arrivare l'audio all'equalizzatore la pagina tratta lo stream come un file (vedi iniziaStream) e il Mac,
// all'inizio, lo «esplora» con una decina di richieste a pezzi. Se ognuna aprisse un collegamento, la radio
// vedrebbe molti ascoltatori insieme (e alcune li rifiutano). Qui invece c'è un solo collegamento: tutte le richieste ricevono
// gli ultimi byte arrivati (una piccola scorta) e poi quelli dal vivo. Senza richieste per 8 secondi si spegne.

final class Sintonizzatore: NSObject, URLSessionDataDelegate {
    static let unico = Sintonizzatore()
    static let SCORTA = 160_000           // byte tenuti da parte (circa 4 s a 320 kbps)

    enum Stato { case spento, cerco, attivo }
    var stato = Stato.spento
    var nome = ""                         // canale (o audio di prova) attuale
    var generazione = 0
    var candidati: [URL] = []
    var sessione: URLSession?
    var tipo = "audio/mpeg"
    var lunghezza: Int64 = -1             // > 0 solo per i file delle prove
    var scorta = Data()
    var ascoltatori: [Cliente] = []
    var ultimoHttp = 0
    var spegnimento: DispatchWorkItem?
    var collegamenti = 0                  // quanti collegamenti verso l'esterno sono stati aperti (per le prove)
    // Titoli dentro lo stream (ICY, come fanno Shoutcast e Icecast): ogni `metaint` byte di audio c'è un pezzetto
    // di testo con «StreamTitle='Artista - Titolo';». Va tolto dall'audio e letto a parte.
    var metaint = 0, finoAMeta = 0, metaRestanti = 0
    var metaBuf = Data()
    var titolo = "", nomeRadio = "", kbps = ""
    var tipoDaCapire = false              // la radio non dice il formato: lo si capisce dai primi byte
    var tipoCerto = false                 // formato letto dalle intestazioni ICY dentro lo stream
    var testaBuf = Data()

    /// Formato dai primi byte: AAC se ci sono due blocchi ADTS di fila (sincronismo, «layer» a zero, lunghezza giusta),
    /// altrimenti MP3. Un solo sincronismo non basta: dentro l'MP3 capitano byte simili per caso.
    static func formato(_ d: Data) -> String {
        let b = [UInt8](d.prefix(16_384))
        var i = 0
        while i + 7 < b.count {
            if b[i] == 0xFF && (b[i + 1] & 0xF6) == 0xF0 {
                let lungo = (Int(b[i + 3] & 0x03) << 11) | (Int(b[i + 4]) << 3) | (Int(b[i + 5]) >> 5)
                let j = i + lungo
                if lungo > 7, j + 1 < b.count, b[j] == 0xFF, (b[j + 1] & 0xF6) == 0xF0 { return "audio/aac" }
            }
            i += 1
        }
        return "audio/mpeg"
    }

    /// Nomi di formato che WebKit capisce.
    static func normalizza(_ t: String) -> String {
        if t.contains("aac") { return "audio/aac" }
        if t.contains("mpeg") || t.contains("mp3") { return "audio/mpeg" }
        return t
    }

    func inOnda() -> [String: Any] {
        ["nome": nome, "stato": "\(stato)", "titolo": titolo, "radio": nomeRadio, "kbps": kbps]
    }

    private func togliMeta(_ d: Data) -> Data {
        if metaint <= 0 { return d }
        var audio = Data()
        audio.reserveCapacity(d.count)
        var i = d.startIndex
        while i < d.endIndex {
            if metaRestanti > 0 {
                let n = min(metaRestanti, d.endIndex - i)
                metaBuf.append(d[i..<(i + n)]); i += n; metaRestanti -= n
                if metaRestanti == 0 { leggiTitolo(metaBuf); metaBuf = Data(); finoAMeta = metaint }
            } else if finoAMeta > 0 {
                let n = min(finoAMeta, d.endIndex - i)
                audio.append(d[i..<(i + n)]); i += n; finoAMeta -= n
            } else {
                let lungo = Int(d[i]) * 16
                i += 1
                if lungo == 0 { finoAMeta = metaint } else { metaRestanti = lungo }
            }
        }
        return audio
    }

    private func leggiTitolo(_ d: Data) {
        // si cerca il titolo nei byte e solo quel pezzo si legge come testo (UTF-8, se no Latin-1 delle radio vecchie)
        guard let a = d.range(of: Data("StreamTitle='".utf8)) else { return }
        let resto = d[a.upperBound...]
        let fine = resto.range(of: Data("';".utf8))?.lowerBound ?? (resto.firstIndex(of: 0) ?? resto.endIndex)
        let pezzo = Data(d[a.upperBound..<fine])
        let t = (String(data: pezzo, encoding: .utf8) ?? String(data: pezzo, encoding: .isoLatin1) ?? "")
            .replacingOccurrences(of: "\0", with: "").trimmingCharacters(in: .whitespacesAndNewlines)
        titolo = String(t.prefix(300))
    }

    /// Una richiesta della pagina. `risolvi` trova gli indirizzi da provare (solo se bisogna risintonizzarsi).
    func richiedi(_ c: Cliente, nome: String, risolvi: @escaping (@escaping ([URL]) -> Void) -> Void) {
        spegnimento?.cancel(); spegnimento = nil
        // un file di prova (lunghezza nota) non si condivide: ogni richiesta lo riprende dall'inizio
        if nome != self.nome || stato == .spento || lunghezza > 0 {
            spegni()
            self.nome = nome
            stato = .cerco
            generazione += 1
            let mia = generazione
            risolvi { urls in
                coda.async {
                    guard mia == self.generazione, self.stato == .cerco else { return }
                    self.candidati = urls
                    self.prova()
                }
            }
        }
        ascoltatori.append(c)
        if stato == .attivo && !tipoDaCapire { servi(c) }
    }

    func stacca(_ c: Cliente) {
        ascoltatori.removeAll { $0 === c }
        if ascoltatori.isEmpty && stato != .spento {
            let g = generazione
            let w = DispatchWorkItem { [weak self] in
                guard let self = self, self.ascoltatori.isEmpty, g == self.generazione else { return }
                self.spegni()
            }
            spegnimento = w
            coda.asyncAfter(deadline: .now() + 8, execute: w)
        }
    }

    private func servi(_ c: Cliente) {
        c.iniziaStream(tipo, lunghezza)
        if lunghezza <= 0, !scorta.isEmpty { c.manda(scorta) }
    }

    private func spegni() {
        sessione?.invalidateAndCancel()
        sessione = nil
        stato = .spento
        scorta = Data()
        lunghezza = -1
        titolo = ""; nomeRadio = ""; kbps = ""; metaint = 0; tipoDaCapire = false
        let vecchi = ascoltatori
        ascoltatori = []
        vecchi.forEach { $0.chiudi() }
    }

    private func prova() {
        guard stato == .cerco else { return }
        guard !candidati.isEmpty else { fallisci(); return }
        if sessione == nil {
            let conf = URLSessionConfiguration.ephemeral
            conf.timeoutIntervalForRequest = 15
            conf.requestCachePolicy = .reloadIgnoringLocalCacheData
            conf.urlCache = nil
            let q = OperationQueue()
            q.underlyingQueue = coda
            q.maxConcurrentOperationCount = 1
            sessione = URLSession(configuration: conf, delegate: self, delegateQueue: q)
        }
        var req = URLRequest(url: candidati.removeFirst())
        req.setValue("RadioNeon/1.0", forHTTPHeaderField: "User-Agent")
        req.setValue("1", forHTTPHeaderField: "Icy-MetaData")   // chiede anche i titoli dei brani
        collegamenti += 1
        sessione?.dataTask(with: req).resume()
    }

    private func fallisci() {
        let codice: String
        switch ultimoHttp {
        case 0: codice = "rete"
        case 404: codice = "canale-assente"
        default: codice = "servizio"
        }
        ErroreStream.imposta(codice, ultimoHttp)
        let vecchi = ascoltatori
        ascoltatori = []
        vecchi.forEach { $0.json(502, ["errore": codice]) }
        sessione?.invalidateAndCancel()
        sessione = nil
        stato = .spento
    }

    func urlSession(_ s: URLSession, dataTask: URLSessionDataTask, didReceive risposta: URLResponse,
                    completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        guard s === sessione else { completionHandler(.cancel); return }
        let h = risposta as? HTTPURLResponse
        ultimoHttp = h?.statusCode ?? 0
        let t = (h?.value(forHTTPHeaderField: "Content-Type") ?? "").lowercased()
        let audio = t.isEmpty || t.hasPrefix("audio/") || t.hasPrefix("video/") || t.contains("octet-stream") || t.contains("aac") || t.contains("mpeg")
        guard ultimoHttp == 200, audio else {
            if ultimoHttp == 200 { ultimoHttp = 502 }   // risponde, ma non è audio
            completionHandler(.cancel); return
        }
        stato = .attivo
        tipoDaCapire = t.isEmpty || t.contains("octet-stream")
        tipoCerto = false; testaBuf = Data()
        tipo = Sintonizzatore.normalizza(t)
        lunghezza = risposta.expectedContentLength
        metaint = Int(h?.value(forHTTPHeaderField: "icy-metaint") ?? "") ?? 0
        finoAMeta = metaint; metaRestanti = 0; metaBuf = Data()
        titolo = ""
        nomeRadio = String((h?.value(forHTTPHeaderField: "icy-name") ?? "").prefix(120))
        kbps = String((h?.value(forHTTPHeaderField: "icy-br") ?? "").prefix(12))
        ErroreStream.azzera()
        if !tipoDaCapire { ascoltatori.forEach { servi($0) } }
        completionHandler(.allow)
    }

    /// I vecchi server Shoutcast rispondono «ICY 200 OK» invece di «HTTP/1.x 200»: il Mac allora passa le loro
    /// intestazioni insieme all'audio. Qui si staccano e si leggono (formato, titoli, nome, kbps).
    private func staccaIntestazioni(_ d: Data) -> Data? {
        testaBuf.append(d)
        let inizio = String(decoding: testaBuf.prefix(5), as: UTF8.self)
        guard inizio.hasPrefix("ICY ") || inizio.hasPrefix("HTTP/") else { let tutto = testaBuf; testaBuf = Data(); return tutto }
        guard let fine = testaBuf.range(of: Data("\r\n\r\n".utf8)) else {
            if testaBuf.count > 16_000 { let tutto = testaBuf; testaBuf = Data(); return tutto }   // non erano intestazioni
            return nil   // aspetta il resto
        }
        let testo = String(decoding: testaBuf[..<fine.lowerBound], as: UTF8.self)
        var campi: [String: String] = [:]
        for riga in testo.components(separatedBy: "\r\n").dropFirst() {
            guard let due = riga.firstIndex(of: ":") else { continue }
            campi[riga[..<due].lowercased().trimmingCharacters(in: .whitespaces)] = riga[riga.index(after: due)...].trimmingCharacters(in: .whitespaces)
        }
        metaint = Int(campi["icy-metaint"] ?? "") ?? 0
        finoAMeta = metaint
        nomeRadio = String((campi["icy-name"] ?? "").prefix(120))
        kbps = String((campi["icy-br"] ?? "").prefix(12))
        let t = (campi["content-type"] ?? "").lowercased()
        if t.contains("aac") || t.contains("mpeg") || t.contains("mp3") { tipo = Sintonizzatore.normalizza(t); tipoCerto = true }
        let resto = testaBuf[fine.upperBound...]
        testaBuf = Data()
        return Data(resto)
    }

    func urlSession(_ s: URLSession, dataTask: URLSessionDataTask, didReceive data: Data) {
        guard s === sessione else { return }
        var data = data
        if tipoDaCapire && scorta.isEmpty && !tipoCerto {   // primissimi byte di una radio che non ha detto il formato
            guard let d = staccaIntestazioni(data) else { return }
            data = d
        }
        data = togliMeta(data)
        if data.isEmpty { return }
        if lunghezza <= 0 {
            scorta.append(data)
            if scorta.count > Sintonizzatore.SCORTA { scorta = scorta.suffix(Sintonizzatore.SCORTA) }
        }
        if tipoDaCapire {   // primi byte: ora si sa il formato e si risponde a chi aspettava (con la scorta)
            tipoDaCapire = false
            if !tipoCerto { tipo = Sintonizzatore.formato(lunghezza > 0 ? data : scorta) }
            ascoltatori.forEach { servi($0) }
            if lunghezza > 0 { ascoltatori.forEach { $0.manda(data) } }
            return
        }
        ascoltatori.forEach { $0.manda(data) }
    }

    func urlSession(_ s: URLSession, task: URLSessionTask, didCompleteWithError errore: Error?) {
        guard s === sessione else { return }
        if stato == .attivo {   // lo stream si è interrotto: si chiude e la pagina riparte da sola
            if lunghezza <= 0 { ErroreStream.imposta("interrotto") }
            sessione?.finishTasksAndInvalidate()
            sessione = nil
            stato = .spento
            let vecchi = ascoltatori
            ascoltatori = []
            vecchi.forEach { $0.chiudiQuandoSpedito() }
        } else if stato == .cerco {
            prova()
        }
    }
}

// MARK: - Il pannello sulla scrivania (14/12/2026, richiesta dell'utente: «così come Chat Soci o Post-it Neon»)
// Una barretta a tendina appoggiata sulla scrivania, sotto le finestre; la puntina la porta in primo piano (davanti a tutto).
// Mostra pannello.html, che non suona niente: l'app gira al pannello lo stato della radio vera (radio.html) e alla radio
// i comandi del pannello. Così l'audio resta uno solo e la radio continua anche con la finestra grande chiusa.

/// Striscia invisibile sopra l'intestazione: serve a trascinare il pannello; doppio clic = apre e chiude.
final class Striscia: NSView {
    var doppio: (() -> Void)?
    var presa: (() -> Void)?   // avvisa il reticolo della Clessidra che si comincia a trascinare
    override func mouseDown(with event: NSEvent) {
        if event.clickCount == 2 { doppio?() } else { presa?(); window?.performDrag(with: event) }
    }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
}

final class FinestraPannello: NSPanel { override var canBecomeKey: Bool { !IN_PROVA } }
/// Le finestre delle prove sono «fantasma»: si vedono (devono disegnare) ma non prendono né la tastiera né il mouse.
/// Motivo (16/12/2026): con l'utente al lavoro, le finestre di prova gli rubavano il primo piano e i tasti che stava
/// scrivendo finivano nella radio di prova (spazio = suona/ferma, g = galleria…), facendo fallire le prove a caso.
final class FinestraGrande: NSWindow { override var canBecomeKey: Bool { !IN_PROVA }; override var canBecomeMain: Bool { !IN_PROVA } }
/// La pagina del pannello accetta subito il primo clic, anche quando si sta lavorando in un'altra app
/// (se no il primo tocco servirebbe solo a «svegliare» il pannello e ne servirebbero due).
final class WebPannello: WKWebView { override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true } }

final class Barretta: NSObject, WKScriptMessageHandler, WKNavigationDelegate, NSWindowDelegate {
    static let chiuso = NSSize(width: 236, height: 44), aperto = NSSize(width: 340, height: 560)
    /// I soli comandi che il pannello può mandare alla radio (i valori li controlla poi la pagina, in comandoPannello).
    static let comandi: Set<String> = ["alterna", "ferma", "avanti", "indietro", "caso", "stella", "volume", "canale"]
    unowned let capo: Delegato
    var finestra: FinestraPannello!
    var web: WebPannello!
    var striscia: Striscia!
    var chiusa = PANNELLO != "aperto"   // parte sempre chiuso (nelle prove si può chiedere aperto)
    /// La puntina: primo piano (davanti a tutte le finestre, aperto o chiuso) oppure secondo piano (sulla scrivania, sotto le finestre).
    var fisso = IN_PROVA ? argomenti.contains("--fisso") : UserDefaults.standard.bool(forKey: "pfisso")
    var pronta = false
    var casa = NSPoint.zero      // l'angolo in alto a destra: resta fermo quando la tendina si apre e si chiude
    var muovo = false            // la finestra si sta spostando da sola (tendina): non è l'utente che la trascina
    var giro = 0
    var chiesto: Date?           // stato chiesto alla radio e non ancora arrivato
    var orologio: Timer?
    var mosse = MOSSE
    /// La casella nel reticolo della scrivania, che tiene la Clessidra (17/12/2026, richiesta dell'utente; vedi reticolo.swift). Nelle prove non c'è.
    var reticolo: PostoReticolo?

    init(capo: Delegato) { self.capo = capo }

    var misura: NSSize { chiusa ? Barretta.chiuso : Barretta.aperto }
    var sotto: NSWindow.Level { NSWindow.Level(rawValue: NSWindow.Level.normal.rawValue - 1) }
    /// La parte dell'intestazione da cui si trascina: a destra restano liberi i pulsanti (2 da chiuso, 4 da aperto).
    func largoStriscia(_ largo: CGFloat) -> CGFloat { largo - (chiusa ? 72 : 108) }   // da aperto: puntina, radio grande, tendina

    func crea(porta: UInt16) {
        let schermo = NSScreen.main?.frame ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
        if IN_PROVA { casa = NSPoint(x: schermo.minX + 400, y: schermo.maxY - 70) }
        else {
            // la prima volta: seconda fila delle barrette, sotto quella della Chat Soci
            casa = NSPoint(x: schermo.maxX - 358, y: schermo.maxY - 98)
            let d = UserDefaults.standard
            if d.object(forKey: "pdestra") != nil {
                let p = NSPoint(x: d.double(forKey: "pdestra"), y: d.double(forKey: "pcima"))
                // il posto ricordato vale solo se è ancora dentro uno schermo (per esempio dopo aver staccato un monitor)
                if NSScreen.screens.contains(where: { $0.frame.contains(NSPoint(x: p.x - 30, y: p.y - 30)) }) { casa = p }
            }
        }
        let m = misura
        finestra = FinestraPannello(contentRect: NSRect(x: casa.x - m.width, y: casa.y - m.height, width: m.width, height: m.height),
                                    styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        finestra.isOpaque = false
        finestra.backgroundColor = .clear
        finestra.hasShadow = true
        finestra.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        finestra.hidesOnDeactivate = false
        finestra.canHide = false   // «Nascondi Radio Neon» (⌘H) nasconde la radio grande, non la barretta
        finestra.isReleasedWhenClosed = false
        finestra.delegate = self
        // Nelle prove il pannello compare sopra le finestre di chi sta lavorando: il mouse vero gli passa attraverso, così un clic
        // dell'utente non cambia l'esito (successo forse il 16/12/2026: tendina richiusa a metà prova) e non viene rubato.
        // I tocchi delle prove (`--mosse`) arrivano lo stesso, perché sono mandati direttamente alla finestra.
        if IN_PROVA { finestra.ignoresMouseEvents = true }
        if INVISIBILE { finestra.alphaValue = 0; finestra.hasShadow = false }
        let conf = WKWebViewConfiguration()
        conf.userContentController.add(self, name: "pannello")
        conf.websiteDataStore = .nonPersistent()
        web = WebPannello(frame: NSRect(origin: .zero, size: m), configuration: conf)
        web.autoresizingMask = [.width, .height]
        web.setValue(false, forKey: "drawsBackground")
        web.navigationDelegate = self
        if IN_PROVA, web.responds(to: Selector(("_setWindowOcclusionDetectionEnabled:"))) {
            web.setValue(false, forKey: "windowOcclusionDetectionEnabled")   // come la finestra grande: nelle prove deve disegnare sempre
        }
        let contenuto = NSView(frame: NSRect(origin: .zero, size: m))
        contenuto.addSubview(web)
        striscia = Striscia(frame: NSRect(x: 0, y: m.height - Barretta.chiuso.height, width: largoStriscia(m.width), height: Barretta.chiuso.height))
        striscia.autoresizingMask = [.minYMargin]
        striscia.doppio = { [weak self] in self?.web.evaluateJavaScript("document.getElementById('tendina').click()", completionHandler: nil) }
        striscia.presa = { [weak self] in if let s = self, !s.fisso { s.reticolo?.presa() } }   // in primo piano si muove libero
        contenuto.addSubview(striscia)
        finestra.contentView = contenuto
        livello()
        if !IN_PROVA {
            reticolo = PostoReticolo(id: "radio-neon", dove: { [weak self] in NSPoint(x: self?.finestra.frame.minX ?? 0, y: self?.finestra.frame.maxY ?? 0) },
                                     applica: { [weak self] in self?.vaiAlPosto() })
        }
        web.load(URLRequest(url: URL(string: "http://127.0.0.1:\(porta)/pannello")!))
        let t = Timer(timeInterval: 0.05, repeats: true) { [weak self] _ in self?.battito() }
        RunLoop.main.add(t, forMode: .common)
        orologio = t
    }

    /// Venti volte al secondo da aperto e in vista (serve lo spettro), due volte al secondo da chiuso o coperto.
    func battito() {
        giro += 1
        guard pronta else { return }
        let veloce = !chiusa && (IN_PROVA || finestra.occlusionState.contains(.visible))
        if !veloce && giro % 10 != 0 { return }
        aggiorna(bande: veloce)
    }

    /// Chiede lo stato alla radio e lo passa al pannello. La radio risponde anche con la finestra grande chiusa.
    func aggiorna(bande: Bool) {
        if let c = chiesto, Date().timeIntervalSince(c) < 1 { return }   // la risposta di prima deve ancora arrivare
        chiesto = Date()
        capo.web.evaluateJavaScript("window.statoPannello ? statoPannello(\(bande)) : ''") { [weak self] r, _ in
            guard let self = self else { return }
            self.chiesto = nil
            guard let t = r as? String, !t.isEmpty else { return }
            self.web.evaluateJavaScript("ricevi(\(t))", completionHandler: nil)   // t è JSON scritto dalla radio con JSON.stringify
        }
    }

    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, let d = m.body as? [String: Any], let fai = d["fai"] as? String else { return }
        switch fai {
        case "pronto":
            pronta = true
            web.evaluateJavaScript("pannello({chiusa: \(chiusa), fisso: \(fisso), prova: \(IN_PROVA)})", completionHandler: nil)
            aggiorna(bande: !chiusa)
            if !mosse.isEmpty { DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) { [weak self] in self?.prossimaMossa() } }
        case "apri": tendina(false)
        case "chiudi": tendina(true)
        case "fissa": fissa(d["v"] as? Bool ?? false)
        case "grande": capo.mostraGrande()
        // «spegni» non c'è più (27/12/2026, richiesta dell'utente: «che non si possa chiuderla, in modo da averla sempre disponibile»):
        // un vecchio comando così non fa niente
        case "spegni": break
        case "elenco":
            capo.web.evaluateJavaScript("window.elencoPannello ? elencoPannello() : ''") { [weak self] r, _ in
                guard let t = r as? String, !t.isEmpty else { return }
                self?.web.evaluateJavaScript("riceviElenco(\(t))", completionHandler: nil)
            }
        default:
            guard Barretta.comandi.contains(fai) else { return }
            var c: [String: Any] = ["fai": fai]
            if let v = d["v"] as? String { c["v"] = v } else if let v = d["v"] as? NSNumber { c["v"] = v }
            guard let j = try? JSONSerialization.data(withJSONObject: c), let t = String(data: j, encoding: .utf8) else { return }
            capo.web.evaluateJavaScript("window.comandoPannello ? comandoPannello(\(t)) : 'no'") { [weak self] r, _ in
                guard let self = self else { return }
                if IN_PROVA { self.capo.risposte.append(fai + "=" + ((r as? String) ?? "errore")) }
                self.chiesto = nil
                self.aggiorna(bande: !self.chiusa)                           // il pannello vede subito l'effetto
            }
        }
    }

    /// Apre o chiude a tendina tenendo fermo l'angolo in alto a destra (se aperta non ci sta, si sposta quanto basta).
    func vaiAlPosto() {
        guard !fisso, let f = reticolo?.riquadro(misura), let barra = reticolo?.riquadro(Barretta.chiuso) else { return }
        casa = NSPoint(x: barra.maxX, y: barra.maxY)
        UserDefaults.standard.set(Double(casa.x), forKey: "pdestra"); UserDefaults.standard.set(Double(casa.y), forKey: "pcima")   // per quando la Clessidra è spenta
        if f == finestra.frame { return }
        muovo = true
        finestra.setFrame(f, display: true, animate: true)
        muovo = false
    }

    func tendina(_ chiudi: Bool) {
        chiusa = chiudi
        let m = misura
        var f = NSRect(x: casa.x - m.width, y: casa.y - m.height, width: m.width, height: m.height)
        if !chiusa, !IN_PROVA, let s = (finestra.screen ?? NSScreen.main)?.visibleFrame {
            if f.origin.y < s.minY + 8 { f.origin.y = s.minY + 8 }
            if f.origin.x < s.minX + 8 { f.origin.x = s.minX + 8 }
        }
        if !fisso, let q = reticolo?.riquadro(m) { f = q }   // nella sua casella del reticolo
        muovo = true
        finestra.setFrame(f, display: true, animate: !IN_PROVA)
        muovo = false
        if let h = finestra.contentView?.bounds.height {
            striscia.frame = NSRect(x: 0, y: h - Barretta.chiuso.height, width: largoStriscia(f.width), height: Barretta.chiuso.height)
        }
        livello()
        chiesto = nil
        aggiorna(bande: !chiusa)
    }

    func fissa(_ si: Bool) {
        fisso = si
        if !IN_PROVA { UserDefaults.standard.set(si, forKey: "pfisso") }
        livello()
        if !si { reticolo?.torna() }   // tolta la puntina torna nella sua casella
    }

    func livello() {
        finestra.level = fisso ? .floating : sotto
        finestra.orderFrontRegardless()
    }

    /// L'utente ha trascinato il pannello: il posto nuovo si ricorda (non nelle prove).
    func windowDidMove(_ n: Notification) {
        if muovo { return }
        casa = NSPoint(x: finestra.frame.maxX, y: finestra.frame.maxY)
        if !IN_PROVA { UserDefaults.standard.set(Double(casa.x), forKey: "pdestra"); UserDefaults.standard.set(Double(casa.y), forKey: "pcima") }
    }

    // il pannello mostra solo la sua pagina
    func webView(_ w: WKWebView, decidePolicyFor azione: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(azione.request.url?.host == "127.0.0.1" && azione.request.url?.path == "/pannello" ? .allow : .cancel)
    }

    /// Solo prove: tocchi simulati sul pannello, uno ogni 1,2 secondi (i clic passano dalla pagina vera, come quelli dell'utente).
    func prossimaMossa() {
        guard !mosse.isEmpty else { return }
        let m = mosse.removeFirst(), parti = m.split(separator: ":", maxSplits: 1).map(String.init)
        let cosa = parti.first ?? "", arg = parti.count > 1 ? parti[1] : "", n = Int(arg) ?? 0
        var js: String?
        switch cosa {
        case "clic" where arg.range(of: "^[A-Za-z]{1,20}$", options: .regularExpression) != nil: js = "document.getElementById('\(arg)').click()"
        case "riga": js = "document.querySelectorAll('.riga')[\(n)].click()"
        case "stellina": js = "document.querySelectorAll('.riga [data-stella]')[\(n)].click()"
        case "filtro": js = "document.querySelectorAll('.filtro')[\(n)].click()"
        case "volume": js = "(() => { const v = document.getElementById('volume'); v.value = \(n); v.dispatchEvent(new Event('input')); })()"
        case "manda": js = "manda(\(arg))"
        case "nascondi": capo.finestra.performClose(nil)   // come l'utente che chiude la finestra grande
        case "esci": capo.chiudiRadio()   // come l'utente che sceglie «Esci» (⌘Q): resta la barretta
        case "tocco", "doppio":   // un vero evento del mouse nella finestra del pannello, a x,y dall'angolo in alto a sinistra
            let c = arg.split(separator: ",").compactMap { Double($0) }
            if c.count == 2 {
                let dove = NSPoint(x: c[0], y: Double(finestra.frame.height) - c[1])
                for tipo in [NSEvent.EventType.leftMouseDown, .leftMouseUp] {
                    if cosa == "doppio" && tipo == .leftMouseUp { continue }
                    if let e = NSEvent.mouseEvent(with: tipo, location: dove, modifierFlags: [], timestamp: ProcessInfo.processInfo.systemUptime,
                                                  windowNumber: finestra.windowNumber, context: nil, eventNumber: 0,
                                                  clickCount: cosa == "doppio" ? 2 : 1, pressure: tipo == .leftMouseDown ? 1 : 0) { finestra.sendEvent(e) }
                }
            }
        default: break
        }
        if let js = js { web.evaluateJavaScript(js) { [weak self] _, e in if let e = e { self?.capo.erroriMosse.append("\(m): \(e.localizedDescription)") } } }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.2) { [weak self] in self?.prossimaMossa() }
    }
}

// MARK: - App

final class Delegato: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler, NSWindowDelegate {
    var finestra: NSWindow!
    var web: WKWebView!
    let servitore = Servitore()
    var barretta: Barretta?          // il pannello sulla scrivania
    var spento = false               // solo prove: il pannello ha chiesto di spegnere
    var risposte: [String] = []      // solo prove: cosa ha risposto la radio a ogni comando del pannello («volume=ok»)
    var erroriMosse: [String] = []   // solo prove

    func applicationDidFinishLaunching(_ n: Notification) {
        menu()
        finestra = FinestraGrande(contentRect: NSRect(x: 0, y: 0, width: 1140, height: 760),
                            styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        finestra.title = "Radio Neon"
        finestra.titleVisibility = .hidden
        finestra.titlebarAppearsTransparent = true
        finestra.backgroundColor = NSColor(red: 0.024, green: 0.02, blue: 0.07, alpha: 1)
        finestra.appearance = NSAppearance(named: .darkAqua)
        finestra.minSize = NSSize(width: 960, height: 660)
        finestra.isReleasedWhenClosed = false   // chiusa, la finestra grande resta pronta: la radio continua e il pannello la riapre
        finestra.center()
        if !IN_PROVA {
            finestra.setFrameAutosaveName("RadioNeon")
            finestra.collectionBehavior = [.fullScreenPrimary]   // anche se l'app è partita senza icona (--avvio)
            finestra.delegate = self
        }
        else {
            // la finestra di prova resta davanti e su ogni scrivania: se sparisse dalla vista il Mac non farebbe più
            // disegnare i visual e le prove fallirebbero per caso (successo il 13/12/2026 durante il revisore)
            finestra.level = .floating
            finestra.collectionBehavior = [.canJoinAllSpaces, .fullScreenAuxiliary]
            finestra.ignoresMouseEvents = true   // finestra «fantasma»: i clic dell'utente le passano attraverso
            if INVISIBILE { finestra.alphaValue = 0; finestra.hasShadow = false }
        }

        let conf = WKWebViewConfiguration()
        conf.mediaTypesRequiringUserActionForPlayback = []
        conf.preferences.isElementFullscreenEnabled = true
        conf.websiteDataStore = .nonPersistent()
        // Il visual a tutto schermo lo fa l'app (19/12/2026): il «tutto schermo» della pagina (requestFullscreen) non partiva
        // quando la radio era stata aperta dalla barretta dell'accensione. La pagina chiede, la finestra va a tutto schermo.
        conf.userContentController.add(self, name: "finestra")
        web = WKWebView(frame: .zero, configuration: conf)
        web.setValue(false, forKey: "drawsBackground")
        web.uiDelegate = self
        web.navigationDelegate = self
        if #available(macOS 13.3, *) { web.isInspectable = true }
        // Solo nelle prove: se la finestra di prova finisce sotto altre finestre, WebKit smetterebbe di disegnare i visual
        // e la prova fallirebbe per caso. Nell'uso normale invece è giusto che una finestra nascosta non consumi.
        // (non nella prova che chiude la finestra grande: lì la pagina deve restare davvero nascosta, come dall'utente)
        if IN_PROVA, !MOSSE.contains("nascondi"), !AVVIO, web.responds(to: Selector(("_setWindowOcclusionDetectionEnabled:"))) {
            web.setValue(false, forKey: "windowOcclusionDetectionEnabled")
        }
        finestra.contentView = web

        servitore.pronto = { [weak self] porta in
            guard let self = self else { return }
            var comp = URLComponents(string: "http://127.0.0.1:\(porta)/")!
            var q: [URLQueryItem] = []
            if let p = PROVA_AUDIO { q.append(URLQueryItem(name: "prova", value: p)) }
            if let s = SCENA { q.append(URLQueryItem(name: "scena", value: s)) }
            if IN_PROVA { q.append(URLQueryItem(name: "muto", value: "1")) }   // le prove non si sentono (l'analizzatore lavora lo stesso)
            if CommandLine.arguments.contains("--grande") { q.append(URLQueryItem(name: "grande", value: "1")) }   // foto di prova: solo il riquadro visual
            if AVVIO { q.append(URLQueryItem(name: "fermo", value: "1")) }   // all'accensione del Mac la radio non suona da sola
            if let al = valore("--al"), IN_PROVA { q.append(URLQueryItem(name: "al", value: al)) }   // prove: la storia comincia da quel secondo
            if !q.isEmpty { comp.queryItems = q }
            self.web.load(URLRequest(url: comp.url!))
            if PANNELLO != nil { let b = Barretta(capo: self); b.crea(porta: porta); self.barretta = b }
            if IN_PROVA { DispatchQueue.main.asyncAfter(deadline: .now() + ATTESA) { self.istantanea() } }
        }
        servitore.avvia()
        if AVVIO && PANNELLO != nil { return }   // all'accensione del Mac: resta solo la barretta, senza rubare il primo piano
        if IN_PROVA { finestra.orderFrontRegardless(); return }   // le prove non rubano il primo piano a chi sta lavorando
        finestra.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }

    /// Con il pannello sulla scrivania, chiudere la finestra grande non spegne la radio: resta la barretta.
    func applicationShouldTerminateAfterLastWindowClosed(_ a: NSApplication) -> Bool { barretta == nil }

    /// La barretta resta sempre sulla scrivania (27/12/2026, richiesta dell'utente: «che rimanga sempre sulla scrivania, che non si possa
    /// chiuderla in modo da averla sempre disponibile»). «Esci» (⌘Q, Dock) ferma la musica e chiude la radio grande, ma l'app resta con
    /// la barretta. Si chiude davvero solo quando il Mac si spegne, si riavvia o si esce dall'utente (e nelle prove, che finiscono così).
    func applicationShouldTerminate(_ a: NSApplication) -> NSApplication.TerminateReply {
        if IN_PROVA || barretta == nil { return .terminateNow }
        let ev = NSAppleEventManager.shared().currentAppleEvent
        if ev?.attributeDescriptor(forKeyword: AEKeyword(kAEQuitReason)) != nil { return .terminateNow }   // spegnimento, riavvio, uscita dall'utente
        chiudiRadio()
        return .terminateCancel
    }
    var chiudiDopoTuttoSchermo = false
    @objc func chiudiRadio() {
        web.evaluateJavaScript("window.comandoPannello && comandoPannello({fai: 'ferma'})", completionHandler: nil)
        if finestra.styleMask.contains(.fullScreen) { chiudiDopoTuttoSchermo = true; finestra.toggleFullScreen(nil); return }
        finestra.performClose(nil)
        if !IN_PROVA { NSApp.setActivationPolicy(.accessory) }   // come all'accensione: niente icona nel Dock, solo la barretta
    }

    /// La finestra grande torna in vista: dal pannello, dall'icona di Radio Neon o dal menu.
    @objc func mostraGrande() {
        if (AVVIO || !IN_PROVA), NSApp.activationPolicy() != .regular { NSApp.setActivationPolicy(.regular) }   // partita con --avvio o dopo «Esci»: ora serve icona e menu
        if IN_PROVA { finestra.orderFrontRegardless(); return }
        finestra.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
    /// La pagina chiede il visual a tutto schermo (sì/no): la finestra grande entra o esce dal tutto schermo del Mac.
    func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) {
        guard m.frameInfo.isMainFrame, m.name == "finestra", let d = m.body as? [String: Any], let si = d["tuttoSchermo"] as? Bool else { return }
        if IN_PROVA { return }   // le finestre di prova restano come sono
        if finestra.styleMask.contains(.fullScreen) != si { finestra.toggleFullScreen(nil) }
    }
    /// Uscita dal tutto schermo anche con il tasto verde, il menu o Esc del Mac: la pagina torna normale.
    func windowDidExitFullScreen(_ n: Notification) {
        web.evaluateJavaScript("window.uscitaTuttoSchermo && uscitaTuttoSchermo()", completionHandler: nil)
        if chiudiDopoTuttoSchermo { chiudiDopoTuttoSchermo = false; chiudiRadio() }
    }
    func windowDidEnterFullScreen(_ n: Notification) { web.evaluateJavaScript("window.entrataTuttoSchermo && entrataTuttoSchermo()", completionHandler: nil) }
    func applicationShouldHandleReopen(_ a: NSApplication, hasVisibleWindows: Bool) -> Bool { mostraGrande(); return false }

    /// Per le prove: stato della pagina in JSON e foto della finestra (e del pannello, se c'è), poi l'app si chiude.
    var fotografata = false
    func istantanea() {
        if fotografata { return }
        fotografata = true
        web.evaluateJavaScript("JSON.stringify(window.statoProva ? window.statoProva() : {errore: 'statoProva assente'})") { r, e in
            var esito: [String: Any] = ["errore": e.map { "\($0)" } ?? "nessuna risposta"]
            if let t = r as? String, let j = try? JSONSerialization.jsonObject(with: Data(t.utf8)) as? [String: Any] { esito = j }
            // quanti collegamenti verso la radio sono stati aperti: devono essere pochissimi
            esito["collegamenti"] = coda.sync { Sintonizzatore.unico.collegamenti }
            self.statoBarretta { p in
                if let p = p { esito["pannello"] = p }
                if let percorso = ESITO, let d = try? JSONSerialization.data(withJSONObject: esito) { try? d.write(to: URL(fileURLWithPath: percorso)) }
                self.fotoBarretta {
                    // la finestra grande chiusa non si fotografa
                    guard let foto = FOTO, self.finestra.isVisible else { NSApp.terminate(nil); return }
                    self.web.takeSnapshot(with: nil) { img, _ in
                        Delegato.scrivi(img, foto)
                        NSApp.terminate(nil)
                    }
                }
            }
        }
    }
    static func scrivi(_ img: NSImage?, _ percorso: String) {
        if let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
           let png = rep.representation(using: .png, properties: [:]) {
            try? png.write(to: URL(fileURLWithPath: percorso))
        }
    }
    /// Solo prove: cosa mostra il pannello e com'è messa la sua finestra.
    func statoBarretta(_ fatto: @escaping ([String: Any]?) -> Void) {
        guard let b = barretta else { fatto(nil); return }
        b.web.evaluateJavaScript("JSON.stringify(window.riassunto ? riassunto() : {errori: ['riassunto assente']})") { r, _ in
            var p: [String: Any] = ["errori": ["il pannello non risponde"]]
            if let t = r as? String, let j = try? JSONSerialization.jsonObject(with: Data(t.utf8)) as? [String: Any] { p = j }
            p["largo"] = Double(b.finestra.frame.width); p["alto"] = Double(b.finestra.frame.height)
            p["davanti"] = b.finestra.level.rawValue > NSWindow.Level.normal.rawValue
            p["sottoLeFinestre"] = b.finestra.level.rawValue < NSWindow.Level.normal.rawValue
            p["inVista"] = b.finestra.isVisible; p["pronta"] = b.pronta
            p["grande"] = self.finestra.isVisible; p["spento"] = self.spento
            p["nelDock"] = NSApp.activationPolicy() == .regular
            p["risposte"] = self.risposte; p["erroriMosse"] = self.erroriMosse
            fatto(p)
        }
    }
    func fotoBarretta(_ fatto: @escaping () -> Void) {
        guard let b = barretta, let foto = FOTO_PANNELLO else { fatto(); return }
        b.web.takeSnapshot(with: nil) { img, _ in Delegato.scrivi(img, foto); fatto() }
    }

    // i collegamenti esterni si aprono nel browser
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for azione: WKNavigationAction,
                 windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = azione.request.url, u.scheme == "https" { NSWorkspace.shared.open(u) }
        return nil
    }

    func webView(_ w: WKWebView, decidePolicyFor azione: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = azione.request.url else { decisionHandler(.cancel); return }
        if u.host == "127.0.0.1" || u.scheme == "about" { decisionHandler(.allow); return }
        if u.scheme == "https", azione.navigationType == .linkActivated { NSWorkspace.shared.open(u) }
        decisionHandler(.cancel)
    }

    private func menu() {
        let barra = NSMenu()
        func voce(_ titolo: String, _ menu: NSMenu) { let i = NSMenuItem(title: titolo, action: nil, keyEquivalent: ""); i.submenu = menu; barra.addItem(i) }
        let app = NSMenu(title: "Radio Neon")
        app.addItem(withTitle: "Informazioni su Radio Neon", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)), keyEquivalent: "")
        app.addItem(.separator())
        app.addItem(withTitle: "Nascondi Radio Neon", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        app.addItem(withTitle: "Chiudi la radio (la barretta resta)", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        voce("Radio Neon", app)
        let modifica = NSMenu(title: "Modifica")
        modifica.addItem(withTitle: "Annulla", action: Selector(("undo:")), keyEquivalent: "z")
        modifica.addItem(withTitle: "Ripeti", action: Selector(("redo:")), keyEquivalent: "Z")
        modifica.addItem(.separator())
        modifica.addItem(withTitle: "Taglia", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        modifica.addItem(withTitle: "Copia", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        modifica.addItem(withTitle: "Incolla", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        modifica.addItem(withTitle: "Seleziona tutto", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
        voce("Modifica", modifica)
        let vista = NSMenu(title: "Vista")
        let schermo = vista.addItem(withTitle: "Tutto schermo", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
        schermo.keyEquivalentModifierMask = [.command, .control]
        voce("Vista", vista)
        let fin = NSMenu(title: "Finestra")
        fin.addItem(withTitle: "Riduci", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        fin.addItem(withTitle: "Chiudi", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        fin.addItem(.separator())
        fin.addItem(withTitle: "Radio grande", action: #selector(Delegato.mostraGrande), keyEquivalent: "0")
        voce("Finestra", fin)
        NSApp.mainMenu = barra
    }
}

// solo per le prove: un video già pronto nella cartella dei video
if let f = valore("--aggiungi-video") { Video.copia([URL(fileURLWithPath: f)], subito: true) }

// Una sola Radio Neon alla volta (27/12/2026): con l'aggancio che la fa ripartire da sola potrebbero trovarsene due, con due barrette.
// Se ce n'è già una, questa lascia il posto (uscita «normale», così l'aggancio non la rifà partire); aperta dall'icona, mostra la radio grande di quella.
if !IN_PROVA, let id = Bundle.main.bundleIdentifier,
   let altra = NSRunningApplication.runningApplications(withBundleIdentifier: id).first(where: { $0.processIdentifier != getpid() }) {
    if !AVVIO, let url = altra.bundleURL { NSWorkspace.shared.openApplication(at: url, configuration: NSWorkspace.OpenConfiguration()) }
    else { _ = altra }
    Thread.sleep(forTimeInterval: 0.5)
    exit(0)
}

let applicazione = NSApplication.shared
let delegato = Delegato()
applicazione.delegate = delegato
// (nelle prove niente icona nel Dock e niente primo piano: vedi FinestraGrande)
applicazione.setActivationPolicy((AVVIO && PANNELLO != nil) || IN_PROVA ? .accessory : .regular)
applicazione.run()
