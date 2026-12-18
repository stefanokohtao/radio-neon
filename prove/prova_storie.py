#!/usr/bin/env python3
"""Prove automatiche delle storie dei visual e dei colori di Radio Neon. Esce con errore se qualcosa non va.

Stanno in un file a parte da prova_radio.py perché simulare tutte le 33 storie richiede da solo più di un minuto
(due radio di prova insieme, metà delle storie ciascuna).
Cosa controlla (con una cartella dati temporanea, l'app costruita apposta e muta):
 1. ogni scena nuova, simulata dal primo all'ultimo secondo della sua storia (musica immaginaria, tela piccola,
    10 fotogrammi al secondo): nessun errore, tutti i momenti della storia raggiunti, calcolo leggero in ogni atto
    (la mediana dei tempi di disegno dell'atto più pesante);
 2. una scena scelta da sola: saltando alla fine della storia, la scena ricomincia da capo (atto I);
 3. i 12 temi di colori: la finestra dei colori, un tema sconosciuto che torna ai colori di sempre, un tema imposto.
Cosa NON può controllare: se le scene sono belle, e quanto è fluido il disegno vero sullo schermo (quello lo fa
il Mac nella scheda grafica: si misura a mano con --grande, contando i fotogrammi).
"""
import json, os, shutil, sys, tempfile, threading

QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, QUI)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import costruisci  # noqa: E402
from prova_radio import avvia  # noqa: E402

problemi = []
PARTI = 2        # le storie si simulano in due metà, insieme
LIMITE_MS = 10   # mediana dei tempi di un atto, a 320×180: le scene vere stanno sotto 1-2 ms


def controlla(cond, msg):
    print(('  ok   ' if cond else '  NO   ') + msg)
    if not cond:
        problemi.append(msg)


def main():
    tmp = tempfile.mkdtemp(prefix='radioneon-storie-')
    try:
        print('1. costruzione')
        app = costruisci.costruisci(os.path.join(tmp, 'app'))
        controlla(os.path.exists(os.path.join(app, 'Contents', 'MacOS', 'RadioNeon')), 'app compilata')

        print('2. tutte le storie, dal primo all\'ultimo secondo')
        # due radio di prova insieme, metà delle storie ciascuna: così si resta nei tempi del revisore
        esiti = [None] * PARTI
        def meta(k):
            esiti[k], _ = avvia(app, os.path.join(tmp, 'dati-provini-%d' % k), tmp, 'provini-%d' % k,
                                '--scena', 'provini:%d/%d' % (k, PARTI), attesa=120)
        fili = [threading.Thread(target=meta, args=(k,)) for k in range(PARTI)]
        for f in fili:
            f.start()
        for f in fili:
            f.join()
        provini, trame, errori = {}, {}, []
        for e in esiti:
            e = e or {}
            provini.update(e.get('provini') or {})
            trame.update(e.get('trame') or {})
            errori += e.get('errori') if isinstance(e.get('errori'), list) else ['esito mancante: %s' % e.get('errore_lettura')]
        e = {'errori': errori}
        controlla(len(provini) >= 33 and len(provini) == len(trame), 'storie simulate fino in fondo: %d su %d' % (len(provini), len(trame)))
        for id_, p in sorted(provini.items()):
            controlla(p.get('errori') == [] and p.get('momenti', 0) >= 14, 'storia di «%s» senza errori (%s momenti): %s' % (id_, p.get('momenti'), p.get('errori')))
            controlla(p.get('ms', 99) < LIMITE_MS, 'storia di «%s»: calcolo leggero, %s ms a fotogramma nell\'atto più pesante (picco %s)'
                      % (id_, p.get('ms'), p.get('picco')))
        controlla(e.get('errori') == [], 'storie senza errori nella pagina: %s' % e.get('errori'))

        print('3. una scena da sola ricomincia a fine storia')
        if 'cerchio' in trame:
            tot = trame['cerchio'][1]
            e, _ = avvia(app, os.path.join(tmp, 'dati-giro-storia'), tmp, 'ricomincia', '--scena', 'cerchio', '--al', str(tot - 0.5), attesa=9)
            controlla(e.get('scena') == 'cerchio' and e.get('giri') == 1 and e.get('ts', 99) < tot - 2 and e.get('atto') == 0 and e.get('errori') == [],
                      'salto a fine storia e la scena ricomincia (giri %s, secondo %s, atto %s)' % (e.get('giri'), e.get('ts'), e.get('atto')))
        else:
            controlla(False, 'la scena «cerchio» ha una storia')

        print('4. colori dell\'interfaccia')
        # la finestra dei 12 temi, con un tema sconosciuto salvato: si torna ai colori di sempre
        dati = os.path.join(tmp, 'dati-colori'); os.makedirs(dati)
        with open(os.path.join(dati, 'impostazioni.json'), 'w', encoding='utf-8') as f:
            json.dump({'tema': 'nessuno'}, f)
        e, _ = avvia(app, dati, tmp, 'colori', '--scena', 'colori', attesa=5)
        controlla(e.get('colori') is True and e.get('temi') == 12 and e.get('errori') == [], 'finestra dei colori con %s temi' % e.get('temi'))
        controlla(e.get('tema') == 'synthwave', 'tema sconosciuto: si torna ai colori di sempre (%s)' % e.get('tema'))
        e, _ = avvia(app, os.path.join(tmp, 'dati-lava'), tmp, 'tema-lava', '--scena', 'tema:lava', attesa=5)
        controlla(e.get('tema') == 'lava' and e.get('coloreCiano') == 'rgb(255, 100, 20)' and e.get('errori') == [],
                  'tema Lava applicato: %s %s' % (e.get('tema'), e.get('coloreCiano')))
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
