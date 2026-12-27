#!/usr/bin/env python3
"""Copia di sicurezza di Radio Neon su un disco esterno (chiesta da Stefano il 27/12/2026, «così come fatto con gli atlanti»).

  python3 copia_sicurezza.py                    copia sul disco LaCie
  python3 copia_sicurezza.py --disco /Volumes/Altro

Crea «Copie di sicurezza/Radio Neon/<data>/» con:
  Radio Neon.zip           il progetto intero (pagina, app del Mac, visual, radio, prove, app del telefono)
  Impostazioni.zip         preferiti e tema della radio, i video aggiunti, l'avvio all'accensione, le memorie di Claude
  Chiavi del telefono.zip  la firma dell'app Android e la chiave degli aggiornamenti: SENZA, il telefono non accetta più aggiornamenti
  INDICE.txt               che cosa c'è, con le impronte di controllo
Usa lo stesso metodo degli atlanti (`~/Documents/Metodo Atlanti/strumenti/copia_sicurezza.py`): ogni copia sta da sola, non
cancella le precedenti, e prende il nome definitivo solo dopo che ogni file è stato riletto dal disco e confrontato."""
import argparse, datetime, importlib.util, os, re, shutil, sys, tempfile

CASA = os.path.expanduser('~'); DOC = os.path.join(CASA, 'Documents')
spec = importlib.util.spec_from_file_location('metodo_copia', os.path.join(DOC, 'Metodo Atlanti', 'strumenti', 'copia_sicurezza.py'))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)

LEGGIMI = """COPIE DI SICUREZZA DI RADIO NEON

Ogni cartella con una data è una copia completa e indipendente: basta la più recente.
Una cartella con scritto «(incompleta)» è una copia interrotta: non usarla.

  Radio Neon.zip           il progetto intero
  Impostazioni.zip         preferiti, tema, video aggiunti, avvio all'accensione, memorie di Claude
  Chiavi del telefono.zip  la firma dell'app Android: tienila al sicuro, senza non si può più aggiornare l'app sul telefono
  INDICE.txt               che cosa c'è e le impronte di controllo

Per aggiornare: collega il disco e di' a Claude «aggiorna la copia di sicurezza di Radio Neon».
Per recuperare: collega il disco e di' a Claude «recupera Radio Neon dalla copia di sicurezza».

Per Claude: gli zip si aprono con «ditto -x -k» (mai sopra una cartella che esiste già); il progetto va in ~/Documents,
Impostazioni e Chiavi si rimettono a mano al loro posto (i percorsi dentro lo zip partono dalla cartella di casa,
le chiavi vanno in ~/.config/radio-neon con permessi 600). Poi `python3 costruisci.py` e le prove.
"""


def prepara(t):
    """Raccoglie impostazioni e chiavi in due cartelle provvisorie, con i percorsi a partire dalla casa."""
    def metti(radice, p):
        if os.path.isdir(p):
            for d, _, ff in os.walk(p):
                for f in ff:
                    metti(radice, os.path.join(d, f))
        elif os.path.isfile(p) and os.path.basename(p) != '.DS_Store':
            q = os.path.join(t, radice, os.path.relpath(p, CASA)); os.makedirs(os.path.dirname(q), exist_ok=True); shutil.copy2(p, q)
    for p in [CASA + '/Library/Application Support/Radio Neon', CASA + '/Movies/Radio Neon', CASA + '/Library/LaunchAgents/local.radioneon.avvio.plist',
              CASA + '/.claude/projects/' + os.path.join(DOC, 'Radio Neon').replace('/', '-').replace(' ', '-') + '/memory']:
        metti('Impostazioni', p)
    metti('Chiavi del telefono', CASA + '/.config/radio-neon')
    for r in ('Impostazioni', 'Chiavi del telefono'):
        os.makedirs(os.path.join(t, r), exist_ok=True)


def copia(disco, controllo_disco=True):
    if controllo_disco and not os.path.ismount(disco):
        print('disco non collegato: ' + disco); return None
    radice = os.path.join(disco, 'Copie di sicurezza', 'Radio Neon'); os.makedirs(radice, exist_ok=True)
    oggi = datetime.date.today().isoformat(); nome = oggi
    numeri = [int(m.group(1) or 1) for m in (re.match(re.escape(oggi) + r'(?: \((\d+)\))?(?: \(incompleta\))?$', x) for x in os.listdir(radice)) if m]
    if numeri:
        nome = '%s (%d)' % (oggi, max(numeri) + 1)
    provv = os.path.join(radice, nome + ' (incompleta)'); os.makedirs(provv)
    with tempfile.TemporaryDirectory() as t:
        prepara(t)
        esiti = [M.comprimi(DOC, 'Radio Neon', os.path.join(provv, 'Radio Neon.zip'))]
        # le chiavi: comprimi() salta i .pem (regola degli atlanti); qui si copiano apposta, perché senza l'app non si aggiorna più
        vecchio, M.SEGRETO = M.SEGRETO, re.compile(r'(?!)')
        try:
            esiti += [M.comprimi(t, x, os.path.join(provv, x + '.zip')) for x in ('Impostazioni', 'Chiavi del telefono')]
        finally:
            M.SEGRETO = vecchio
    righe = ['Copia del %s' % nome, '']
    for e in esiti:
        righe.append('%s.zip · %d file · %.1f MB (%.1f MB da aperto) · %s%s\n   sha256 %s' % (e['nome'], e['file'], e['zip'] / 1e6, e['byte'] / 1e6,
                     'riletto: tutto uguale' if e['giusto'] else 'NON COINCIDE', '' if e['stabile'] else ' · ATTENZIONE: cambiava durante la copia', e['sha256']))
    righe += ['', 'Lasciato fuori apposta: file che si rifanno da soli (.DS_Store, __pycache__).']
    open(os.path.join(provv, 'INDICE.txt'), 'w', encoding='utf-8').write('\n'.join(righe) + '\n')
    print('\n'.join(righe))
    if not all(e['giusto'] and e['stabile'] for e in esiti):
        print('COPIA NON VALIDA: resta «(incompleta)»'); return None
    finale = os.path.join(radice, nome); os.rename(provv, finale)
    open(os.path.join(radice, 'LEGGIMI.txt'), 'w', encoding='utf-8').write(LEGGIMI)
    # ricordo per il promemoria mensile e per le sessioni: quando è stata fatta l'ultima copia (solo con il disco vero)
    if controllo_disco:
        import json
        nota = os.path.join(CASA, 'Library', 'Application Support', 'Radio Neon', 'ultima_copia.json'); os.makedirs(os.path.dirname(nota), exist_ok=True)
        json.dump({'quando': datetime.datetime.now().isoformat(timespec='seconds'), 'dove': finale}, open(nota, 'w', encoding='utf-8'), ensure_ascii=False)
    print('fatta: ' + finale); return finale


if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--disco', default='/Volumes/LaCie'); a.add_argument('--senza-controllo-disco', action='store_true')
    x = a.parse_args()
    sys.exit(0 if copia(x.disco, not x.senza_controllo_disco) else 1)
