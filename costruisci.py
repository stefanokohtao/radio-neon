#!/usr/bin/env python3
"""Costruisce Radio Neon e la installa in ~/Applications/Radio Neon.app.
Uso: python3 costruisci.py              costruisce e installa (se la radio è accesa la richiude)
     python3 costruisci.py --solo <dir> costruisce soltanto, dentro <dir> (per le prove), senza installare
     python3 costruisci.py --accensione si|no   la barretta parte (o non parte più) da sola all'accensione del Mac
Solo libreria standard (Python 3.9 di sistema) più il compilatore Swift già presente sul Mac."""
import os, plistlib, shutil, subprocess, sys, tempfile, time

QUI = os.path.dirname(os.path.abspath(__file__))
CASA = os.path.expanduser('~')
NOME = 'Radio Neon'
APP = os.path.join(CASA, 'Applications', NOME + '.app')
ETICHETTA = 'local.radioneon'
AGGANCIO = os.path.join(CASA, 'Library', 'LaunchAgents', ETICHETTA + '.avvio.plist')   # partenza all'accensione del Mac
ICONE = os.path.join(CASA, 'Documents', 'I miei programmi')   # disegni.py e icone.swift: lo stile delle icone di tutte le app


def icona(tmp):
    """L'icona viene dal disegno «radio-neon» di I miei programmi. Senza, l'app funziona lo stesso."""
    try:
        sys.path.insert(0, ICONE)
        import disegni
        svg = os.path.join(tmp, 'r.svg')
        with open(svg, 'w', encoding='utf-8') as f:
            f.write(disegni.svg('radio-neon'))
        png = os.path.join(tmp, 'r.png')
        subprocess.run(['/usr/bin/swift', os.path.join(ICONE, 'icone.swift'), svg, png], check=True, capture_output=True)
        serie = os.path.join(tmp, 'r.iconset')
        os.makedirs(serie)
        for lato in (16, 32, 128, 256, 512):
            for scala in (1, 2):
                subprocess.run(['/usr/bin/sips', '-z', str(lato * scala), str(lato * scala), png, '--out',
                                os.path.join(serie, 'icon_%dx%d%s.png' % (lato, lato, '@2x' if scala == 2 else ''))],
                               check=True, capture_output=True)
        dest = os.path.join(tmp, 'RadioNeon.icns')
        subprocess.run(['/usr/bin/iconutil', '-c', 'icns', serie, '-o', dest], check=True)
        return dest
    except Exception as e:
        print('icona non creata:', e)
        return None


def costruisci(dove, stazioni=True):
    """Crea l'app dentro la cartella `dove` e restituisce il percorso dell'app.
    stazioni=False solo per verifica.py, che le passa da fuori con --stazioni (l'elenco non c'è ancora)."""
    app = os.path.join(dove, NOME + '.app')
    risorse = os.path.join(app, 'Contents', 'Resources')
    os.makedirs(os.path.join(app, 'Contents', 'MacOS'))
    os.makedirs(risorse)
    subprocess.run(['/usr/bin/swiftc', '-O', os.path.join(QUI, 'main.swift'), os.path.join(QUI, 'reticolo.swift'), '-o', os.path.join(app, 'Contents', 'MacOS', 'RadioNeon'),
                    '-framework', 'Cocoa', '-framework', 'WebKit', '-framework', 'Network'], check=True)
    shutil.copy(os.path.join(QUI, 'radio.html'), os.path.join(risorse, 'radio.html'))
    shutil.copy(os.path.join(QUI, 'pannello.html'), os.path.join(risorse, 'pannello.html'))   # il pannello sulla scrivania
    # i visual (motore e scene), serviti alla pagina come /visual/<nome>.js
    os.makedirs(os.path.join(risorse, 'visual'))
    for f in sorted(os.listdir(os.path.join(QUI, 'visual'))):
        if f.endswith('.js'):
            shutil.copy(os.path.join(QUI, 'visual', f), os.path.join(risorse, 'visual', f))
    # le radio gratuite verificate (le prepara stazioni/verifica.py)
    if stazioni:
        shutil.copy(os.path.join(QUI, 'stazioni', 'stazioni.json'), os.path.join(risorse, 'stazioni.json'))
    info = {
        'CFBundleName': NOME, 'CFBundleDisplayName': NOME, 'CFBundleIdentifier': ETICHETTA, 'CFBundleExecutable': 'RadioNeon',
        'CFBundlePackageType': 'APPL', 'CFBundleVersion': '1.0', 'CFBundleShortVersionString': '1.0',
        'LSMinimumSystemVersion': '13.0', 'NSHighResolutionCapable': True, 'LSApplicationCategoryType': 'public.app-category.music',
        'NSHumanReadableCopyright': 'Radio Neon · radio gratuite di internet',
        # molte radio gratuite usano server in http: senza questo il Mac non li lascerebbe aprire.
        # Solo NSAllowsArbitraryLoads: se c'è anche NSAllowsLocalNetworking il Mac ignora il primo (provato il 13/12/2026).
        'NSAppTransportSecurity': {'NSAllowsArbitraryLoads': True},
    }
    with tempfile.TemporaryDirectory() as tmp:
        figura = icona(tmp)
        if figura:
            shutil.copy(figura, os.path.join(risorse, 'RadioNeon.icns'))
            info['CFBundleIconFile'] = 'RadioNeon'
    with open(os.path.join(app, 'Contents', 'Info.plist'), 'wb') as f:
        plistlib.dump(info, f)
    subprocess.run(['/usr/bin/codesign', '--force', '-s', '-', app], check=True, capture_output=True)
    return app


def installa():
    with tempfile.TemporaryDirectory() as tmp:
        nuova = costruisci(tmp)
        accesa = subprocess.run(['/usr/bin/pgrep', '-x', 'RadioNeon'], capture_output=True).returncode == 0
        # l'aggancio la farebbe ripartire subito (KeepAlive) mentre l'app viene sostituita: lo si stacca e poi si riattacca
        dominio = 'gui/%d' % os.getuid()
        aggancio_caricato = os.path.exists(AGGANCIO) and subprocess.run(['/bin/launchctl', 'print', dominio + '/' + ETICHETTA + '.avvio'],
                                                                         capture_output=True).returncode == 0
        if aggancio_caricato:
            subprocess.run(['/bin/launchctl', 'bootout', dominio + '/' + ETICHETTA + '.avvio'], capture_output=True)
            time.sleep(0.8)
        if accesa:
            subprocess.run(['/usr/bin/pkill', '-x', 'RadioNeon'], capture_output=True)
            time.sleep(0.8)
        os.makedirs(os.path.dirname(APP), exist_ok=True)
        if os.path.exists(APP):
            shutil.rmtree(APP)
        shutil.copytree(nuova, APP, symlinks=True)
    # il Mac deve sapere che l'icona è cambiata
    subprocess.run(['/usr/bin/touch', APP])
    subprocess.run(['/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister', '-f', APP],
                   capture_output=True)
    print('installata:', APP)
    # la radio era accesa o l'aggancio c'era: riparte come all'accensione (solo la barretta, senza musica)
    if os.path.exists(AGGANCIO) and (accesa or aggancio_caricato):
        with open(AGGANCIO, 'wb') as f:   # l'aggancio di oggi (KeepAlive compreso), anche se quello salvato era più vecchio
            plistlib.dump(aggancio(), f)
        subprocess.run(['/bin/launchctl', 'bootstrap', 'gui/%d' % os.getuid(), AGGANCIO], capture_output=True)


def aggancio(app=APP):
    """Cosa dice al Mac l'aggancio dell'accensione: apri Radio Neon con --avvio (solo la barretta, senza musica).
    Dal 27/12/2026 (richiesta dell'utente: la barretta «sempre disponibile») se l'app si chiude per un guasto o viene fermata a forza
    riparte da sola dopo 10 secondi; un'uscita normale (spegnimento del Mac, una seconda copia che lascia il posto) non la fa ripartire."""
    return {
        'Label': ETICHETTA + '.avvio',
        'ProgramArguments': [os.path.join(app, 'Contents', 'MacOS', 'RadioNeon'), '--avvio'],
        'RunAtLoad': True,
        'KeepAlive': {'SuccessfulExit': False},
        'ThrottleInterval': 10,
        'LimitLoadToSessionType': 'Aqua',
        'ProcessType': 'Interactive',
    }


def accensione(si):
    """Mette o toglie la partenza all'accensione del Mac (chiesta dall'utente il 16/12/2026).
    Togliendola non si spegne la radio accesa: semplicemente alla prossima accensione non parte più."""
    if not si:
        if os.path.exists(AGGANCIO):
            os.remove(AGGANCIO)
        print('accensione: tolta')
        return
    os.makedirs(os.path.dirname(AGGANCIO), exist_ok=True)
    with open(AGGANCIO, 'wb') as f:
        plistlib.dump(aggancio(), f)
    # se la radio è spenta la si fa partire subito così, come all'accensione; se è accesa non la si tocca
    if subprocess.run(['/usr/bin/pgrep', '-x', 'RadioNeon'], capture_output=True).returncode != 0:
        dominio = 'gui/%d' % os.getuid()
        r = subprocess.run(['/bin/launchctl', 'bootstrap', dominio, AGGANCIO], capture_output=True)
        if r.returncode != 0:   # già caricato in questa sessione: basta farlo ripartire
            subprocess.run(['/bin/launchctl', 'kickstart', dominio + '/' + ETICHETTA + '.avvio'], capture_output=True)
    print('accensione: messa (%s)' % AGGANCIO)


if __name__ == '__main__':
    if '--accensione' in sys.argv:
        accensione(sys.argv[sys.argv.index('--accensione') + 1] == 'si')
    elif '--solo' in sys.argv:
        dove = sys.argv[sys.argv.index('--solo') + 1]
        os.makedirs(dove, exist_ok=True)
        print(costruisci(dove))
    else:
        installa()
