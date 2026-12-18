// Primo controllo delle radio, con lo stesso sistema di rete dell'app (URLSession).
// Legge da stdin un JSON [[id, url], ...] e scrive su stdout un JSON con, per ogni indirizzo:
// codice HTTP, tipo, nome e bitrate dichiarati dalla radio (icy-*), byte ricevuti in pochi secondi, errore.
// Uso: swift controlla.swift < elenco.json > esito.json
import Foundation

final class Prova: NSObject, URLSessionDataDelegate {
    let id: String, url: URL
    var esito: [String: Any] = [:]
    var byte = 0
    let fatto = DispatchSemaphore(value: 0)
    var finito = false
    var sessione: URLSession!

    init(_ id: String, _ url: URL) {
        self.id = id; self.url = url
        super.init()
        let conf = URLSessionConfiguration.ephemeral
        conf.timeoutIntervalForRequest = 12
        sessione = URLSession(configuration: conf, delegate: self, delegateQueue: nil)
    }

    func vai() -> [String: Any] {
        var r = URLRequest(url: url)
        r.setValue("RadioNeon/1.0", forHTTPHeaderField: "User-Agent")
        r.setValue("1", forHTTPHeaderField: "Icy-MetaData")
        let t = sessione.dataTask(with: r)
        t.resume()
        _ = fatto.wait(timeout: .now() + 14)
        t.cancel()
        sessione.invalidateAndCancel()
        esito["id"] = id; esito["url"] = url.absoluteString; esito["byte"] = byte
        return esito
    }

    private func chiudi() { if !finito { finito = true; fatto.signal() } }

    func urlSession(_ s: URLSession, dataTask: URLSessionDataTask, didReceive r: URLResponse,
                    completionHandler: @escaping (URLSession.ResponseDisposition) -> Void) {
        let h = r as? HTTPURLResponse
        esito["http"] = h?.statusCode ?? 0
        esito["tipo"] = h?.value(forHTTPHeaderField: "Content-Type") ?? ""
        for k in ["icy-name", "icy-br", "icy-metaint", "icy-genre", "icy-url"] {
            if let v = h?.value(forHTTPHeaderField: k) { esito[k] = v }
        }
        esito["finale"] = r.url?.absoluteString ?? ""
        completionHandler(.allow)
    }

    func urlSession(_ s: URLSession, dataTask: URLSessionDataTask, didReceive d: Data) {
        byte += d.count
        if byte >= 48_000 { chiudi() }
    }

    func urlSession(_ s: URLSession, task: URLSessionTask, didCompleteWithError e: Error?) {
        if let e = e, (e as NSError).code != NSURLErrorCancelled { esito["errore"] = e.localizedDescription }
        chiudi()
    }
}

let dati = FileHandle.standardInput.readDataToEndOfFile()
let elenco = (try? JSONSerialization.jsonObject(with: dati) as? [[String]]) ?? []
var risultati = [[String: Any]](repeating: [:], count: elenco.count)
let blocco = NSLock()
DispatchQueue.concurrentPerform(iterations: elenco.count) { i in
    let coppia = elenco[i]
    guard coppia.count == 2, let u = URL(string: coppia[1]) else { return }
    let r = Prova(coppia[0], u).vai()
    blocco.lock(); risultati[i] = r; blocco.unlock()
}
let uscita = try! JSONSerialization.data(withJSONObject: risultati, options: [.prettyPrinted, .sortedKeys])
FileHandle.standardOutput.write(uscita)
