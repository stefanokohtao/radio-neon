// Radio Neon · i video dell'utente come scene (13/12/2026)
// I file stanno nella cartella Filmati/Radio Neon: il servitore li elenca (/api/video) e li manda a pezzi (/video?id=…).
// Ogni video diventa una scena del tema «I miei video»: si disegna sul riquadro, muto (l'audio è la radio),
// con un effetto a tempo di musica a scelta, ed entra anche nel VIDEO insieme alle scene disegnate.
'use strict';

const MIEI = { lista: [], cartella: '', msg: '', attesa: 0, togli: '', tTogli: 0 };
const EFFETTI = { nessuno: 'Nessuno', battito: 'Battito', caleido: 'Caleidoscopio' };
const TEMA_VIDEO = 'I miei video';

// il video riempie il riquadro senza bordi neri (come «copri»), ingrandito di z
function videoCopri(g, el, L, A, z = 1) {
  const vw = el.videoWidth, vh = el.videoHeight, k = Math.max(L / vw, A / vh) * z, w = vw * k, h = vh * k;
  g.drawImage(el, (L - w) / 2, (A - h) / 2, w, h);
}
// caleidoscopio: otto spicchi del video, uno sì e uno no allo specchio, che girano piano
function videoCaleido(g, el, L, A, s) {
  const n = 8, a = TAU / n, R = Math.hypot(L, A) / 2 + 2, vw = el.videoWidth, vh = el.videoHeight;
  const k = R / Math.min(vw, vh) * 1.15 * (1 + s.bassi * 0.08 + s.colpo * 0.05), scorri = 0.3 + 0.15 * Math.sin(s.t * 0.13);
  g.fillStyle = '#020110'; g.fillRect(0, 0, L, A);
  for (let i = 0; i < n; i++) {
    g.save(); g.translate(L / 2, A / 2); g.rotate(i * a + s.fase * 0.04);
    if (i % 2) g.scale(1, -1);
    g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, -a / 2 - 0.004, a / 2 + 0.004); g.closePath(); g.clip();
    g.drawImage(el, -vw * k * scorri, -vh * k / 2, vw * k, vh * k);
    g.restore();
  }
  g.globalCompositeOperation = 'lighter';
  luce(g, L / 2, A / 2, Math.min(L, A) * 0.12 * (1 + s.bassi), (s.t * 25) % 360, 0.35 + s.colpo * 0.4);
  g.globalCompositeOperation = 'source-over';
}
// schermata d'attesa (video che si carica o che non si apre)
function videoAttesa(g, L, A, s, testo) {
  const U = Math.min(L, A);
  g.fillStyle = '#020110'; g.fillRect(0, 0, L, A);
  const p = new Path2D(); cerchio(p, L / 2, A / 2, U * (0.12 + 0.02 * Math.sin(s.t * 3)));
  neon(g, p, hsl(s.t * 40, 100, 60), Math.max(1, U * 0.004), 0.8);
  g.fillStyle = 'rgba(234,240,255,.85)'; g.font = `600 ${Math.round(U * 0.04)}px -apple-system, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(testo, L / 2, A / 2 + U * 0.24);
}

// il lettore nascosto di una scena: nasce quando la scena si vede, si spegne quando si lascia
function videoAcceso(v, st) {
  if (!st.el) {
    const el = document.createElement('video');
    el.muted = true; el.loop = true; el.playsInline = true; el.preload = 'auto';
    el.addEventListener('loadedmetadata', () => { if (st.tempo && isFinite(el.duration) && el.duration > 0) el.currentTime = st.tempo % el.duration; });
    el.addEventListener('error', () => { st.rotto = true; });
    el.src = '/video?id=' + encodeURIComponent(v.id);
    $('videoHost').appendChild(el);   // sta sotto il riquadro: il Mac non ferma i video che crede nascosti
    st.el = el; st.rotto = false; st.prossimo = 0;
  }
  const el = st.el;
  if (el.paused && !st.rotto && performance.now() > st.prossimo) {
    st.prossimo = performance.now() + 1500;
    el.play().catch(e => { st.nonParte = e.message; });
  }
  return el;
}
function videoSpento(st) {
  if (!st.el) return;
  st.tempo = st.el.currentTime;   // la prossima volta riparte da qui
  st.el.pause(); st.el.removeAttribute('src'); st.el.load(); st.el.remove();
  st.el = null;
}
// una foto del video per la galleria (a circa un settimo della durata)
function fotoVideo(v, c) {
  return new Promise(fatto => {
    const el = document.createElement('video'), g = c.getContext('2d');
    let finito = false;
    const fine = (ok, motivo) => {
      if (finito) return;
      finito = true; clearTimeout(tempo);
      const riuscita = !!(ok && el.videoWidth);   // da guardare prima di liberare il video (dopo la larghezza torna 0)
      if (riuscita) videoCopri(g, el, c.width, c.height);
      else {
        errori.push(`foto del video ${v.nome}: ${motivo || 'senza immagine'}${el.error ? ' (codice ' + el.error.code + ')' : ''}`);
        g.fillStyle = '#020110'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ff4d6d'; g.font = '600 18px -apple-system, sans-serif';
        g.textAlign = 'center'; g.fillText('non si apre', c.width / 2, c.height / 2);
      }
      el.removeAttribute('src'); el.load();
      fatto(riuscita);
    };
    const tempo = setTimeout(() => fine(false, 'troppo lento'), 12000);
    el.muted = true; el.preload = 'auto';
    el.addEventListener('loadeddata', () => { const d = el.duration; if (isFinite(d) && d > 1) el.currentTime = Math.min(d / 7, 10); else fine(true); });
    el.addEventListener('seeked', () => fine(true));
    el.addEventListener('error', () => fine(false, 'non si apre'));
    el.src = '/video?id=' + encodeURIComponent(v.id);
    el.load();
  });
}

function scenaVideo(v) {
  scena({
    id: 'vid-' + v.id, nome: v.nome, tema: TEMA_VIDEO, video: v,
    disegna(g, L, A, s, st) {
      const el = videoAcceso(v, st);
      if (st.rotto) { videoAttesa(g, L, A, s, 'Questo video non si apre'); return; }
      if (el.readyState < 2 || !el.videoWidth) { videoAttesa(g, L, A, s, 'Carico il video…'); return; }
      const eff = S.videoEffetto || 'battito';
      if (eff === 'caleido') { videoCaleido(g, el, L, A, s); return; }
      if (eff === 'nessuno') { videoCopri(g, el, L, A); return; }
      // battito: il video respira con i bassi, sul battito un'eco ingrandita e un lampo colorato
      const z = 1.02 + s.bassi * 0.04 + s.colpo * 0.06;
      videoCopri(g, el, L, A, z);
      g.globalCompositeOperation = 'lighter';
      if (s.colpo > 0.05) { g.globalAlpha = s.colpo * 0.25; videoCopri(g, el, L, A, z * 1.07); g.globalAlpha = 1; }
      const U = Math.min(L, A), gr = g.createRadialGradient(L / 2, A / 2, 0, L / 2, A / 2, Math.max(L, A) * 0.7);
      gr.addColorStop(0, hsl(s.t * 30, 100, 55, 0.04 + s.colpo * 0.16)); gr.addColorStop(1, hsl(s.t * 30 + 120, 100, 50, 0));
      g.fillStyle = gr; g.fillRect(0, 0, L, A);
      g.globalCompositeOperation = 'source-over';
      const vig = g.createRadialGradient(L / 2, A / 2, U * 0.4, L / 2, A / 2, Math.max(L, A) * 0.75);
      vig.addColorStop(0, 'rgba(2,1,16,0)'); vig.addColorStop(1, 'rgba(2,1,16,.45)');
      g.fillStyle = vig; g.fillRect(0, 0, L, A);
    },
    lascia: videoSpento,
    anteprimaVideo: c => fotoVideo(v, c),
  });
}

// chiede al servitore l'elenco e aggiorna le scene (nuovi video, video tolti)
async function caricaVideo() {
  let j;
  try { j = await (await fetch('/api/video')).json(); } catch (e) { errori.push('video: ' + e.message); return null; }
  MIEI.cartella = j.cartella || '';
  const ci = new Set((j.video || []).map(v => 'vid-' + v.id)), nuovi = [];
  for (const [id, sc] of [...SCENE]) {
    if (sc.tema === TEMA_VIDEO && !ci.has(id)) { videoSpento(statoDi(id)); SCENE.delete(id); V.stati.delete(id); }
  }
  for (const v of j.video || []) if (!SCENE.has('vid-' + v.id)) { scenaVideo(v); nuovi.push('vid-' + v.id); }
  MIEI.lista = j.video || [];
  // nel VIDEO i video nuovi arrivano subito dopo la scena di adesso; quelli tolti escono dal giro
  const vg = V.viaggio;
  if (vg.lista.length) {
    vg.lista = vg.lista.filter(id => SCENE.has(id));
    vg.i = Math.min(vg.i, vg.lista.length - 1);
    if (S.visual === 'viaggio') vg.lista.splice(vg.i + 1, 0, ...nuovi); else vg.lista.push(...nuovi);
  }
  if (V.corrente && !SCENE.has(V.corrente)) { V.corrente = ''; scegliVisual(S.visual === 'viaggio' || !SCENE.has(S.visual) ? 'viaggio' : S.visual, true); }
  return j;
}

// ---------- galleria: la sezione «I miei video» ----------
function sezioneVideo(sc) {
  const eff = S.videoEffetto || 'battito';
  let h = `<h4>${TEMA_VIDEO}</h4><div class="video-attrezzi">` +
    `<button class="bottone" data-azione="aggiungi">＋ Aggiungi video</button>` +
    `<button class="bottone" data-azione="cartella" title="${esc(MIEI.cartella)}">Apri la cartella</button>` +
    `<span class="effetti">Effetto: ${Object.entries(EFFETTI).map(([k, n]) =>
      `<button class="eff${k === eff ? ' attiva' : ''}" data-azione="effetto" data-eff="${k}">${n}</button>`).join('')}</span></div>` +
    `<p id="videoMsg">${esc(MIEI.msg)}</p>`;
  if (!sc.length) {
    return h + `<p class="vuoto">Aggiungi i tuoi video (MP4, MOV, M4V o WebM): si vedono senza audio, a tempo con la radio, ` +
      `ed entrano anche nel VIDEO. Ne faccio una copia nella cartella Filmati › Radio Neon.</p>`;
  }
  return h + '<div class="griglia-v">' + sc.map(x =>
    `<button class="carta-v" data-v="${x.id}"><canvas width="320" height="180"></canvas><span>${esc(x.nome)}</span>` +
    `<span class="togli${MIEI.togli === x.video.id ? ' conferma' : ''}" role="button" data-azione="togli" data-id="${x.video.id}" ` +
    `title="Togli dalla radio (va nel Cestino)">${MIEI.togli === x.video.id ? 'Togli? Clicca ancora' : '✕'}</span></button>`).join('') + '</div>';
}
function avvisoVideo(testo) {
  MIEI.msg = testo;
  const m = $('videoMsg'); if (m) m.textContent = testo;
}
function rifaiGalleria() {
  delete $('galleria').dataset.fatta;
  if ($('galleria').classList.contains('on')) { const y = $('galleria').scrollTop; costruisciGalleria(); $('galleria').scrollTop = y; aggiornaTestaVisual(); }
}
function postaVideo(percorso, corpo) {
  return fetch(percorso, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Radio-Neon': '1' }, body: JSON.stringify(corpo || {}) });
}
// segue la finestra di scelta e la copia, poi dice com'è andata
async function seguiVideo(prima) {
  clearTimeout(MIEI.attesa);
  let j;
  try { j = await (await fetch('/api/video')).json(); } catch (e) { avvisoVideo('La radio non risponde: riprova.'); return; }
  if (j.pannello || j.inCopia > 0) {
    avvisoVideo(j.pannello ? 'Scegli i video nella finestra che si è aperta…' : `Copio ${j.inCopia} video nella cartella…`);
    MIEI.attesa = setTimeout(() => seguiVideo(prima), 700);
    return;
  }
  const e = j.esito || {};
  if ((e.n || 0) > prima) {
    const parti = [];
    if (e.aggiunti && e.aggiunti.length) parti.push(e.aggiunti.length === 1 ? 'Aggiunto 1 video.' : `Aggiunti ${e.aggiunti.length} video.`);
    if (e.doppi && e.doppi.length) parti.push('Già presenti: ' + e.doppi.join(', ') + '.');
    if (e.scartati && e.scartati.length) parti.push('Non posso mostrare ' + e.scartati.join(', ') + ' (servono MP4, MOV, M4V o WebM).');
    if (e.falliti && e.falliti.length) parti.push('Non sono riuscito a copiare ' + e.falliti.join(', ') + '.');
    avvisoVideo(parti.join(' '));
  } else avvisoVideo('');
  await caricaVideo();
  rifaiGalleria();
}
async function azioneVideo(b) {
  const az = b.dataset.azione;
  if (az === 'aggiungi') {
    try {
      const r = await postaVideo('/api/video/aggiungi');
      const j = await r.json();
      if (!r.ok) throw new Error(j.errore || r.status);
      seguiVideo((j.esito || {}).n || 0);
    } catch (e) { avvisoVideo('Non riesco ad aprire la scelta dei file.'); errori.push('aggiungi video: ' + e.message); }
  } else if (az === 'cartella') {
    postaVideo('/api/video/cartella').catch(() => { });
  } else if (az === 'effetto') {
    S.videoEffetto = EFFETTI[b.dataset.eff] ? b.dataset.eff : 'battito';
    document.querySelectorAll('#galLista .eff').forEach(x => x.classList.toggle('attiva', x.dataset.eff === S.videoEffetto));
    salvaPresto();
  } else if (az === 'togli') {
    const id = b.dataset.id;
    if (MIEI.togli !== id || performance.now() - MIEI.tTogli > 5000) {   // il primo clic chiede conferma
      MIEI.togli = id; MIEI.tTogli = performance.now();
      b.classList.add('conferma'); b.textContent = 'Togli? Clicca ancora';
      return;
    }
    MIEI.togli = '';
    const nome = (MIEI.lista.find(v => v.id === id) || {}).nome || 'il video';
    try {
      const r = await postaVideo('/api/video/togli', { id });
      if (!r.ok) throw new Error(r.status);
      avvisoVideo(`«${nome}» è nel Cestino: lo puoi sempre recuperare da lì.`);
    } catch (e) { avvisoVideo('Non sono riuscito a togliere il video.'); }
    await caricaVideo();
    rifaiGalleria();
  }
}
