// Radio Neon · attrezzi comuni delle tre scene di Maya, Aztechi e del quetzal (17/12/2026)
// Il quetzal, il serpente piumato, la selva, il cielo, l'acqua, il fuoco, le scintille, gli uccellini, il sole e la stella del mattino.
// Tutto al neon (l'utente ha bocciato lo stile «opera antica»: i visual vanno con l'app). Si usa da maya.js, aztechi.js, quetzal.js
// attraverso window.MESO. Le misure sono «del mondo»: 1 = il lato corto della tela a ingrandimento 1, origine al centro.
'use strict';
(() => {
const M = window.MESO = {};

// ---------------- tempo e camera ----------------
M.morbido = (t, a, b) => liscio((t - a) / (b - a));
M.finestra = (t, a, b, f = 2) => liscio((t - a + f / 2) / f) * liscio((b + f / 2 - t) / f);
// valori che cambiano lungo la storia: [[secondo, a, b, …], …] → [a, b, …]
M.curva = function (k, t, lin = false) {
  if (t <= k[0][0]) return k[0].slice(1);
  for (let i = 1; i < k.length; i++) if (t < k[i][0]) {
    const a = k[i - 1], b = k[i], u = (t - a[0]) / (b[0] - a[0]), m = lin ? u : liscio(u);
    return a.slice(1).map((x, j) => x + (b[j + 1] - x) * m);
  }
  return k[k.length - 1].slice(1);
};
// mette il mondo sullo schermo: k pixel per unità, (cx, cy) al centro
M.vista = (g, L, A, k, cx, cy) => g.setTransform(k, 0, 0, k, L / 2 - cx * k, A / 2 - cy * k);
// un velo di colore su tutta la tela (passaggi tra un luogo e l'altro)
M.velo = function (g, L, A, col, a) {
  if (a <= 0.003) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(0, 0, L, A); g.globalAlpha = 1;
};
// cielo a tre colori (alto, mezzo, orizzonte: tinta, saturazione, luce ×3) fino alla riga «oriz» (pixel)
M.cielo = function (g, L, A, c, oriz) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const gr = g.createLinearGradient(0, 0, 0, Math.max(2, oriz));
  gr.addColorStop(0, hsl(c[0], c[1], c[2])); gr.addColorStop(0.62, hsl(c[3], c[4], c[5])); gr.addColorStop(1, hsl(c[6], c[7], c[8]));
  g.fillStyle = gr; g.fillRect(0, 0, L, A);
};
const CIELI = new Map();
// stelle sparse sopra «oriz» (pixel), che respirano con gli acuti
M.stelle = function (g, L, A, oriz, a, s, seme = 3, n = 120) {
  if (a <= 0.01) return;
  let st = CIELI.get(seme);
  if (!st) { const r = caso(seme); st = Array.from({ length: n }, () => [r(), r(), r()]); CIELI.set(seme, st); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  const U = Math.min(L, A);
  for (const [x, y, k] of st) luce(g, x * L, y * oriz * 0.97, U * 0.004 * (0.5 + k), 190 + k * 80, a * (0.25 + 0.35 * Math.sin(s.t * (0.8 + k) + k * 40) + s.alti * 0.4));
  g.globalCompositeOperation = 'source-over';
};

// ---------------- secchi di linee: tante righe sottili raccolte per colore, poi una passata sola per colore ----------------
M.secchi = () => new Map();
const sec = M.sec = (m, c) => { let p = m.get(c); if (!p) m.set(c, p = new Path2D()); return p; };
M.versa = function (g, m, w, a = 1) {
  g.lineWidth = w; g.globalAlpha = Math.min(1, a);
  for (const [c, p] of m) { g.strokeStyle = c; g.stroke(p); }
  g.globalAlpha = 1;
};
// una penna: rachide da (x,y) con angolo «a», lunga «len», che si piega di «piega» radianti; barbe larghe «lb» verso la punta.
// tinte: colori dalla base alla punta; lati 1 = un lato, 2 = l'altro, 3 = tutti e due; ab: angolo delle barbe
M.penna = function (m, x, y, a, len, piega, lb, tinte, n = 12, lati = 3, ab = 0.55, fitte = 1) {
  const dl = len / n, da = piega / n, R = sec(m, tinte[tinte.length - 1]), nt = tinte.length;
  R.moveTo(x, y);
  for (let i = 1; i <= n; i++) {
    const ox = x, oy = y;
    a += da; x += Math.cos(a) * dl; y += Math.sin(a) * dl; R.lineTo(x, y);
    const u = i / n, b = lb * Math.pow(Math.sin(Math.PI * Math.min(0.985, 0.1 + u * 0.9)), 0.6);
    if (b <= 0) continue;
    const P = sec(m, tinte[Math.min(nt - 1, (u * nt) | 0)]);
    for (let q = 0; q < fitte; q++) {
      const f = (q + 1) / fitte, px = lerp(ox, x, f), py = lerp(oy, y, f);
      if (lati & 1) { P.moveTo(px, py); P.lineTo(px + Math.cos(a - ab) * b, py + Math.sin(a - ab) * b); }
      if (lati & 2) { P.moveTo(px, py); P.lineTo(px + Math.cos(a + ab) * b, py + Math.sin(a + ab) * b); }
    }
    R.moveTo(x, y);
  }
  return [x, y];
};

// ---------------- i colori del quetzal ----------------
const QV = M.QV = [150, 157, 165, 175, 188].map((h, i) => hsl(h, 100, 33 + i * 8));   // verde smeraldo che va al turchese
const QC = M.QC = [146, 156, 168, 182, 198].map((h, i) => hsl(h, 100, 35 + i * 8));   // la coda: dal verde al blu
const QR = M.QR = [347, 353, 1].map((h, i) => hsl(h, 100, 44 + i * 9));               // il petto rosso
const QO = M.QO = [44, 52].map((h, i) => hsl(h, 100, 56 + i * 12));                    // il becco giallo, l'oro
const QB = ['hsl(195,70%,82%)', 'hsl(0,0%,94%)'];                                      // il bianco sotto la coda

// IL QUETZAL. (x, y) il centro del corpo, sc la lunghezza del corpo (testa-coda, senza le penne lunghe), dir 1 = guarda a destra.
// posa: 0 in volo, 1 posato su un ramo (i piedi stanno a +0.34·sc sotto il centro); f: l'ala, da -1 (giù) a 1 (su).
// w: spessore delle righe in unità del mondo. Disegna sopra quello che c'è (una sagoma scura e poi migliaia di barbe di luce).
M.quetzal = function (g, x, y, sc, dir, t, posa, f, s, w, forza = 1) {
  if (forza <= 0.01 || sc <= 0) return;
  g.save(); g.transform(sc * dir, 0, 0, sc, x, y);
  const lw = w / sc;
  const P = (a, b) => [lerp(a[0], b[0], posa), lerp(a[1], b[1], posa)];
  const H = P([0.46, -0.08], [0.1, -0.6]), T = P([-0.52, 0.07], [-0.05, 0.48]);
  let dx = T[0] - H[0], dy = T[1] - H[1]; const lun = Math.hypot(dx, dy); dx /= lun; dy /= lun;
  const nx = -dy, ny = dx, a0 = Math.atan2(dy, dx);   // n: dalla parte del dorso
  const hw = u => 0.27 * Math.pow(Math.sin(Math.PI * clamp(0.12 + u * 0.9, 0, 1)), 0.7) * (1 - 0.3 * u);
  const B = (u, v) => [H[0] + dx * u * lun + nx * v * hw(u), H[1] + dy * u * lun + ny * v * hw(u)];
  const vivo = 0.75 + s.bassi * 0.35 + s.colpo * 0.15;
  const ala = (m, lontana) => {
    const S = B(0.3, 0.5), tinte = lontana ? QV.slice(0, 3) : QV.slice(1);
    if (posa > 0.5) {   // chiusa lungo il fianco, con la frangia d'oro delle copritrici sopra
      for (let i = 0; i < 9; i++) M.penna(m, S[0] + dx * i * 0.02, S[1] + dy * i * 0.02, a0 - 0.2 + i * 0.035 + (lontana ? -0.12 : 0), 0.5 + i * 0.03, 0.12, 0.05, tinte, 8, 3, 0.5);
      for (let i = 0; i < 12; i++) { const u = i / 11, p = B(0.18 + u * 0.3, 0.55 - u * 0.2); M.penna(m, p[0], p[1], a0 + 0.35 - u * 0.2, 0.2 + 0.18 * hash(i + 3), 0.4, 0.025, [QV[3], QV[4], 'hsl(75,100%,62%)'], 6, 3, 0.6); }
      return;
    }
    let th = lerp(1.95, TAU - 1.95, (f + 1) / 2) + (lontana ? 0.18 : 0);   // dal basso-dietro all'alto-dietro, passando per «dietro»
    const scorcio = 0.35 + 0.65 * Math.abs(f);
    for (let i = 0; i < 11; i++) {
      const u = i / 10, ang = lerp(th, Math.PI, u * 0.6), len = (0.95 - 0.4 * u) * scorcio;
      M.penna(m, S[0] + dx * u * 0.22, S[1] + dy * u * 0.22, ang, len, (th > Math.PI ? -0.15 : 0.15), 0.06, tinte, 9, 3, 0.55);
    }
  };
  // la sagoma scura (copre ciò che sta dietro)
  const corpo = new Path2D();
  for (let i = 0; i <= 20; i++) { const p = B(i / 20, 1); i ? corpo.lineTo(p[0], p[1]) : corpo.moveTo(p[0], p[1]); }
  for (let i = 20; i >= 0; i--) { const p = B(i / 20, -1); corpo.lineTo(p[0], p[1]); }
  corpo.closePath(); corpo.moveTo(H[0] + 0.17, H[1]); corpo.arc(H[0], H[1], 0.17, 0, TAU);
  // ala lontana e coda (dietro al corpo)
  g.globalCompositeOperation = 'lighter';
  const mf = M.secchi(); ala(mf, true); M.versa(g, mf, lw * 0.8, 0.45 * forza * vivo);
  const mc = M.secchi();
  for (let k = 0; k < 2; k++) {
    const base = lerp(a0 - 0.02, 1.66, posa) + (k ? 0.07 : -0.05), om = lerp(3.4, 1.3, posa), amp = lerp(0.16, 0.07, posa);
    const n = 30, dl = (2.55 - k * 0.3) / n, R = sec(mc, QC[4]);
    let px = T[0], py = T[1];
    R.moveTo(px, py);
    for (let i = 1; i <= n; i++) {
      const u = i / n, ai = base + amp * (0.2 + u) * Math.sin(t * om - u * 5 + k * 1.3) + s.bassi * 0.06 * u;
      const ox = px, oy = py;
      px += Math.cos(ai) * dl; py += Math.sin(ai) * dl; R.lineTo(px, py);
      const b = 0.07 * (0.55 + 0.45 * u) * Math.min(1, (1 - u) * 7 + 0.15), P = sec(mc, QC[Math.min(4, (u * 5) | 0)]);
      for (let q = 1; q <= 3; q++) {
        const xx = lerp(ox, px, q / 3), yy = lerp(oy, py, q / 3);
        P.moveTo(xx, yy); P.lineTo(xx + Math.cos(ai - 0.5) * b, yy + Math.sin(ai - 0.5) * b);
        P.moveTo(xx, yy); P.lineTo(xx + Math.cos(ai + 0.5) * b, yy + Math.sin(ai + 0.5) * b);
      }
      R.moveTo(px, py);
    }
  }
  // il bianco sotto la coda
  for (let i = 0; i < 7; i++) { const a = a0 + (i - 3) * 0.12 + (posa > 0.5 ? 0.1 : 0); M.penna(mc, T[0], T[1], a, 0.3 - Math.abs(i - 3) * 0.03, 0.1, 0.03, QB, 5, 3, 0.6); }
  M.versa(g, mc, lw * 0.85, 0.9 * forza * vivo);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.9 * Math.min(1, forza * 1.4); g.fillStyle = '#02100d'; g.fill(corpo); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  // il corpo: piume corte a trattini, verdi sul dorso e sul petto, rosse sul ventre
  const mb = M.secchi(), lucc = 0.5 + 0.5 * Math.sin(t * 2.1);
  for (let i = 0; i < 24; i++) for (let j = -5; j <= 5; j++) {
    const u = (i + hash(i * 13 + j) * 0.8) / 24, v = j / 5.6 + (hash(i * 7 + j * 3) - 0.5) * 0.12, p = B(u, v);
    const rosso = v < -0.05 && u > 0.34 - v * 0.15;
    const c = rosso ? QR[(hash(i + j * 5) * 3) | 0] : QV[clamp(Math.round(2 + v * 1.6 + Math.sin(t * 2 + u * 7 + v * 3) * 0.9 * lucc), 0, 4)];
    const l = 0.085 * (0.7 + 0.5 * hash(i * 3 + j)), a = a0 + (v + (hash(i + j) - 0.5) * 0.3) * 0.35;
    const P = sec(mb, c);
    P.moveTo(p[0], p[1]); P.quadraticCurveTo(p[0] + Math.cos(a) * l * 0.5 + nx * v * 0.02, p[1] + Math.sin(a) * l * 0.5 + ny * v * 0.02, p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l);
  }
  // la testa: piumino a raggiera e la cresta tonda, il becco giallo, l'occhio scuro
  for (let i = 0; i < 34; i++) {
    const a = i / 34 * TAU, r = 0.13 * (0.5 + 0.5 * hash(i + 77)), c = QV[2 + ((hash(i) * 3) | 0)];
    sec(mb, c).moveTo(H[0] + Math.cos(a) * r * 0.4, H[1] + Math.sin(a) * r * 0.4); sec(mb, c).lineTo(H[0] + Math.cos(a) * r, H[1] + Math.sin(a) * r);
  }
  for (let i = 0; i < 18; i++) {
    const u = i / 17, sx = H[0] - 0.12 + u * 0.24, sy = H[1] - 0.1 - Math.sin(u * Math.PI) * 0.04, l = 0.09 + 0.06 * Math.sin(u * Math.PI);
    const a = -1.2 - (0.5 - u) * 0.9 + 0.12 * Math.sin(t * 1.7 + u * 4);
    M.penna(mb, sx, sy, a, l, 0.7, 0.018, [QV[3], QV[4]], 5, 3, 0.7);
  }
  M.versa(g, mb, lw * 0.9, 0.95 * forza * vivo);
  const mn = M.secchi(); ala(mn, false); M.versa(g, mn, lw * 0.9, forza * vivo);
  // becco ed occhio
  const be = new Path2D();
  be.moveTo(H[0] + 0.1, H[1] - 0.035); be.quadraticCurveTo(H[0] + 0.2, H[1] - 0.02, H[0] + 0.25, H[1] + 0.035); be.lineTo(H[0] + 0.1, H[1] + 0.04);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(40,24,0,.9)'; g.fill(be);
  neon(g, be, QO[0], lw * 0.9, forza, true);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#010303'; g.beginPath(); g.arc(H[0] + 0.035, H[1] - 0.02, 0.042, 0, TAU); g.fill();
  const occhio = new Path2D(); occhio.arc(H[0] + 0.035, H[1] - 0.02, 0.045, 0, TAU);
  neon(g, occhio, QV[4], lw * 0.7, 0.8 * forza, false);
  g.globalCompositeOperation = 'lighter';
  luce(g, H[0] + 0.045, H[1] - 0.032, 0.03, 180, 0.9 * forza);
  // bagliori: il verde che cambia colore e il rosso del petto
  luce(g, B(0.35, 0.2)[0], B(0.35, 0.2)[1], 0.55, 160 + 25 * Math.sin(t * 1.3), (0.16 + s.bassi * 0.22) * forza);
  luce(g, B(0.6, -0.5)[0], B(0.6, -0.5)[1], 0.3, 355, (0.14 + s.colpo * 0.2) * forza);
  g.restore();
  g.globalCompositeOperation = 'source-over';
};

// ---------------- il serpente piumato ----------------
// P(u) → [x, y]: la linea del corpo dalla coda (u = 0) alla testa (u = 1). o: { r spessore, t, s, w, forza, da, a, bocca, piume, h tinta }
// da / a: si disegna solo il tratto tra «da» e «a» (la testa sta sempre in fondo): così il serpente nasce o brucia a poco a poco.
M.serpente = function (g, P, o) {
  const { r = 0.035, t, s, w, forza = 1, da = 0, a = 1, bocca = 0.25, piume = 1, h = 168, testa = 1 } = o;
  if (forza <= 0.01 || a - da < 0.01) return;
  const N = 110, pts = [];
  for (let i = 0; i <= N; i++) pts.push(P(da + (a - da) * i / N));
  const sx = [], sy = [], dxs = [], dys = [], rr = [];
  for (let i = 0; i <= N; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(N, i + 1)];
    let dx = q[0] - p[0], dy = q[1] - p[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    dxs.push(dx); dys.push(dy);
    const u = da + (a - da) * i / N;
    rr.push(r * (0.18 + 0.82 * Math.pow(u, 0.55)) * (1 + 0.12 * s.bassi));
  }
  // il dorso è dalla parte di n = (dy, -dx) (in alto per un serpente che va a destra)
  const lato = (i, v) => [pts[i][0] + dys[i] * rr[i] * v, pts[i][1] - dxs[i] * rr[i] * v];
  const corpo = new Path2D(), orlo1 = new Path2D(), orlo2 = new Path2D();
  for (let i = 0; i <= N; i++) { const p = lato(i, 1); i ? (corpo.lineTo(...p), orlo1.lineTo(...p)) : (corpo.moveTo(...p), orlo1.moveTo(...p)); }
  for (let i = N; i >= 0; i--) { const p = lato(i, -1); corpo.lineTo(...p); i === N ? orlo2.moveTo(...p) : orlo2.lineTo(...p); }
  corpo.closePath();
  const vivo = forza * (0.75 + s.bassi * 0.35 + s.colpo * 0.2);
  // le piume del dorso (dietro al corpo) e del ventre
  g.globalCompositeOperation = 'lighter';
  const mp = M.secchi();
  for (let i = 3; i <= N; i++) {
    const u = da + (a - da) * i / N, p = lato(i, 0.8), nA = Math.atan2(-dxs[i], dys[i]), dietro = Math.atan2(-dys[i], -dxs[i]);
    const onda = 0.25 * Math.sin(t * 2.6 - i * 0.22) + (s.v[(i * 3) % 48] - 0.25) * 0.5;
    const len = r * (1.1 + 1.6 * Math.pow(u, 0.7)) * piume * (1 + 0.25 * s.medi);
    M.penna(mp, p[0], p[1], lerp(nA, dietro, 0.55) + onda * 0.4, len, 0.35, len * 0.16, QV, 7, 3, 0.55);
    if (i % 4 === 1) { const q = lato(i, -0.8), nB = nA + Math.PI; M.penna(mp, q[0], q[1], lerp(nB, dietro, 0.6) - onda * 0.3, len * 0.55, -0.3, len * 0.1, QR, 5, 3, 0.6); }
  }
  M.versa(g, mp, w * 0.8, 0.85 * vivo);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 0.88 * Math.min(1, forza * 1.3); g.fillStyle = '#020a0d'; g.fill(corpo); g.globalAlpha = 1;
  // le squame a v, d'oro e turchese, e le fasce del ventre
  const ms = M.secchi();
  for (let i = 2; i < N - 1; i += 2) {
    const l = lato(i, 0.85), c = pts[Math.min(N, i + 2)], rgt = lato(i, -0.85), col = (i >> 1) % 3 === 0 ? hsl(46, 100, 60) : hsl(h + 6 * Math.sin(i), 100, 52);
    const P = sec(ms, col); P.moveTo(...l); P.lineTo(c[0], c[1]); P.lineTo(...rgt);
  }
  g.globalCompositeOperation = 'lighter';
  M.versa(g, ms, w * 0.9, 0.75 * vivo);
  neon(g, orlo1, hsl(h, 100, 58), w * 1.1, vivo * 0.9, false);
  neon(g, orlo2, hsl(h + 15, 100, 50), w, vivo * 0.6, false);
  if (testa < 0.01 || a < 0.999) { g.globalCompositeOperation = 'source-over'; return; }
  // la testa: muso lungo con il ricciolo, fauci aperte, zanne, occhio, cresta di penne lunghe
  const E = pts[N], dx = dxs[N], dy = dys[N], R = r * 1.25;
  const T = (fx, fy) => [E[0] + dx * fx * R + dy * fy * R, E[1] + dy * fx * R - dx * fy * R];   // fy > 0 verso il dorso
  const ap = bocca + s.colpo * 0.35;
  const sup = [[-0.7, 0.85], [0.1, 1.2], [0.9, 1.28], [1.8, 1.05], [2.6, 0.6], [2.95, 0.15], [2.7, -0.02]];
  const inf = [[-0.6, -0.8], [0.5, -0.9 - ap * 0.5], [1.5, -0.8 - ap * 1.1], [2.3, -0.65 - ap * 1.5], [2.5, -0.5 - ap * 1.6]];
  const cranio = new Path2D(), mascella = new Path2D();
  sup.forEach((p, i) => i ? cranio.lineTo(...T(...p)) : cranio.moveTo(...T(...p)));
  cranio.lineTo(...T(0.4, -0.1)); cranio.lineTo(...T(-0.6, -0.2)); cranio.closePath();
  inf.forEach((p, i) => i ? mascella.lineTo(...T(...p)) : mascella.moveTo(...T(...p)));
  mascella.lineTo(...T(0.6, -0.35)); mascella.closePath();
  // la cresta (dietro alla testa)
  const mc = M.secchi();
  for (let i = 0; i < 11; i++) {
    const u = i / 10, b = T(-0.4 + u * 0.9, 0.9), ang = Math.atan2(...(() => { const q = T(-2.2, 2.6 + u * 1.5); return [q[1] - b[1], q[0] - b[0]]; })());
    M.penna(mc, b[0], b[1], ang + 0.12 * Math.sin(t * 2 + i), R * (2.2 + 1.4 * Math.sin(u * Math.PI)) * (1 + 0.2 * s.medi), -0.3, R * 0.28, QV, 9, 3, 0.5);
  }
  for (let i = 0; i < 7; i++) { const b = T(-0.5, -0.6 + i * 0.12); M.penna(mc, b[0], b[1], Math.atan2(-dy, -dx) + (i - 3) * 0.16, R * 1.4, 0.2, R * 0.2, QR, 6, 3, 0.55); }
  g.globalCompositeOperation = 'lighter';
  M.versa(g, mc, w * 0.85, 0.9 * vivo);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = '#03090c'; g.fill(cranio); g.fill(mascella);
  // la lingua biforcuta e le zanne
  const lingua = new Path2D(), zanne = new Path2D();
  const l0 = T(1.0, -0.4 - ap * 0.5), l1 = T(3.2 + Math.sin(t * 9) * 0.2, -0.5 - ap * 0.6);
  lingua.moveTo(...l0); lingua.lineTo(...l1); lingua.lineTo(...T(3.6, -0.25 - ap * 0.5)); lingua.moveTo(...l1); lingua.lineTo(...T(3.55, -0.8 - ap * 0.6));
  zanne.moveTo(...T(2.3, 0.6)); zanne.lineTo(...T(2.15, -0.25 - ap * 0.4)); zanne.lineTo(...T(2.0, 0.6));
  zanne.moveTo(...T(1.6, -0.7 - ap * 1.05)); zanne.lineTo(...T(1.75, 0.05)); zanne.lineTo(...T(1.9, -0.72 - ap * 1.1));
  neon(g, lingua, hsl(350, 100, 60), w * 0.9, vivo, false);
  neon(g, zanne, 'hsl(50,60%,92%)', w * 0.8, vivo, false);
  neon(g, cranio, hsl(h, 100, 60), w * 1.2, vivo, true);
  neon(g, mascella, hsl(h, 100, 55), w * 1.1, vivo, false);
  // il ricciolo del muso e le placche sopra l'occhio
  const ricc = new Path2D();
  for (let i = 0; i <= 30; i++) { const u = i / 30, aa = u * 4.2, rr2 = 0.42 * (1 - u * 0.8), p = T(2.0 + Math.cos(aa) * rr2, 1.0 + Math.sin(aa) * rr2 * 0.9); i ? ricc.lineTo(...p) : ricc.moveTo(...p); }
  for (let i = 0; i < 3; i++) { ricc.moveTo(...T(0.2 + i * 0.35, 1.1)); ricc.lineTo(...T(0.35 + i * 0.35, 0.75)); }
  neon(g, ricc, hsl(46, 100, 62), w * 0.9, vivo, false);
  const oc = T(0.9, 0.55);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.beginPath(); g.arc(oc[0], oc[1], R * 0.22, 0, TAU); g.fill();
  const occ = new Path2D(); occ.arc(oc[0], oc[1], R * 0.26, 0, TAU);
  neon(g, occ, hsl(46, 100, 60), w * 0.9, vivo, false);
  g.globalCompositeOperation = 'lighter';
  luce(g, oc[0], oc[1], R * 0.5, 50, 0.7 * vivo);
  luce(g, E[0], E[1], R * 4, h, 0.18 * vivo);
  g.globalCompositeOperation = 'source-over';
};

// ---------------- la selva ----------------
const SELVE = new Map();
function selvaDati(seme) {
  let d = SELVE.get(seme);
  if (d) return d;
  const r = caso(seme), alberi = [];
  for (let i = 0; i < 18; i++) alberi.push({ x: (r() - 0.5) * 3.4, f: 0.32 + 0.68 * (i / 17), h: 0.42 + r() * 0.4, c: 0.14 + r() * 0.13, s: r() });
  const fronde = Array.from({ length: 8 }, (_, i) => ({ lato: i % 2 ? 1 : -1, a: r(), l: 0.42 + r() * 0.3, s: r(), y: r() }));
  const lucc = Array.from({ length: 80 }, () => [r() * 2 - 1, r(), r(), r()]);
  d = { alberi, fronde, lucc }; SELVE.set(seme, d);
  return d;
}
const avvolgi = (x, W) => ((x + W / 2) % W + W) % W - W / 2;
// o: { cx, cy, z (camera), seme, nebbia 0-1, alba 0-1, lucciole 0-1, fronde 0-1, sfondo(g, kS, strato) per un tempio lontano }
M.selva = function (g, L, A, U, s, t, w0, o) {
  const { cx = 0, cy = 0, z = 1, seme = 11, nebbia = 0.3, lucciole = 1, fronde = 1, terra = 0.45, a = 1 } = o;
  const D = selvaDati(seme), kS = f => U * Math.pow(z, f);
  const strato = f => { const k = kS(f); g.setTransform(k, 0, 0, k, L / 2 - cx * f * k, A / 2 - cy * f * k); return k; };
  const W = 3.4;
  // sfondo: un tempio lontano, disegnato dopo gli alberi più lontani di «soglia»; radura: niente alberi vicini al centro
  let fatto = !o.sfondo;
  for (const al of D.alberi) {
    if (!fatto && al.f > (o.soglia || 0)) { o.sfondo(g, kS, strato); fatto = true; }
    const k = strato(al.f), w = w0 / k, lont = 1 - (al.f - 0.32) / 0.68;   // lont 1 = lontanissimo
    const X = cx * al.f + avvolgi(al.x - cx * al.f, W);   // gli alberi tornano dall'altra parte: la selva non finisce mai
    if (o.radura && Math.abs(X - cx * al.f) < o.radura * (0.4 + al.f)) continue;
    const base = terra + 0.06, cimaY = terra - al.h, cr = al.c;
    const sway = 0.006 * Math.sin(t * 0.6 + al.s * 9) + s.bassi * 0.004;
    const pieno = new Path2D(), linee = new Path2D(), chioma = new Path2D(), liane = new Path2D();
    // il tronco con le radici a contrafforte (la ceiba)
    const tl = 0.012 + 0.014 * (1 - lont);
    pieno.moveTo(X - tl * 3, base); pieno.quadraticCurveTo(X - tl, base - 0.05, X - tl, base - 0.12); pieno.lineTo(X - tl * 0.8 + sway, cimaY + cr * 0.5);
    pieno.lineTo(X + tl * 0.8 + sway, cimaY + cr * 0.5); pieno.lineTo(X + tl, base - 0.12); pieno.quadraticCurveTo(X + tl, base - 0.05, X + tl * 3, base); pieno.closePath();
    linee.moveTo(X - tl * 3, base); linee.quadraticCurveTo(X - tl, base - 0.05, X - tl, base - 0.12); linee.lineTo(X - tl * 0.8 + sway, cimaY + cr * 0.5);
    linee.moveTo(X + tl * 3, base); linee.quadraticCurveTo(X + tl, base - 0.05, X + tl, base - 0.12); linee.lineTo(X + tl * 0.8 + sway, cimaY + cr * 0.5);
    // i rami che si aprono a ombrello e la chioma a nuvole
    for (let j = 0; j < 5; j++) {
      const ang = -Math.PI / 2 + (j - 2) * 0.42, bx = X + sway + Math.cos(ang) * cr * 0.9, by = cimaY + cr * 0.45 + Math.sin(ang) * cr * 0.5;
      linee.moveTo(X + sway, cimaY + cr * 0.55); linee.quadraticCurveTo(X + sway + Math.cos(ang) * cr * 0.4, cimaY + cr * 0.2, bx, by);
    }
    for (let j = 0; j < 7; j++) {
      const ex = X + sway + (j / 6 - 0.5) * cr * 2.3, ey = cimaY + 0.02 * Math.cos(j * 1.7 + al.s * 5) - Math.sin(j / 6 * Math.PI) * cr * 0.28, rx = cr * (0.34 + 0.12 * hash(j + al.s * 50)), ry = rx * 0.55;
      pieno.moveTo(ex + rx, ey); pieno.ellipse(ex, ey, rx, ry, 0, 0, TAU);
      chioma.moveTo(ex - rx, ey); chioma.ellipse(ex, ey, rx, ry, 0, Math.PI, TAU);
    }
    for (let j = 0; j < 3; j++) {   // le liane
      const lx = X + sway + (hash(j + al.s * 31) - 0.5) * cr * 1.8, ly = cimaY + cr * 0.15, lu = 0.15 + 0.25 * hash(j * 5 + al.s * 17), sw = 0.01 * Math.sin(t * 0.8 + j + al.s * 4);
      liane.moveTo(lx, ly); liane.quadraticCurveTo(lx + 0.03 + sw, ly + lu * 0.6, lx + sw * 2, ly + lu);
      for (let q = 1; q < 6; q++) { const yy = ly + lu * q / 6, xx = lx + sw * q / 3 + 0.012 * Math.sin(q); liane.moveTo(xx, yy); liane.lineTo(xx + 0.012 * (q % 2 ? 1 : -1), yy + 0.008); }
    }
    g.fillStyle = hsl(lerp(165, 240, lont), 45, lerp(2.5, 7, lont) + nebbia * lont * 6); g.fill(pieno);
    const ac = a * lerp(0.95, 0.35, lont) * (1 - nebbia * lont * 0.5);
    neon(g, chioma, hsl(lerp(140, 185, lont) + al.s * 20, 100, 52), w, ac * (0.55 + s.medi * 0.4), false);
    neon(g, linee, hsl(lerp(160, 200, lont), 90, 42), w * 0.8, ac * 0.55, false);
    neon(g, liane, hsl(120 + al.s * 40, 100, 50), w * 0.6, ac * 0.4, false);
    // la nebbia tra uno strato e l'altro
    if (nebbia > 0.01 && al.f < 0.8) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      const yy = A / 2 + (terra - 0.05 - cy * al.f) * k, gr = g.createLinearGradient(0, yy - A * 0.25, 0, yy + A * 0.05);
      gr.addColorStop(0, 'rgba(120,200,220,0)'); gr.addColorStop(1, `rgba(120,200,220,${0.035 * nebbia})`);
      g.fillStyle = gr; g.fillRect(0, yy - A * 0.25, L, A * 0.3);
    }
  }
  if (!fatto) o.sfondo(g, kS, strato);
  // le lucciole
  if (lucciole > 0.01) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
    for (const [x, y, k, q] of D.lucc) {
      const px = (avvolgi(x * 1.7 - cx * 0.9 + 0.05 * Math.sin(t * 0.3 + k * 20), 3.4) * U * z) + L / 2 + (rumore(t * 0.2 + k * 9, q) - 0.5) * U * 0.08;
      const py = A * (0.25 + y * 0.7) - cy * 0.9 * U * z + (rumore(q * 7, t * 0.25) - 0.5) * U * 0.08;
      const bl = Math.max(0, Math.sin(t * (0.8 + k) + q * 30));
      luce(g, px, py, U * 0.012 * (0.6 + k), 75 + q * 30, lucciole * a * (bl * bl * 0.9 + s.alti * 0.3));
    }
    g.globalCompositeOperation = 'source-over';
  }
  // le fronde in primo piano, ai lati
  if (fronde > 0.01) {
    g.setTransform(U, 0, 0, U, L / 2, A / 2);
    const mezzo = L / U / 2;
    for (const fr of D.fronde) {
      const ax = fr.lato * (mezzo + 0.04 - fr.a * 0.08) - cx * 0.25, ay = 0.52 - fr.y * 0.28 - cy * 0.3;
      const ang = (fr.lato > 0 ? Math.PI + 0.55 + fr.s * 0.6 : -0.55 - fr.s * 0.6) + (0.04 * Math.sin(t * 0.7 + fr.s * 6) + s.bassi * 0.03) * fr.lato;
      const p = new Path2D(), piena = new Path2D();
      let x = ax, y = ay, a2 = ang;
      p.moveTo(x, y);
      const n = 22, dl = fr.l / n, piega = 0.035 * -fr.lato;
      for (let i = 1; i <= n; i++) {
        a2 += piega; x += Math.cos(a2) * dl; y += Math.sin(a2) * dl; p.lineTo(x, y);
        const u = i / n, lb = 0.11 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * fronde;
        for (const sg of [-1, 1]) {
          const b = a2 + sg * 1.05 + 0.25 * fr.lato * -1, ex = x + Math.cos(b) * lb, ey = y + Math.sin(b) * lb + lb * 0.35;
          piena.moveTo(x, y); piena.quadraticCurveTo(x + Math.cos(b) * lb * 0.5, y + Math.sin(b) * lb * 0.5 - 0.01, ex, ey);
        }
        p.moveTo(x, y);
      }
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = 'rgba(1,6,5,.95)'; g.lineWidth = w0 / U * 5; g.stroke(piena);
      neon(g, piena, hsl(135 + fr.s * 30, 100, 45), w0 / U * 0.8, a * fronde * (0.45 + s.medi * 0.4), false);
      neon(g, p, hsl(150, 100, 55), w0 / U, a * fronde * 0.5, false);
    }
  }
  g.globalCompositeOperation = 'source-over';
};

// ---------------- acqua, fuoco, scintille, uccellini, sole, stella ----------------
// acqua calma sotto l'orizzonte (pixel), con i riflessi che ballano con la musica; riflessi: [[x pixel, tinta, forza], …]
M.acqua = function (g, L, A, oriz, s, t, { h = 200, luce: lu = 30, a = 1, riflessi = [] } = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const gr = g.createLinearGradient(0, oriz, 0, A);
  gr.addColorStop(0, hsl(h, 50, lu * 0.35)); gr.addColorStop(1, hsl(h + 20, 60, 2));
  g.fillStyle = gr; g.fillRect(0, oriz, L, A - oriz);
  const U = Math.min(L, A), p = new Path2D(), pr = riflessi.map(() => new Path2D());
  for (let j = 0; j < 44; j++) {
    const d = Math.pow((j + 1) / 44, 1.7), y = oriz + d * (A - oriz), lw = U * 0.002 * (0.4 + d);
    for (let q = 0; q < 4; q++) {
      const x = (hash(j * 13 + q * 7) * 1.4 - 0.2 + t * 0.004 * (1 + hash(j))) % 1.2 * L, l = L * (0.015 + 0.06 * hash(j + q * 3)) * (0.5 + s.v[(j + q * 5) % 48]) * (0.5 + d);
      p.moveTo(x, y); p.lineTo(x + l, y);
    }
    riflessi.forEach(([rx], i) => { const l = U * (0.01 + 0.05 * d) * (0.6 + s.v[(j * 2) % 48]) * (0.7 + 0.6 * hash(j + i * 9)), off = (hash(j * 3 + i) - 0.5) * U * 0.03 * (1 + d); pr[i].moveTo(rx + off - l, y); pr[i].lineTo(rx + off + l, y); });
  }
  neon(g, p, hsl(h - 10, 100, 60), U * 0.0016, a * (0.35 + s.medi * 0.4), false);
  riflessi.forEach(([, rh, rf], i) => neon(g, pr[i], hsl(rh, 100, 60), U * 0.002, a * rf, false));
  g.globalCompositeOperation = 'source-over';
};
// il fuoco: lingue di neon che tremano, alto «h» (mondo), in (x, y) la base
M.fuoco = function (g, x, y, h, t, s, w, a = 1) {
  if (a <= 0.01 || h <= 0.001) return;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y - h * 0.3, h * 1.6, 25, 0.35 * a * (1 + s.bassi * 0.5));
  for (let i = 0; i < 11; i++) {
    const u = i / 10 - 0.5, bx = x + u * h * 0.7, hh = h * (0.55 + 0.45 * Math.cos(u * 2.6)) * (0.8 + 0.35 * rumore(t * 3 + i * 7, i) + s.bassi * 0.3);
    const p = new Path2D(), sw = 0.18 * h * Math.sin(t * 5 + i * 2.3);
    p.moveTo(bx - h * 0.06, y); p.bezierCurveTo(bx - h * 0.1 + sw * 0.3, y - hh * 0.45, bx + sw, y - hh * 0.6, bx + sw * 0.6, y - hh);
    p.bezierCurveTo(bx + sw * 0.2 + h * 0.04, y - hh * 0.55, bx + h * 0.1, y - hh * 0.3, bx + h * 0.06, y);
    neon(g, p, hsl(12 + 38 * (1 - Math.abs(u) * 2) + 8 * Math.sin(t * 4 + i), 100, 55), w, a * (0.6 + s.medi * 0.4), Math.abs(u) < 0.3);
  }
  g.globalCompositeOperation = 'source-over';
};
// scintille che nascono tra t0 e t0+dur in (x, y) e salgono (tutto calcolato dal tempo: anteprime e salti vedono il momento giusto)
M.scintille = function (g, x, y, t, t0, dur, n, seme, U0, a = 1, larga = 0.1) {
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const b = t0 + hash(i * 7 + seme) * dur, eta = t - b, vita = 2 + hash(i + seme * 3) * 2.5;
    if (eta < 0 || eta > vita) continue;
    const q = eta / vita, px = x + (hash(i * 3 + seme) - 0.5) * larga + Math.sin(eta * 2 + i) * 0.03 * eta, py = y - eta * (0.07 + 0.08 * hash(i * 5 + seme));
    luce(g, px, py, U0 * (1 - q * 0.6), 18 + hash(i) * 35, a * (1 - q) * (0.6 + 0.4 * Math.sin(eta * 20 + i)));
  }
  g.globalCompositeOperation = 'source-over';
};
// uccellini dalle piume preziose: nascono in (x, y) tra t0 e t0+dur e salgono a spirale battendo le ali
M.uccelli = function (g, x, y, t, t0, dur, n, seme, sc, w, a = 1) {
  g.globalCompositeOperation = 'lighter';
  const tinte = [150, 165, 185, 352, 44, 120];
  for (let i = 0; i < n; i++) {
    const b = t0 + hash(i * 11 + seme) * dur, eta = t - b;
    if (eta < 0) continue;
    const dirx = hash(i * 5 + seme) - 0.5, px = x + dirx * eta * 0.22 + Math.sin(eta * 1.3 + i) * 0.05 * Math.min(1, eta), py = y - eta * (0.06 + 0.05 * hash(i * 9 + seme));
    if (py < -1.2) continue;
    const k = sc * (0.6 + 0.6 * hash(i * 2 + seme)) * Math.min(1, eta * 1.5), fl = Math.sin(eta * 14 + i * 3), d = dirx < 0 ? -1 : 1, h = tinte[i % tinte.length];
    const p = new Path2D();
    p.moveTo(px - k, py - k * 0.7 * fl); p.quadraticCurveTo(px - k * 0.4, py - k * 0.25 * fl - k * 0.15, px, py);
    p.quadraticCurveTo(px + k * 0.4, py - k * 0.25 * fl - k * 0.15, px + k, py - k * 0.7 * fl);
    p.moveTo(px, py); p.quadraticCurveTo(px - d * k * 0.8, py + k * 0.5, px - d * k * (1.6 + 0.3 * Math.sin(eta * 5)), py + k * 1.1);
    neon(g, p, hsl(h, 100, 58), w, a * Math.min(1, eta * 2), true);
  }
  g.globalCompositeOperation = 'source-over';
};
// un sole al neon: disco, alone e raggi che seguono la musica
M.sole = function (g, x, y, r, t, s, w, a = 1, h = 38, raggi = 32) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, r * 6, h - 10, 0.35 * a);
  luce(g, x, y, r * 2.6, h, 0.6 * a * (1 + s.bassi * 0.3));
  const p = new Path2D();
  for (let i = 0; i < raggi; i++) { const an = i / raggi * TAU + t * 0.05, r1 = r * (1.35 + 0.5 * s.v[(i * 3) % 48] + (i % 2) * 0.25); p.moveTo(x + Math.cos(an) * r * 1.15, y + Math.sin(an) * r * 1.15); p.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); }
  neon(g, p, hsl(h + 8, 100, 62), w, a * (0.5 + s.medi * 0.5), false);
  g.globalCompositeOperation = 'source-over';
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, hsl(h + 18, 100, 88, a)); d.addColorStop(1, hsl(h, 100, 58, a));
  g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
};
// la stella del mattino (Venere): quattro raggi lunghi, quattro corti, che pulsano sul battito
M.stella = function (g, x, y, r, t, s, w, a = 1, h = 190) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  const pul = 1 + s.colpo * 0.35 + 0.08 * Math.sin(t * 3);
  luce(g, x, y, r * 5 * pul, h, 0.3 * a);
  luce(g, x, y, r * 1.6 * pul, h + 20, 0.9 * a);
  const p = new Path2D(), q = new Path2D();
  for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + 0.02 * Math.sin(t); p.moveTo(x, y); p.lineTo(x + Math.cos(an) * r * 7 * pul, y + Math.sin(an) * r * 7 * pul); }
  for (let i = 0; i < 4; i++) { const an = Math.PI / 4 + i * Math.PI / 2; q.moveTo(x, y); q.lineTo(x + Math.cos(an) * r * 3 * pul, y + Math.sin(an) * r * 3 * pul); }
  neon(g, p, hsl(h, 100, 75), w, a, true);
  neon(g, q, hsl(h + 30, 100, 70), w * 0.7, a * 0.7, false);
  g.globalCompositeOperation = 'source-over';
};
// una linea da una lista di punti
M.linea = function (p, pts, chiudi = false) { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (chiudi) p.closePath(); return p; };
})();
