#!/usr/bin/env python3
"""Mette online l'app del telefono e i suoi contenuti, così il telefono si aggiorna da solo (17/12/2026, richiesta dell'utente).

Prima: python3 telefono/costruisci_telefono.py (prepara i contenuti con il loro numero di versione e l'app).
Poi questo script prepara telefono/sito/public e lo carica sul sito Firebase nascosto (progetto Firebase in sito/progetto.txt, sito in sito/firebase.json):
  <cartella nascosta>/index.html            la pagina per scaricare l'app (modello: pagina_scarica.html)
  <cartella nascosta>/app.txt               l'app scritta in testo (Firebase gratuito non accetta i file .apk)
  <cartella nascosta>/contenuti/manifesto.json + manifesto.sig   versione, versionCode dell'app, impronte dei file; firma RSA
  <cartella nascosta>/contenuti/<versione>/...                    radio.html, stazioni.json, visual/*.js
L'app controlla la firma con la chiave pubblica che ha dentro: la chiave privata (~/.config/radio-neon/contenuti.pem) resta sul Mac.
--prepara-solo: prepara la cartella senza caricarla (prove).
"""
import base64
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

QUI = os.path.dirname(os.path.abspath(__file__))
SITO = os.path.join(QUI, 'sito')
PUBBLICA = os.path.join(SITO, 'public')
ASSETS = os.path.join(QUI, 'android', 'app', 'src', 'main', 'assets')
APK = os.path.join(QUI, 'radio-neon.apk')
CHIAVE = os.path.expanduser('~/.config/radio-neon/contenuti.pem')
NODE = os.path.expanduser('~/.local/node/bin')


def leggi(p, modo='r'):
    with open(p, modo) as f:
        return f.read()


def prepara():
    indirizzo = leggi(os.path.join(SITO, 'indirizzo.txt')).strip()
    if leggi(os.path.join(ASSETS, 'aggiorna.txt')).strip() != indirizzo:
        sys.exit("l'app ha un altro indirizzo: rifare costruisci_telefono.py")
    codice = re.fullmatch(r'https://[a-z0-9.-]+/([A-Za-z0-9_-]+)/', indirizzo).group(1)
    sito = os.path.join(ASSETS, 'sito')
    if os.path.getmtime(APK) < os.path.getmtime(os.path.join(sito, 'versione.txt')):
        sys.exit("l'app è più vecchia dei contenuti: rifare costruisci_telefono.py")
    versione = int(leggi(os.path.join(sito, 'versione.txt')).strip())
    apk = int(re.search(r'versionCode (\d+)', leggi(os.path.join(QUI, 'android', 'app', 'build.gradle'))).group(1))

    if os.path.isdir(PUBBLICA):
        shutil.rmtree(PUBBLICA)
    cart = os.path.join(PUBBLICA, codice)
    cont = os.path.join(cart, 'contenuti')
    os.makedirs(os.path.join(cont, str(versione), 'visual'))
    with open(os.path.join(PUBBLICA, 'index.html'), 'w') as f:
        f.write('<!DOCTYPE html><title>.</title>')
    shutil.copy(os.path.join(QUI, 'pagina_scarica.html'), os.path.join(cart, 'index.html'))
    with open(os.path.join(cart, 'app.txt'), 'w') as f:
        f.write(base64.b64encode(leggi(APK, 'rb')).decode())

    file = {}
    nomi = ['radio.html', 'stazioni.json'] + ['visual/' + n for n in sorted(os.listdir(os.path.join(sito, 'visual')))]
    for n in nomi:
        d = leggi(os.path.join(sito, n), 'rb')
        file[n] = hashlib.sha256(d).hexdigest()
        with open(os.path.join(cont, str(versione), n), 'wb') as f:
            f.write(d)
    man = os.path.join(cont, 'manifesto.json')
    with open(man, 'w') as f:
        json.dump({'versione': versione, 'apk': apk, 'file': file}, f, sort_keys=True, separators=(',', ':'))
    firma = subprocess.run(['/usr/bin/openssl', 'dgst', '-sha256', '-sign', CHIAVE, man], check=True, capture_output=True).stdout
    with open(os.path.join(cont, 'manifesto.sig'), 'w') as f:
        f.write(base64.b64encode(firma).decode())
    return indirizzo, versione, apk, len(file)


def carica(indirizzo, versione):
    env = dict(os.environ, PATH=NODE + ':' + os.environ.get('PATH', ''))
    r = subprocess.run(['firebase', 'deploy', '--only', 'hosting', '--project', leggi(os.path.join(SITO, 'progetto.txt')).strip()], cwd=SITO, env=env,
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout[-2000:], r.stderr[-2000:])
        sys.exit('caricamento non riuscito')
    import time
    import urllib.request
    for prova in range(12):   # il sito ci mette qualche secondo a mostrare la versione nuova
        with urllib.request.urlopen(indirizzo + 'contenuti/manifesto.json?p=%d' % prova, timeout=30) as risp:
            online = json.loads(risp.read())
        if online.get('versione') == versione:
            break
        time.sleep(5)
    if online.get('versione') != versione:
        sys.exit('online c\'è ancora la versione %s' % online.get('versione'))


def main():
    indirizzo, versione, apk, n = prepara()
    if '--prepara-solo' not in sys.argv:
        carica(indirizzo, versione)
        print('online: contenuti versione %d (%d file), app versione %d' % (versione, n, apk))
    else:
        print('preparato: contenuti versione %d (%d file), app versione %d' % (versione, n, apk))


if __name__ == '__main__':
    main()
