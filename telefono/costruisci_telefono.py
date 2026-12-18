#!/usr/bin/env python3
"""Costruisce l'app Android di Radio Neon: telefono/radio-neon.apk.

Mette dentro l'app la stessa pagina del Mac (radio.html), i visual e l'elenco delle radio gratuite, disegna le icone,
compila con Gradle (le parti di Gradle mancanti arrivano da Google e Maven Central) e firma con la chiave in ~/.config/radio-neon (creata la prima volta).
La chiave va tenuta: con un'altra firma i telefoni rifiutano gli aggiornamenti.

Aggiornamenti senza reinstallare (17/12/2026): nell'app vanno anche l'indirizzo online dei contenuti (aggiorna.txt),
la chiave pubblica che controlla la firma del manifesto (chiave.der: la privata è ~/.config/radio-neon/contenuti.pem, mai nel progetto)
e il numero di versione dei contenuti (sito/versione.txt). Per mettere online i contenuti nuovi: pubblica_telefono.py.
"""
import os
import re
import secrets
import shutil
import subprocess
import sys
import time

QUI = os.path.dirname(os.path.abspath(__file__))
PROGETTO = os.path.dirname(QUI)
ANDROID = os.path.join(QUI, 'android')
RISORSE = os.path.join(ANDROID, 'app', 'src', 'main', 'assets', 'sito')
RES = os.path.join(ANDROID, 'app', 'src', 'main', 'res')
CASA = os.path.expanduser('~')
JAVA = os.path.join(CASA, '.local', 'jdk', 'jdk-17.0.21.1+2', 'Contents', 'Home')
SDK = os.path.join(CASA, 'Library', 'Android', 'sdk')
FIRMA = os.path.join(CASA, '.config', 'radio-neon')
ICONE = os.path.join(CASA, 'Documents', 'I miei programmi')
APK = os.path.join(QUI, 'radio-neon.apk')
ASSETS = os.path.dirname(RISORSE)
INDIRIZZO = os.path.join(QUI, 'sito', 'indirizzo.txt')   # la cartella nascosta online (con «/» in fondo)
CHIAVE_CONTENUTI = os.path.join(FIRMA, 'contenuti.pem')


def copia_sito():
    """La pagina, i visual e l'elenco delle radio: gli stessi file dell'app del Mac."""
    if os.path.isdir(RISORSE):
        shutil.rmtree(RISORSE)
    os.makedirs(os.path.join(RISORSE, 'visual'))
    shutil.copy(os.path.join(PROGETTO, 'radio.html'), RISORSE)
    shutil.copy(os.path.join(PROGETTO, 'stazioni', 'stazioni.json'), RISORSE)
    for f in sorted(os.listdir(os.path.join(PROGETTO, 'visual'))):
        if re.fullmatch(r'[a-z]{1,30}\.js', f):
            shutil.copy(os.path.join(PROGETTO, 'visual', f), os.path.join(RISORSE, 'visual'))
    with open(os.path.join(RISORSE, 'versione.txt'), 'w') as f:
        f.write(str(int(time.time())))   # i contenuti online si scaricano solo se più nuovi di questi


def aggiornamenti():
    """Indirizzo dei contenuti online e chiave pubblica per controllarne la firma (la chiave si crea una volta sola)."""
    if not os.path.exists(CHIAVE_CONTENUTI):
        os.makedirs(FIRMA, mode=0o700, exist_ok=True)
        subprocess.run(['/usr/bin/openssl', 'genrsa', '-out', CHIAVE_CONTENUTI, '3072'], check=True, capture_output=True)
        os.chmod(CHIAVE_CONTENUTI, 0o600)
    subprocess.run(['/usr/bin/openssl', 'rsa', '-in', CHIAVE_CONTENUTI, '-pubout', '-outform', 'DER',
                    '-out', os.path.join(ASSETS, 'chiave.der')], check=True, capture_output=True)
    with open(INDIRIZZO) as f:
        indirizzo = f.read().strip()
    if not re.fullmatch(r'https://[a-z0-9.-]+/[A-Za-z0-9_-]+/', indirizzo):
        sys.exit('indirizzo.txt non valido')
    with open(os.path.join(ASSETS, 'aggiorna.txt'), 'w') as f:
        f.write(indirizzo)


def icone(tmp):
    """Icona dal disegno «radio-neon» di I miei programmi: quella classica e quella «adattiva» (fondo + simbolo)."""
    sys.path.insert(0, ICONE)
    import disegni
    alto, basso, simbolo = disegni.DISEGNI['radio-neon']
    grad = ('<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="%s"/>'
            '<stop offset="1" stop-color="%s"/></linearGradient>' % (alto, basso))
    testa = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>%s</defs>' % grad
    fogli = {
        'classica': disegni.svg('radio-neon'),
        'fondo': testa + '<rect width="1024" height="1024" fill="url(#f)"/></svg>',
        # il simbolo un po' più piccolo, dentro la zona che ogni telefono lascia sempre visibile
        'davanti': testa + '<g transform="translate(512 512) scale(.8) translate(-512 -512)">%s</g></svg>' % simbolo,
    }
    png = {}
    for nome, testo in fogli.items():
        s = os.path.join(tmp, nome + '.svg')
        with open(s, 'w', encoding='utf-8') as f:
            f.write(testo)
        png[nome] = os.path.join(tmp, nome + '.png')
        subprocess.run(['/usr/bin/swift', os.path.join(ICONE, 'icone.swift'), s, png[nome]], check=True, capture_output=True)
    for dens, lato in (('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)):
        cart = os.path.join(RES, 'mipmap-' + dens)
        os.makedirs(cart, exist_ok=True)
        strato = lato * 108 // 48
        for nome, dest, l in (('classica', 'ic_launcher.png', lato), ('fondo', 'ic_fondo.png', strato), ('davanti', 'ic_davanti.png', strato)):
            subprocess.run(['/usr/bin/sips', '-z', str(l), str(l), png[nome], '--out', os.path.join(cart, dest)],
                           check=True, capture_output=True)
    cart = os.path.join(RES, 'mipmap-anydpi-v26')
    os.makedirs(cart, exist_ok=True)
    with open(os.path.join(cart, 'ic_launcher.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '    <background android:drawable="@mipmap/ic_fondo" />\n    <foreground android:drawable="@mipmap/ic_davanti" />\n'
                '</adaptive-icon>\n')


def chiave():
    """La firma dell'app: si crea una volta sola, fuori dal progetto, con una parola segreta a caso."""
    ks = os.path.join(FIRMA, 'radio-neon.keystore')
    if os.path.exists(ks):
        return
    os.makedirs(FIRMA, mode=0o700, exist_ok=True)
    parola = secrets.token_urlsafe(24)
    pf = os.path.join(FIRMA, 'parola.txt')
    with open(os.open(pf, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), 'w') as f:
        f.write(parola)
    subprocess.run([os.path.join(JAVA, 'bin', 'keytool'), '-genkeypair', '-keystore', ks, '-storetype', 'PKCS12',
                    '-alias', 'radioneon', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '10000',
                    '-dname', 'CN=Radio Neon', '-storepass:file', pf, '-keypass:file', pf],
                   check=True, capture_output=True)
    os.chmod(ks, 0o600)


def compila():
    env = dict(os.environ, JAVA_HOME=JAVA, ANDROID_HOME=SDK, ANDROID_SDK_ROOT=SDK)
    with open(os.path.join(ANDROID, 'local.properties'), 'w') as f:
        f.write('sdk.dir=%s\n' % SDK)
    r = subprocess.run(['./gradlew', '-q', 'assembleRelease'], cwd=ANDROID, env=env,
                       capture_output=True, text=True)
    if r.returncode != 0:
        print(r.stdout[-4000:], r.stderr[-6000:])
        sys.exit('compilazione non riuscita')
    fatto = os.path.join(ANDROID, 'app', 'build', 'outputs', 'apk', 'release', 'app-release.apk')
    shutil.copy(fatto, APK)


def main():
    import tempfile
    copia_sito()
    aggiornamenti()
    with tempfile.TemporaryDirectory() as tmp:
        icone(tmp)
    chiave()
    compila()
    print('app pronta:', APK, '(%.1f MB)' % (os.path.getsize(APK) / 1e6))


if __name__ == '__main__':
    main()
