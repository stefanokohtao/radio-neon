#!/usr/bin/env python3
"""Misura la fluidità vera (fotogrammi al secondo sullo schermo, visual a tutta finestra) di ogni scena, a metà di ogni atto.
Uso: misura_fps.py <uscita.json> [id ...]   (una sola app alla volta: niente altro deve girare)"""
import json, os, re, subprocess, sys, glob
PROG = os.environ.get('SORGENTE', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
APP = os.path.expanduser('~/Applications/Radio Neon.app/Contents/MacOS/RadioNeon')
S = os.path.dirname(os.path.abspath(sys.argv[1]))
storie = {}
for f in sorted(glob.glob(PROG + '/visual/*.js')):
    t = open(f).read()
    for m in re.finditer(r"id: '([a-z]+)'.*?storia: \[(.*?)\]\]", t, re.S):
        atti = [float(x[1]) for x in re.findall(r"\[(['\"]).*?\1, ([0-9.]+)\]", m.group(2) + ']')]
        if len(atti) >= 5:
            storie[m.group(1)] = (os.path.basename(f), atti)
voluti = sys.argv[2:] or sorted(storie)
esito = {}
if os.path.exists(sys.argv[1]):
    esito = json.load(open(sys.argv[1]))
for id_ in voluti:
    if id_ not in storie:
        continue
    f, atti = storie[id_]
    fps = []
    for i, d in enumerate(atti):
        al = sum(atti[:i]) + d * 0.35
        e = os.path.join(S, 'e.json')
        if os.path.exists(e): os.remove(e)
        subprocess.run([APP, '--dati', os.path.join(S, 'd'), '--sorgente', PROG, '--grande', '--scena', id_, '--al', str(al),
                        '--attesa', '7', '--esito', e, '--istantanea', os.path.join(S, 'f.png')], capture_output=True, timeout=90)
        try:
            j = json.load(open(e)); m = j.get('misura') or {}
            sec = max(0.5, j.get('ts', al) - al)
            fps.append(round(m.get('fotogrammi', 0) / sec, 1))
        except Exception:
            fps.append(None)
    esito[id_] = {'file': f, 'atti': atti, 'fps': fps}
    json.dump(esito, open(sys.argv[1], 'w'), indent=1)
    print(id_, fps, flush=True)
