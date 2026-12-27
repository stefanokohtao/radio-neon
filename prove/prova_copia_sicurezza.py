#!/usr/bin/env python3
"""Prova la copia di sicurezza su un finto disco (cartella provvisoria, poi buttata): zip completi, riletti, chiavi presenti."""
import os, shutil, subprocess, sys, tempfile, zipfile

QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
errori = []
d = tempfile.mkdtemp(prefix='rn-copia-')
try:
    r = subprocess.run([sys.executable, os.path.join(QUI, 'copia_sicurezza.py'), '--disco', d, '--senza-controllo-disco'],
                       capture_output=True, text=True, timeout=150)
    if r.returncode != 0:
        errori.append('la copia non è riuscita: ' + (r.stdout + r.stderr)[-600:])
    base = os.path.join(d, 'Copie di sicurezza', 'Radio Neon')
    copie = [x for x in os.listdir(base) if 'incompleta' not in x and os.path.isdir(os.path.join(base, x))] if os.path.isdir(base) else []
    if len(copie) != 1:
        errori.append('attesa una copia completa, trovate: %r' % copie)
    else:
        c = os.path.join(base, copie[0])
        for z, dentro in [('Radio Neon.zip', ['Radio Neon/radio.html', 'Radio Neon/main.swift', 'Radio Neon/stazioni/stazioni.json', 'Radio Neon/visual/motore.js']),
                          ('Chiavi del telefono.zip', ['Chiavi del telefono/.config/radio-neon/radio-neon.keystore']),
                          ('Impostazioni.zip', [])]:
            p = os.path.join(c, z)
            if not os.path.isfile(p):
                errori.append('manca ' + z); continue
            with zipfile.ZipFile(p) as f:
                nomi = set(f.namelist())
                if f.testzip() is not None:
                    errori.append(z + ' rovinato')
            for n in dentro:
                if n not in nomi:
                    errori.append('%s non contiene %s' % (z, n))
            if z == 'Radio Neon.zip' and any('.DS_Store' in n or '__pycache__' in n for n in nomi):
                errori.append('nel progetto sono finiti file che si rifanno da soli')
        if not os.path.isfile(os.path.join(c, 'INDICE.txt')) or 'NON COINCIDE' in open(os.path.join(c, 'INDICE.txt'), encoding='utf-8').read():
            errori.append('INDICE.txt mancante o con file che non coincidono')
        if not os.path.isfile(os.path.join(base, 'LEGGIMI.txt')):
            errori.append('manca LEGGIMI.txt')
finally:
    shutil.rmtree(d, ignore_errors=True)

if errori:
    print('ERRORI:'); [print(' -', e) for e in errori]; sys.exit(1)
print('copia di sicurezza: OK')
