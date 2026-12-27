// Radio Neon · «Angkor Wat» (18/12/2026): il tempio-montagna dei re khmer, al neon.
// L'alba sul fossato (all'equinozio il sole sorge sopra la torre centrale), il re Suryavarman II che nel XII secolo
// costruisce per Vishnu il monte Meru di pietra, la Zangolatura dell'oceano di latte (il grande bassorilievo del tempio:
// deva e asura tirano il serpente Vasuki avvolto al monte Mandara, che poggia sulla tartaruga Kurma), le apsara e l'amrita
// che nascono dalla schiuma, i naga a sette teste e i volti del Bayon (che sta nella vicina Angkor Thom), la giungla
// che si riprende le pietre (come a Ta Prohm) e la luce che ritorna con i monaci e le lanterne.
// Da dire con onestà: Bayon e Ta Prohm sono templi vicini, non Angkor Wat; l'allineamento con l'equinozio è noto ma
// che fosse voluto è discusso; Angkor Wat non fu mai abbandonato del tutto: i monaci buddhisti ci sono sempre rimasti.
// Figure (tiratori, Kurma, apsara, monaci, volti) scolpite con scultura.js: preparate una volta e ristampate.
'use strict';
(() => {
const { cieloStelle, acquaSacra, fra, tratto } = window.DEI;

// ---------------- attrezzi ----------------
// chiavi: [[secondo, a, b, c, …], …] → i valori a quel secondo, con passaggi morbidi
function chiavi(k, t) { let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = liscio((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); }
const PRONTE = new Map();
function pronta(nome, fare) { let c = PRONTE.get(nome); if (!c) { c = fare(); PRONTE.set(nome, c); } return c; }
function tela(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
function capovolta(c) { if (!c._giu) { const d = tela(c.width, c.height), x = d.getContext('2d'); x.translate(0, c.height); x.scale(1, -1); x.drawImage(c, 0, 0); c._giu = d; } return c._giu; }
const linea = (p, pts) => pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
// le stelle di cieloStelle senza la sua sfumatura trasparente a tutto schermo (che non cambia niente ma costa una passata intera)
function stelle(g, L, A, s, n, al = 1) {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = hash(i * 3.1) * L, y = hash(i * 7.7) * A, q = 0.35 + 0.65 * Math.abs(Math.sin(s.t * (0.4 + hash(i)) + i)); luce(g, x, y, (1.2 + 3.2 * hash(i * 1.7) ** 3) * L / 1300 * (1 + s.alti), 190 + hash(i * 5) * 130, q * al); }
  g.globalCompositeOperation = 'source-over';
}
// il velo: una tela a metà risoluzione dove va la passata più larga (e più tenue) di neon(); si stende una volta sola, in 'lighter'.
// Il bagliore largo è sfumato: a metà risoluzione non si vede la differenza, ma la scheda grafica riempie un quarto dei pixel.
function veloNuovo(L, A, sc, ox, oy) {
  const W = Math.ceil(L / 2), H = Math.ceil(A / 2); let c = PRONTE.get('velo');
  if (!c || c.width !== W || c.height !== H) { c = tela(W, H); PRONTE.set('velo', c); }
  const v = c.getContext('2d'); v.setTransform(1, 0, 0, 1, 0, 0); v.clearRect(0, 0, W, H);
  v.setTransform(sc / 2, 0, 0, sc / 2, ox / 2, oy / 2);
  return v;
}
// come neon(g, p, col, w, forza, false), con la passata larga sul velo. Sul velo i bagliori larghi si sovrappongono 'source-over'
// (non 'lighter', che sul Mac costa molto di più): con un'opacità di 0,09 la differenza è invisibile; poi il velo si stende in 'lighter'.
function neonVelo(g, v, p, col, w, forza) {
  if (forza <= 0.01) return;
  v.lineCap = g.lineCap; v.lineJoin = g.lineJoin; v.strokeStyle = col; v.globalAlpha = Math.min(1, 0.09 * forza); v.lineWidth = w * 7; v.stroke(p); v.globalAlpha = 1;
  const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.22 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.85 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}

// ---------------- il tempio, visto da ovest oltre il fossato (preparato una volta) ----------------
// unità: la base del tempio è a y = 0, la torre centrale arriva a y ≈ -1.28; x da -1.7 a 1.7
const TP = [-1.72, -1.36, 3.44, 1.42];
const bocciolo = (wb, u) => wb / 2 * (1 - Math.pow(u, 1.8)) * (1 + 0.16 * Math.sin(u * Math.PI));
// una torre a bocciolo di loto: il santuario quadrato e sopra i piani che si stringono fino alla punta
function torre(g, x, yb, wb, h, w, forza = 1) {
  const hb = h * 0.3, yt = yb - hb, hh = h - hb, bw = wb * 0.56, hw = u => bocciolo(wb, u), N = 36;
  const sag = new Path2D(), sx = new Path2D(), dx = new Path2D(), piani = new Path2D(), denti = new Path2D(), nervi = new Path2D(), porta = new Path2D();
  sag.moveTo(x - bw, yb); sag.lineTo(x - bw, yt);
  for (let i = 0; i <= N; i++) { const u = i / N; sag.lineTo(x - hw(u), yt - u * hh); }
  for (let i = N; i >= 0; i--) { const u = i / N; sag.lineTo(x + hw(u), yt - u * hh); }
  sag.lineTo(x + bw, yt); sag.lineTo(x + bw, yb); sag.closePath();
  const sf = g.createLinearGradient(x - bw, 0, x + bw, 0); sf.addColorStop(0, '#150b2e'); sf.addColorStop(0.5, '#090616'); sf.addColorStop(1, '#220d26'); g.fillStyle = sf; g.fill(sag);
  sx.moveTo(x - bw, yb); sx.lineTo(x - bw, yt); dx.moveTo(x + bw, yb); dx.lineTo(x + bw, yt);
  for (let i = 0; i <= N; i++) { const u = i / N; sx.lineTo(x - hw(u), yt - u * hh); dx.lineTo(x + hw(u), yt - u * hh); }
  for (let k = 1; k <= 10; k++) {   // i piani, con i piccoli frontoni a dente
    const u = 1 - Math.pow(1 - k / 11, 1.25), y = yt - u * hh, r = hw(u), cu = r * 0.2;
    piani.moveTo(x - r, y); piani.quadraticCurveTo(x, y + cu * 2, x + r, y);
    for (const j of [-0.92, -0.5, 0, 0.5, 0.92]) { const px = x + r * j, py = y + cu * (1 - j * j), d = hh * (0.05 - 0.025 * u); denti.moveTo(px - r * 0.07, py); denti.lineTo(px, py - d); denti.lineTo(px + r * 0.07, py); }
  }
  for (const j of [-0.62, -0.22, 0.22, 0.62]) { for (let i = 0; i <= 24; i++) { const u = i / 24 * 0.96, px = x + hw(u) * j, py = yt - u * hh + hw(u) * 0.2 * (1 - j * j); i ? nervi.lineTo(px, py) : nervi.moveTo(px, py); } }
  nervi.moveTo(x, yt - hh); nervi.lineTo(x, yt - hh - h * 0.07); cerchio(nervi, x, yt - hh - h * 0.035, wb * 0.03);
  porta.moveTo(x - bw * 0.62, yt + hb * 0.3); porta.lineTo(x, yt - hb * 0.08); porta.lineTo(x + bw * 0.62, yt + hb * 0.3);
  porta.rect(x - bw * 0.24, yb - hb * 0.62, bw * 0.48, hb * 0.62); porta.moveTo(x - bw * 0.42, yb); porta.lineTo(x - bw * 0.42, yt + hb * 0.38); porta.moveTo(x + bw * 0.42, yb); porta.lineTo(x + bw * 0.42, yt + hb * 0.38);
  neon(g, sx, hsl(192, 100, 64), w * 1.1, 0.85 * forza); neon(g, dx, hsl(38, 100, 62), w * 1.3, forza);
  neon(g, piani, hsl(28, 100, 58), w * 0.8, 0.75 * forza, false); neon(g, denti, hsl(46, 100, 64), w * 0.6, 0.6 * forza, false);
  neon(g, nervi, hsl(285, 90, 68), w * 0.6, 0.45 * forza, false); neon(g, porta, hsl(320, 100, 62), w * 0.75, 0.7 * forza, false);
}
// una galleria a colonne con il tetto a falde
function galleria(g, x0, x1, yt, yb, tt, w) {
  const p = new Path2D(), orlo = new Path2D(), cornice = new Path2D(), colonne = new Path2D(), tegole = new Path2D(), d = yb - yt;
  const sagoma = q => { q.moveTo(x0, yb); q.lineTo(x0, yt); q.lineTo(x0 + tt * 1.3, yt - tt); q.lineTo(x1 - tt * 1.3, yt - tt); q.lineTo(x1, yt); q.lineTo(x1, yb); };
  sagoma(p); p.closePath(); sagoma(orlo);
  const sf = g.createLinearGradient(0, yt - tt, 0, yb); sf.addColorStop(0, '#1a0b30'); sf.addColorStop(1, '#08060f'); g.fillStyle = sf; g.fill(p);
  for (const y of [yt, yt + d * 0.13, yb - d * 0.09]) { cornice.moveTo(x0, y); cornice.lineTo(x1, y); }
  const n = Math.round((x1 - x0) / 0.042);
  for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * (x1 - x0) / n; colonne.moveTo(cx, yt + d * 0.2); colonne.lineTo(cx, yb - d * 0.12); if (i % 2) { for (let k = 1; k < 4; k++) { const bx = cx + (x1 - x0) / n * k / 4; colonne.moveTo(bx, yt + d * 0.45); colonne.lineTo(bx, yb - d * 0.2); } } }
  const m = Math.round((x1 - x0) / 0.02);
  for (let i = 0; i <= m; i++) { const u = i / m, tx = lerp(x0 + tt * 1.3, x1 - tt * 1.3, u), k = (u - 0.5) * 0.6; tegole.moveTo(tx, yt - tt); tegole.lineTo(tx + k * tt, yt); }
  neon(g, orlo, hsl(318, 100, 64), w * 1.1, 0.95); neon(g, cornice, hsl(192, 100, 66), w * 0.7, 0.6, false);
  neon(g, colonne, hsl(272, 90, 68), w * 0.6, 0.55, false); neon(g, tegole, hsl(300, 90, 62), w * 0.5, 0.35, false);
}
function tempioTela(P) {
  const [bx, by, bw, bh] = TP, c = tela(bw * P, bh * P), g = c.getContext('2d'); g.setTransform(P, 0, 0, P, -bx * P, -by * P); g.lineJoin = g.lineCap = 'round';
  const w = 1.25 / P;
  for (const x of [-0.4, 0.4]) torre(g, x, -0.665, 0.14, 0.33, w, 0.7);       // le due torri d'angolo dietro
  torre(g, 0, -0.665, 0.25, 0.6, w);                                            // la torre centrale: il monte Meru
  for (const x of [-0.53, 0.53]) torre(g, x, -0.655, 0.17, 0.38, w);          // le due torri d'angolo davanti
  galleria(g, -0.58, 0.58, -0.64, -0.47, 0.05, w);
  const sc = new Path2D(); for (let y = -0.47; y > -0.64; y -= 0.0075) { sc.moveTo(-0.045, y); sc.lineTo(0.045, y); } sc.moveTo(-0.05, -0.47); sc.lineTo(-0.05, -0.64); sc.moveTo(0.05, -0.47); sc.lineTo(0.05, -0.64);
  neon(g, sc, hsl(36, 100, 60), w * 0.6, 0.7, false);   // la scala ripida del terzo piano
  for (const x of [-0.81, 0.81]) torre(g, x, -0.5, 0.1, 0.2, w, 0.8);
  galleria(g, -0.88, 0.88, -0.47, -0.29, 0.045, w);
  for (const x of [-1.13, 1.13]) torre(g, x, -0.315, 0.08, 0.14, w, 0.75);
  galleria(g, -1.2, 1.2, -0.29, -0.12, 0.04, w);
  torre(g, 0, -0.14, 0.24, 0.3, w); for (const x of [-0.92, 0.92]) torre(g, x, -0.14, 0.12, 0.18, w, 0.8);   // le porte (gopura)
  galleria(g, -1.64, 1.64, -0.12, 0, 0.035, w);
  g.fillStyle = '#07050d'; g.fillRect(-1.72, 0, 3.44, 0.06); const b = new Path2D(); b.moveTo(-1.72, 0.004); b.lineTo(1.72, 0.004); b.moveTo(-1.72, 0.03); b.lineTo(1.72, 0.03); neon(g, b, hsl(190, 100, 62), w * 0.8, 0.6, false);
  return c;
}
// quanto è largo il tempio all'altezza y (per la riga di luce della costruzione)
const larghezza = y => y > -0.12 ? 1.64 : y > -0.29 ? 1.2 : y > -0.47 ? 0.88 : y > -0.66 ? 0.58 : y > -0.86 ? 0.62 : Math.max(0.01, bocciolo(0.25, (-0.86 - y) / 0.42) * 1.1);

// la giungla: due file di chiome e le palme da zucchero (preparata una volta)
const JG = [-3.7, -1.0, 7.4, 1.06];
function palma(g, x, alt, lean, w, r) {
  const cx = x + lean, cy = -alt, tr = new Path2D(), fr = new Path2D(), punte = new Path2D();
  tr.moveTo(x, 0.04); tr.quadraticCurveTo(x + lean * 0.2, -alt * 0.5, cx, cy);
  g.strokeStyle = '#05080a'; g.lineWidth = 0.016; g.stroke(tr); neon(g, tr, hsl(32, 90, 52), w * 0.7, 0.45, false);
  g.fillStyle = '#04090a'; g.beginPath(); g.ellipse(cx, cy + 0.01, 0.05, 0.035, 0, 0, TAU); g.fill();
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 1.08 + i / 25 * Math.PI * 1.16 + r() * 0.12, l = (0.1 + 0.05 * r()) * (0.75 + 0.25 * Math.abs(Math.cos(a))), ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l * 0.7 + 0.045 * Math.cos(a) ** 2;
    fr.moveTo(cx, cy); fr.quadraticCurveTo(cx + Math.cos(a) * l * 0.6, cy + Math.sin(a) * l * 0.4 - 0.01, ex, ey);
    for (const d of [-0.18, 0.18]) { punte.moveTo(ex, ey); punte.lineTo(ex + Math.cos(a + d) * 0.03, ey + Math.sin(a + d) * 0.025); }
  }
  neon(g, fr, hsl(140, 100, 52), w * 0.7, 0.6, false); neon(g, punte, hsl(85, 100, 58), w * 0.5, 0.5, false);
}
function selvaTela(P) {
  const [bx, by, bw, bh] = JG, c = tela(bw * P, bh * P), g = c.getContext('2d'); g.setTransform(P, 0, 0, P, -bx * P, -by * P); g.lineJoin = g.lineCap = 'round';
  const w = 1.2 / P, r = caso(5);
  for (const [f, h] of [[0, 178], [1, 152]]) {
    const p = new Path2D(), orlo = new Path2D(); let primo = true;
    for (let x = bx; x <= bx + bw + 0.06; x += 0.055) {
      const ax = Math.abs(x), top = -(0.07 + (f ? 0.28 : 0.5) * liscio((ax - 0.95) / 1.5) + 0.06 * rumore(x * 4 + f * 9, f) + (f ? 0 : 0.06));
      if (primo) { p.moveTo(x, 0.06); p.lineTo(x, top); orlo.moveTo(x, top); primo = false; }
      else { const cy = top - 0.03 - 0.03 * hash(x * 31 + f); p.quadraticCurveTo(x - 0.027, cy, x, top); orlo.quadraticCurveTo(x - 0.027, cy, x, top); }
    }
    p.lineTo(bx + bw + 0.06, 0.06); p.closePath(); g.fillStyle = f ? '#06120f' : '#040b12'; g.fill(p);
    neon(g, orlo, hsl(h, 100, 55), w * 0.9, f ? 0.6 : 0.4, false);
    if (f === 0) for (const [x, a, l] of [[-1.42, 0.42, 0.03], [1.5, 0.48, -0.02], [-2.05, 0.6, 0.04], [2.3, 0.62, -0.03]]) palma(g, x, a, l, w, r);
  }
  for (const [x, a, l] of [[-3.35, 0.78, 0.05], [-2.9, 0.64, -0.03], [-2.5, 0.86, 0.04], [-1.82, 0.7, -0.02], [1.84, 0.68, 0.03], [2.6, 0.84, -0.04], [3.0, 0.62, 0.02], [3.4, 0.76, -0.03]]) palma(g, x, a, l, w, r);
  return c;
}
// la riva vicina, con l'erba
const RV = [-3.7, 0.5, 7.4, 0.8];
const rivaY = x => 0.585 + 0.025 * Math.sin(x * 2.3) + 0.02 * rumore(x * 3, 2);
function rivaTela(P) {
  const [bx, by, bw, bh] = RV, c = tela(bw * P, bh * P), g = c.getContext('2d'); g.setTransform(P, 0, 0, P, -bx * P, -by * P); g.lineCap = 'round';
  const w = 1.1 / P, r = caso(9), p = new Path2D(), orlo = new Path2D(), erba = [new Path2D(), new Path2D()];
  p.moveTo(bx, by + bh); for (let x = bx; x <= bx + bw; x += 0.02) { p.lineTo(x, rivaY(x)); x === bx ? orlo.moveTo(x, rivaY(x)) : orlo.lineTo(x, rivaY(x)); } p.lineTo(bx + bw, by + bh); p.closePath();
  const sf = g.createLinearGradient(0, 0.55, 0, 1.3); sf.addColorStop(0, '#050a10'); sf.addColorStop(1, '#010103'); g.fillStyle = sf; g.fill(p);
  for (let i = 0; i < 1400; i++) { const x = bx + r() * bw, y = rivaY(x) + 0.004 + r() * 0.03, h = 0.015 + 0.05 * r() * r(), a = (r() - 0.5) * 0.5; const q = erba[i % 2]; q.moveTo(x, y); q.quadraticCurveTo(x + a * h * 0.3, y - h * 0.6, x + a * h, y - h); }
  neon(g, orlo, hsl(170, 100, 55), w, 0.5, false); neon(g, erba[0], hsl(130, 100, 50), w * 0.6, 0.45, false); neon(g, erba[1], hsl(95, 100, 55), w * 0.6, 0.35, false);
  return c;
}
// riflesso nell'acqua: la tela capovolta a strisce che ondeggiano. asse = la riga dello specchio; da ya a yb (in unità) la parte visibile
function riflesso(g, c, box, P, asse, ya, yb, N, s, al, sopra = -9) {
  const giu = capovolta(c), [bx, by, bw, bh] = box, H = c.height, dh = (yb - ya) / N;
  g.globalAlpha = al;
  for (let k = 0; k < N; k++) {
    const r0 = ya + k * dh, o0 = 2 * asse - r0 - dh, o1 = 2 * asse - r0;   // la striscia mostra la parte di tela tra o0 e o1
    const a = Math.max(o0, by, sopra), b = Math.min(o1, by + bh); if (b <= a) continue;
    const sy = H - (b - by) * P, sh = (b - a) * P, off = Math.sin(s.t * 1.7 + k * 0.85) * 0.006 * (1 + k * 0.12) * (1 + s.bassi * 1.5);
    g.drawImage(giu, 0, sy, c.width, sh, bx + off, 2 * asse - b, bw, b - a);
  }
  g.globalAlpha = 1;
}

// ---------------- le figure scolpite ----------------
function scolpita({ punti, R, volumi = [], versi, n, lun, h, ht, P, box, luce = [-0.62, -0.55, 0.55], taglio = [0.95, -0.15, 0.15], seme = 7, passi = 4, sat = 85 }) {
  const poly = scuCurva(punti, passi), ril = scuRilievo(poly, R, volumi, 110), peli = scuPelo(ril, { n, lun, versi, luce, taglio, seme, arruffa: 0.3 });
  const [bx, by, bw, bh] = box, c = tela(bw * P, bh * P), g = c.getContext('2d'); g.setTransform(P, 0, 0, P, -bx * P, -by * P);
  g.fillStyle = hsl(h + 20, 50, 5, 0.94); g.fill(scuCammino(poly));
  scuStampaPelo(g, peli, h, ht, 1.25 / P, null, sat);
  scuOrlo(g, poly, [[-0.85, -0.45, ht, 0.9], [0.9, -0.3, h, 0.6]], 1.3 / P);
  return { c, box, poly };
}
// un tiratore della corda (asura o deva): piedi in (0,0), alto 1, guarda verso +x e si piega all'indietro
const TIRATORE = [[-0.14, -1.08], [-0.075, -0.96], [-0.055, -0.9], [-0.065, -0.84], [-0.08, -0.8], [0, -0.745], [0.14, -0.685], [0.25, -0.655], [0.285, -0.62], [0.25, -0.585], [0.12, -0.615], [0, -0.655], [-0.035, -0.625], [0.005, -0.5], [0.045, -0.42], [0.125, -0.25], [0.18, -0.045], [0.25, -0.005], [0.25, 0.01], [0.14, 0.01], [0.1, -0.2], [0, -0.33], [-0.06, -0.2], [-0.1, -0.05], [-0.05, -0.005], [-0.05, 0.01], [-0.19, 0.01], [-0.165, -0.1], [-0.145, -0.24], [-0.125, -0.4], [-0.165, -0.44], [-0.13, -0.55], [-0.18, -0.7], [-0.17, -0.79], [-0.15, -0.84], [-0.2, -0.9], [-0.205, -0.96]];
function tiratore(h, ht, seme) {
  return scolpita({ punti: TIRATORE, R: 0.05, P: 420, box: [-0.32, -1.14, 0.66, 1.18], h, ht, seme, n: 3400, lun: 0.026,
    volumi: [[-0.13, -0.9, 0.05, 0.06, 0.04], [-0.09, -0.68, 0.06, 0.09, 0.035], [0.05, -0.3, 0.04, 0.1, 0.025, -0.5], [-0.13, -0.2, 0.03, 0.09, 0.02], [0.12, -0.66, 0.1, 0.025, 0.02, 0.3]],
    versi: [[-0.13, -0.95, 0.1, -1], [-0.1, -0.7, 0.2, -1], [0.12, -0.66, 1, 0.2], [0.08, -0.3, 0.3, 1], [-0.12, -0.2, 0.1, 1], [-0.12, -0.48, 0.15, 1]] });
}
// Kurma, la tartaruga avatar di Vishnu, di fianco: centro del guscio in (0,0)
const KURMA = [[-0.54, 0.01], [-0.5, -0.08], [-0.4, -0.22], [-0.22, -0.32], [0, -0.35], [0.22, -0.32], [0.4, -0.22], [0.5, -0.08], [0.53, -0.01], [0.58, -0.04], [0.66, -0.075], [0.74, -0.085], [0.8, -0.055], [0.8, -0.005], [0.72, 0.02], [0.6, 0.03], [0.5, 0.05], [0.63, 0.13], [0.6, 0.17], [0.42, 0.09], [0.1, 0.085], [-0.36, 0.075], [-0.5, 0.15], [-0.56, 0.12], [-0.48, 0.05], [-0.6, 0.035], [-0.58, 0.015]];
function kurmaTela() {
  const f = scolpita({ punti: KURMA, R: 0.1, P: 520, box: [-0.66, -0.4, 1.52, 0.62], h: 165, ht: 45, seme: 31, n: 5200, lun: 0.03,
    volumi: [[0, -0.15, 0.36, 0.17, 0.09], [0.74, -0.04, 0.05, 0.04, 0.02], [0.56, 0.1, 0.06, 0.03, 0.015, 0.6]],
    versi: [[0, -0.3, 1, 0], [-0.4, -0.15, 0.4, -1], [0.4, -0.15, 0.4, 1], [0.7, -0.04, 1, 0], [0.55, 0.1, 0.6, 0.8], [-0.48, 0.1, -0.6, 0.8]] });
  const g = f.c.getContext('2d'), sc = new Path2D(), [bx, by] = f.box, P = 520;   // le piastre del guscio
  g.setTransform(P, 0, 0, P, -bx * P, -by * P);
  for (let k = 1; k <= 3; k++) { const q = k / 3.6; sc.moveTo(-0.5 * q - 0.02, 0); sc.bezierCurveTo(-0.45 * q, -0.4 * q - 0.02, 0.45 * q, -0.4 * q - 0.02, 0.5 * q + 0.02, 0); }
  for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36; sc.moveTo(Math.cos(a) * 0.12, -0.02 + Math.sin(a) * 0.1); sc.lineTo(Math.cos(a) * 0.5, -0.01 + Math.sin(a) * 0.34); }
  g.save(); g.clip(scuCammino(f.poly)); neon(g, sc, hsl(165, 100, 60), 1.6 / P, 0.6, false); g.restore();
  return f;
}
// l'apsara che danza: di fronte, ginocchia piegate in fuori, una mano alzata con le dita piegate all'indietro, corona a tre punte
const APSARA = [[0, -1.14], [0.025, -1.0], [0.07, -1.065], [0.066, -0.96], [0.058, -0.9], [0.045, -0.83], [0.035, -0.8], [0.12, -0.765], [0.25, -0.82], [0.285, -0.94], [0.32, -1.0], [0.355, -0.99], [0.33, -0.955], [0.268, -0.915], [0.228, -0.765], [0.13, -0.7], [0.12, -0.66], [0.08, -0.56], [0.15, -0.465], [0.205, -0.3], [0.225, -0.2], [0.185, -0.06], [0.255, -0.012], [0.255, 0.01], [0.1, 0.01], [0.108, -0.12], [0.1, -0.2], [0.035, -0.225], [0, -0.11], [-0.035, -0.225], [-0.1, -0.2], [-0.108, -0.12], [-0.1, 0.01], [-0.255, 0.01], [-0.255, -0.012], [-0.185, -0.06], [-0.225, -0.2], [-0.195, -0.3], [-0.125, -0.465], [-0.07, -0.56], [-0.11, -0.66], [-0.12, -0.7], [-0.215, -0.66], [-0.255, -0.67], [-0.295, -0.76], [-0.335, -0.79], [-0.35, -0.765], [-0.31, -0.72], [-0.27, -0.62], [-0.24, -0.6], [-0.12, -0.765], [-0.035, -0.8], [-0.045, -0.83], [-0.058, -0.9], [-0.066, -0.96], [-0.07, -1.065], [-0.025, -1.0]];
const GIOIE = [[0, -1.12], [0.07, -1.05], [-0.07, -1.05], [0, -0.74], [-0.05, -0.75], [0.05, -0.75], [0, -0.52], [0.27, -0.92], [-0.29, -0.72], [0.2, -0.03], [-0.2, -0.03]];
function apsaraTela() {
  const f = scolpita({ punti: APSARA, R: 0.045, P: 460, box: [-0.4, -1.2, 0.8, 1.23], h: 30, ht: 305, seme: 53, n: 4200, lun: 0.022, passi: 4,
    volumi: [[0, -0.89, 0.05, 0.06, 0.03], [0.05, -0.67, 0.035, 0.03, 0.02], [-0.05, -0.67, 0.035, 0.03, 0.02], [0.08, -0.4, 0.08, 0.06, 0.02], [-0.06, -0.4, 0.08, 0.06, 0.02]],
    versi: [[0, -1.0, 0, -1], [0, -0.68, 0, 1], [0.24, -0.86, 0.3, -1], [-0.26, -0.68, -0.6, -0.8], [0, -0.42, 0.05, 1], [0.17, -0.2, -0.2, 1], [-0.17, -0.2, 0.2, 1], [0, -0.18, 0, 1]] });
  const g = f.c.getContext('2d'), d = new Path2D(), P = 460, [bx, by] = f.box; g.setTransform(P, 0, 0, P, -bx * P, -by * P);
  // pieghe del sampot, cintura, collana: righe incise di luce
  for (let i = -4; i <= 4; i++) { const x = i * 0.03; d.moveTo(x * 0.7, -0.47); d.quadraticCurveTo(x * 1.2, -0.35, x * 1.7 + (i % 2) * 0.01, -0.24); }
  d.moveTo(-0.1, -0.5); d.quadraticCurveTo(0, -0.47, 0.13, -0.5); d.moveTo(-0.11, -0.47); d.quadraticCurveTo(0, -0.44, 0.14, -0.47);
  d.moveTo(-0.06, -0.79); d.quadraticCurveTo(0, -0.72, 0.06, -0.79); d.moveTo(-0.08, -0.785); d.quadraticCurveTo(0, -0.7, 0.08, -0.785);
  neon(g, d, hsl(42, 100, 66), 1.2 / P, 0.55, false);
  return f;
}
// il monaco che cammina verso sinistra, con la ciotola
const MONACO = [[0, -1.0], [-0.06, -0.96], [-0.078, -0.89], [-0.06, -0.83], [-0.045, -0.8], [-0.1, -0.77], [-0.13, -0.63], [-0.2, -0.53], [-0.215, -0.48], [-0.13, -0.46], [-0.135, -0.3], [-0.155, -0.08], [-0.21, -0.005], [-0.21, 0.01], [-0.08, 0.01], [0, -0.06], [0.08, 0.01], [0.17, 0.01], [0.155, -0.07], [0.145, -0.3], [0.125, -0.56], [0.115, -0.73], [0.075, -0.795], [0.04, -0.82], [0.072, -0.9], [0.055, -0.97]];
function monacoTela() {
  return scolpita({ punti: MONACO, R: 0.06, P: 300, box: [-0.26, -1.04, 0.48, 1.07], h: 26, ht: 48, seme: 71, n: 2200, lun: 0.03, sat: 95,
    volumi: [[-0.005, -0.9, 0.06, 0.07, 0.04], [-0.02, -0.6, 0.1, 0.15, 0.03]],
    versi: [[0, -0.9, 0, -1], [-0.05, -0.65, 0.5, 1], [0.05, -0.5, 0.35, 1], [0, -0.2, 0.05, 1], [-0.16, -0.5, -1, 0.3]] });
}
function stampa(g, f, x, y, H, flip, rot, al) {
  if (al <= 0.01) return; const [bx, by, bw, bh] = f.box;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(flip * H, H); g.globalAlpha = Math.min(1, al); scuStampa(g, f.c, bx, by, bw, bh); g.restore();
}

// ---------------- i naga ----------------
// il ventaglio di teste del naga: base in (x,y), grande k; flip -1 = specchiato
function nagaCappa(g, x, y, k, flip, t, s, al, n, w) {
  if (al <= 0.01) return;
  g.save(); g.translate(x, y); g.scale(k * flip, k); g.globalAlpha = Math.min(1, al); const lw = w / k, dA = 0.27, A0 = -Math.PI / 2;
  const a1 = A0 - dA * (n - 1) / 2 - 0.28, a2 = A0 + dA * (n - 1) / 2 + 0.28, au = new Path2D(), fiamme = new Path2D();
  au.moveTo(Math.cos(a1) * 0.3, Math.sin(a1) * 0.3 + 0.08);
  for (let i = 0; i <= 48; i++) { const a = lerp(a1, a2, i / 48), r = 1.16 + (i % 2 ? 0.1 + 0.04 * Math.sin(t * 3 + i) : 0); au.lineTo(Math.cos(a) * r, Math.sin(a) * r); if (i % 2) { fiamme.moveTo(Math.cos(a) * 1.0, Math.sin(a) * 1.0); fiamme.lineTo(Math.cos(a) * r, Math.sin(a) * r); } }
  au.lineTo(Math.cos(a2) * 0.3, Math.sin(a2) * 0.3 + 0.08); au.closePath();
  g.fillStyle = 'rgba(8,6,18,0.92)'; g.fill(au); neon(g, au, hsl(42, 100, 60), lw * 1.2, 0.85 * al); neon(g, fiamme, hsl(28, 100, 58), lw * 0.7, 0.5 * al, false);
  const colli = new Path2D(), teste = new Path2D(), sq = new Path2D(), occhi = [];
  for (let i = 0; i < n; i++) {
    const a = A0 + (i - (n - 1) / 2) * dA + 0.035 * Math.sin(t * 1.3 + i * 1.7), c = Math.cos(a), si = Math.sin(a), q = 0.9 + 0.04 * s.bassi;
    const H = (u, v) => [c * (q + u) - si * v, si * (q + u) + c * v];
    colli.moveTo(-0.06 + i * 0.02 - 0.06, 0.1); colli.quadraticCurveTo(c * 0.4 - 0.04, si * 0.45, ...H(-0.14, -0.05)); colli.lineTo(...H(-0.14, 0.05)); colli.quadraticCurveTo(c * 0.4 + 0.04, si * 0.45, -0.06 + i * 0.02 + 0.06, 0.1);
    linea(teste, [H(-0.15, -0.045), H(-0.08, -0.07), H(0.0, -0.09), H(0.1, -0.075), H(0.17, -0.03), H(0.19, 0), H(0.17, 0.03), H(0.1, 0.075), H(0.0, 0.09), H(-0.08, 0.07), H(-0.15, 0.045)]); teste.closePath();
    sq.moveTo(...H(-0.12, 0)); sq.lineTo(...H(0.16, 0)); for (let j = 0; j < 3; j++) { const u = -0.1 + j * 0.06; sq.moveTo(...H(u, -0.06)); sq.quadraticCurveTo(...H(u + 0.03, 0), ...H(u, 0.06)); }
    occhi.push(H(0.08, -0.035), H(0.08, 0.035));
  }
  g.fillStyle = 'rgba(4,14,16,0.95)'; g.fill(colli); neon(g, colli, hsl(170, 100, 55), lw * 0.8, 0.7 * al, false);
  g.fill(teste); neon(g, teste, hsl(168, 100, 62), lw, al); neon(g, sq, hsl(150, 100, 60), lw * 0.6, 0.55 * al, false);
  g.globalCompositeOperation = 'lighter'; for (const [ex, ey] of occhi) luce(g, ex, ey, 0.022 * (1 + s.colpo * 0.6), 18, al);
  g.restore(); g.globalCompositeOperation = 'source-over';
}

// ---------------- i tempi della storia ----------------
//  I 0-13 · II 13-28 · III 28-45 · IV 45-59 · V 59-73 · VI 73-87 · VII 87-100
const CAM1 = [[0, 0, -0.52, 0.62], [6, 0, -0.5, 0.7], [12.8, 0, -0.62, 0.9], [13, 0, -0.45, 0.68], [19, 0, -0.42, 0.7], [22, 0, -0.44, 0.7], [27.5, 0, -0.5, 0.76],
  [73, 0.82, -0.36, 1.9], [80, 0.74, -0.4, 2.1], [86, 0.45, -0.45, 1.5], [91, 0, -0.48, 0.8], [100, 0, -0.44, 0.7]];
const CIELO = [[0, 250, 60, 4, 275, 55, 9, 320, 60, 17], [6, 246, 60, 7, 290, 55, 16, 340, 75, 30], [12.8, 232, 60, 12, 305, 55, 27, 22, 95, 46],
  [13, 226, 70, 3, 222, 60, 6, 214, 60, 10], [21, 226, 70, 3, 222, 60, 6, 214, 60, 11], [26, 250, 60, 7, 290, 55, 15, 330, 70, 28], [28, 250, 60, 7, 290, 55, 15, 330, 70, 28],
  [73, 240, 60, 4, 250, 55, 9, 200, 50, 14], [86, 240, 60, 5, 260, 55, 11, 230, 50, 16], [88, 248, 60, 5, 280, 55, 11, 320, 60, 18], [94, 238, 60, 10, 300, 55, 23, 14, 90, 40], [100, 228, 55, 14, 300, 55, 29, 30, 95, 50]];
const PIANTA = [[1.4, 1.2, 205], [1.3, 1.1, 190], [1.22, 1.02, 300], [0.62, 0.54, 318], [0.5, 0.42, 280], [0.38, 0.33, 40], [0.22, 0.22, 30]];
// le radici del fico strangolatore: tre alberi sopra le gallerie
const RADICI = (() => {
  const r = caso(77), out = [];
  for (const [bx, by, n] of [[0.92, -0.33, 15], [0.36, -0.505, 10], [1.38, -0.145, 7]]) for (let i = 0; i < n; i++) {
    const pts = []; let x = bx + (r() - 0.5) * 0.11, y = by - 0.03, vx = (r() - 0.5) * 0.01; const dir = r() < 0.5 ? -1 : 1, w = 0.005 + 0.013 * r() * r() + (i < 3 ? 0.008 : 0);
    for (let k = 0; k < 140; k++) {
      if (y < 0.02) { vx = vx * 0.92 + (r() - 0.5) * 0.004 + (x - bx) * 0.004; x += vx; y += 0.0065 + 0.002 * r(); }
      else { x += dir * 0.008; y = 0.02 + 0.006 * Math.sin(k * 0.5); if (Math.abs(x - bx) > 0.3 + 0.3 * r()) break; }
      pts.push([x, y]);
    }
    out.push({ pts, w, d: r() * 3 + (bx > 1 ? 2 : bx < 0.5 ? 1 : 0), h: [72, 52, 95][i % 3] });
  }
  return out;
})();
const TRANS = [[13, 228, 70, 4], [28, 195, 40, 88], [59, 250, 60, 3], [66.9, 270, 50, 3], [73, 160, 60, 3]];   // i veli tra le stanze

scena({
  id: 'angkor', nome: 'Angkor Wat', tema: 'Dèi e re antichi', foto: 8,
  storia: [['Alba sul fossato', 13], ['Il monte Meru di pietra', 15], ["La zangolatura dell'oceano di latte", 17], ["Le apsara e l'amrita", 14], ['I naga e i volti del Bayon', 14], ['La giungla si riprende le pietre', 14], ['La luce ritorna', 13]],
  disegna(g, L, A, s, st) {
    const t = s.ts, U = Math.min(L, A * 1.78), P = U < 900 ? 520 : 960;
    // le figure pesanti si preparano un po' prima che servano, una per fotogramma
    scuPrepara(t, [[14, () => pronta('tir-a', () => tiratore(320, 30, 11))], [15.5, () => pronta('tir-d', () => tiratore(190, 48, 13))], [17, () => pronta('kurma', kurmaTela)],
      [32, () => pronta('apsara', apsaraTela)], [48, () => pronta('volto', () => scuVolto(240, { righe: 112, h: 36, ht: 190, chiuso: [0.85, 0.85], eta: 0, spessore: 1.1 }))],
      [62, () => pronta('monaco', monacoTela)]]);
    if (t < 28.0 || t >= 73) tempio(g, L, A, s, st, t, U, P);
    else if (t < 59) zangolatura(g, L, A, s, st, t, U);
    else naghe(g, L, A, s, st, t, U, P);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    for (const [tc, h, sa, l] of TRANS) { const v = 1 - Math.abs(t - tc) / 0.8; if (v > 0) { g.globalAlpha = liscio(v); g.fillStyle = hsl(h, sa, l); g.fillRect(0, 0, L, A); g.globalAlpha = 1; } }
  },
});

// ---------------- stanza 1: il tempio sul fossato (atti I, II, VI, VII) ----------------
function tempio(g, L, A, s, st, t, U, P) {
  const [cx, cy, z] = chiavi(CAM1, t), sc = 0.3 * U * z, ox = L / 2 - cx * sc, oy = A * 0.58 - cy * sc, X = v => ox + v * sc, Y = v => oy + v * sc;
  const mondo = () => g.setTransform(sc, 0, 0, sc, ox, oy), schermo = () => g.setTransform(1, 0, 0, 1, 0, 0), w = Math.max(1, A / 700) / sc, bat = s.colpo;
  const T = pronta('tempio' + P, () => tempioTela(P)), J = pronta('selva' + P, () => selvaTela(P)), R = pronta('riva' + P, () => rivaTela(P));
  const progetto = t >= 13 && t < 28, piano = progetto ? fra(t, 13.2, 15.5) * (1 - fra(t, 21, 23)) : 0, piega = fra(t, 17.5, 21.5);
  const vede = progetto ? fra(t, 21, 24) : 1, yr = progetto ? lerp(0.08, -1.37, fra(t, 20.5, 26.6)) : -9;
  const radici = t >= 73 ? fra(t, 73.3, 75) * (1 - fra(t, 87.5, 93)) : 0, giorni = t >= 73 ? tratto(t, 74, 87.5, 2) : 0, sole = t < 13 ? fra(t, 1, 11) : t >= 87 ? fra(t, 88, 99) : -1;
  // il cielo
  const c = chiavi(CIELO, t), yo = Y(0.03), sf = g.createLinearGradient(0, 0, 0, yo);
  sf.addColorStop(0, hsl(c[0], c[1], c[2])); sf.addColorStop(0.6, hsl(c[3], c[4], c[5])); sf.addColorStop(1, hsl(c[6], c[7], c[8])); g.fillStyle = sf; g.fillRect(0, 0, L, A);
  if (giorni > 0) {   // i giorni che passano veloci: luce e buio, stelle che girano
    const d = 0.5 + 0.5 * Math.sin((t - 74) * 2.6); g.globalAlpha = giorni * d * 0.55; g.fillStyle = '#3a7da0'; g.fillRect(0, 0, L, yo); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; g.lineWidth = Math.max(1, A / 600); const px = L * 0.12, py = -A * 0.1, giro = (t - 74) * 0.3;
    for (let i = 0; i < 46; i++) { const r = A * (0.2 + 1.3 * hash(i * 3.7)), a0 = hash(i * 1.3) * TAU; g.strokeStyle = hsl(200 + 80 * hash(i), 80, 75, 0.5 * giorni * (1 - d * 0.7)); g.beginPath(); g.arc(px, py, r, a0, a0 + giro); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
  stelle(g, L, A, s, 110, progetto ? 0.8 : t < 13 ? 1 - fra(t, 3, 11) : t > 87 ? 0.6 * (1 - fra(t, 89, 95)) : 0.3);
  // il sole dell'equinozio, che sorge proprio sopra la torre centrale
  mondo();
  if (sole >= 0) {
    const sy = lerp(0.12, -1.52, sole), r = 0.085, cima = fra(sy, -1.2, -1.42) * (1 - fra(sy, -1.42, -1.55));
    g.globalCompositeOperation = 'lighter'; luce(g, 0, sy, 0.9 * (1 + 0.15 * s.bassi), 22, 0.45); luce(g, 0, sy, 0.35, 35, 0.6 + cima * 0.4);
    const ra = new Path2D(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + s.t * 0.05, l = 0.05 + 0.18 * s.v[(i * 3) % 48] + cima * 0.12; ra.moveTo(Math.cos(a) * (r + 0.04) , sy + Math.sin(a) * (r + 0.04)); ra.lineTo(Math.cos(a) * (r + 0.04 + l), sy + Math.sin(a) * (r + 0.04 + l)); }
    neon(g, ra, hsl(32, 100, 60), w * 1.2, 0.55 + 0.3 * bat, false);
    const d = g.createRadialGradient(0, sy, 0, 0, sy, r); d.addColorStop(0, '#fffbe8'); d.addColorStop(0.55, '#ffd27a'); d.addColorStop(1, '#ff7a3c'); g.globalCompositeOperation = 'source-over'; g.fillStyle = d; g.beginPath(); g.arc(0, sy, r, 0, TAU); g.fill();
    const an = new Path2D(); cerchio(an, 0, sy, r * 1.25); cerchio(an, 0, sy, r * (1.5 + 0.2 * bat)); neon(g, an, hsl(40, 100, 64), w, 0.7, false);
    if (cima > 0.01) { g.globalCompositeOperation = 'lighter'; const sp = g.createLinearGradient(-0.04, 0, 0.04, 0); sp.addColorStop(0, 'rgba(255,190,90,0)'); sp.addColorStop(0.5, `rgba(255,210,130,${0.35 * cima})`); sp.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = sp; g.fillRect(-0.04, sy, 0.08, -sy + 0.03); g.globalCompositeOperation = 'source-over'; }
  }
  // la giungla dietro, il tempio (che sale piano per piano mentre si costruisce)
  if (vede > 0) { g.globalAlpha = vede; g.drawImage(J, JG[0], JG[1], JG[2], JG[3]); g.globalAlpha = 1; }
  if (yr < 0.06) {
    const dim = 1 - 0.3 * radici * (1 - fra(t, 87, 92));
    g.globalAlpha = dim;
    if (yr > TP[1]) { const sy = (yr - TP[1]) * P; g.drawImage(T, 0, sy, T.width, T.height - sy, TP[0], yr, TP[2], TP[1] + TP[3] - yr); }
    else g.drawImage(T, TP[0], TP[1], TP[2], TP[3]);
    g.globalAlpha = 1;
  }
  // il progetto: la pianta del tempio (il mondo in piccolo: il fossato è l'oceano, il centro il monte Meru) che si piega e diventa la base
  if (piano > 0.01) {
    g.save(); g.translate(0, lerp(-0.5, 0.15, piega)); g.scale(1, lerp(1, 0.1, piega));
    const gr = new Path2D(); for (let i = -14; i <= 14; i++) { gr.moveTo(i * 0.1, -1.4); gr.lineTo(i * 0.1, 1.4); gr.moveTo(-1.4, i * 0.1); gr.lineTo(1.4, i * 0.1); }
    g.strokeStyle = hsl(205, 80, 50, 0.12 * piano); g.lineWidth = w * 0.6; g.stroke(gr);
    PIANTA.forEach(([hw, hh, h], i) => {
      const p = new Path2D(), per = 4 * (hw + hh), k = fra(t, 13.3 + i * 0.45, 14.8 + i * 0.45); p.rect(-hw, -hh, hw * 2, hh * 2);
      g.setLineDash([per * k + 1e-4, per * 2]); neon(g, p, hsl(h, 100, 62), w * (i < 3 ? 1.2 : 1), piano * (0.75 + 0.3 * s.medi), i > 2);
    });
    g.setLineDash([]);
    const ex = new Path2D(), k = fra(t, 16, 18);   // la strada rialzata da ovest, le gallerie a croce, le cinque torri
    ex.moveTo(-0.04, 1.4); ex.lineTo(-0.04, 0.54); ex.moveTo(0.04, 1.4); ex.lineTo(0.04, 0.54); ex.moveTo(0, -0.33); ex.lineTo(0, 0.54); ex.moveTo(-0.5, 0.2); ex.lineTo(0.5, 0.2);
    ex.moveTo(-0.22, 0); ex.lineTo(0.22, 0); ex.moveTo(0, -0.22); ex.lineTo(0, 0.22); for (const [x, y, r] of [[0, 0, 0.065], [-0.18, -0.18, 0.045], [0.18, -0.18, 0.045], [-0.18, 0.18, 0.045], [0.18, 0.18, 0.045]]) { ex.rect(x - r, y - r, r * 2, r * 2); cerchio(ex, x, y, r * 0.6); }
    ex.rect(-0.3, 0.7, 0.1, 0.07); ex.rect(0.2, 0.7, 0.1, 0.07);
    neon(g, ex, hsl(45, 100, 62), w, piano * k * (0.8 + 0.4 * bat), false);
    g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, 0.35 * (1 + bat * 0.4), 40, piano * k * 0.5); g.globalCompositeOperation = 'source-over';
    g.restore();
  }
  // la riga di luce che costruisce, e i blocchi di arenaria che arrivano dalle cave (lungo i canali)
  if (progetto && yr < 0.06 && yr > -1.38) {
    const lw = larghezza(yr) + 0.04, ri = new Path2D(); ri.moveTo(-lw, yr); ri.lineTo(lw, yr); neon(g, ri, hsl(42, 100, 66), w * 1.5, 0.9 + 0.4 * bat);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 60; i++) { const u = (hash(i * 1.7) + s.t * (0.5 + hash(i))) % 1, lato = i % 2 ? 1 : -1, tx = (hash(i * 5.3) * 2 - 1) * lw, x = lerp(lato * 2.4, tx, u * u), y = lerp(0.3 - hash(i) * 0.2, yr, u) - Math.sin(u * Math.PI) * 0.35; luce(g, x, y, 0.02 + 0.015 * hash(i * 3), 30 + 20 * hash(i), Math.sin(u * Math.PI) * 0.8); }
    for (let i = 0; i < 24; i++) { const x = (hash(i * 9.1 + Math.floor(s.t * 8)) * 2 - 1) * lw; luce(g, x, yr - 0.01, 0.018 + 0.03 * bat, 45, 0.8); }
    g.globalCompositeOperation = 'source-over';
  }
  // il fico strangolatore: tronchi, chioma e radici che scendono sulle pietre (VI)
  if (radici > 0.01) {
    const ve = veloNuovo(L, A, sc, ox, oy);   // il bagliore largo di foglie e radici
    for (const [bx, by, h0, n] of [[0.92, -0.33, 0.5, 0], [0.36, -0.505, 0.36, 1], [1.38, -0.145, 0.52, 2]]) {
      const cr = fra(t, 73.3 + n, 77 + n) * radici, top = by - h0 * cr, tr = new Path2D(), cort = new Path2D();
      // il tronco: contrafforti larghi in basso, fusto che si torce, rami in cima
      const larg = u => 0.022 + 0.045 * Math.pow(1 - u, 2.2), tor = u => 0.025 * Math.sin(u * 4 + n);
      for (let k = 0; k <= 20; k++) { const u = k / 20; (k ? tr.lineTo(bx - larg(u) + tor(u), lerp(by, top, u)) : tr.moveTo(bx - larg(u) + tor(u), by)); }
      for (let k = 20; k >= 0; k--) { const u = k / 20; tr.lineTo(bx + larg(u) + tor(u), lerp(by, top, u)); } tr.closePath();
      for (let j = -5; j <= 5; j++) { const q0 = j / 5.5; cort.moveTo(bx + q0 * larg(0) + tor(0), by); for (let k = 1; k <= 18; k++) { const u = k / 18, q = Math.sin(q0 * 1.4 + u * (2 + n) * (j % 2 ? 1 : -1)) / Math.sin(1.4); cort.lineTo(bx + q * larg(u) * 0.95 + tor(u), lerp(by, top, u)); } }
      for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.42, l = (0.12 + 0.1 * hash(j + n * 7)) * cr; cort.moveTo(bx + tor(1), top + 0.01); cort.quadraticCurveTo(bx + tor(1) + Math.cos(a) * l * 0.5, top + Math.sin(a) * l * 0.3, bx + tor(1) + Math.cos(a) * l, top + Math.sin(a) * l * 0.75); }
      g.globalAlpha = radici; g.fillStyle = '#060b07'; g.fill(tr); g.globalAlpha = 1;
      ve.globalCompositeOperation = 'destination-out'; ve.globalAlpha = radici; ve.fill(tr); ve.globalAlpha = 1; ve.globalCompositeOperation = 'source-over';   // il tronco copre anche i bagliori di prima
      neonVelo(g, ve, cort, hsl(70, 90, 55), w * 0.8, radici * 0.6);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) { const a = hash(i * 2.1 + n) * TAU, r = 0.1 + 0.22 * hash(i * 4.7 + n); luce(g, bx + Math.cos(a) * r * 1.3 + 0.01 * Math.sin(s.t + i), top - 0.12 + Math.sin(a) * r * 0.55, 0.03 + 0.03 * hash(i), 100 + 40 * hash(i * 3), cr * 0.3 * (0.6 + s.alti)); }
      g.globalCompositeOperation = 'source-over';
      const fo = new Path2D(); for (let i = 0; i < 70; i++) { const a = hash(i * 5.3 + n) * TAU, r = 0.04 + 0.26 * Math.sqrt(hash(i * 1.9 + n)), x = bx + tor(1) + Math.cos(a) * r * 1.3 + 0.006 * Math.sin(s.t * 1.5 + i), y = top - 0.12 + Math.sin(a) * r * 0.55, b = hash(i * 3.3) * TAU, q = 0.022 * cr; fo.moveTo(x, y); fo.quadraticCurveTo(x + Math.cos(b + 0.5) * q, y + Math.sin(b + 0.5) * q, x + Math.cos(b) * q * 1.6, y + Math.sin(b) * q * 1.6); fo.quadraticCurveTo(x + Math.cos(b - 0.5) * q, y + Math.sin(b - 0.5) * q, x, y); }
      neonVelo(g, ve, fo, hsl(125, 100, 55), w * 0.7, radici * cr * (0.5 + 0.3 * s.medi));
    }
    const gr = [new Path2D(), new Path2D(), new Path2D()], scure = [];
    for (const R of RADICI) {
      const k = fra(t, 73.8 + R.d, 81.5 + R.d) * radici, n = Math.floor(R.pts.length * k); if (n < 2) continue;
      const p = new Path2D(), pts = R.pts.slice(0, n); linea(p, pts); scure.push([p, R.w]); linea(gr[R.h === 72 ? 0 : R.h === 52 ? 1 : 2], pts);
    }
    g.strokeStyle = '#050906'; for (const [p, lw] of scure) { g.globalAlpha = radici; g.lineWidth = lw; g.stroke(p); } g.globalAlpha = 1;
    ve.lineCap = g.lineCap; ve.lineJoin = g.lineJoin; ve.globalCompositeOperation = 'destination-out'; for (const [p, lw] of scure) { ve.globalAlpha = radici; ve.lineWidth = lw; ve.stroke(p); } ve.globalAlpha = 1; ve.globalCompositeOperation = 'source-over';   // le radici scure coprono il bagliore dei tronchi
    ve.globalCompositeOperation = 'lighter';   // le radici sul velo si sommano come nell'originale (in 'source-over' l'attacco delle radici veniva più chiaro)
    gr.forEach((p, i) => neonVelo(g, ve, p, hsl([72, 48, 96][i], 95, 56), w * 0.9, radici * (0.65 + 0.3 * s.medi)));
    ve.globalCompositeOperation = 'source-over';
    schermo(); g.globalCompositeOperation = 'lighter'; g.drawImage(ve.canvas, 0, 0, ve.canvas.width * 2, ve.canvas.height * 2); mondo();
    g.globalCompositeOperation = 'lighter';   // il muschio e le spore
    for (let i = 0; i < 70; i++) { const x = -0.2 + 1.9 * hash(i * 3.3), y = -0.6 + 0.65 * hash(i * 7.1), u = (s.t * 0.1 + hash(i)) % 1; luce(g, x + 0.02 * Math.sin(s.t + i), y - u * 0.1, 0.012 + 0.01 * hash(i), 110, radici * Math.sin(u * Math.PI) * 0.7); }
    g.globalCompositeOperation = 'source-over';
  }
  // il fossato: l'acqua scura, il riflesso del tempio e della giungla
  schermo();
  if (vede > 0) {
    acquaSacra(g, L, A, s, yo, 250, 280, vede);
    mondo(); g.globalCompositeOperation = 'lighter';
    riflesso(g, J, JG, P, 0.03, 0.03, 0.6, 14, s, 0.3 * vede);
    if (yr < 0.06) riflesso(g, T, TP, P, 0.03, 0.03, 0.6, 22, s, 0.42 * vede * (1 - 0.3 * radici), progetto ? yr : -9);
    if (sole >= 0) { const sy = lerp(0.12, -1.52, sole); for (let i = 0; i < 14; i++) { const y = 0.06 + (0.06 - sy) * (i / 14) * 0.35; if (y > 0.58) break; luce(g, 0.015 * Math.sin(s.t * 2 + i * 1.3), y, 0.06 * (1 - i / 16), 30, 0.35 * (1 - i / 14)); } }
    // fior di loto rosa sull'acqua (I e VII)
    const loti = t < 13 ? 1 - fra(t, 11, 13) : t > 87 ? fra(t, 88, 91) : 0;
    if (loti > 0.01) {
      const p = new Path2D(); for (let i = 0; i < 9; i++) { const x = -2 + i * 0.5 + 0.15 * hash(i), y = 0.2 + 0.3 * hash(i * 3), q = 0.025 + 0.01 * hash(i * 7), ap = 0.7 + 0.3 * s.medi; for (let j = -2; j <= 2; j++) { const a = -Math.PI / 2 + j * 0.42 * ap; p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(a - 0.3) * q * 1.2, y + Math.sin(a - 0.3) * q, x + Math.cos(a) * q * 1.6, y + Math.sin(a) * q * 1.4); p.quadraticCurveTo(x + Math.cos(a + 0.3) * q * 1.2, y + Math.sin(a + 0.3) * q, x, y); } p.moveTo(x - q * 2.2, y + q * 0.3); p.quadraticCurveTo(x, y + q * 0.9, x + q * 2.2, y + q * 0.3); }
      neon(g, p, hsl(330, 100, 68), w, loti * 0.8, false);
    }
    // le lanterne sul fossato (VII)
    const lan = t > 87 ? fra(t, 89, 93) : 0;
    if (lan > 0.01) for (let i = 0; i < 30; i++) { const x = ((hash(i * 4.3) * 5 + (t - 89) * 0.025 * (0.5 + hash(i))) % 5) - 2.5, y = 0.1 + 0.44 * hash(i * 1.9), q = 0.6 + 0.4 * Math.sin(s.t * 3 + i) * s.alti; luce(g, x, y, 0.035 * (0.7 + q * 0.5), 32, lan * 0.9); g.globalAlpha = lan * 0.25; g.drawImage(bagliore(30), x - 0.012, y, 0.024, 0.12 * (1 + s.bassi)); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = vede; g.drawImage(R, RV[0], RV[1], RV[2], RV[3]); g.globalAlpha = 1;
    // i quindici ombrelli del re, in processione sulla riva (II)
    const om = progetto ? fra(t, 21.5, 24) : 0;
    if (om > 0.01) {
      const p = new Path2D(), fr = new Path2D();
      for (let i = 0; i < 15; i++) { const x = -2.2 + i * 0.3 + (t - 21) * 0.05, y = rivaY(x) - 0.01, c = y - 0.34 - 0.02 * Math.sin(s.t * 2 + i); p.moveTo(x, y); p.lineTo(x, c); for (let k = 0; k < 3; k++) { const r = 0.05 + k * 0.022, yy = c + k * 0.03; p.moveTo(x - r, yy); p.quadraticCurveTo(x, yy - 0.04, x + r, yy); for (let j = -2; j <= 2; j++) { fr.moveTo(x + j * r / 2.2, yy - 0.004); fr.lineTo(x + j * r / 2.2, yy + 0.014); } } }
      neon(g, p, hsl(42, 100, 62), w, om * 0.85); neon(g, fr, hsl(320, 100, 64), w * 0.7, om * 0.6, false);
    }
    // i monaci in arancione che camminano sulla riva (VII)
    const mo = t > 87 ? fra(t, 90, 92.5) : 0;
    if (mo > 0.01) { const M = pronta('monaco', monacoTela); for (let i = 0; i < 5; i++) { const x = 2.6 - (t - 90) * 0.11 - i * 0.2, y = rivaY(x) + 0.03; stampa(g, M, x, y + 0.004 * Math.sin(s.t * 5 + i * 2), 0.21, 1, 0.02 * Math.sin(s.t * 5 + i * 2), mo); } }
  }
  schermo(); g.globalCompositeOperation = 'source-over';
  // nebbia del mattino sopra l'acqua e lucciole
  g.globalCompositeOperation = 'lighter';
  const ne = t < 13 ? 1 - fra(t, 8, 13) : t > 87 ? 0.6 : progetto ? 0 : 0.35;
  for (let i = 0; i < 6; i++) { const x = ((hash(i) + s.t * 0.004 * (1 + i % 3)) % 1.4 - 0.2) * L; g.globalAlpha = 0.12 * ne * vede; g.drawImage(bagliore(i % 2 ? 280 : 200), x - L * 0.3, yo - A * 0.05, L * 0.6, A * 0.1); }
  g.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const u = (hash(i * 7.3) + s.t * 0.03) % 1; luce(g, ((hash(i * 2.9) + 0.02 * Math.sin(s.t * 0.7 + i)) % 1) * L, yo - A * 0.25 * hash(i * 3.1) + Math.sin(s.t + i) * 6, Math.max(1, A / 400) * (1 + s.alti * 2), 85, vede * (progetto ? 0.2 : 0.6) * Math.sin(u * Math.PI)); }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- stanza 2: la zangolatura dell'oceano di latte (atti III e IV) ----------------
const CAM2 = [[28, 0, -0.4, 0.74], [33, 0, -0.36, 0.78], [37.5, 0.1, 0.08, 1.55], [41.5, 0, -0.36, 0.78], [45, 0, -0.4, 0.78], [50, 0, -0.55, 0.85], [54.5, 0, -0.5, 0.95], [59, 0, -0.5, 0.72]];
const monteR = y => 0.05 + 0.17 * Math.pow(clamp((y + 1.05) / 1.07, 0, 1), 0.85);
function zangolatura(g, L, A, s, st, t, U) {
  const [cx, cy, z] = chiavi(CAM2, t), sc = 0.3 * U * z, ox = L / 2 - cx * sc, oy = A * 0.55 - cy * sc, Y = v => oy + v * sc;
  const mondo = () => g.setTransform(sc, 0, 0, sc, ox, oy), w = Math.max(1, A / 700) / sc, bat = s.colpo;
  const om = 1.1, ang = 1.25 * Math.sin((t - 28) * om), vel = Math.cos((t - 28) * om), scorre = 0.07 * Math.sin((t - 28) * om);
  const gira = 1 - fra(t, 46, 49.5), apsare = fra(t, 46.5, 48), fregio = fra(t, 55, 57.5);
  // il cielo e la luce che viene dal mare di latte
  cieloStelle(g, L, A, s, '#05021a', '#1d0b38', 150, 0.9);
  mondo(); g.globalCompositeOperation = 'lighter';
  luce(g, 0, 0, 2.4, 260, 0.35 + 0.15 * s.bassi); luce(g, 0, -0.5, 1.2, 200, 0.25 * gira + 0.4 * apsare * (1 - fregio));
  g.globalCompositeOperation = 'source-over';
  const F = { a: pronta('tir-a', () => tiratore(320, 30, 11)), d: pronta('tir-d', () => tiratore(190, 48, 13)), k: pronta('kurma', kurmaTela) };
  // la spirale di Vasuki attorno al monte: un giro e mezzo dietro e davanti
  const yv0 = -0.46, yv1 = -0.2, giri = 2.5, spire = [[], []];
  for (let i = 0; i <= 120; i++) { const u = i / 120, th = u * giri * TAU + ang * 2 - Math.PI / 2, y = lerp(yv0, yv1, u) + 0.03 * Math.cos(th), r = monteR(y) + 0.025; spire[Math.cos(th) > 0 ? 1 : 0].push([Math.sin(th) * r, y, i]); }
  const corpo = (pts, al) => {   // il corpo del serpente: scuro, a squame, con l'orlo di luce
    if (al <= 0.01) return; const p = new Path2D(); let prima = -9;
    for (const [x, y, i] of pts) { i === prima + 1 ? p.lineTo(x, y) : p.moveTo(x, y); prima = i; }
    g.globalAlpha = al; g.strokeStyle = '#04140e'; g.lineWidth = 0.045; g.stroke(p);
    g.globalCompositeOperation = 'lighter'; g.setLineDash([0.008, 0.012]); g.lineDashOffset = -scorre * 3; g.strokeStyle = hsl(150, 90, 45, 0.45); g.lineWidth = 0.036; g.stroke(p); g.setLineDash([]); g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over'; neon(g, p, hsl(160, 100, 62), w * 1.1, al * (0.7 + 0.3 * s.medi), false);
  };
  if (gira > 0.01) {
    corpo(spire[0], 0.6 * gira);
    // il monte Mandara che gira
    const mo = new Path2D(); mo.moveTo(-monteR(0.0), 0.0); for (let i = 0; i <= 30; i++) { const y = lerp(0, -1.05, i / 30); mo.lineTo(-monteR(y), y); } for (let i = 30; i >= 0; i--) { const y = lerp(0, -1.05, i / 30); mo.lineTo(monteR(y), y); } mo.closePath();
    g.globalAlpha = gira; const sf = g.createLinearGradient(-0.22, 0, 0.22, 0); sf.addColorStop(0, '#1a0c33'); sf.addColorStop(0.5, '#0a0618'); sf.addColorStop(1, '#2a0c2a'); g.fillStyle = sf; g.fill(mo); g.globalAlpha = 1;
    const cr = [new Path2D(), new Path2D()];
    for (let j = 0; j < 16; j++) { let prima = false; for (let i = 0; i <= 26; i++) { const y = lerp(-0.02, -1.0, i / 26), th = j / 16 * TAU + ang + y * 1.4, x = monteR(y) * Math.sin(th), vis = Math.cos(th) > 0.05; if (vis) { const q = cr[Math.cos(th) > 0.6 ? 1 : 0]; prima ? q.lineTo(x, y) : q.moveTo(x, y); prima = true; } else prima = false; } }
    neon(g, cr[0], hsl(280, 90, 60), w * 0.7, 0.45 * gira, false); neon(g, cr[1], hsl(300, 100, 68), w * 0.8, 0.75 * gira, false);
    neon(g, mo, hsl(265, 100, 66), w * 1.1, 0.7 * gira, false);
    // in cima, il disco di Vishnu che gira
    const ch = new Path2D(), yc = -1.13, rc = 0.075 * (1 + 0.08 * bat); cerchio(ch, 0, yc, rc); cerchio(ch, 0, yc, rc * 0.35); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + s.t * 1.5; ch.moveTo(Math.cos(a) * rc * 0.35, yc + Math.sin(a) * rc * 0.35); ch.lineTo(Math.cos(a) * rc, yc + Math.sin(a) * rc); ch.moveTo(Math.cos(a) * rc, yc + Math.sin(a) * rc); ch.lineTo(Math.cos(a + 0.13) * rc * 1.35, yc + Math.sin(a + 0.13) * rc * 1.35); }
    neon(g, ch, hsl(45, 100, 62), w * 1.1, gira * (0.8 + 0.4 * bat));
    g.globalCompositeOperation = 'lighter'; luce(g, 0, yc, 0.25 * (1 + bat * 0.5), 45, 0.6 * gira); g.globalCompositeOperation = 'source-over';
  }
  // Kurma sotto il monte, mezzo nel latte
  stampa(g, F.k, 0, 0.28, 0.82, 1, 0.01 * Math.sin(s.t * 0.6), 1);
  // il mare di latte: velo bianco-lilla sopra la superficie, onde che girano attorno al monte, schiuma
  const ml = g.createLinearGradient(0, 0, 0, 1.4); ml.addColorStop(0, 'rgba(150,140,210,0.30)'); ml.addColorStop(0.25, 'rgba(40,30,90,0.62)'); ml.addColorStop(1, 'rgba(8,4,26,0.92)'); g.fillStyle = ml; g.fillRect(-6, 0.0, 12, 2);
  const ond = [new Path2D(), new Path2D()];
  for (let i = 0; i < 16; i++) { const r = 0.3 + i * 0.16, a0 = (t * 0.9 / (1 + i * 0.25)) * (i % 2 ? 1 : -1) + i * 1.7 + ang * 0.5, q = ond[i % 2]; for (let k = 0; k <= 28; k++) { const a = a0 + k / 28 * 2.4, x = Math.cos(a) * r * 1.2, y = 0.01 + Math.abs(Math.sin(a)) * r * 0.1 + 0.006 * Math.sin(a * 6 + t * 3); k ? q.lineTo(x, y) : q.moveTo(x, y); } }
  neon(g, ond[0], hsl(200, 60, 86), w * 0.9, 0.55 + 0.4 * s.medi, false); neon(g, ond[1], hsl(275, 70, 82), w * 0.9, 0.45 + 0.4 * s.alti, false);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 110; i++) { const a = hash(i) * TAU + t * 0.4 * (i % 2 ? 1 : -1), r = 0.25 + 2.2 * hash(i * 3.3), u = (hash(i * 5.1) + s.t * 0.4) % 1, alto = (gira * 0.25 + apsare * 0.4) * Math.sin(u * Math.PI) * (0.5 + bat); luce(g, Math.cos(a) * r * 1.2, Math.abs(Math.sin(a)) * r * 0.1 - alto * hash(i * 2.2) * 0.4, 0.014 + 0.018 * hash(i * 9), 200 + 80 * hash(i), 0.6); }
  g.globalCompositeOperation = 'source-over';
  if (gira > 0.01) {
    corpo(spire[1], gira);
    // la corda: a sinistra la testa (gli asura), a destra la coda (i deva)
    const lato = (v, al) => {
      const x0 = v * (monteR(v < 0 ? yv0 : yv1) + 0.02), y0 = v < 0 ? yv0 : yv1, p = [];
      for (let i = 0; i <= 50; i++) { const u = i / 50, x = lerp(x0, v * 2.05, u), y = lerp(y0, -0.3, Math.min(1, u * 3)) + 0.03 * Math.sin(u * Math.PI) + 0.006 * Math.sin(u * 30 - t * 4); p.push([x + scorre * u, y, i]); }
      corpo(p, al); return p[50];
    };
    const testa = lato(-1, gira), coda = lato(1, gira);
    // i tiratori: si piegano indietro a turno, come nel bassorilievo
    for (let i = 6; i >= 0; i--) {
      const pa = clamp(-vel, 0, 1), pd = clamp(vel, 0, 1), dx = 0.012 * Math.sin(s.t * 2 + i);
      stampa(g, F.a, -0.62 - i * 0.205 + scorre, 0.0, 0.47, 1, -0.05 - 0.13 * pa + dx, gira * (1 - i * 0.06));
      stampa(g, F.d, 0.62 + i * 0.205 + scorre, 0.0, 0.47, -1, 0.05 + 0.13 * pd + dx, gira * (1 - i * 0.06));
    }
    nagaCappa(g, testa[0] - 0.02, testa[1] - 0.03, 0.2, -1, t, s, gira, 5, w);
    const cd = new Path2D(); spirale(cd, coda[0] + 0.05, coda[1] - 0.06, 0.07, 0.005, 1.6, Math.PI, -1); neon(g, cd, hsl(160, 100, 62), w * 1.4, gira * 0.8, false);
  }
  // IV: l'amrita in un vaso d'oro sale dalla schiuma; dalle onde nascono le apsara
  const vs = fra(t, 46, 50.5) * (1 - fra(t, 55, 57));
  if (vs > 0.01) {
    const vy = lerp(0.1, -1.0, fra(t, 46, 50.5)), v = new Path2D(), q = 0.11;
    v.ellipse(0, vy, q, q * 0.82, 0, 0.35, Math.PI - 0.35, true); v.moveTo(-q * 0.4, vy - q * 0.73); v.lineTo(-q * 0.3, vy - q * 1.15); v.lineTo(q * 0.3, vy - q * 1.15); v.lineTo(q * 0.4, vy - q * 0.73);
    v.moveTo(-q * 0.52, vy - q * 1.15); v.lineTo(q * 0.52, vy - q * 1.15); for (let k = 0; k < 4; k++) { const y = vy - q * (1.25 + k * 0.28), r = q * 0.42 * (1 - k * 0.22); v.moveTo(-r, y); v.quadraticCurveTo(0, y - q * 0.3, r, y); } v.moveTo(0, vy - q * 2.4); v.lineTo(0, vy - q * 2.8);
    v.moveTo(-q * 0.85, vy + q * 0.05); v.quadraticCurveTo(0, vy + q * 0.35, q * 0.85, vy + q * 0.05);
    g.fillStyle = hsl(35, 60, 8, vs * 0.9); g.beginPath(); g.ellipse(0, vy, q, q * 0.82, 0, 0, TAU); g.fill();
    neon(g, v, hsl(44, 100, 62), w * 1.3, vs * (0.9 + 0.3 * bat));
    g.globalCompositeOperation = 'lighter'; luce(g, 0, vy, 0.5 * (1 + 0.3 * s.bassi), 40, vs * 0.6);
    for (let i = 0; i < 40; i++) { const u = (hash(i * 3.1) + s.t * 0.35) % 1, x = (hash(i) - 0.5) * 0.18 + Math.sin(u * 6 + i) * 0.03 * u; luce(g, x, vy + q + u * 1.1, 0.02 * (1 - u * 0.5), 46, vs * (1 - u) * fra(t, 49, 50.5)); }
    const ra = new Path2D(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + s.t * 0.1, l = 0.25 + 0.4 * s.v[i * 2]; ra.moveTo(Math.cos(a) * 0.17, vy + Math.sin(a) * 0.17); ra.lineTo(Math.cos(a) * (0.17 + l), vy + Math.sin(a) * (0.17 + l)); } neon(g, ra, hsl(48, 100, 66), w * 0.8, vs * 0.35, false);
    g.globalCompositeOperation = 'source-over';
  }
  if (apsare > 0.01 && fregio < 0.99) {
    const Ap = pronta('apsara', apsaraTela), via = 1 - fregio;
    [-1.2, -0.62, 0.62, 1.2, 0].forEach((x, i) => {
      const n = fra(t, 46.8 + i * 0.9, 49.5 + i * 0.9), y = lerp(0.75, 0.02, n) + 0.015 * Math.sin(s.t * 1.8 + i), H = i === 4 ? 0.62 : 0.78, rot = 0.06 * Math.sin(s.t * 1.1 + i * 1.3) * (1 + s.medi), fl = i % 2 ? -1 : 1;
      if (i === 4 && t < 51) return;   // la quinta nasce sotto il vaso, dopo
      g.globalCompositeOperation = 'lighter'; luce(g, x, y - H * 0.5, H * 0.75, 300, n * 0.4 * via * (1 - n * 0.5) + 0.15 * bat * via); g.globalCompositeOperation = 'source-over';
      stampa(g, Ap, x, y, H, fl, rot, n * via);
      g.globalCompositeOperation = 'lighter'; const c = Math.cos(rot), si = Math.sin(rot);
      for (const [jx, jy] of GIOIE) { const px = jx * fl * H, py = jy * H; luce(g, x + px * c - py * si, y + px * si + py * c, 0.015 + 0.012 * bat, 45, n * via * (0.6 + 0.4 * s.alti)); }
      for (let k = 0; k < 12; k++) { const u = (hash(k * 2.3 + i) + s.t * 0.5) % 1; luce(g, x + (hash(k + i * 7) - 0.5) * 0.3, y - u * 0.5, 0.012, 200, (1 - n) * 0.8 * Math.sin(u * Math.PI)); }
      g.globalCompositeOperation = 'source-over';
    });
  }
  // fine IV: le apsara diventano il fregio sulle pareti del tempio (ce ne sono più di 1.700 scolpite)
  if (fregio > 0.01) {
    const Ap = pronta('apsara', apsaraTela), fa = new Path2D();
    for (let r = 0; r < 3; r++) { const y = -0.95 + r * 0.42; fa.moveTo(-3, y + 0.03); fa.lineTo(3, y + 0.03); fa.moveTo(-3, y - 0.37); fa.lineTo(3, y - 0.37); for (let i = -7; i <= 7; i++) { const x = i * 0.27 + (r % 2) * 0.135; stampa(g, Ap, x, y, 0.32, i % 2 ? 1 : -1, 0.05 * Math.sin(s.t * 1.2 + i + r), fregio * (0.55 + 0.45 * Math.sin(s.t * 1.5 - Math.abs(i) * 0.4 + r) ** 2)); } }
    neon(g, fa, hsl(318, 100, 64), w, fregio * 0.7, false);
  }
}

// le forme fisse della balaustra-naga (lato v) e di una torre del Bayon: calcolate una volta sola
function balaustra(v, yH) {
  const su = [], giu = [], pali = new Path2D(), sq = new Path2D();
  for (let zz = 20; zz >= 1; zz /= 1.07) { const x = v * 1.22 / zz, yt = yH + 0.5 / zz, sp = 0.07 / zz; su.push([x, yt - sp]); giu.push([x, yt + sp]); }
  const c = new Path2D(); linea(c, su.concat(giu.slice().reverse())); c.closePath(); const or = new Path2D(); linea(or, su); const ob = new Path2D(); linea(ob, giu);
  for (let zz = 1.3; zz < 18; zz *= 1.22) { const x = v * 1.22 / zz, yt = yH + 0.5 / zz; pali.moveTo(x, yt + 0.07 / zz); pali.lineTo(x, yH + 0.82 / zz); }
  for (let zz = 1.02; zz < 14; zz *= 1.045) { const x = v * 1.22 / zz, yt = yH + 0.5 / zz, q = 0.05 / zz; sq.moveTo(x - q * 0.5, yt - q * 0.6); sq.quadraticCurveTo(x + v * q * 0.4, yt, x - q * 0.5, yt + q * 0.6); }
  const nx = v * 1.22, ny = yH + 0.42, col = new Path2D(); col.moveTo(nx - 0.07, ny + 0.08); col.quadraticCurveTo(nx - 0.08 * v, ny - 0.1, nx - 0.05, ny - 0.22); col.lineTo(nx + 0.05, ny - 0.22); col.quadraticCurveTo(nx + 0.08 * v, ny - 0.1, nx + 0.07, ny + 0.08); col.closePath();
  return { c, or, ob, pali, sq, col, nx, ny };
}
function torreBayon(fx, fy, q) {
  const tor = new Path2D(), yb = fy - q * 1.25, hh = q * 2.6;
  for (let k = 0; k < 8; k++) { const u = k / 8, y = yb - u * hh, r = bocciolo(q * 2.6, u); tor.moveTo(fx - r, y); tor.quadraticCurveTo(fx, y + r * 0.25, fx + r, y); }
  const sg = new Path2D(); for (let i = 0; i <= 24; i++) { const u = i / 24; sg.lineTo(fx - bocciolo(q * 2.6, u), yb - u * hh); } for (let i = 24; i >= 0; i--) { const u = i / 24; sg.lineTo(fx + bocciolo(q * 2.6, u), yb - u * hh); }
  const blocco = new Path2D(), giunti = new Path2D(); blocco.rect(fx - q * 1.32, yb, q * 2.64, fy + q * 1.58 - yb);
  for (let k = 1; k < 9; k++) { const y = yb + k * (fy + q * 1.58 - yb) / 9; giunti.moveTo(fx - q * 1.32, y); giunti.lineTo(fx - q * 1.0, y); giunti.moveTo(fx + q * 1.0, y); giunti.lineTo(fx + q * 1.32, y); }
  const di = new Path2D(); di.moveTo(fx - q * 0.95, fy - q * 0.62); di.quadraticCurveTo(fx, fy - q * 0.78, fx + q * 0.95, fy - q * 0.62); for (let k = -4; k <= 4; k++) { const x = fx + k * q * 0.2, y = fy - q * 0.7 + Math.abs(k) * q * 0.018; di.moveTo(x - q * 0.08, y); di.quadraticCurveTo(x, y - q * 0.28, x + q * 0.08, y); }
  const b = new Path2D(); b.rect(fx - q * 1.3, fy + q * 1.55, q * 2.6, q * 0.12); b.rect(fx - q * 1.45, fy + q * 1.67, q * 2.9, q * 0.14);
  return { tor, sg, blocco, giunti, di, b };
}
// ---------------- stanza 3: i naga della strada rialzata e i volti del Bayon (atto V) ----------------
const CAM3 = [[59, 0, -0.22, 0.82], [66.9, -0.32, -0.12, 1.22], [67, 0, -0.3, 0.86], [73, 0, -0.3, 1.04]];
function naghe(g, L, A, s, st, t, U, P) {
  const [cx, cy, z] = chiavi(CAM3, t), sc = 0.3 * U * z, ox = L / 2 - cx * sc, oy = A * 0.55 - cy * sc, Y = v => oy + v * sc;
  const mondo = () => g.setTransform(sc, 0, 0, sc, ox, oy), w = Math.max(1, A / 700) / sc, bat = s.colpo;
  if (t < 66.9) {
    // prima dell'alba, la strada rialzata verso il tempio: le balaustre sono due naga lunghissimi
    const yH = 0.0, T = pronta('tempio' + P, () => tempioTela(P)), sf = g.createLinearGradient(0, 0, 0, Y(yH));
    sf.addColorStop(0, '#04031a'); sf.addColorStop(0.7, '#1a0d3c'); sf.addColorStop(1, '#5a1e5a'); g.fillStyle = sf; g.fillRect(0, 0, L, Math.max(0, Y(yH)));
    stelle(g, L, A, s, 120, 0.8);
    mondo(); g.globalCompositeOperation = 'lighter'; luce(g, 0, yH - 0.2, 1.1, 320, 0.4 + 0.15 * s.bassi); g.globalCompositeOperation = 'source-over';
    const k = 0.3; g.drawImage(T, TP[0] * k, yH + TP[1] * k, TP[2] * k, TP[3] * k);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05040f'; g.fillRect(0, Y(yH), L, A); acquaSacra(g, L, A, s, Y(yH), 260, 300, 0.9); mondo();
    const strada = new Path2D(), pav = new Path2D(); strada.moveTo(-0.06, yH); strada.lineTo(0.06, yH); strada.lineTo(1.6, 0.9); strada.lineTo(-1.6, 0.9); strada.closePath();
    g.fillStyle = '#0a0716'; g.fill(strada); for (let i = 0; i < 16; i++) { const y = yH + 0.9 / Math.pow(1.22, i - ((t - 59) * 0.8 % 1)); pav.moveTo(-1.6 * (y - yH) / 0.9, y); pav.lineTo(1.6 * (y - yH) / 0.9, y); }
    neon(g, pav, hsl(270, 80, 55), w * 0.6, 0.35, false);
    for (const v of [-1, 1]) {
      const { c, or, ob, pali, sq, col, nx, ny } = pronta('balaustra' + v, () => balaustra(v, yH));   // forme fisse: preparate una volta
      g.fillStyle = '#04120f'; g.fill(c); neon(g, pali, hsl(285, 80, 60), w * 0.7, 0.45, false); neon(g, or, hsl(165, 100, 60), w, 0.85); neon(g, ob, hsl(185, 100, 55), w * 0.8, 0.5, false); neon(g, sq, hsl(150, 100, 58), w * 0.6, 0.4 + 0.4 * s.medi, false);
      g.globalCompositeOperation = 'lighter'; for (let zz = 1.3; zz < 18; zz *= 1.22) luce(g, v * 1.22 / zz, yH + 0.43 / zz, 0.05 / zz * (1 + bat), 35, 0.7); g.globalCompositeOperation = 'source-over';
      // la testa alzata all'inizio della balaustra: sette teste a ventaglio
      g.fillStyle = '#04120f'; g.fill(col); neon(g, col, hsl(165, 100, 58), w, 0.7, false);
      nagaCappa(g, nx, ny - 0.2, 0.42 * (1 + 0.02 * s.bassi), v, t, s, fra(t, 59.2, 61), 7, w);
    }
  } else {
    // i volti del Bayon: torri con quattro volti sereni, gli occhi socchiusi (in Angkor Thom, accanto ad Angkor Wat)
    const V = pronta('volto', () => scuVolto(240, { righe: 112, h: 36, ht: 190, chiuso: [0.85, 0.85], eta: 0, spessore: 1.1 }));
    const sf = g.createLinearGradient(0, 0, 0, A); sf.addColorStop(0, '#0a0420'); sf.addColorStop(1, '#2a0e2e'); g.fillStyle = sf; g.fillRect(0, 0, L, A);
    stelle(g, L, A, s, 80, 0.5);
    mondo();
    const ap = fra(t, 67.3, 69.8);
    for (const [fx, fy, q, al, fl] of [[-1.0, -0.08, 0.24, 0.55, -1], [1.0, -0.08, 0.24, 0.55, 1], [0, -0.2, 0.36, 1, 1]]) {
      // la torre sopra il volto: piani che si stringono come un bocciolo
      const { tor, sg, blocco, giunti, di, b } = pronta('bayon' + fx, () => torreBayon(fx, fy, q));   // forme fisse: preparate una volta
      g.globalAlpha = ap; g.fillStyle = '#0b0618'; g.fill(sg); g.fill(blocco); g.globalAlpha = 1; neon(g, sg, hsl(38, 100, 60), w, ap * al * 0.8, false); neon(g, tor, hsl(300, 90, 62), w * 0.7, ap * al * 0.55, false);
      neon(g, blocco, hsl(270, 90, 62), w * 0.8, ap * al * 0.55, false); neon(g, giunti, hsl(250, 80, 60), w * 0.5, ap * al * 0.35, false);
      g.save(); g.translate(fx, fy); g.scale(fl * q / V.px, q / V.px); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ap * al * (0.85 + 0.15 * s.medi); g.drawImage(V.tela, -V.ox, -V.oy); g.restore(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      neon(g, di, hsl(42, 100, 62), w * 0.8, ap * al * (0.6 + 0.4 * s.medi), false);
      neon(g, b, hsl(318, 100, 62), w, ap * al * 0.6, false);
    }
    // la luce che passa sui volti a tempo, e la nebbia che sale dalla giungla
    g.globalCompositeOperation = 'lighter';
    const lx = Math.sin(s.t * 0.4) * 1.2; luce(g, lx, -0.25, 0.7, 40, ap * (0.2 + 0.25 * bat));
    for (let i = 0; i < 7; i++) { const x = ((hash(i * 3) + s.t * 0.006 * (1 + i % 3)) % 1) * 4 - 2; g.globalAlpha = 0.16 * ap; g.drawImage(bagliore(i % 2 ? 290 : 250), x - 1, 0.25 + 0.12 * hash(i * 5) - 0.12, 2, 0.24); }
    g.globalAlpha = 1;
    for (let i = 0; i < 50; i++) { const u = (hash(i * 4.1) + s.t * 0.05) % 1; luce(g, (hash(i * 2.7) * 2 - 1) * 2, 0.5 - u * 1.4, 0.01 + 0.012 * hash(i), 45, Math.sin(u * Math.PI) * 0.7 * ap); }
    g.globalCompositeOperation = 'source-over';
  }
}
})();
