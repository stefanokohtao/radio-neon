#!/usr/bin/env python3
"""Prova dell'app Android (telefono/): esce con errore se qualcosa non va.

1. l'app (telefono/radio-neon.apk) è aggiornata: dentro ci sono la stessa pagina, gli stessi visual e lo stesso elenco del progetto;
2. è firmata con la chiave della Radio Neon e chiede solo i permessi che servono;
3. il servitore dell'app (Servitore.java) fatto girare sul Mac con radio finte: pagina, visual, impostazioni controllate,
   stream senza i titoli dentro l'audio, titolo in onda, «ICY 200 OK», rimandi, formato capito dai byte, errori, solo radio dell'elenco.
4. gli aggiornamenti senza reinstallare: i contenuti pronti online (telefono/sito/public) sono quelli dell'app e del progetto,
   con la firma giusta; l'Aggiornatore (Aggiornatore.java) sul Mac scarica una versione buona e rifiuta firme false,
   file manomessi, nomi non permessi e versioni vecchie.
Il suono vero sul telefono non si prova qui: va provato sul telefono simulato (vedi CLAUDE.md, «L'app per il telefono»).
"""
import glob
import hashlib
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
import zipfile

QUI = os.path.dirname(os.path.abspath(__file__))
PROGETTO = os.path.dirname(QUI)
TELEFONO = os.path.join(PROGETTO, 'telefono')
APK = os.path.join(TELEFONO, 'radio-neon.apk')
JAVA_SRC = os.path.join(TELEFONO, 'android', 'app', 'src', 'main', 'java', 'app', 'radioneon')
JDK = os.path.expanduser('~/.local/jdk/jdk-17.0.21.1+2/Contents/Home/bin')
SDK = os.path.expanduser('~/Library/Android/sdk')

sbagli = []


def ok(cond, cosa):
    print(('  ok  ' if cond else '  KO  ') + cosa)
    if not cond:
        sbagli.append(cosa)


def impronta(b):
    return hashlib.sha256(b).hexdigest()


# ------------------------------------------------------------------ 1. l'app è aggiornata
print('1. l\'app per il telefono è aggiornata')
ok(os.path.exists(APK), 'telefono/radio-neon.apk esiste')
if os.path.exists(APK):
    z = zipfile.ZipFile(APK)
    nomi = set(z.namelist())
    confronti = [('radio.html', os.path.join(PROGETTO, 'radio.html')),
                 ('stazioni.json', os.path.join(PROGETTO, 'stazioni', 'stazioni.json'))]
    for f in sorted(glob.glob(os.path.join(PROGETTO, 'visual', '*.js'))):
        confronti.append(('visual/' + os.path.basename(f), f))
    diversi = [n for n, f in confronti
               if 'assets/sito/' + n not in nomi or impronta(z.read('assets/sito/' + n)) != impronta(open(f, 'rb').read())]
    ok(not diversi, 'dentro l\'app pagina, %d visual ed elenco sono uguali al progetto%s' % (
        len(confronti) - 2, (' (diversi: %s: rifare python3 telefono/costruisci_telefono.py)' % ', '.join(diversi[:5])) if diversi else ''))
    tutti = b''.join(z.read(n) for n in nomi if n.startswith('assets/'))
    ok(b'di.fm' not in tutti.lower() and b'audioaddict' not in tutti.lower(), 'nell\'app nessuna traccia di DI.fm')
    piu_nuovo = max(os.path.getmtime(f) for f in glob.glob(os.path.join(JAVA_SRC, '*.java')))
    ok(os.path.getmtime(APK) >= piu_nuovo, 'l\'app è stata ricostruita dopo l\'ultima modifica del codice Java')

# ------------------------------------------------------------------ 1b. i contenuti online (copia locale di ciò che è stato caricato)
print('1b. i contenuti per gli aggiornamenti sono pronti')
SITO_ONLINE = os.path.join(TELEFONO, 'sito')
CHIAVE_PRIVATA = os.path.expanduser('~/.config/radio-neon/contenuti.pem')
if os.path.exists(APK):
    indirizzo = open(os.path.join(SITO_ONLINE, 'indirizzo.txt')).read().strip()
    ok(z.read('assets/aggiorna.txt').decode().strip() == indirizzo and indirizzo.startswith('https://'), 'l\'app sa dove guardare: ' + indirizzo.split('/')[2])
    cart = os.path.join(SITO_ONLINE, 'public', indirizzo.rstrip('/').split('/')[-1])
    man_f = os.path.join(cart, 'contenuti', 'manifesto.json')
    da_fare = ' (rifare python3 telefono/pubblica_telefono.py)'
    ok(os.path.exists(man_f), 'c\'è il manifesto' + da_fare)
    if os.path.exists(man_f):
        man = json.load(open(man_f))
        v_app = int(z.read('assets/sito/versione.txt').decode())
        ok(man['versione'] == v_app, 'online c\'è la stessa versione dei contenuti dell\'app (%s)%s' % (man['versione'], '' if man['versione'] == v_app else da_fare))
        attesi_f = {n: impronta(open(f, 'rb').read()) for n, f in confronti}
        ok(man['file'] == attesi_f, 'online pagina, visual ed elenco sono quelli del progetto' + ('' if man['file'] == attesi_f else da_fare))
        copie = all(impronta(open(os.path.join(cart, 'contenuti', str(man['versione']), n), 'rb').read()) == h for n, h in man['file'].items())
        ok(copie, 'i file pronti online hanno le impronte del manifesto')
        import re as _re
        codice_app = int(_re.search(r'versionCode (\d+)', open(os.path.join(TELEFONO, 'android', 'app', 'build.gradle')).read()).group(1))
        ok(man['apk'] == codice_app, 'il manifesto annuncia l\'app versione %d' % codice_app)
        import base64 as _b64
        ok(_b64.b64decode(open(os.path.join(cart, 'app.txt')).read()) == open(APK, 'rb').read(), 'online c\'è proprio quest\'app da scaricare' + da_fare)
        with tempfile.TemporaryDirectory() as t2:
            open(os.path.join(t2, 'k.der'), 'wb').write(z.read('assets/chiave.der'))
            open(os.path.join(t2, 's.bin'), 'wb').write(_b64.b64decode(open(os.path.join(cart, 'contenuti', 'manifesto.sig')).read()))
            v = subprocess.run(['/usr/bin/openssl', 'dgst', '-sha256', '-verify', os.path.join(t2, 'k.der'), '-keyform', 'DER',
                                '-signature', os.path.join(t2, 's.bin'), man_f], capture_output=True, text=True)
            ok(v.returncode == 0, 'la firma del manifesto è giusta per la chiave dentro l\'app')
    ok(oct(os.stat(CHIAVE_PRIVATA).st_mode & 0o777) == '0o600' and not any(n.endswith('.pem') for n in nomi),
       'la chiave privata è solo sul Mac (permessi 600), non nell\'app')

# ------------------------------------------------------------------ 2. firma e permessi
print('2. firma e permessi')
bt = sorted(glob.glob(os.path.join(SDK, 'build-tools', '*')))[-1]
r = subprocess.run([os.path.join(bt, 'apksigner'), 'verify', '--print-certs', APK], capture_output=True, text=True,
                   env=dict(os.environ, JAVA_HOME=os.path.dirname(JDK)))
ok(r.returncode == 0 and 'CN=Radio Neon' in r.stdout, 'firmata con la chiave della Radio Neon')
r = subprocess.run([os.path.join(bt, 'aapt2'), 'dump', 'badging', APK], capture_output=True, text=True)
ok("package: name='app.radioneon'" in r.stdout, 'pacchetto app.radioneon')
permessi = sorted(set(l.split("'")[1] for l in r.stdout.splitlines() if l.startswith('uses-permission:')))
attesi = ['android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
          'android.permission.INTERNET', 'android.permission.POST_NOTIFICATIONS', 'android.permission.WAKE_LOCK']
ok(permessi == attesi, 'solo i permessi che servono: ' + ', '.join(p.split('.')[-1] for p in permessi))

# ------------------------------------------------------------------ 3. il servitore con radio finte
print('3. il servitore dell\'app, con radio finte')
METAINT = 1000
TITOLO = 'Artista Finto – Brano Prova'
AUDIO = bytes((i * 7 + 13) % 251 for i in range(60000))   # «audio» riconoscibile, senza 0xFF in fila
ADTS = b''
for _ in range(40):   # blocchi AAC (ADTS) finti: sincronismo + lunghezza 100
    testa = bytes([0xFF, 0xF1, 0x50, 0x80, (100 >> 3) & 0xFF, ((100 & 7) << 5) | 0x1F, 0xFC])
    ADTS += testa + bytes(93)


def con_meta(audio, titolo):
    """Lo stream come lo manda una radio con i titoli: ogni METAINT byte d'audio, un blocco con StreamTitle."""
    m = ("StreamTitle='%s';" % titolo).encode('utf-8')
    m += bytes((16 - len(m) % 16) % 16)
    out = b''
    for i in range(0, len(audio), METAINT):
        out += audio[i:i + METAINT] + bytes([len(m) // 16]) + m
    return out


def radio_finta():
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(('127.0.0.1', 0))
    s.listen(20)

    def servi(c):
        try:
            req = b''
            while b'\r\n\r\n' not in req:
                k = c.recv(4096)
                if not k:
                    return
                req += k
            via = req.split(b' ')[1].decode()
            meta = b'icy-metadata: 1' in req.lower()
            if via == '/icy':   # vecchio Shoutcast: «ICY 200 OK»
                c.sendall(b'ICY 200 OK\r\nicy-name: Finta ICY\r\nicy-br: 128\r\ncontent-type: audio/mpeg\r\n'
                          + (b'icy-metaint: %d\r\n' % METAINT if meta else b'') + b'\r\n'
                          + (con_meta(AUDIO, TITOLO) if meta else AUDIO))
            elif via == '/http':
                c.sendall(b'HTTP/1.1 200 OK\r\nContent-Type: audio/mpeg\r\nicy-name: Finta HTTP\r\n'
                          + (b'icy-metaint: %d\r\n' % METAINT if meta else b'') + b'Connection: close\r\n\r\n'
                          + (con_meta(AUDIO, TITOLO) if meta else AUDIO))
            elif via == '/rimando':
                c.sendall(b'HTTP/1.1 302 Found\r\nLocation: /http\r\nContent-Length: 0\r\n\r\n')
            elif via == '/aac':   # non dice il formato: va capito dai byte
                c.sendall(b'HTTP/1.0 200 OK\r\nContent-Type: application/octet-stream\r\n\r\n' + ADTS)
            elif via == '/pagina':   # risponde, ma non è audio
                c.sendall(b'HTTP/1.0 200 OK\r\nContent-Type: text/html\r\n\r\n<html></html>')
            else:
                c.sendall(b'HTTP/1.0 404 Not Found\r\nContent-Length: 0\r\n\r\n')
        except OSError:
            pass
        finally:
            c.close()

    def giro():
        while True:
            c, _ = s.accept()
            threading.Thread(target=servi, args=(c,), daemon=True).start()

    threading.Thread(target=giro, daemon=True).start()
    return s.getsockname()[1]


def chiedi(url, dati=None, intest=None, tempo=10):
    req = urllib.request.Request(url, data=dati, headers=intest or {})
    try:
        with urllib.request.urlopen(req, timeout=tempo) as r:
            return r.status, dict(r.headers), r.read()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read()


pr = radio_finta()
chiusa = 'http://127.0.0.1:1/niente'   # nessuno ascolta: errore di rete
with tempfile.TemporaryDirectory() as tmp:
    classi = os.path.join(tmp, 'classi')
    r = subprocess.run([os.path.join(JDK, 'javac'), '--release', '8', '-d', classi,
                        *[os.path.join(JAVA_SRC, f) for f in ('Json.java', 'Impostazioni.java', 'Servitore.java')]],
                       capture_output=True, text=True)
    ok(r.returncode == 0, 'il servitore si compila senza Android' + ('' if r.returncode == 0 else ': ' + r.stderr[-500:]))
    if r.returncode == 0:
        sito = os.path.join(tmp, 'sito')
        os.makedirs(os.path.join(sito, 'visual'))
        with open(os.path.join(PROGETTO, 'radio.html'), 'rb') as f:
            pagina = f.read()
        open(os.path.join(sito, 'radio.html'), 'wb').write(pagina)
        open(os.path.join(sito, 'visual', 'motore.js'), 'wb').write(open(os.path.join(PROGETTO, 'visual', 'motore.js'), 'rb').read())
        base = 'http://127.0.0.1:%d' % pr
        elenco = {'predefinita': 'g_icy', 'stazioni': [
            {'id': 'g_icy', 'nome': 'ICY', 'genere': 'psychill', 'url': [base + '/icy']},
            {'id': 'g_http', 'nome': 'HTTP', 'genere': 'psychill', 'url': [chiusa, base + '/http']},
            {'id': 'g_rimando', 'nome': 'Rimando', 'genere': 'psychill', 'url': [base + '/rimando']},
            {'id': 'g_aac', 'nome': 'AAC', 'genere': 'psychill', 'url': [base + '/aac']},
            {'id': 'g_404', 'nome': 'Sparita', 'genere': 'psychill', 'url': [base + '/sparita']},
            {'id': 'g_pagina', 'nome': 'Pagina', 'genere': 'psychill', 'url': [base + '/pagina']},
            {'id': 'g_rete', 'nome': 'Spenta', 'genere': 'psychill', 'url': [chiusa]},
        ]}
        open(os.path.join(sito, 'stazioni.json'), 'w').write(json.dumps(elenco))
        imp = os.path.join(tmp, 'impostazioni.json')
        proc = subprocess.Popen([os.path.join(JDK, 'java'), '-cp', classi, 'app.radioneon.Servitore', sito, imp],
                                stdout=subprocess.PIPE, text=True)
        try:
            porta = int(proc.stdout.readline().split()[1])
            S = 'http://127.0.0.1:%d' % porta
            st, h, b = chiedi(S + '/?telefono=1')
            ok(st == 200 and b == pagina and h.get('Content-Type', '').startswith('text/html'), 'la pagina')
            st, h, b = chiedi(S + '/visual/motore.js')
            ok(st == 200 and 'javascript' in h.get('Content-Type', ''), 'un visual')
            ok(chiedi(S + '/visual/../stazioni.json')[0] == 404 and chiedi(S + '/visual/Motore.js')[0] == 404, 'niente altri file')
            st, _, b = chiedi(S + '/api/stazioni')
            ok(st == 200 and json.loads(b)['predefinita'] == 'g_icy', 'l\'elenco delle radio')
            st, _, b = chiedi(S + '/api/video')
            ok(st == 200 and json.loads(b) == {'video': [], 'cartella': '', 'telefono': True}, 'niente «miei video» sul telefono')
            # impostazioni
            J = {'X-Radio-Neon': '1', 'Content-Type': 'application/json'}
            buone = {'volume': 0.5, 'bilanciamento': -0.2, 'tema': 'acido', 'visual': 'maya', 'preferiti': ['g_icy'],
                     'eq': {'bande': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'preamp': -1.5, 'attivo': True, 'preset': 'Rock'}, 'altro': 'x'}
            st, _, b = chiedi(S + '/api/impostazioni', json.dumps(buone).encode(), J)
            salvate = json.loads(b)
            ok(st == 200 and salvate['volume'] == 0.5 and salvate['eq']['preamp'] == -1.5 and 'altro' not in salvate, 'impostazioni salvate')
            ok(json.loads(chiedi(S + '/api/impostazioni')[2]) == salvate and json.load(open(imp)) == salvate, 'impostazioni rilette dal file')
            for cattiva in ({'volume': 2}, {'volume': True}, {'eq': {'bande': [0] * 9, 'preamp': 0, 'attivo': True}},
                            {'preferiti': ['../x']}, {'tema': 'a b'}, {'videoEffetto': 'boh'}):
                st, _, b = chiedi(S + '/api/impostazioni', json.dumps(cattiva).encode(), J)
                ok(st == 400 and 'errore' in json.loads(b), 'rifiutata: %s' % json.dumps(cattiva))
            ok(chiedi(S + '/api/impostazioni', b'{"volume":0.1}', {'Content-Type': 'application/json'})[0] == 400,
               'senza l\'intestazione della radio non si salva niente')
            ok(chiedi(S + '/api/impostazioni', b'{rotto', J)[0] == 400, 'JSON rotto rifiutato')
            ok(json.load(open(imp))['volume'] == 0.5, 'dopo i rifiuti le impostazioni sono rimaste quelle buone')
            # stream
            st, h, b = chiedi(S + '/stream?stazione=g_icy&t=1')
            ok(st == 200 and h.get('Content-Type') == 'audio/mpeg' and b == AUDIO, '«ICY 200 OK»: audio pulito, senza i titoli dentro')
            o = json.loads(chiedi(S + '/api/ora')[2])
            ok(o['nome'] == 'g:g_icy' and o['titolo'] == TITOLO and o['radio'] == 'Finta ICY' and o['kbps'] == '128',
               'titolo in onda letto dallo stream (anche con lettere accentate): ' + o['titolo'])
            st, h, b = chiedi(S + '/stream?stazione=g_http')
            ok(st == 200 and b == AUDIO, 'primo indirizzo spento: suona il secondo')
            st, h, b = chiedi(S + '/stream?stazione=g_rimando')
            ok(st == 200 and b == AUDIO, 'rimando seguito')
            st, h, b = chiedi(S + '/stream?stazione=g_aac')
            ok(st == 200 and h.get('Content-Type') == 'audio/aac' and b == ADTS, 'formato AAC capito dai byte')
            for stazione, codice in (('g_404', 'canale-assente'), ('g_pagina', 'servizio'), ('g_rete', 'rete')):
                st, _, b = chiedi(S + '/stream?stazione=' + stazione)
                e = json.loads(chiedi(S + '/api/errore')[2])['codice']
                ok(st == 502 and e == codice, 'errore «%s» per la radio %s' % (codice, stazione))
            st, _, b = chiedi(S + '/stream?stazione=g_finta')
            ok(st == 404 and json.loads(b)['errore'] == 'canale-assente', 'una radio fuori elenco è rifiutata')
            st, _, b = chiedi(S + '/stream?u=' + base + '/http')
            ok(st == 404, 'nessun indirizzo libero: solo le radio dell\'elenco')
            ok(chiedi(S + '/api/video/aggiungi', b'{}', J)[0] == 400, 'aggiungere video sul telefono: rifiutato')
        finally:
            proc.kill()

# ------------------------------------------------------------------ 4. l'Aggiornatore sul Mac, con un sito finto
print('4. aggiornamenti senza reinstallare (Aggiornatore.java con un sito finto)')
import base64 as _b64
import functools
import http.server
with tempfile.TemporaryDirectory() as tmp:
    classi = os.path.join(tmp, 'classi')
    r = subprocess.run([os.path.join(JDK, 'javac'), '--release', '8', '-d', classi,
                        *[os.path.join(JAVA_SRC, f) for f in ('Json.java', 'Impostazioni.java', 'Servitore.java', 'Aggiornatore.java')]],
                       capture_output=True, text=True)
    ok(r.returncode == 0, 'l\'aggiornatore si compila senza Android' + ('' if r.returncode == 0 else ': ' + r.stderr[-500:]))
    if r.returncode == 0:
        # chiavi di prova (mai quelle vere)
        for nome in ('buona', 'falsa'):
            subprocess.run(['/usr/bin/openssl', 'genrsa', '-out', os.path.join(tmp, nome + '.pem'), '2048'], check=True, capture_output=True)
        subprocess.run(['/usr/bin/openssl', 'rsa', '-in', os.path.join(tmp, 'buona.pem'), '-pubout', '-outform', 'DER',
                        '-out', os.path.join(tmp, 'buona.der')], check=True, capture_output=True)
        app = os.path.join(tmp, 'app')   # i file «dentro l'app»
        os.makedirs(os.path.join(app, 'visual'))
        open(os.path.join(app, 'radio.html'), 'w').write('<p>pagina dell app</p>')
        open(os.path.join(app, 'stazioni.json'), 'w').write('{"stazioni":[]}')
        open(os.path.join(app, 'versione.txt'), 'w').write('1000')
        web = os.path.join(tmp, 'web')
        os.makedirs(web)

        def pubblica(v, pagina, chiave='buona', manomesso=False, extra=None):
            shutil.rmtree(web)
            os.makedirs(os.path.join(web, str(v), 'visual'))
            file = {'radio.html': pagina.encode(), 'stazioni.json': b'{"stazioni":[]}', 'visual/motore.js': b'//x'}
            if extra:
                file.update(extra)
            man = {'versione': v, 'apk': 7, 'file': {n: impronta(d) for n, d in file.items()}}
            for n, d in file.items():
                if '..' in n or n.startswith('/'):
                    continue
                os.makedirs(os.path.dirname(os.path.join(web, str(v), n)), exist_ok=True)
                open(os.path.join(web, str(v), n), 'wb').write(d + (b' ' if manomesso and n == 'radio.html' else b''))
            mf = os.path.join(web, 'manifesto.json')
            open(mf, 'w').write(json.dumps(man))
            firma = subprocess.run(['/usr/bin/openssl', 'dgst', '-sha256', '-sign', os.path.join(tmp, chiave + '.pem'), mf],
                                   check=True, capture_output=True).stdout
            open(os.path.join(web, 'manifesto.sig'), 'w').write(_b64.b64encode(firma).decode())

        class Zitto(http.server.SimpleHTTPRequestHandler):
            def log_message(self, *a):
                pass
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Zitto, directory=web))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        indirizzo = 'http://127.0.0.1:%d/' % srv.server_address[1]
        dati = os.path.join(tmp, 'dati')
        os.makedirs(dati)

        def prova():
            out = subprocess.run([os.path.join(JDK, 'java'), '-cp', classi, 'app.radioneon.Aggiornatore', app, dati, indirizzo,
                                  os.path.join(tmp, 'buona.der')], capture_output=True, text=True, timeout=60).stdout.strip()
            esito, *resto = out.split('|')
            return esito, dict(x.split('=', 1) for x in resto)
        try:
            pubblica(900, '<p>vecchia</p>')
            e, d = prova()
            ok(e == 'uguale' and d['versione'] == '1000' and d['pagina'] == impronta(b'<p>pagina dell app</p>') and d['apk'] == '7',
               'online una versione più vecchia: resta quella dell\'app (%s)' % e)
            pubblica(2000, '<p>nuova</p>')
            e, d = prova()
            ok(e == 'nuovo' and d['versione'] == '2000' and d['pagina'] == impronta(b'<p>nuova</p>'), 'versione nuova scaricata e usata (%s)' % e)
            e, d = prova()
            ok(e == 'uguale' and d['versione'] == '2000', 'controllo successivo: niente da scaricare')
            for cosa, kw in (('firma falsa', {'chiave': 'falsa'}), ('file manomesso', {'manomesso': True}),
                             ('nome non permesso', {'extra': {'visual/../../x.js': b'x'}}), ('nome non permesso (chiave)', {'extra': {'chiave.der': b'x'}})):
                pubblica(3000, '<p>cattiva</p>', **kw)
                e, d = prova()
                ok(e.startswith('rifiutato') and d['versione'] == '2000' and d['pagina'] == impronta(b'<p>nuova</p>'),
                   '%s: rifiutato, resta la versione buona (%s)' % (cosa, e))
            rimasti = sorted(os.listdir(os.path.join(dati, 'contenuti')))
            ok(rimasti == ['2000', 'attuale.txt'], 'nessun avanzo dei tentativi rifiutati: ' + ', '.join(rimasti))
            pubblica(4000, '<p>ancora nuova</p>')
            e, d = prova()
            ok(e == 'nuovo' and sorted(os.listdir(os.path.join(dati, 'contenuti'))) == ['4000', 'attuale.txt'],
               'un aggiornamento dopo l\'altro: la versione vecchia scaricata viene tolta')
        finally:
            srv.shutdown()

print()
if sbagli:
    print('PROVE FALLITE: %d' % len(sbagli))
    for s in sbagli:
        print('  -', s)
    sys.exit(1)
print('TUTTE LE PROVE SUPERATE')
