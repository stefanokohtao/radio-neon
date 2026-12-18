// Il posto di un pannello nel reticolo della scrivania (17/12/2026, richiesta dell'utente: «anche la radio e tutti quelli che si creano in futuro»).
// Questo file è fatto per essere COPIATO negli altri programmi che hanno un pannello sulla scrivania (il primo è Radio Neon).
// Il programma si presenta alla Clessidra, che gli assegna una casella, la ricorda (griglia.json) e accende il reticolo mentre lo si trascina.
// Se la Clessidra è spenta non succede niente: il pannello resta dov'è e si muove libero.
// Regole per il pannello: barretta chiusa 236×44, livello normal − 1. Come si usa: vedi CLAUDE.md della Clessidra, «Pannelli di altri programmi».
import Cocoa

final class PostoReticolo {
    let id: String
    private let dove: () -> NSPoint      // l'angolo in alto a sinistra del pannello adesso
    private let applica: () -> Void      // la casella è cambiata: il pannello ci vada, usando riquadro(_:)
    private var posto: [String: Double]?
    private let centro = DistributedNotificationCenter.default()

    /// id: solo lettere minuscole, cifre e trattini, sempre lo stesso per lo stesso programma.
    init(id: String, dove: @escaping () -> NSPoint, applica: @escaping () -> Void) {
        self.id = id; self.dove = dove; self.applica = applica
        centro.addObserver(self, selector: #selector(assegnato(_:)), name: Notification.Name("local.clessidra.posto"), object: id, suspensionBehavior: .deliverImmediately)
        centro.addObserver(self, selector: #selector(chiede(_:)), name: Notification.Name("local.clessidra.chi"), object: nil, suspensionBehavior: .deliverImmediately)
        manda("registra")
    }

    /// Da chiamare quando si preme il mouse sull'intestazione, subito prima di performDrag.
    func presa() { manda("presa") }

    /// Da chiamare per tornare nella casella (per esempio togliendo la puntina).
    func torna() { manda("registra") }

    /// Dove mettere il pannello con questa misura, senza uscire dallo schermo. Nil se la Clessidra non ha ancora risposto.
    func riquadro(_ m: NSSize) -> NSRect? {
        guard let p = posto, let x = p["x"], let cima = p["cima"], let minX = p["minX"], let maxX = p["maxX"], let minY = p["minY"], let maxY = p["maxY"] else { return nil }
        let fx = max(min(x, maxX - Double(m.width)), minX), fy = min(max(cima - Double(m.height), minY), maxY - Double(m.height))
        return NSRect(x: fx, y: fy, width: Double(m.width), height: Double(m.height))
    }

    private func manda(_ fai: String) {
        let a = dove(), m = NSEvent.mouseLocation
        centro.postNotificationName(Notification.Name("local.clessidra.reticolo"), object: id,
                                    userInfo: ["fai": fai, "x": Double(a.x), "cima": Double(a.y), "mx": Double(m.x), "my": Double(m.y)], deliverImmediately: true)
    }

    @objc private func assegnato(_ n: Notification) {
        guard let p = n.userInfo as? [String: Double], p.count == 6, p.values.allSatisfy({ $0.isFinite }) else { return }
        posto = p
        applica()
    }

    @objc private func chiede(_ n: Notification) { manda("registra") }
}
