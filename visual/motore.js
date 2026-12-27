// Radio Neon · motore dei visual (13/12/2026)
// Ogni scena si registra con scena({ id, nome, tema, disegna(g, L, A, s, st) }):
//   g   il foglio su cui disegnare (già «pulito»: nessuna rotazione, opaco, modo normale)
//   L,A larghezza e altezza in pixel veri
//   s   la musica di questo fotogramma (vedi ascolta): v[48] bande 0-1, bassi, medi, alti, energia,
//       colpo (1 sul battito, poi cala), battito (vero solo nel fotogramma del battito), fase (tempo che corre
//       più veloce quando la musica è piena), t (secondi), dt, vivo, primo (primo fotogramma: pulire tutto)
//   st  un oggetto tutto della scena, per ricordare le cose tra un fotogramma e l'altro
// Quando la radio tace le scene nuove si muovono lo stesso, con una «musica immaginaria» lenta.
//
// STORIE (dal 13/12/2026): ogni scena nuova racconta un piccolo viaggio in atti.
//   scena({ ..., storia: [['La notte stellata', 12], ['Arrivano i druidi', 11], ...], foto: 30, disegna })
//   Ogni atto ha un nome (compare come didascalia) e una durata in secondi; nel VIDEO la scena dura quanto la sua storia,
//   scelta da sola ricomincia da capo con una dissolvenza. In s ci sono anche:
//     ts tempo della storia (secondi dall'inizio), atto (numero dell'atto, da 0), pa (quanto è avanzato l'atto, 0-1)
//   e gli aiutanti avanti(s, i), peso(s, i, f), daAtto(s, i, f), liscio(x), tra(s, a, b) qui sotto.
//   Conviene disegnare in funzione di s.ts (non di ciò che si è accumulato): così anteprime e provini vedono il momento giusto.
//   foto: il secondo della storia da mostrare nell'anteprima della galleria.
'use strict';

const SCENE = new Map();
const TEMI = ['I miei video', 'Druidi', 'Miti e creature', 'Dèi e re antichi', 'Mesoamerica', 'Enigmi e invenzioni', 'Geometria sacra', 'Simboli antichi', 'Mistica', 'Psichedelia', 'Mondo marino', 'Mondo animale', 'Classici'];
// facoltativi: lascia(st) quando la scena smette di vedersi; anteprimaVideo(tela) → Promise per le foto della galleria
function scena(def) { SCENE.set(def.id, def); }

// ---------------- attrezzi comuni ----------------
const TAU = Math.PI * 2;
const hsl = (h, s, l, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;
const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// numeri «a caso» ma sempre uguali (così ogni scena è sempre uguale a sé stessa)
function caso(seme) { let x = (seme * 2654435761) % 4294967296; return () => { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// rumore morbido: valori che cambiano piano piano nello spazio
function rumore(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => hash(a * 57 + b * 113);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}
const liscio = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
function mescola(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

// linea al neon: tre o quattro passate sommate (alone largo, alone stretto, colore, anima chiara).
// Molto più leggera di shadowBlur, che a tutto schermo rallenta tutto.
function neon(g, p, col, w, forza = 1, anima = true) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.09 * forza); g.lineWidth = w * 7; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.22 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.85 * forza); g.lineWidth = w; g.stroke(p);
  if (anima) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.globalAlpha = Math.min(1, 0.55 * forza); g.lineWidth = w * 0.4; g.stroke(p); }
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// puntini di luce: un'immagine sfumata già pronta per ogni colore (velocissima da ridisegnare)
const SPRITE = new Map();
function bagliore(h) {
  const k = Math.round((((h % 360) + 360) % 360) / 10) * 10 % 360;
  let c = SPRITE.get(k);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, hsl(k, 100, 72, 0.95));
    gr.addColorStop(0.42, hsl(k, 100, 55, 0.28)); gr.addColorStop(1, hsl(k, 100, 50, 0));
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); SPRITE.set(k, c);
  }
  return c;
}
// da usare con g.globalCompositeOperation = 'lighter'
function luce(g, x, y, r, h, a = 1) { if (r <= 0 || a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(bagliore(h), x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; }
// sfondo: al primo fotogramma copre tutto; poi solo in parte, così ciò che si muove lascia una scia
function sfondo(g, L, A, s, colore, scia) { g.globalAlpha = s.primo ? 1 : scia; g.fillStyle = colore; g.fillRect(0, 0, L, A); g.globalAlpha = 1; }
function cerchio(p, x, y, r) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }
function poligono(p, x, y, r, n, rot = 0) {
  for (let i = 0; i <= n; i++) { const a = rot + i * TAU / n; i ? p.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : p.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  p.closePath();
}
// spirale da r0 a r1 in «giri» giri (verso 1 o -1)
function spirale(p, x, y, r0, r1, giri, a0 = 0, verso = 1, unisci = false) {
  const n = Math.max(12, Math.ceil(giri * 48));
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = a0 + verso * u * giri * TAU, r = lerp(r0, r1, u);
    const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
    (i || unisci) ? p.lineTo(px, py) : p.moveTo(px, py);
  }
}
// segmenti [x1,y1,x2,y2] in un riquadro unitario, messi in (x,y) con scala e rotazione
function segmenti(p, lista, x, y, sc, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot);
  for (const [a, b, d, e] of lista) {
    p.moveTo(x + (a * c - b * s) * sc, y + (a * s + b * c) * sc);
    p.lineTo(x + (d * c - e * s) * sc, y + (d * s + e * c) * sc);
  }
}

// ---------------- storie in atti ----------------
function durataStoria(sc) { return sc && sc.storia ? sc.storia.reduce((a, x) => a + x[1], 0) : 0; }
// mette in s il momento della storia: ts, atto, pa (e inizi/durate per gli aiutanti)
function momentoStoria(s, sc, ts) {
  s.ts = ts; s.atto = 0; s.pa = 0;
  const st = sc && sc.storia;
  if (!st) { s.inizi = [0]; s.durate = [1e9]; return; }
  if (!sc._inizi) { let t = 0; sc._inizi = st.map(x => { const a = t; t += x[1]; return a; }); sc._durate = st.map(x => x[1]); }
  s.inizi = sc._inizi; s.durate = sc._durate;
  for (let i = st.length - 1; i >= 0; i--) if (ts >= s.inizi[i] || i === 0) { s.atto = i; s.pa = clamp((ts - s.inizi[i]) / s.durate[i], 0, 1); break; }
}
// quanto è avanzato l'atto i: 0 prima che cominci, da 0 a 1 mentre c'è, 1 dopo
function avanti(s, i) { if (i >= s.inizi.length) return 0; return clamp((s.ts - s.inizi[i]) / s.durate[i], 0, 1); }
// presenza di ciò che vive solo nell'atto i: entra e sfuma in «f» secondi a cavallo dei bordi dell'atto
function peso(s, i, f = 2) {
  if (i >= s.inizi.length) return 0;
  const a = s.inizi[i], b = a + s.durate[i], ultimo = i === s.inizi.length - 1;
  return liscio((s.ts - a + f / 2) / f) * (ultimo ? 1 : liscio((b + f / 2 - s.ts) / f));
}
// ciò che compare nell'atto i e poi resta
function daAtto(s, i, f = 2) { if (i >= s.inizi.length) return 0; return liscio((s.ts - s.inizi[i] + f / 2) / f); }
// da 0 a 1 tra il secondo a e il secondo b della storia
function tra(s, a, b) { return liscio((s.ts - a) / (b - a)); }
const ROMANI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

// ---------------- ascolto della musica ----------------
function nuovoAscolto() {
  return { v: new Float32Array(48), bassi: 0, medi: 0, alti: 0, energia: 0, colpo: 0, battito: false, fase: 0, t: 0, dt: 1 / 60,
    ms: 0, vivo: false, primo: true, media: 0.2, ultimo: -9, onda: null, ts: 0, atto: 0, pa: 0, inizi: [0], durate: [1e9] };
}
const ASCOLTO = nuovoAscolto();
// musica immaginaria: per quando la radio tace e per le anteprime della galleria
function riempiFinto(s, t) {
  const p = (t % 1.6) / 1.6, imp = Math.exp(-p * 7);
  for (let i = 0; i < 48; i++) {
    let x = 0.2 + 0.13 * Math.sin(t * 1.1 + i * 0.37) + 0.07 * Math.sin(t * 2.7 + i * 0.9);
    if (i < 8) x += imp * 0.4 * (1 - i / 8);
    s.v[i] = clamp(x * (1 - i / 110), 0, 1);
  }
}
function ascolta(s, ms, vivo, finto) {
  s.dt = s.ms ? clamp((ms - s.ms) / 1000, 0.001, 0.1) : 1 / 60;
  s.ms = ms; s.t = ms / 1000; s.vivo = vivo;
  if (vivo && !finto) s.v.set(bande(48, 32, 16000)); else riempiFinto(s, s.t);
  let b = 0, m = 0, a = 0;
  for (let i = 0; i < 6; i++) b += s.v[i];
  for (let i = 6; i < 24; i++) m += s.v[i];
  for (let i = 24; i < 48; i++) a += s.v[i];
  s.bassi = b / 6; s.medi = m / 18; s.alti = a / 24; s.energia = (b + m + a) / 48;
  // battito: i bassi salgono di colpo sopra la loro media recente
  s.media += (s.bassi - s.media) * Math.min(1, s.dt * 1.2);
  s.battito = false;
  if (s.bassi > s.media * 1.15 + 0.035 && s.t - s.ultimo > 0.3 && s.bassi > 0.22) { s.battito = true; s.colpo = 1; s.ultimo = s.t; }
  else s.colpo *= Math.exp(-s.dt * 4.5);
  s.fase += s.dt * (0.35 + s.energia * 1.4);
  if (vivo && !finto) { analizzatore.getByteTimeDomainData(onda); s.onda = onda; } else s.onda = null;
}

// ---------------- regia: scena attuale, passaggi, video ----------------
const V = {
  buf: document.createElement('canvas'), vecchio: document.createElement('canvas'),
  stati: new Map(), corrente: '', trans: null, misure: new Map(), errori: new Set(),
  viaggio: { lista: [], i: 0, dal: 0, durata: 45 }, tDidascalia: 0,
  inizio: 0, attoVisto: -1, al: 0,   // inizio della storia della scena attuale; ultimo atto annunciato; salto in avanti (prove)
};
function azzera(g) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.shadowBlur = 0; g.shadowColor = 'transparent'; g.setLineDash([]); g.lineDashOffset = 0; g.lineCap = 'round'; g.lineJoin = 'round';
}
function statoDi(id) { if (!V.stati.has(id)) V.stati.set(id, {}); return V.stati.get(id); }
function nuove() { return [...SCENE.values()].filter(x => x.tema !== 'Classici').map(x => x.id); }
function ordineScene() { const o = []; for (const t of TEMI) for (const x of SCENE.values()) if (x.tema === t) o.push(x.id); return o; }

function dissolvi(durata) {   // il fotogramma di adesso sfuma via ingrandendosi
  const tela = $('tela');
  if (!V.corrente || tela.width <= 1) return;
  V.vecchio.width = tela.width; V.vecchio.height = tela.height;
  V.vecchio.getContext('2d').drawImage(tela, 0, 0);
  V.trans = { da: performance.now(), durata };
}
function cambiaScena(id, durata) {
  if (id === V.corrente || !SCENE.has(id)) return;
  dissolvi(durata);
  const via = SCENE.get(V.corrente);
  if (via && via.lascia) { try { via.lascia(statoDi(via.id)); } catch (e) { errori.push('visual ' + via.id + ': ' + e.message); } }
  V.corrente = id; ASCOLTO.primo = true;
  ricominciaStoria();
  mostraDidascalia(); aggiornaTestaVisual();
}
// la storia riparte da capo (con una memoria nuova, tranne i video che ricordano dove erano)
function ricominciaStoria() {
  const sc = SCENE.get(V.corrente);
  V.inizio = performance.now() - V.al * 1000; V.al = 0; V.attoVisto = 0;
  if (sc && sc.storia) V.stati.set(sc.id, {});
}
function avviaViaggio() {
  const v = V.viaggio;
  v.lista = mescola(nuove());
  const i = v.lista.indexOf(V.corrente);
  v.i = i >= 0 ? i : 0; v.dal = performance.now();
  cambiaScena(v.lista[v.i], 2600);
}
function avanzaViaggio(passo) {
  const v = V.viaggio;
  if (!v.lista.length) { avviaViaggio(); return; }
  v.i += passo;
  if (v.i >= v.lista.length) {   // finito il giro: nuovo ordine, senza ripetere subito l'ultima
    const ultima = v.lista[v.lista.length - 1];
    v.lista = mescola(v.lista); if (v.lista[0] === ultima) v.lista.push(v.lista.shift());
    v.i = 0;
  }
  if (v.i < 0) v.i = v.lista.length - 1;
  v.dal = performance.now();
  cambiaScena(v.lista[v.i], passo > 0 ? 2600 : 1200);
}
function scegliVisual(v, salva) {
  if (v !== 'viaggio' && !SCENE.has(v)) v = 'spettro';
  const era = S.visual;
  S.visual = v;
  if (v === 'viaggio') { if (era !== 'viaggio' || !V.corrente) avviaViaggio(); }
  else cambiaScena(v, 1000);
  aggiornaTestaVisual();
  if (salva) salvaPresto();
}
function visualVicino(passo) {
  if (S.visual === 'viaggio') { avanzaViaggio(passo); return; }
  const o = ordineScene(), i = o.indexOf(V.corrente);
  scegliVisual(o[(i + passo + o.length) % o.length], true);
}
function aggiornaTestaVisual() {
  const sc = SCENE.get(V.corrente);
  if (!sc || !$('visTitolo')) return;
  $('visTitolo').textContent = sc.nome;
  $('visTema').textContent = S.visual === 'viaggio' ? 'VIDEO · ' + sc.tema : sc.tema;
  $('visViaggio').classList.toggle('attiva', S.visual === 'viaggio');
  document.querySelectorAll('#galLista .carta-v').forEach(b => b.classList.toggle('attiva', b.dataset.v === S.visual));
}
// all'inizio: nome della scena, tema e primo atto; poi, a ogni atto nuovo, il suo titolo
function mostraDidascalia(atto) {
  const sc = SCENE.get(V.corrente), d = $('didascalia');
  if (!sc || !d) return;
  const nomeAtto = i => sc.storia && sc.storia[i] ? `${ROMANI[i] || i + 1} · ${sc.storia[i][0]}` : '';
  if (atto > 0) d.innerHTML = `<b>${nomeAtto(atto)}</b><small>${sc.nome}</small>`;
  else d.innerHTML = `<b>${sc.nome}</b><small>${sc.tema}${sc.storia ? ' — ' + nomeAtto(0) : ''}</small>`;
  d.classList.toggle('atto', atto > 0);
  d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
  clearTimeout(V.tDidascalia);
  V.tDidascalia = setTimeout(() => d.classList.remove('on'), atto > 0 ? 3800 : 4200);
}

// un fotogramma del riquadro visual
function disegnaVisual(ms, vivo) {
  // sul telefono, con un'altra scheda davanti, il visual non si vede: non si disegna (batteria)
  if (window.TELEFONO && document.documentElement.dataset.scheda !== 'visual' && !document.body.classList.contains('solo-visual')) return;
  const c = $('tela'), g = prepara(c, 3.2e6), L = c.width, A = c.height;
  ascolta(ASCOLTO, ms, vivo, false);
  if (S.visual === 'viaggio') {
    if (!V.viaggio.lista.length) avviaViaggio();
    const pass = (performance.now() - V.viaggio.dal) / 1000;
    // si cambia scena dopo «durata» secondi, aspettando un battito per farlo a tempo (al massimo 6 secondi)
    const durata = durataStoria(SCENE.get(V.corrente)) || V.viaggio.durata;   // una scena con la storia dura quanto la storia
    if (pass > durata && (ASCOLTO.battito || pass > durata + 6)) avanzaViaggio(1);
  } else if (V.corrente !== S.visual) cambiaScena(S.visual, 1000);
  const sc = SCENE.get(V.corrente) || SCENE.get('spettro');
  // la storia: scelta da sola, a fine storia la scena ricomincia con una dissolvenza
  let ts = (performance.now() - V.inizio) / 1000;
  const tot = durataStoria(sc);
  if (tot && S.visual !== 'viaggio' && ts > tot + 1.5) { dissolvi(2600); ricominciaStoria(); V.giri = (V.giri || 0) + 1; ASCOLTO.primo = true; mostraDidascalia(); ts = 0; }
  momentoStoria(ASCOLTO, sc, ts);
  if (sc.storia && ASCOLTO.atto !== V.attoVisto) { V.attoVisto = ASCOLTO.atto; if (ASCOLTO.atto > 0) mostraDidascalia(ASCOLTO.atto); }
  if (V.buf.width !== L || V.buf.height !== A) { V.buf.width = L; V.buf.height = A; ASCOLTO.primo = true; }
  const b = V.buf.getContext('2d');
  azzera(b);
  const t0 = performance.now();
  try {
    if (sc.classico && !vivo) orizzonte(b, L, A, ms, 0);
    else sc.disegna(b, L, A, ASCOLTO, statoDi(sc.id));
  } catch (e) {   // una scena rotta non deve fermare la radio: si annota e si mostra il buio
    if (!V.errori.has(sc.id)) { V.errori.add(sc.id); errori.push('visual ' + sc.id + ': ' + e.message); }
    azzera(b); b.fillStyle = '#020110'; b.fillRect(0, 0, L, A);
  }
  const m = V.misure.get(sc.id) || { somma: 0, n: 0 };
  m.somma += performance.now() - t0; m.n++; V.misure.set(sc.id, m);
  ASCOLTO.primo = false;
  azzera(g);
  g.globalCompositeOperation = 'copy'; g.drawImage(V.buf, 0, 0); g.globalCompositeOperation = 'source-over';
  if (V.trans) {
    const p = (performance.now() - V.trans.da) / V.trans.durata;
    if (p >= 1 || V.vecchio.width !== L) V.trans = null;
    else {
      const z = 1 + p * 0.35;
      g.globalAlpha = Math.pow(1 - p, 1.3);
      g.drawImage(V.vecchio, L / 2 - L * z / 2, A / 2 - A * z / 2, L * z, A * z);
      g.globalAlpha = 1;
    }
  }
}

// ---------------- galleria ----------------
function apriGalleria() {
  const gal = $('galleria');
  if (!gal.dataset.fatta) costruisciGalleria();
  gal.classList.add('on');
  aggiornaTestaVisual();
}
function chiudiGalleria() { $('galleria').classList.remove('on'); }
function costruisciGalleria() {
  const lista = $('galLista');
  const nv = typeof MIEI === 'object' ? MIEI.lista.length : 0;
  let h = `<button class="carta-v viaggio" data-v="viaggio"><b>▶ VIDEO</b><small>Le ${nuove().length - nv} scene nuove` +
    `${nv === 1 ? ' e il tuo video' : nv ? ` e i tuoi ${nv} video` : ''} una dopo l'altra, a tempo di musica, con le dissolvenze. ` +
    `Ogni scena è un piccolo viaggio in atti (il titolo dell'atto compare in basso), disegnato dal vivo: reagisce a bassi, battiti e acuti. ` +
    `Per vederle a tutto schermo: ⛶</small></button>`;
  for (const tema of TEMI) {
    const sc = [...SCENE.values()].filter(x => x.tema === tema);
    if (tema === 'I miei video' && typeof sezioneVideo === 'function') { if (!window.TELEFONO) h += sezioneVideo(sc); continue; }   // sul telefono i video non ci sono
    if (!sc.length) continue;
    h += `<h4>${tema}</h4><div class="griglia-v">` +
      sc.map(x => `<button class="carta-v" data-v="${x.id}"${x.storia ? ` title="${x.storia.map((a, i) => (ROMANI[i] || i + 1) + '. ' + a[0]).join(' · ')}"` : ''}>` +
        `<canvas width="320" height="180"></canvas><span>${x.nome}</span>${x.storia ? `<em>${x.storia.length} atti · ${Math.round(durataStoria(x))} s</em>` : ''}</button>`).join('') + '</div>';
  }
  lista.innerHTML = h;
  $('galleria').dataset.fatta = '1';
  // anteprime una alla volta, per non far scattare la musica
  const tele = [...lista.querySelectorAll('canvas')];
  let k = 0;
  const una = () => {
    if (k >= tele.length) return;
    const c = tele[k++], sc = SCENE.get(c.parentElement.dataset.v);
    if (sc && sc.anteprimaVideo) sc.anteprimaVideo(c).then(ok => c.classList.add(ok ? 'fatta' : 'rotta'));   // i video: una foto, quando è pronta
    else { anteprima(c.parentElement.dataset.v, c); c.classList.add('fatta'); }
    setTimeout(una, 20);
  };
  una();
}
function anteprima(id, c) {
  const sc = SCENE.get(id), g = c.getContext('2d'), L = c.width, A = c.height, s = nuovoAscolto(), st = {};
  const t0 = sc.storia ? (sc.foto ?? durataStoria(sc) * 0.45) - 2 : 0;   // il momento più bello della storia
  try {
    for (let k = 0; k < 50; k++) {
      ascolta(s, 6000 + k * 40, false, true);
      momentoStoria(s, sc, t0 + k * 0.04);
      s.primo = k === 0;
      azzera(g);
      if (sc.classico) { orizzonte(g, L, A, 6000, 0); break; }
      sc.disegna(g, L, A, s, st);
    }
  } catch (e) { errori.push('anteprima ' + id + ': ' + e.message); }
}

// ---------------- provino (solo prove) ----------------
// Simula tutta la storia di una scena (musica immaginaria, 30 fotogrammi al secondo) e fotografa la metà e la fine
// di ogni atto, o i secondi chiesti: «provino:<id>» oppure «provino:<id>@12,30.5». Il foglio va a <dati>/provino-<id>.jpg.
// lascia lavorare il resto della pagina per un attimo, senza timer (vedi sotto)
function cedi() { return new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); }); }
async function provino(richiesta, salva = true, piccolo = false) {
  const [id, quando] = richiesta.split('@'), sc = SCENE.get(id);
  const esito = { id, momenti: [], ms: [], errori: [] };
  if (salva) S.provino = esito;
  if (!sc || sc.classico || sc.video) { esito.errori.push('scena sconosciuta o non adatta: ' + id); return esito; }
  const tot = durataStoria(sc) || 30, momenti = [];
  if (quando) quando.split(',').map(Number).filter(x => x >= 0).forEach(t => momenti.push([t, t + ' s']));
  else if (sc.storia) sc.storia.forEach(([nome, d], i) => {
    const a = sc._inizi ? sc._inizi[i] : sc.storia.slice(0, i).reduce((x, y) => x + y[1], 0);
    momenti.push([a + d * 0.5, `${ROMANI[i]} ${nome} · metà`], [a + d - 0.2, `${ROMANI[i]} ${nome} · fine`]);
  });
  else for (let k = 1; k <= 6; k++) momenti.push([tot * k / 6, Math.round(tot * k / 6) + ' s']);
  const grande = momenti.length <= 2 && !piccolo, W = grande ? 1600 : piccolo ? 320 : 640, H = grande ? 900 : piccolo ? 180 : 360, col = grande ? 1 : 3;
  const passo = piccolo ? 1 / 10 : 1 / 30;   // le prove automatiche: tela piccola e 10 fotogrammi al secondo, per fare in fretta
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), s = nuovoAscolto(), st = {};
  const foglio = document.createElement('canvas'); foglio.width = W * col; foglio.height = H * Math.ceil(momenti.length / col);
  const f = foglio.getContext('2d'); f.fillStyle = '#000'; f.fillRect(0, 0, foglio.width, foglio.height);
  const fine = Math.max(...momenti.map(m => m[0]));
  let k = 0, prossimo = 0;
  const tempi = [], via = performance.now();   // i tempi di ogni fotogramma, atto per atto
  let attese = 0;
  const ordinati = momenti.map((m, i) => [m[0], m[1], i]).sort((a, b) => a[0] - b[0]);
  for (let t = 0; t <= fine + 1e-6; t += passo, k++) {
    ascolta(s, 6000 + t * 1000, false, true);
    momentoStoria(s, sc, t);
    s.primo = k === 0;
    azzera(g);
    const t0 = performance.now();
    try { sc.disegna(g, W, H, s, st); } catch (e) { if (esito.errori.length < 5) esito.errori.push(t.toFixed(1) + ' s: ' + e.message); }
    const ms = performance.now() - t0;
    esito.ms[s.atto] = Math.max(esito.ms[s.atto] || 0, Math.round(ms * 10) / 10);
    (tempi[s.atto] = tempi[s.atto] || []).push(ms);
    while (prossimo < ordinati.length && t >= ordinati[prossimo][0] - 1e-6) {
      const [tm, nome, i] = ordinati[prossimo++];
      const x = (i % col) * W, y = Math.floor(i / col) * H;
      f.drawImage(c, x, y);
      f.fillStyle = 'rgba(0,0,0,.6)'; f.fillRect(x, y, W, 22);
      f.fillStyle = '#fff'; f.font = '600 14px -apple-system, sans-serif'; f.fillText(`${tm.toFixed(1)} s · ${nome}`, x + 8, y + 16);
      f.strokeStyle = '#444'; f.strokeRect(x + 0.5, y + 0.5, W - 1, H - 1);
      esito.momenti.push(nome);
    }
    // cedere spesso il turno (il Mac disegna davvero e il conto non si accumula su un fotogramma). Non con setTimeout:
    // una pagina che non disegna sullo schermo per WebKit è «ferma» e i suoi timer vanno a ~1 secondo (provato il 13/12/2026)
    if (k % 20 === 19) { const p0 = performance.now(); await cedi(); attese += performance.now() - p0; }
  }
  // la mediana di ogni atto: un fotogramma lento ogni tanto (il Mac che svuota il lavoro grafico arretrato) non conta
  esito.mediana = tempi.map(v => { const o = v.slice().sort((a, b) => a - b); return Math.round(o[o.length >> 1] * 100) / 100; });
  esito.durata = tot;
  esito.secondi = Math.round(performance.now() - via) / 1000; esito.attese = Math.round(attese) / 1000; esito.fotogrammi = k;
  if (!salva) return esito;
  const blob = await new Promise(r => foglio.toBlob(r, 'image/jpeg', 0.88));
  const risp = await fetch('/api/provino?nome=' + encodeURIComponent(id), { method: 'POST', headers: { 'X-Radio-Neon': '1' }, body: blob });
  esito.salvato = risp.ok;
  return esito;
}
// tutte le storie dall'inizio alla fine, senza foto: errori e tempo di calcolo, la mediana dell'atto più pesante (per prova_storie.py)
// «parte» = 'k/n': solo una scena ogni n, a partire dalla k-esima (così la prova ne lancia n insieme e fa prima)
async function provini(parte) {
  S.provini = {};
  const [k, n] = (parte || '0/1').split('/').map(Number);
  for (const id of nuove().filter((_, i) => i % (n || 1) === (k || 0))) {
    const sc = SCENE.get(id);
    if (!sc.storia) continue;
    const e = await provino(id, false, true);
    S.provini[id] = { errori: e.errori, ms: Math.max(0, ...e.mediana.filter(x => x >= 0)), picco: Math.max(0, ...e.ms.filter(x => x >= 0)), momenti: e.momenti.length, secondi: e.secondi, attese: e.attese };
  }
}
