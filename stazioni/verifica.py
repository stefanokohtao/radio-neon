#!/usr/bin/env python3
"""Verifica le radio gratuite candidate e scrive stazioni.json con quelle che suonano davvero dentro Radio Neon.

Due passaggi:
 1. rete: controlla.swift apre ogni indirizzo (come fa l'app) e tiene quelli che mandano audio;
 2. ascolto: l'app vera, in modalità «verifica», suona ogni radio per qualche secondo e guarda se l'analizzatore
    (quello dell'equalizzatore e dei visual) riceve il segnale. Così si scartano anche i formati che il Mac non legge.

Uso: python3 stazioni/verifica.py          (circa 15-20 minuti)
Poi: python3 costruisci.py                 (mette il nuovo elenco dentro l'app)
Solo libreria standard (Python 3.9 di sistema) più Swift già presente sul Mac."""
import datetime, json, os, re, shutil, subprocess, sys, tempfile, urllib.request

QUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(QUI))
import costruisci  # noqa: E402

GENERI = ['psychill', 'chillout', 'ambient', 'psytrance', 'darkpsy', 'trance', 'techno', 'dnb', 'house']
# radio psychill preferite come canale di base, in ordine (la prima che passa la verifica)
DI_BASE = ['g_psyndora_chill', 'g_radiozora_chill', 'g_1fm_psychill', 'g_psychedelik_chill', 'g_psyradio_chill']


def leggi_pls(indirizzo):
    """Indirizzi dentro una playlist .pls (si leggono al massimo 20 kB: certe «playlist» sono lo stream stesso)."""
    try:
        r = urllib.request.urlopen(urllib.request.Request(indirizzo, headers={'User-Agent': 'RadioNeon/1.0'}), timeout=10)
        testo = r.read(20000).decode('utf-8', 'replace')
        r.close()
    except Exception as e:
        print('  playlist non letta:', indirizzo, e)
        return []
    return [l.split('=', 1)[1].strip() for l in testo.splitlines() if l.lower().startswith('file') and '=' in l]


def rete(candidate):
    coppie = []
    for s in candidate:
        urls = (leggi_pls(s['pls'])[:3] if s.get('pls') else []) + list(s['url'])
        s['_urls'] = list(dict.fromkeys(urls))
        coppie += [[s['id'], u] for u in s['_urls']]
    print('1. rete: %d indirizzi di %d radio…' % (len(coppie), len(candidate)))
    p = subprocess.run(['/usr/bin/swift', os.path.join(QUI, 'controlla.swift')], input=json.dumps(coppie).encode(),
                       capture_output=True, timeout=1800)
    esiti = [x for x in json.loads(p.stdout or b'[]') if x]
    buoni = {}
    for x in esiti:
        if x.get('http') == 200 and x.get('byte', 0) >= 48000:
            buoni.setdefault(x['id'], []).append(x)
    passate = []
    for s in candidate:
        if s['id'] not in buoni:
            continue
        validi = buoni[s['id']]
        ordine = {u: i for i, u in enumerate(s['_urls'])}
        validi.sort(key=lambda x: ordine.get(x['url'], 99))
        primo = validi[0]
        br = re.match(r'\d+', str(primo.get('icy-br', '')))
        tipo = (primo.get('tipo') or '').lower()
        passate.append({
            'id': s['id'], 'nome': s['nome'], 'genere': s['genere'], 'url': [x['url'] for x in validi],
            'sito': s.get('sito', ''), 'paese': s.get('paese', ''),
            'kbps': int(br.group()) if br and 16 <= int(br.group()) <= 512 else 0,
            'formato': 'AAC' if 'aac' in tipo else 'MP3' if ('mpeg' in tipo or 'mp3' in tipo) else '',
        })
    print('   rispondono: %d su %d' % (len(passate), len(candidate)))
    return passate


def ascolto(passate, cartella):
    elenco = os.path.join(cartella, 'prova-stazioni.json')
    with open(elenco, 'w', encoding='utf-8') as f:
        json.dump({'stazioni': passate}, f, ensure_ascii=False)
    app = costruisci.costruisci(os.path.join(cartella, 'app'), stazioni=False)
    esito = os.path.join(cartella, 'esito.json')
    attesa = len(passate) * 19 + 60
    print('2. ascolto nell\'app: %d radio, al massimo %d minuti…' % (len(passate), attesa // 60 + 1))
    subprocess.run([os.path.join(app, 'Contents', 'MacOS', 'RadioNeon'), '--dati', os.path.join(cartella, 'dati'),
                    '--stazioni', elenco, '--scena', 'verifica', '--esito', esito, '--attesa', str(attesa)],
                   capture_output=True, timeout=attesa + 120)
    with open(esito, encoding='utf-8') as f:
        e = json.load(f)
    return {v['id']: v for v in (e.get('verifica') or [])}


def main():
    with open(os.path.join(QUI, 'candidate.json'), encoding='utf-8') as f:
        candidate = json.load(f)['stazioni']
    for s in candidate:
        assert s['genere'] in GENERI, s
    cartella = tempfile.mkdtemp(prefix='radioneon-verifica-')
    try:
        passate = rete(candidate)
        risultati = ascolto(passate, cartella)
    finally:
        shutil.rmtree(cartella, ignore_errors=True)
    buone = []
    for s in passate:
        v = risultati.get(s['id'])
        if v and v.get('ok'):
            s['titoli'] = bool(v.get('titolo'))
            buone.append(s)
            print('  ok  %-34s picco %3d  %s' % (s['nome'][:34], v.get('livello', 0), (v.get('titolo') or '')[:50]))
        else:
            print('  NO  %-34s %s' % (s['nome'][:34], v or 'non provata'))
    base = next((i for i in DI_BASE if any(s['id'] == i for s in buone)), next((s['id'] for s in buone if s['genere'] == 'psychill'), ''))
    uscita = {
        'nota': 'Radio gratuite verificate da stazioni/verifica.py: rispondono in rete e suonano dentro Radio Neon. Non modificare a mano: cambia candidate.json e rilancia la verifica.',
        'verificate': datetime.date.today().isoformat(), 'predefinita': base, 'stazioni': buone,
    }
    with open(os.path.join(QUI, 'stazioni.json'), 'w', encoding='utf-8') as f:
        json.dump(uscita, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print()
    print('Radio che suonano: %d su %d candidate. Di base: %s' % (len(buone), len(candidate), base))
    for g in GENERI:
        print('  %-10s %d' % (g, sum(1 for s in buone if s['genere'] == g)))
    if len(buone) < 10:
        sys.exit('Troppe poche radio funzionanti: c\'è un problema (rete o app).')


if __name__ == '__main__':
    main()
