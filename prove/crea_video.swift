// Radio Neon · crea un piccolo video MP4 (H.264) per le prove: colori vivi che si muovono.
// Uso: crea_video <file.mp4> [secondi] [larghezza] [altezza]
import AVFoundation
import CoreVideo
import Foundation

let arg = CommandLine.arguments
guard arg.count >= 2 else { print("uso: crea_video <file.mp4> [secondi] [larghezza] [altezza]"); exit(2) }
let uscita = URL(fileURLWithPath: arg[1])
let secondi = arg.count > 2 ? Int(arg[2]) ?? 3 : 3
let L = arg.count > 3 ? Int(arg[3]) ?? 320 : 320
let A = arg.count > 4 ? Int(arg[4]) ?? 180 : 180
let fps: Int32 = 30
try? FileManager.default.removeItem(at: uscita)

do {
    let w = try AVAssetWriter(outputURL: uscita, fileType: .mp4)
    let ingresso = AVAssetWriterInput(mediaType: .video, outputSettings: [
        AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: L, AVVideoHeightKey: A,
    ])
    let adattatore = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: ingresso, sourcePixelBufferAttributes: [
        kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
        kCVPixelBufferWidthKey as String: L, kCVPixelBufferHeightKey as String: A,
    ])
    w.add(ingresso)
    guard w.startWriting() else { print("errore:", w.error?.localizedDescription ?? "?"); exit(1) }
    w.startSession(atSourceTime: .zero)
    let totale = secondi * Int(fps)
    for f in 0..<totale {
        while !ingresso.isReadyForMoreMediaData { usleep(2000) }
        var pb: CVPixelBuffer?
        CVPixelBufferPoolCreatePixelBuffer(nil, adattatore.pixelBufferPool!, &pb)
        guard let buf = pb else { print("errore: niente memoria per il fotogramma"); exit(1) }
        CVPixelBufferLockBaseAddress(buf, [])
        let base = CVPixelBufferGetBaseAddress(buf)!.assumingMemoryBound(to: UInt8.self)
        let riga = CVPixelBufferGetBytesPerRow(buf)
        for y in 0..<A {
            for x in 0..<L {
                let p = base + y * riga + x * 4
                p[0] = UInt8((x * 255 / L + f * 4) % 256)          // blu
                p[1] = UInt8((y * 255 / A + f * 2) % 256)          // verde
                p[2] = UInt8(200 + (x + y + f) % 56)               // rosso: sempre acceso, così il video è luminoso
                p[3] = 255
            }
        }
        CVPixelBufferUnlockBaseAddress(buf, [])
        adattatore.append(buf, withPresentationTime: CMTime(value: CMTimeValue(f), timescale: fps))
    }
    ingresso.markAsFinished()
    let fatto = DispatchSemaphore(value: 0)
    w.finishWriting { fatto.signal() }
    fatto.wait()
    if w.status != .completed { print("errore:", w.error?.localizedDescription ?? "?"); exit(1) }
    print("video creato:", uscita.path)
} catch {
    print("errore:", error.localizedDescription); exit(1)
}
