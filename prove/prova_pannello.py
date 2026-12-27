#!/usr/bin/env python3
"""Prove automatiche del pannello di Radio Neon sulla scrivania (la barretta a tendina). Esce con errore se qualcosa non va.

Usa l'app costruita apposta, una cartella dati temporanea e il finto server radio di prova_radio.py; tutto muto.
I tocchi sono simulati (--mosse): partono dalla pagina vera del pannello e fanno tutta la strada pannello → app → radio;
due sono veri eventi del mouse mandati alla finestra (doppio clic sull'intestazione, clic sulla puntina).
Cosa controlla:
 1. chiuso: barretta 236×44 appoggiata sulla scrivania (sotto le finestre), con il nome della radio, senza errori;
 2. aperto con la musica: 340×560, lo spettro arriva dalla radio vera, la puntina lo porta davanti alle finestre, il volume
    e la stella cambiano la radio, i colori sono quelli del tema scelto, i comandi sbagliati o sconosciuti non passano,
    il vecchio comando «spegni» non fa più niente (non c'è più il tasto), e verso la radio resta un solo collegamento;
 3. finestra grande chiusa: la radio continua a suonare, e dal pannello si ferma, si riaccende e si cambia radio;
 4. nel pannello ci sono solo le radio gratuite (niente DI.fm, niente scheda a pagamento); dal pannello si riapre la radio
    grande; «Esci» (⌘Q) ferma la musica e chiude la radio grande, ma la barretta resta;
 5. partenza all'accensione del Mac (--avvio): solo la barretta, finestra grande chiusa, niente musica e nessun collegamento
    verso le radio; poi dal pannello la musica parte e la radio grande si apre. E cosa c'è scritto nell'aggancio dell'accensione.
Cosa NON può controllare: l'accensione vera del Mac (si prova solo il modo in cui la radio parte), il mouse vero mosso a mano, il trascinamento, il primo clic mentre si lavora in un'altra app, e come il pannello sta tra le finestre vere
(primo o secondo piano si controllano dal livello della finestra, non a occhio).
"""
import json, os, shutil, sys, tempfile

QUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, QUI)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import costruisci  # noqa: E402
from prova_radio import avvia, crea_audio, server_radio  # noqa: E402

problemi = []


def controlla(cond, msg):
    print(('  ok   ' if cond else '  NO   ') + msg)
    if not cond:
        problemi.append(msg)


def puliti(e, p, cosa):
    controlla(e.get('errori') == [] and p.get('errori') == [] and p.get('erroriMosse') == [],
              '%s: nessun errore (radio %s, pannello %s, tocchi %s)' % (cosa, e.get('errori'), p.get('errori'), p.get('erroriMosse')))


def main():
    tmp = tempfile.mkdtemp(prefix='radioneon-pannello-')
    try:
        print('1. costruzione')
        app = costruisci.costruisci(os.path.join(tmp, 'app'))
        controlla(os.path.exists(os.path.join(app, 'Contents', 'Resources', 'pannello.html')), 'pagina del pannello dentro l\'app')
        cartella_audio = os.path.join(tmp, 'audio'); os.makedirs(cartella_audio)
        crea_audio(cartella_audio)
        srv = server_radio(cartella_audio)
        finta = 'http://127.0.0.1:%d/dal-vivo.aac' % srv.server_address[1]

        print('2. chiuso: la barretta sulla scrivania')
        foto = os.path.join(tmp, 'barretta.png')
        e, _ = avvia(app, os.path.join(tmp, 'dati-chiuso'), tmp, 'chiuso', '--scena', 'fermo', '--pannello', 'chiuso', '--foto-pannello', foto, attesa=6)
        p = e.get('pannello') or {}
        controlla(p.get('pronta') is True and p.get('inVista') is True, 'il pannello c\'è ed è in vista')
        controlla(p.get('chiusa') is True and (p.get('largo'), p.get('alto')) == (236, 44), 'chiuso è una barretta %s×%s' % (p.get('largo'), p.get('alto')))
        controlla(p.get('sottoLeFinestre') is True and p.get('davanti') is False, 'di base sta sulla scrivania, sotto le finestre')
        controlla(bool(p.get('nomeBar')) and p.get('nomeBar') == e.get('nomeAttivo'), 'la barretta mostra la radio scelta: %s' % p.get('nomeBar'))
        controlla(p.get('stato') == '■ STOP' and p.get('suona') is False, 'radio ferma: %s' % p.get('stato'))
        controlla(p.get('righe', 0) >= 40 and len(p.get('filtri') or []) >= 5, 'elenco arrivato: %s radio, %s generi' % (p.get('righe'), len(p.get('filtri') or [])))
        controlla(os.path.exists(foto) and os.path.getsize(foto) > 5000, 'foto della barretta')
        puliti(e, p, 'chiuso')

        print('3. aperto, con la musica: comandi, puntina, colori')
        dati = os.path.join(tmp, 'dati-aperto'); os.makedirs(dati)
        with open(os.path.join(dati, 'impostazioni.json'), 'w', encoding='utf-8') as f:
            json.dump({'tema': 'lava'}, f)
        # i primi due sono veri eventi del mouse nella finestra: doppio clic sull'intestazione (apre) e un clic sulla puntina
        mosse = ['doppio:90,22', 'tocco:255,22', 'volume:35', 'manda:{"fai":"volume","v":900}', 'manda:{"fai":"eval","v":"errori.push(1)"}',
                 'clic:stella', 'manda:{"fai":"spegni"}', 'filtro:2']
        foto = os.path.join(tmp, 'pannello-aperto.png')   # («aperto.png» è la foto della finestra grande)
        e, _ = avvia(app, dati, tmp, 'aperto', '--prova-audio', finta, '--scena', 'senza-velo', '--pannello', 'chiuso',
                     '--foto-pannello', foto, '--mosse', ';'.join(mosse), attesa=15)
        p = e.get('pannello') or {}
        risposte = p.get('risposte') or []
        controlla(p.get('chiusa') is False and (p.get('largo'), p.get('alto')) == (340, 560), 'doppio clic sull\'intestazione: la tendina si apre (%s×%s, pagina %s)' % (p.get('largo'), p.get('alto'), 'chiusa' if p.get('chiusa') else 'aperta'))
        controlla(p.get('fisso') is True and p.get('davanti') is True, 'un clic del mouse sulla puntina lo porta in primo piano, davanti alle finestre')
        controlla(e.get('suona') is True and p.get('stato') == '▶ IN ONDA' and p.get('suona') is True, 'il pannello vede la radio in onda: %s' % p.get('stato'))
        controlla(p.get('bande', 0) > 0.05, 'lo spettro arriva dalla radio vera (picco %s)' % p.get('bande'))
        controlla(e.get('volume') == 35 and p.get('volume') == 35, 'il volume del pannello cambia quello della radio: %s' % e.get('volume'))
        controlla('volume=ok' in risposte and 'volume=no' in risposte, 'un volume fuori scala è rifiutato: %s' % risposte)
        controlla(not any(r.startswith('eval') for r in risposte), 'un comando sconosciuto non arriva alla radio')
        controlla(e.get('attivo') not in (e.get('preferiti') or [None]) and p.get('stella') == '☆', 'la stella toglie la radio dai preferiti')
        controlla(p.get('spento') is False and p.get('pulsanti') == 4, 'non c\'è più il tasto «spegni» e il vecchio comando non spegne (%s tasti)' % p.get('pulsanti'))
        filtri = p.get('filtri') or []
        controlla(len(filtri) > 2 and p.get('filtro') == filtri[2] and 0 < p.get('righe', 0) < 60, 'scelto il genere «%s»: %s radio' % (p.get('filtro'), p.get('righe')))
        controlla(p.get('ciano') == '255 100 20' and e.get('tema') == 'lava', 'il pannello segue i colori della radio (Lava: %s)' % p.get('ciano'))
        controlla(e.get('collegamenti') == 1, 'un solo collegamento verso la radio (%s)' % e.get('collegamenti'))
        controlla(os.path.exists(foto) and os.path.getsize(foto) > 50000, 'foto del pannello aperto')
        puliti(e, p, 'aperto')

        print('4. finestra grande chiusa: la radio continua e si comanda dal pannello')
        # il cambio di radio arriva presto, così alla nuova radio restano parecchi secondi per suonare anche con il Mac carico
        mosse = ['nascondi', 'pausa', 'clic:suona', 'pausa', 'clic:suona', 'riga:3']
        e, _ = avvia(app, os.path.join(tmp, 'dati-solo'), tmp, 'solo', '--prova-audio', finta, '--scena', 'senza-velo', '--pannello', 'aperto',
                     '--mosse', ';'.join(mosse), attesa=19)
        p = e.get('pannello') or {}
        risposte = p.get('risposte') or []
        controlla(bool(p) and p.get('inVista') is True, 'chiusa la finestra grande, l\'app resta accesa con il pannello')
        controlla(p.get('grande') is False and e.get('visibile') == 'hidden', 'la finestra grande è chiusa davvero (%s)' % e.get('visibile'))
        controlla(risposte.count('alterna=ok') == 2 and 'canale=ok' in risposte, 'ferma, riaccendi e cambia radio dal pannello: %s' % risposte)
        controlla(e.get('suona') is True and e.get('spia') == 'IN ONDA', 'la radio suona con la finestra chiusa (%s)' % e.get('spia'))
        controlla((e.get('audio') or {}).get('t', 0) > 1.5, 'l\'audio va avanti: %.1f secondi' % (e.get('audio') or {}).get('t', 0))
        controlla(p.get('bande', 0) > 0.05, 'lo spettro arriva ancora (picco %s)' % p.get('bande'))
        controlla(bool(p.get('attiva')) and p.get('attiva') == e.get('attivo') and p.get('nome', '').lower() == (e.get('nomeAttivo') or '-').lower(),
                  'radio cambiata dal pannello: %s' % e.get('nomeAttivo'))
        controlla(e.get('collegamenti', 9) <= 3, 'pochi collegamenti verso la radio (%s per tre accensioni)' % e.get('collegamenti'))
        puliti(e, p, 'finestra chiusa')

        print('5. solo radio gratuite, radio grande dal pannello, «Esci» lascia la barretta')
        mosse = ['nascondi', 'pausa', 'manda:{"fai":"fonte","v":"di"}', 'clic:grande', 'pausa', 'clic:suona', 'pausa', 'pausa', 'esci']
        e, _ = avvia(app, os.path.join(tmp, 'dati-spegni'), tmp, 'spegni', '--prova-audio', finta, '--scena', 'fermo', '--pannello', 'aperto', '--mosse', ';'.join(mosse), attesa=16)
        p = e.get('pannello') or {}
        risposte = p.get('risposte') or []
        controlla(p.get('righe') == e.get('gratis') == e.get('canali') and p.get('righe', 0) >= 40, 'nel pannello ci sono solo le radio gratuite (%s)' % p.get('righe'))
        controlla(p.get('scheda') is False and p.get('nota') is False, 'niente scheda DI.fm e niente avvisi di abbonamento nel pannello')
        controlla(risposte == ['alterna=ok'], 'il vecchio comando che passava a DI.fm non arriva più alla radio, la musica parte: %s' % risposte)
        controlla(p.get('grande') is False and e.get('suona') is False, '«Esci» chiude la radio grande e ferma la musica (suona: %s)' % e.get('suona'))
        controlla(p.get('inVista') is True and p.get('spento') is False, '«Esci» lascia la barretta sulla scrivania')
        puliti(e, p, 'uscita')

        print('6. partenza all\'accensione del Mac: solo la barretta, in silenzio')
        e, _ = avvia(app, os.path.join(tmp, 'dati-avvio'), tmp, 'avvio', '--avvio', '--prova-audio', finta, '--pannello', 'chiuso', attesa=7)
        p = e.get('pannello') or {}
        controlla(p.get('pronta') is True and p.get('inVista') is True and p.get('chiusa') is True, 'c\'è la barretta, chiusa')
        controlla(p.get('grande') is False and p.get('nelDock') is False, 'la finestra grande resta chiusa e non c\'è l\'icona nel Dock')
        controlla(e.get('suona') is False and p.get('stato') == '■ STOP', 'niente musica: %s' % p.get('stato'))
        controlla(e.get('collegamenti') == 0, 'nessun collegamento verso le radio (%s)' % e.get('collegamenti'))
        controlla(bool(p.get('nomeBar')) and p.get('righe', 0) >= 40, 'la barretta sa già quale radio è pronta: %s' % p.get('nomeBar'))
        puliti(e, p, 'accensione')
        e, _ = avvia(app, os.path.join(tmp, 'dati-avvio2'), tmp, 'avvio2', '--avvio', '--prova-audio', finta, '--pannello', 'chiuso',
                     '--mosse', 'clic:suonaBar;pausa;pausa;clic:tendina;clic:grande', attesa=13)
        p = e.get('pannello') or {}
        controlla(e.get('suona') is True and p.get('stato') == '▶ IN ONDA' and (e.get('audio') or {}).get('t', 0) > 1,
                  'dalla barretta la musica parte (%s, %.1f s)' % (p.get('stato'), (e.get('audio') or {}).get('t', 0)))
        controlla(p.get('grande') is True and p.get('nelDock') is True, 'dal pannello si apre la radio grande, con la sua icona nel Dock')
        puliti(e, p, 'dopo l\'accensione')
        a = costruisci.aggancio('/x/Radio Neon.app')
        controlla(a.get('ProgramArguments') == ['/x/Radio Neon.app/Contents/MacOS/RadioNeon', '--avvio'] and a.get('RunAtLoad') is True
                  and a.get('KeepAlive') == {'SuccessfulExit': False} and a.get('Label') == 'local.radioneon.avvio',
                  'aggancio dell\'accensione: parte con --avvio e, se si chiude per un guasto, riparte da solo')
        controlla(costruisci.AGGANCIO.endswith('/Library/LaunchAgents/local.radioneon.avvio.plist'), 'l\'aggancio sta tra quelli dell\'utente')

        srv.shutdown()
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
