#!/usr/bin/env python3
"""Prove automatiche di Radio Neon. Esce con errore se qualcosa non va.

Cosa controlla (senza toccare le impostazioni vere: usa una cartella dati temporanea):
 1. l'app si compila e contiene l'elenco delle radio gratuite verificate (tutti i generi, una psychill di base);
 2. all'avvio: ci sono solo le radio gratuite, si parte dalla psychill di base, nessun errore nella pagina;
    DI.fm e le radio a pagamento non ci sono più (tolte il 16/12/2026): né nell'app, né nelle pagine, né nell'elenco;
 3. l'audio passa davvero da servitore locale → equalizzatore → visual: con uno stream di prova (AAC "dal vivo"
    e WAV, serviti da un finto server radio su 127.0.0.1) la radio va IN ONDA e l'analizzatore vede il segnale;
    anche se il Mac fa una decina di richieste «a pezzi», verso la radio si apre UN SOLO collegamento;
    una radio gratuita di prova (elenco finto con --stazioni) suona da sola all'avvio e mostra il titolo del brano
    letto dentro lo stream (ICY), anche da un vecchio server Shoutcast («ICY 200 OK») e passando all'indirizzo
    di riserva quando il primo non va;
 4. l'equalizzatore cambia davvero la risposta (preset Rock: +5 dB circa a 60 Hz);
 5. il servitore locale: rifiuta salvataggi senza l'intestazione giusta, salva il file con permessi 600, rifiuta stream
    da indirizzi esterni e radio fuori elenco; le vecchie strade di DI.fm non esistono più e una vecchia chiave d'ascolto
    rimasta nelle impostazioni non arriva alla pagina e sparisce dal file.
Le storie delle scene (simulate fino in fondo) e i 12 temi di colori sono in prova_storie.py.
Cosa NON può controllare: le radio gratuite vere in questo momento (per quelle c'è stazioni/verifica.py, che le prova una per una).
"""
import json, math, os, shutil, socket, stat, struct, subprocess, sys, tempfile, threading, time, urllib.error, urllib.request, wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUI_PROVE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, QUI)
import costruisci  # noqa: E402

problemi = []


def controlla(cond, msg):
    print(('  ok   ' if cond else '  NO   ') + msg)
    if not cond:
        problemi.append(msg)


def crea_audio(cartella):
    """Un pezzetto di «musica» (cassa, accordo, charleston) in WAV e in AAC, come gli stream delle radio."""
    sr, dur = 44100, 12
    wav = os.path.join(cartella, 'prova.wav')
    w = wave.open(wav, 'wb')
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
    fr = bytearray()
    for n in range(sr * dur):
        t = n / sr
        cassa = math.sin(2 * math.pi * 55 * t) * math.exp(-((t * 2) % 1) * 8)
        accordo = sum(math.sin(2 * math.pi * f * t) for f in (220, 277.2, 329.6, 440)) / 8
        v = int(max(-1, min(1, 0.5 * cassa + 0.4 * accordo)) * 30000)
        fr += struct.pack('<hh', v, v)
    w.writeframes(bytes(fr)); w.close()
    aac = os.path.join(cartella, 'prova.aac')
    subprocess.run(['/usr/bin/afconvert', '-f', 'adts', '-d', 'aac', '-b', '128000', wav, aac], check=True)
    return wav, aac


TITOLO = 'Prova Artista - Città Neon'   # con una lettera accentata: il titolo va letto in UTF-8


def con_titoli(dati, metaint, titolo):
    """Lo stream come lo manda una radio Icecast/Shoutcast con i titoli: ogni `metaint` byte un pezzetto di testo."""
    testo = ("StreamTitle='%s';" % titolo).encode('utf-8')
    blocchi = -(-len(testo) // 16)
    meta = bytes([blocchi]) + testo.ljust(blocchi * 16, b'\0')
    out = bytearray()
    for i in range(0, len(dati), metaint):
        pezzo = dati[i:i + metaint]
        out += pezzo
        if len(pezzo) == metaint:
            out += meta
    return bytes(out)


def crea_video(cartella):
    """Un piccolo video MP4 colorato (3 s) fatto con prove/crea_video.swift: le prove non usano mai i video dell'utente."""
    exe = os.path.join(cartella, 'crea_video')
    subprocess.run(['/usr/bin/swiftc', '-O', os.path.join(QUI_PROVE, 'crea_video.swift'), '-o', exe], check=True, capture_output=True)
    video = os.path.join(cartella, 'prova.mp4')
    subprocess.run([exe, video, '3', '320', '180'], check=True, capture_output=True, timeout=60)
    return video


def server_radio(cartella):
    """Finto server radio: /dal-vivo.aac non finisce mai (come Icecast), /prova.wav è un file normale,
    /icy.aac è una radio con i titoli dentro lo stream, /vecchio.aac un vecchio Shoutcast che risponde «ICY 200 OK»."""
    class Gestore(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def manda_a_ritmo(self, dati, primo=65536):
            try:
                self.wfile.write(dati[:primo])   # un po' di scorta subito, poi a velocità "radio"
                pos = primo
                while True:
                    if pos >= len(dati):
                        pos = 0
                    self.wfile.write(dati[pos:pos + 4096]); self.wfile.flush()
                    pos += 4096
                    time.sleep(0.2)
            except (BrokenPipeError, ConnectionResetError):
                return

        def do_GET(self):
            aac = os.path.join(cartella, 'prova.aac')
            if self.path.startswith('/icy.aac') or self.path.startswith('/vecchio.aac'):
                chiede = self.headers.get('Icy-MetaData') == '1'
                dati = open(aac, 'rb').read()
                dati = dati[:len(dati) // 8192 * 8192]   # così, quando il file ricomincia, il ritmo dei titoli resta giusto
                if chiede:
                    dati = con_titoli(dati, 8192, TITOLO)
                if self.path.startswith('/vecchio.aac'):
                    testa = 'ICY 200 OK\r\nicy-name:Vecchio Shoutcast\r\ncontent-type:audio/aacp\r\nicy-br:128\r\n'
                    if chiede:
                        testa += 'icy-metaint:8192\r\n'
                    self.wfile.write((testa + '\r\n').encode())
                else:
                    self.send_response(200)
                    self.send_header('Content-Type', 'audio/aacp')
                    self.send_header('icy-name', 'Radio di Prova')
                    self.send_header('icy-br', '128')
                    if chiede:
                        self.send_header('icy-metaint', '8192')
                    self.end_headers()
                self.manda_a_ritmo(dati)
            elif self.path.startswith('/dal-vivo.aac'):
                dati = open(os.path.join(cartella, 'prova.aac'), 'rb').read()
                self.send_response(200)
                self.send_header('Content-Type', 'audio/aac')
                self.send_header('Cache-Control', 'no-cache')
                self.end_headers()
                try:
                    self.wfile.write(dati[:65536])   # un po' di scorta subito, poi a velocità "radio"
                    pos = 65536
                    while True:
                        if pos >= len(dati):
                            pos = 0
                        self.wfile.write(dati[pos:pos + 4096]); self.wfile.flush()
                        pos += 4096
                        time.sleep(0.2)
                except (BrokenPipeError, ConnectionResetError):
                    return
            elif self.path.startswith('/prova.wav'):
                dati = open(os.path.join(cartella, 'prova.wav'), 'rb').read()
                self.send_response(200)
                self.send_header('Content-Type', 'audio/wav')
                self.send_header('Content-Length', str(len(dati)))
                self.end_headers()
                try:
                    self.wfile.write(dati)
                except (BrokenPipeError, ConnectionResetError):
                    pass
            else:
                self.send_error(404)

    s = ThreadingHTTPServer(('127.0.0.1', 0), Gestore)
    s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def avvia(app, dati, cartella, nome, *extra, attesa=7):
    foto = os.path.join(cartella, nome + '.png')
    esito = os.path.join(cartella, nome + '.json')
    exe = os.path.join(app, 'Contents', 'MacOS', 'RadioNeon')
    subprocess.run([exe, '--dati', dati, '--istantanea', foto, '--esito', esito, '--attesa', str(attesa)] + list(extra),
                   timeout=attesa + 40, capture_output=True)
    try:
        with open(esito, encoding='utf-8') as f:
            return json.load(f), foto
    except Exception as e:
        return {'errore_lettura': str(e)}, foto


def chiama(porta, percorso, metodo='GET', corpo=None, intestazioni=None):
    req = urllib.request.Request('http://127.0.0.1:%d%s' % (porta, percorso), method=metodo,
                                 data=json.dumps(corpo).encode() if corpo is not None else None, headers=intestazioni or {})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            corpo = r.read()
            try:
                return r.status, json.loads(corpo or b'{}')
            except ValueError:
                return r.status, {}   # non è JSON (per esempio un file dei visual)
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b'{}')
        except ValueError:
            return e.code, {}


def main():
    tmp = tempfile.mkdtemp(prefix='radioneon-')
    try:
        print('1. costruzione')
        app = costruisci.costruisci(os.path.join(tmp, 'app'))
        controlla(os.path.exists(os.path.join(app, 'Contents', 'MacOS', 'RadioNeon')), 'app compilata')
        controlla(os.path.exists(os.path.join(app, 'Contents', 'Resources', 'radio.html')), 'pagina dentro l\'app')
        controlla(os.path.exists(os.path.join(app, 'Contents', 'Resources', 'pannello.html')), 'pagina del pannello dentro l\'app')
        controlla(os.path.exists(os.path.join(app, 'Contents', 'Resources', 'RadioNeon.icns')), 'icona dentro l\'app')
        visual = os.path.join(app, 'Contents', 'Resources', 'visual')
        controlla(all(os.path.exists(os.path.join(visual, f + '.js')) for f in ('motore', 'scultura', 'statue', 'geometria', 'simboli', 'natura', 'miti', 'leggende', 'druidi', 'mistica', 'cielo', 'psiche', 'trance', 'dei', 'mesoamerica', 'maya', 'aztechi', 'quetzal', 'montezuma', 'angkor', 'lochness', 'fate', 'davinci', 'anticitera', 'video')),
                  'file dei visual dentro l\'app')
        with open(os.path.join(app, 'Contents', 'Resources', 'stazioni.json'), encoding='utf-8') as f:
            elenco = json.load(f)
        st = elenco.get('stazioni', [])
        generi = {x['genere'] for x in st}
        controlla(len(st) >= 40, 'radio gratuite nell\'app: %d' % len(st))
        controlla({'psychill', 'chillout', 'ambient', 'psytrance', 'darkpsy', 'trance', 'techno', 'dnb'} <= generi,
                  'tutti i generi chiesti: %s' % sorted(generi))
        base = elenco.get('predefinita')
        controlla(any(x['id'] == base and x['genere'] == 'psychill' for x in st), 'radio di base psychill: %s' % base)
        controlla(all(x['id'].startswith('g_') and x['url'] and all(u.startswith(('http://', 'https://')) for u in x['url']) for x in st),
                  'ogni radio ha un nome giusto e indirizzi web')
        controlla(len({x['id'] for x in st}) == len(st), 'nessuna radio doppia')

        print('2. primo avvio: solo radio gratuite')
        dati = os.path.join(tmp, 'dati-a')
        e, foto = avvia(app, dati, tmp, 'avvio', '--scena', 'fermo')
        controlla(e.get('gratis') == len(st), 'radio gratuite nella pagina: %s' % e.get('gratis'))
        controlla(e.get('canali') == len(st), 'nella pagina ci sono solo le radio gratuite: %s' % e.get('canali'))
        controlla(e.get('attivo') == base and e.get('tipo') == 'g', 'si parte dalla psychill di base: %s' % e.get('attivo'))
        controlla('Psychill' in (e.get('filtri') or []), 'pulsanti dei generi: %s' % e.get('filtri'))
        controlla(e.get('errori') == [], 'nessun errore nella pagina: %s' % e.get('errori'))
        controlla(e.get('preset', 0) >= 10, 'impostazioni pronte dell\'equalizzatore: %s' % e.get('preset'))
        controlla(e.get('visual') == 'viaggio' and e.get('nuove', 0) >= 30, 'al primo avvio parte il VIDEO con %s scene nuove' % e.get('nuove'))
        controlla(e.get('tema') == 'synthwave' and e.get('coloreCiano') == 'rgb(34, 240, 255)', 'colori di sempre al primo avvio: %s' % e.get('tema'))
        # l'interfaccia viva (Neon 2): alone, anello attorno alla copertina, onda in testata, livelli dietro le leve, barra della storia
        v = e.get('vivo') or {}
        controlla(v.get('leve') == 11 and v.get('anello', 0) > 50 and v.get('filo', 0) > 50 and v.get('mini', 0) > 50 and 0 < v.get('alone', 0) <= 1,
                  'interfaccia viva: %s livelli dietro le leve, anello, onda e alone (%s)' % (v.get('leve'), v.get('alone')))
        controlla(v.get('barra') is True and v.get('tacche') == 6, 'barra della storia sotto il visual, con le tacche degli atti: %s' % v.get('tacche'))
        controlla(v.get('pillole', 0) >= 5, 'elenco delle radio con le pillole dei kbps: %s' % v.get('pillole'))
        # ogni scena nuova racconta una storia: 7 atti, in tutto 95-105 secondi
        trame = e.get('trame') or {}
        controlla(len(trame) == e.get('nuove') and len(trame) >= 30, 'tutte le scene nuove hanno una storia: %d su %s' % (len(trame), e.get('nuove')))
        for id_, (atti, secondi) in sorted(trame.items()):
            controlla(atti == 7 and 95 <= secondi <= 105, 'storia di «%s»: %s atti, %s secondi' % (id_, atti, secondi))
        controlla(not ({'farfalle', 'drago', 'corvi', 'shiva', 'rapanui', 'nabucodonosor'} & set(e.get('scene') or [])), 'farfalle, drago, Odino, Shiva, Rapa Nui e Nabucodonosor tolti')
        controlla(os.path.getsize(foto) > 100000 if os.path.exists(foto) else False, 'foto della finestra')
        # DI.fm e le radio a pagamento sono state tolte: non deve restarne traccia in ciò che l'app contiene
        risorse = os.path.join(app, 'Contents', 'Resources')
        controlla(not os.path.exists(os.path.join(risorse, 'channel_filters.json')), 'l\'elenco dei canali DI.fm non è più dentro l\'app')
        vietate = ('di.fm', 'audioaddict', 'listen_key', 'premium')
        trovate = []
        da_leggere = [os.path.join(app, 'Contents', 'MacOS', 'RadioNeon'), os.path.join(app, 'Contents', 'Info.plist')]
        for cartella, _, nomi in os.walk(risorse):
            da_leggere += [os.path.join(cartella, n) for n in nomi if not n.endswith('.icns')]
        for f in da_leggere:
            with open(f, 'rb') as h:
                testo = h.read().lower()
            trovate += ['%s in %s' % (v, os.path.basename(f)) for v in vietate if v.encode() in testo]
        controlla(trovate == [], 'nessuna traccia di DI.fm o di radio a pagamento nell\'app: %s' % trovate)
        siti = ' '.join(' '.join(x['url']) + ' ' + x.get('sito', '') for x in st).lower()
        controlla(not any(v in siti for v in ('di.fm', 'audioaddict', 'radiotunes', 'jazzradio.com', 'rockradio.com', 'zenradio', 'classicalradio')),
                  'nell\'elenco delle radio non c\'è DI.fm né la sua famiglia a pagamento')

        print('3. audio di prova attraverso equalizzatore e visual')
        cartella_audio = os.path.join(tmp, 'audio'); os.makedirs(cartella_audio)
        crea_audio(cartella_audio)
        srv = server_radio(cartella_audio)
        porta_radio = srv.server_address[1]
        for nome, percorso in (('aac', '/dal-vivo.aac'), ('wav', '/prova.wav')):
            e, _ = avvia(app, os.path.join(tmp, 'dati-' + nome), tmp, 'suona-' + nome,
                         '--prova-audio', 'http://127.0.0.1:%d%s' % (porta_radio, percorso), '--scena', 'senza-velo', attesa=9)
            controlla(e.get('suona') is True and e.get('spia') == 'IN ONDA', '%s: in onda (%s)' % (nome, e.get('spia')))
            controlla(e.get('ctx') == 'running', '%s: motore audio acceso (%s)' % (nome, e.get('ctx')))
            controlla(e.get('livello', 0) > 60, '%s: l\'analizzatore sente il segnale (picco %s/255)' % (nome, e.get('livello')))
            controlla(e.get('errori') == [], '%s: nessun errore nella pagina: %s' % (nome, e.get('errori')))
            controlla(e.get('collegamenti') == 1, '%s: un solo collegamento verso la radio (%s)' % (nome, e.get('collegamenti')))
        # radio gratuite di prova: suonano da sole all'avvio e mostrano il titolo
        radio = 'http://127.0.0.1:%d' % porta_radio
        for nome, urls, collegamenti in (('icy', [radio + '/icy.aac'], 1),
                                         ('shoutcast', [radio + '/non-esiste.mp3', radio + '/vecchio.aac'], 2)):
            finto = os.path.join(tmp, 'stazioni-%s.json' % nome)
            with open(finto, 'w', encoding='utf-8') as f:
                json.dump({'predefinita': 'g_prova', 'stazioni': [
                    {'id': 'g_prova', 'nome': 'Prova ' + nome, 'genere': 'psychill', 'url': urls, 'kbps': 128, 'formato': 'AAC'},
                    {'id': 'g_altra', 'nome': 'Altra', 'genere': 'dnb', 'url': [radio + '/icy.aac']}]}, f)
            e, _ = avvia(app, os.path.join(tmp, 'dati-g-' + nome), tmp, 'gratis-' + nome, '--stazioni', finto, attesa=11)
            controlla(e.get('attivo') == 'g_prova' and e.get('suona') is True and e.get('spia') == 'IN ONDA',
                      '%s: la radio gratuita suona da sola all\'avvio (%s)' % (nome, e.get('spia')))
            controlla(e.get('livello', 0) > 60, '%s: l\'analizzatore sente il segnale (picco %s/255)' % (nome, e.get('livello')))
            controlla(e.get('titolo') == TITOLO, '%s: titolo del brano letto dallo stream: %r' % (nome, e.get('titolo')))
            controlla(e.get('errori') == [], '%s: nessun errore nella pagina: %s' % (nome, e.get('errori')))
            controlla(e.get('collegamenti') == collegamenti, '%s: collegamenti verso la radio %s (attesi %d)' % (nome, e.get('collegamenti'), collegamenti))
        # giro di tutti i visual con l'audio di prova e un video: ogni scena si disegna, senza errori e abbastanza in fretta
        video = crea_video(cartella_audio)
        controlla(os.path.getsize(video) > 10000, 'video di prova creato')
        e, _ = avvia(app, os.path.join(tmp, 'dati-giro'), tmp, 'giro-visual', '--aggiungi-video', video,
                     '--prova-audio', 'http://127.0.0.1:%d/dal-vivo.aac' % porta_radio, '--scena', 'giro', attesa=80)
        giro = e.get('giro') or {}
        scene = giro.get('scene') or []
        attese = {'fiore', 'yantra', 'portale', 'mandala', 'rune', 'spirali', 'albero', 'abisso', 'balene', 'stormo',
                  'kraken', 'ouroboros', 'horus', 'fenice', 'labirinto', 'ganesh', 'cerchio', 'quercia', 'awen', 'cervo',
                  'maya', 'aztechi', 'quetzal', 'montezuma', 'angkor', 'lochness', 'fate', 'davinci', 'anticitera',
                  'spettro', 'onda', 'anello'}
        controlla(attese <= set(e.get('scene') or []), 'tutte le scene caricate: %d' % len(e.get('scene') or []))
        controlla(len(scene) == len(e.get('scene') or []) and len(scene) >= 24, 'giro di tutte le scene: %d' % len(scene))
        mie = [x for x in scene if x.get('video')]
        controlla(e.get('video') == 1 and len(mie) == 1 and mie[0]['id'].startswith('vid-'), 'il video aggiunto è diventato una scena: %s' % [x['id'] for x in mie])
        for x in mie:
            controlla(x.get('pronto', 0) >= 2 and x.get('tempo', 0) > 0.3, 'il video scorre (pronto %s, secondo %s)' % (x.get('pronto'), x.get('tempo')))
            controlla(x.get('luce', 0) > 60 and x.get('luceCaleido', 0) > 60 and not x.get('erroreCaleido'),
                      'il video si vede sul riquadro (luce %s, col caleidoscopio %s)' % (x.get('luce'), x.get('luceCaleido')))
        for x in scene:
            # ogni scena resta 1,3 secondi: 30 fotogrammi vogliono dire almeno ~23 al secondo (di solito sono ~60)
            controlla(not x.get('errore') and x.get('n', 0) >= 30, 'scena «%s» senza errori: %s fotogrammi in 1,3 s' % (x.get('id'), x.get('n')))
            controlla(x.get('ms') is not None and x['ms'] < 12, 'scena «%s»: %s ms di calcolo a fotogramma' % (x.get('id'), x.get('ms')))
        v = giro.get('viaggio') or {}
        tutte = set(e.get('scene') or [])
        controlla(v.get('primo') in tutte and v.get('dopo') in tutte and v.get('primo') != v.get('dopo'),
                  'il VIDEO passa da una scena all\'altra (%s → %s)' % (v.get('primo'), v.get('dopo')))
        controlla(giro.get('carte') == len(scene) + 1 and giro.get('anteprime') == len(scene) and giro.get('rotte') == 0,
                  'galleria: %s carte, %s anteprime disegnate (anche la foto del video), %s rotte' % (giro.get('carte'), giro.get('anteprime'), giro.get('rotte')))
        controlla(e.get('livello', 0) > 60 and e.get('errori') == [], 'giro dei visual con la musica e senza errori: %s' % e.get('errori'))
        srv.shutdown()

        print('4. equalizzatore')
        e, _ = avvia(app, os.path.join(tmp, 'dati-eq'), tmp, 'rock', '--scena', 'rock')
        a60 = (e.get('eq') or {}).get('a60', 0)
        controlla(e.get('eq', {}).get('preset') == 'Rock', 'preset Rock applicato')
        controlla(4 < a60 < 7.5, 'risposta a 60 Hz col preset Rock: %.1f dB' % a60)
        for scena in ('anello', 'kraken', 'viaggio'):
            e, _ = avvia(app, os.path.join(tmp, 'dati-' + scena), tmp, 'visual-' + scena, '--scena', scena, attesa=5)
            controlla(e.get('visual') == scena and e.get('errori') == [], 'visual «%s» senza errori' % scena)

        # le storie delle scene e i colori dell'interfaccia: in prova_storie.py

        print('5. servitore locale e impostazioni')
        dati = os.path.join(tmp, 'dati-srv')
        os.makedirs(dati)
        vecchia = 'Abc123vecchia0000'   # una chiave d'ascolto finta, rimasta da quando c'era DI.fm
        with open(os.path.join(dati, 'impostazioni.json'), 'w', encoding='utf-8') as f:
            json.dump({'chiave': vecchia, 'qualita': 'premium', 'volume': 0.7}, f)
        exe = os.path.join(app, 'Contents', 'MacOS', 'RadioNeon')
        proc = subprocess.Popen([exe, '--dati', dati, '--esito', os.path.join(tmp, 'srv.json'), '--attesa', '25', '--aggiungi-video', video],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            porta = None
            for _ in range(50):
                try:
                    porta = int(open(os.path.join(dati, 'porta.txt')).read()); break
                except (OSError, ValueError):
                    time.sleep(0.2)
            controlla(porta is not None, 'servitore acceso (porta %s)' % porta)
            if porta:
                time.sleep(1)
                codice, _ = chiama(porta, '/api/impostazioni', 'POST', {'volume': 0.5}, {'Content-Type': 'application/json'})
                controlla(codice == 400, 'salvataggio senza intestazione rifiutato (%s)' % codice)
                giusta = {'Content-Type': 'application/json', 'X-Radio-Neon': '1'}
                codice, _ = chiama(porta, '/api/impostazioni', 'POST', {'eq': {'bande': [99] * 10, 'preamp': 0, 'attivo': True}}, giusta)
                controlla(codice == 400, 'equalizzatore fuori scala rifiutato (%s)' % codice)
                codice, err = chiama(porta, '/stream?canale=psychill')
                controlla(codice == 404 and err.get('errore') == 'canale-assente', 'la vecchia strada dei canali DI.fm non esiste più (%s)' % codice)
                codice, pub = chiama(porta, '/api/impostazioni')
                controlla(codice == 200 and pub.get('volume') == 0.7 and vecchia not in json.dumps(pub) and 'haChiave' not in pub and 'qualita' not in pub,
                          'la vecchia chiave d\'ascolto non arriva alla pagina')
                codice, pub = chiama(porta, '/api/impostazioni', 'POST', {'chiave': 'Abc123nuova0000', 'volume': 0.4}, giusta)
                controlla(codice == 200 and pub.get('volume') == 0.4 and 'haChiave' not in pub, 'una chiave mandata adesso viene ignorata (%s)' % codice)
                with open(os.path.join(dati, 'impostazioni.json'), encoding='utf-8') as h:
                    salvato = h.read()
                controlla('chiave' not in salvato and 'Abc123' not in salvato and 'qualita' not in salvato, 'la vecchia chiave è sparita dal file delle impostazioni')
                f = os.path.join(dati, 'impostazioni.json')
                controlla(os.path.exists(f) and stat.S_IMODE(os.stat(f).st_mode) == 0o600, 'file delle impostazioni leggibile solo dall\'utente')
                codice, _ = chiama(porta, '/stream?u=https://esempio.com/x.mp3')
                controlla(codice == 403, 'stream da indirizzi esterni rifiutato (%s)' % codice)
                codice, _ = chiama(porta, '/api/fonte?nome=channel_filters')
                controlla(codice == 404, 'la vecchia strada dei dati di DI.fm non esiste più (%s)' % codice)
                codice, el = chiama(porta, '/api/stazioni')
                controlla(codice == 200 and len(el.get('stazioni', [])) == len(st), 'elenco radio gratuite disponibile (%s)' % codice)
                codice, err = chiama(porta, '/stream?stazione=g_inventata')
                controlla(codice == 404 and err.get('errore') == 'canale-assente', 'radio fuori elenco rifiutata (%s)' % codice)
                codice, err = chiama(porta, '/stream?stazione=https://esempio.com/x.mp3')
                controlla(codice == 404, 'indirizzo esterno al posto della radio rifiutato (%s)' % codice)
                codice, _ = chiama(porta, '/visual/motore.js')
                controlla(codice == 200, 'file dei visual servito alla pagina (%s)' % codice)
                for strano in ('/visual/../radio.html', '/visual/motore.py', '/visual/%2e%2e/main.swift', '/visual/'):
                    codice, _ = chiama(porta, strano)
                    controlla(codice == 404, 'percorso strano dei visual rifiutato: %s (%s)' % (strano, codice))
                # i video dell'utente: elenco, file intero, un pezzo, richieste sbagliate
                codice, el = chiama(porta, '/api/video')
                vids = el.get('video') or []
                controlla(codice == 200 and len(vids) == 1 and vids[0].get('file') == 'prova.mp4' and (el.get('esito') or {}).get('aggiunti') == ['prova.mp4'],
                          'elenco dei video: %s' % [v.get('file') for v in vids])
                controlla(os.path.isfile(os.path.join(dati, 'video', 'prova.mp4')), 'nelle prove i video stanno nella cartella dati, non nei Filmati')
                if vids:
                    vid = vids[0]['id']
                    with open(video, 'rb') as f:
                        originale = f.read()
                    with urllib.request.urlopen('http://127.0.0.1:%d/video?id=%s' % (porta, vid), timeout=10) as r:
                        tutto, tipo = r.read(), r.headers.get('Content-Type')
                    controlla(tutto == originale and tipo == 'video/mp4', 'video intero uguale al file (%d byte, %s)' % (len(tutto), tipo))
                    req = urllib.request.Request('http://127.0.0.1:%d/video?id=%s' % (porta, vid), headers={'Range': 'bytes=100-1099'})
                    with urllib.request.urlopen(req, timeout=10) as r:
                        pezzo, stato, cr = r.read(), r.status, r.headers.get('Content-Range')
                    controlla(stato == 206 and pezzo == originale[100:1100] and cr == 'bytes 100-1099/%d' % len(originale),
                              'pezzo del video giusto (%s, %s)' % (stato, cr))
                    req = urllib.request.Request('http://127.0.0.1:%d/video?id=%s' % (porta, vid), headers={'Range': 'bytes=99999999-'})
                    try:
                        urllib.request.urlopen(req, timeout=10); codice = 200
                    except urllib.error.HTTPError as err:
                        codice = err.code
                    controlla(codice == 416, 'pezzo oltre la fine rifiutato (%s)' % codice)
                for strano in ('/video?id=zzzz', '/video?id=../../etc/passwd', '/video'):
                    codice, _ = chiama(porta, strano)
                    controlla(codice == 404, 'video sconosciuto rifiutato: %s (%s)' % (strano, codice))
                for azione in ('aggiungi', 'cartella', 'togli'):
                    codice, _ = chiama(porta, '/api/video/' + azione, 'POST', {'id': 'x'}, {'Content-Type': 'application/json'})
                    controlla(codice == 400, '%s video senza intestazione rifiutato (%s)' % (azione, codice))
                codice, _ = chiama(porta, '/api/video/togli', 'POST', {'id': 'nonce'}, giusta)
                controlla(codice == 404, 'togliere un video che non c\'è: rifiutato (%s)' % codice)
                codice, _ = chiama(porta, '/api/impostazioni', 'POST', {'videoEffetto': 'caleido'}, giusta)
                controlla(codice == 200, 'effetto dei video salvato (%s)' % codice)
                codice, _ = chiama(porta, '/api/impostazioni', 'POST', {'videoEffetto': '<b>'}, giusta)
                controlla(codice == 400, 'effetto sconosciuto rifiutato (%s)' % codice)
                codice, imp = chiama(porta, '/api/impostazioni', 'POST', {'tema': 'vino'}, giusta)
                controlla(codice == 200 and imp.get('tema') == 'vino', 'tema dei colori salvato (%s)' % codice)
                codice, _ = chiama(porta, '/api/impostazioni', 'POST', {'tema': '<b>'}, giusta)
                controlla(codice == 400, 'tema strano rifiutato (%s)' % codice)
                codice, _ = chiama(porta, '/api/provino?nome=x', 'POST', {'x': 1}, {'Content-Type': 'application/json'})
                controlla(codice == 400, 'provino senza intestazione rifiutato (%s)' % codice)
                codice, _ = chiama(porta, '/api/provino?nome=../x', 'POST', {'x': 1}, giusta)
                controlla(codice == 400, 'provino con un nome strano rifiutato (%s)' % codice)
                codice, ora = chiama(porta, '/api/ora')
                controlla(codice == 200 and 'titolo' in ora, 'titolo in onda disponibile (%s)' % codice)
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
    finally:
        if '--tieni' in sys.argv:
            print('file delle prove in', tmp)
        else:
            shutil.rmtree(tmp, ignore_errors=True)

    print()
    if problemi:
        print('PROVE FALLITE: %d' % len(problemi))
        for p in problemi:
            print(' -', p)
        sys.exit(1)
    print('TUTTE LE PROVE SUPERATE')


if __name__ == '__main__':
    main()
