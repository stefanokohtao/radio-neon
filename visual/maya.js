// Radio Neon · «I Maya» (17/12/2026): il Popol Vuh, il libro dei Maya k'iche', al neon.
// La selva di Tikal di notte; il mare del principio, dove Tepeu e Gucumatz (il serpente piumato) stanno nell'acqua coperti
// di penne verdi e azzurre e dicono «Terra!» e nascono i monti; gli uomini fatti di mais (i quattro primi padri);
// il gioco della palla dei gemelli Hunahpu e Xbalanque; la discesa a Xibalbá, l'incrocio delle quattro strade (rossa, nera,
// bianca, gialla) e la casa dei pipistrelli di Camazotz; la piramide di Kukulcán a Chichén Itzá, dove all'equinozio la
// luce disegna sulla scalinata un serpente che scende; i gemelli che salgono in cielo e diventano il Sole e la Luna.
// Attrezzi comuni in mesoamerica.js (window.MESO).
'use strict';
(() => {
const M = window.MESO;
const { morbido, curva } = M;

// ---------------- I · la selva di Tikal (0-13) ----------------
// il Tempio I (del Gran Giaguaro): nove gradoni ripidi, la scalinata, il sacello e la cresta sul tetto
function tempioTikal(g, x, y, sc, w, a, s) {
  const pieno = new Path2D(), linee = new Path2D(), oro = new Path2D();
  const gr = i => { const u = i / 9; return [lerp(0.2, 0.075, u), lerp(0, -0.34, u)]; };
  pieno.moveTo(x - 0.2 * sc, y);
  for (let i = 0; i < 9; i++) { const [h0, y0] = gr(i), [h1, y1] = gr(i + 1); pieno.lineTo(x - (h0 - 0.008) * sc, y + y1 * sc); pieno.lineTo(x - h1 * sc, y + y1 * sc); }
  for (let i = 8; i >= 0; i--) { const [h0] = gr(i), [h1, y1] = gr(i + 1); pieno.lineTo(x + h1 * sc, y + y1 * sc); pieno.lineTo(x + (h0 - 0.008) * sc, y + y1 * sc); }
  pieno.lineTo(x + 0.2 * sc, y); pieno.closePath();
  for (let i = 1; i <= 9; i++) { const [h, yy] = gr(i); linee.moveTo(x - h * sc, y + yy * sc); linee.lineTo(x + h * sc, y + yy * sc); }
  // la scalinata
  for (let i = 0; i < 24; i++) { const yy = y - 0.34 * sc * i / 24; oro.moveTo(x - 0.035 * sc, yy); oro.lineTo(x + 0.035 * sc, yy); }
  oro.moveTo(x - 0.04 * sc, y); oro.lineTo(x - 0.03 * sc, y - 0.34 * sc); oro.moveTo(x + 0.04 * sc, y); oro.lineTo(x + 0.03 * sc, y - 0.34 * sc);
  // il sacello e la cresta
  const sac = new Path2D();
  sac.rect(x - 0.06 * sc, y - 0.43 * sc, 0.12 * sc, 0.09 * sc);
  sac.rect(x - 0.045 * sc, y - 0.6 * sc, 0.09 * sc, 0.17 * sc);
  pieno.addPath(sac);
  const porta = new Path2D(); porta.rect(x - 0.015 * sc, y - 0.395 * sc, 0.03 * sc, 0.055 * sc);
  for (let i = 0; i < 3; i++) { porta.rect(x - 0.03 * sc, y - (0.47 + i * 0.045) * sc, 0.02 * sc, 0.025 * sc); porta.rect(x + 0.01 * sc, y - (0.47 + i * 0.045) * sc, 0.02 * sc, 0.025 * sc); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(4,3,10,.96)'; g.fill(pieno);
  neon(g, pieno, hsl(175, 100, 55), w, a * (0.6 + s.bassi * 0.3), false);
  neon(g, linee, hsl(190, 100, 55), w * 0.7, a * 0.45, false);
  neon(g, oro, hsl(44, 100, 58), w * 0.6, a * (0.4 + s.medi * 0.3), false);
  neon(g, porta, hsl(30, 100, 60), w * 0.7, a * 0.6, false);
  g.globalCompositeOperation = 'lighter'; luce(g, x, y - 0.37 * sc, 0.06 * sc, 30, a * (0.4 + s.colpo * 0.4)); g.globalCompositeOperation = 'source-over';
}
// Le fronde in primo piano, ai lati: stesse fronde di M.selva (seme 7), ma la luce delle barbe è disegnata in 'source-over'
// invece che in 'lighter'. Misurato il 19/12/2026: su WebKit le righe larghe in 'lighter' di queste fronde costano metà dei
// fotogrammi dell'atto. Le barbe stanno sopra la loro fascia quasi nera, quindi con alfa scelte perché le somme siano le
// stesse di neon() (0.09, 0.31, 1.16 × forza) il risultato a occhio è identico.
const FRONDE_TIKAL = (() => {
  const r = caso(7);
  for (let i = 0; i < 18 * 4; i++) r();   // gli alberi di selvaDati(7) usano i primi 72 numeri
  return Array.from({ length: 8 }, (_, i) => ({ lato: i % 2 ? 1 : -1, a: r(), l: 0.42 + r() * 0.3, s: r(), y: r() }));
})();
function neonSopra(g, p, col, w, f) {   // come neon(…, false), su un fondo scuro, senza 'lighter'
  if (f <= 0.01) return;
  const a1 = Math.min(0.99, 0.09 * f), t2 = Math.min(0.99, 0.31 * f), t3 = Math.min(0.995, 1.16 * f);
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = col;
  g.globalAlpha = a1; g.lineWidth = w * 7; g.stroke(p);
  g.globalAlpha = 1 - (1 - t2) / (1 - a1); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = 1 - (1 - t3) / (1 - t2); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1;
}
function frondeTikal(g, L, A, U, s, t, w0, cx, cy) {
  g.setTransform(U, 0, 0, U, L / 2, A / 2);
  const mezzo = L / U / 2;
  for (const fr of FRONDE_TIKAL) {
    const ax = fr.lato * (mezzo + 0.04 - fr.a * 0.08) - cx * 0.25, ay = 0.52 - fr.y * 0.28 - cy * 0.3;
    const ang = (fr.lato > 0 ? Math.PI + 0.55 + fr.s * 0.6 : -0.55 - fr.s * 0.6) + (0.04 * Math.sin(t * 0.7 + fr.s * 6) + s.bassi * 0.03) * fr.lato;
    const p = new Path2D(), piena = new Path2D();
    let x = ax, y = ay, a2 = ang;
    p.moveTo(x, y);
    const n = 22, dl = fr.l / n, piega = 0.035 * -fr.lato;
    for (let i = 1; i <= n; i++) {
      a2 += piega; x += Math.cos(a2) * dl; y += Math.sin(a2) * dl; p.lineTo(x, y);
      const u = i / n, lb = 0.11 * Math.sin(Math.PI * Math.min(1, u * 1.05));
      for (const sg of [-1, 1]) {
        const b = a2 + sg * 1.05 + 0.25 * fr.lato * -1, ex = x + Math.cos(b) * lb, ey = y + Math.sin(b) * lb + lb * 0.35;
        piena.moveTo(x, y); piena.quadraticCurveTo(x + Math.cos(b) * lb * 0.5, y + Math.sin(b) * lb * 0.5 - 0.01, ex, ey);
      }
      p.moveTo(x, y);
    }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(1,6,5,.95)'; g.lineWidth = w0 / U * 5; g.stroke(piena);
    neonSopra(g, piena, hsl(135 + fr.s * 30, 100, 45), w0 / U * 0.8, 0.45 + s.medi * 0.4);
    neon(g, p, hsl(150, 100, 55), w0 / U, 0.5, false);
  }
  g.globalCompositeOperation = 'source-over';
}
function tikal(g, L, A, U, s, ts, w0) {
  const [cx, cy, z] = curva([[0, 0, 0.1, 1], [13, 0.05, -0.08, 1.12]], ts);
  M.cielo(g, L, A, [235, 60, 4, 255, 55, 10, 210, 50, 18], A);
  M.stelle(g, L, A, A * 0.7, 1, s, 41, 150);
  // la luna
  { const k = U * Math.pow(z, 0.08); M.vista(g, L, A, k, cx * 0.08, cy * 0.08); const lx = 0.55, ly = lerp(-0.05, -0.32, morbido(ts, 0, 13));
    g.globalCompositeOperation = 'lighter'; luce(g, lx, ly, 0.35, 200, 0.35); g.globalCompositeOperation = 'source-over';
    g.fillStyle = 'hsl(200,40%,88%)'; g.beginPath(); g.arc(lx, ly, 0.06, 0, TAU); g.fill();
    g.fillStyle = 'hsla(215,40%,60%,.35)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(lx + (hash(i) - 0.5) * 0.07, ly + (hash(i + 4) - 0.5) * 0.07, 0.006 + 0.012 * hash(i + 9), 0, TAU); g.fill(); } }
  M.selva(g, L, A, U, s, s.t, w0, { cx, cy, z, seme: 7, nebbia: 0.45, lucciole: 1, fronde: 0, soglia: 0.5, radura: 0.22,
    sfondo: (g, kS, strato) => { let k = strato(0.4); tempioTikal(g, 0.62, 0.2, 0.8, w0 / k, 0.55, s); k = strato(0.5); tempioTikal(g, -0.05, 0.3, 1.08, w0 / k, 0.95, s); } });
  frondeTikal(g, L, A, U, s, s.t, w0, cx, cy);   // le fronde (vedi sopra): in M.selva sono spente
}

// ---------------- II · il mare del principio (13-27) ----------------
function principio(g, L, A, U, s, ts, w0) {
  const z = 1, k = U * z, oriz = A / 2 + 0.06 * k, terra = morbido(ts, 20.5, 25.5);
  M.cielo(g, L, A, [250, 60, 2, 245, 60, 4 + terra * 5, 230, 60, 7 + terra * 10], oriz);
  M.stelle(g, L, A, oriz, terra * 0.7, s, 43, 90);
  M.acqua(g, L, A, oriz, s, s.t, { h: 215, luce: 10, a: 0.6, riflessi: [[L / 2, 170, 0.6 * (1 - terra * 0.4)]] });
  M.vista(g, L, A, k, 0, 0);
  const w = w0 / k;
  // i monti che escono dall'acqua quando i creatori dicono «Terra!»
  if (terra > 0.01) {
    const picchi = [[-0.75, 0.2, 0.3], [-0.45, 0.32, 0.12], [-0.1, 0.16, 0.5], [0.35, 0.28, 0.2], [0.7, 0.22, 0.35], [1.0, 0.15, 0.6]];
    for (const [x, h, r] of picchi) {
      const q = morbido(ts, 20.5 + r * 3, 23 + r * 3), m = new Path2D();
      if (q <= 0.01) continue;
      m.moveTo(x - 0.3, 0.06); m.lineTo(x - 0.12, 0.06 - h * q * 0.6); m.lineTo(x - 0.03, 0.06 - h * q); m.lineTo(x + 0.04, 0.06 - h * q * 0.92); m.lineTo(x + 0.15, 0.06 - h * q * 0.5); m.lineTo(x + 0.3, 0.06); m.closePath();
      g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(3,6,10,.97)'; g.fill(m);
      neon(g, m, hsl(165 + r * 40, 100, 52), w, q * (0.6 + s.bassi * 0.3), false);
      // e subito i boschi: alberelli che spuntano sulle pendici
      const b = new Path2D(), bq = morbido(ts, 23 + r * 2, 25 + r * 2);
      for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, bx = x - 0.25 + u * 0.5, by = 0.06 - h * q * Math.max(0, 1 - Math.abs(bx - x) / 0.3) * 0.75 + 0.012; if (bq < 0.05) continue; b.moveTo(bx, by); b.lineTo(bx, by - 0.025 * bq); b.moveTo(bx - 0.012 * bq, by - 0.012 * bq); b.lineTo(bx, by - 0.03 * bq); b.lineTo(bx + 0.012 * bq, by - 0.012 * bq); }
      neon(g, b, hsl(120, 100, 55), w * 0.7, bq * 0.7, false);
    }
  }
  // Gucumatz nell'acqua, avvolto a spirale, coperto di penne: la luce sale dal mare
  const forza = morbido(ts, 13.3, 16) * (1 - 0.5 * terra);
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, 0.2, 0.55, 170, 0.25 * forza * (1 + s.bassi * 0.5));
  const P = u => {
    const th = (1 - u) * 3.6 * Math.PI + ts * 0.35, r = 0.05 + (1 - u) * 0.36;
    return [Math.cos(th) * r, 0.22 + Math.sin(th) * r * 0.22 - Math.pow(u, 6) * 0.03];
  };
  M.serpente(g, P, { r: 0.03, t: s.t, s, w, forza, bocca: 0.15 + terra * 0.35, h: 172, piume: 1.2 });
  // la parola: «Terra!» è un'onda di luce che si allarga dal serpente
  const parola = M.finestra(ts, 20.3, 22.3, 1.2);
  if (parola > 0.01) { const r = 0.05 + Math.max(0, ts - 20.3) * 0.45, c = new Path2D(); c.ellipse(0, 0.12, r, r * 0.3, 0, 0, TAU); neon(g, c, hsl(170, 100, 65), w * 1.2, parola, true); }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- III · gli uomini di mais (27-41) ----------------
const COLORI_MAIS = [hsl(50, 100, 60), 'hsl(45,60%,90%)', hsl(355, 100, 58), hsl(265, 100, 68)];   // giallo, bianco, rosso, nero (qui viola)
// un corpo in piedi, di fronte: contorno in unità (testa in alto a -1, piedi a 1)
const SAGOMA = (() => {
  const p = [], add = (x, y) => p.push([x, y]);
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i / 16 * TAU; add(Math.cos(a) * 0.13, -0.84 + Math.sin(a) * 0.15); }
  const lato = sg => [[0.06, -0.68], [0.24, -0.6], [0.3, -0.4], [0.34, -0.1], [0.33, 0.05], [0.27, 0.05], [0.25, -0.3], [0.2, -0.15], [0.2, 0.1], [0.17, 0.5], [0.16, 0.98], [0.05, 0.98], [0.03, 0.2]].map(([x, y]) => [x * sg, y]);
  const r = lato(1), l = lato(-1).reverse();
  const cont = [...r, ...l];
  const pts = [];
  for (let i = 0; i < cont.length; i++) { const a = cont[i], b = cont[(i + 1) % cont.length]; for (let q = 0; q < 6; q++) pts.push([lerp(a[0], b[0], q / 6), lerp(a[1], b[1], q / 6)]); }
  const dentro = (x, y) => { let c = false; for (let i = 0, j = cont.length - 1; i < cont.length; j = i++) { const [xi, yi] = cont[i], [xj, yj] = cont[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c || Math.hypot(x, (y + 0.84) * 0.87) < 0.13; };
  for (let y = -0.97; y < 0.98; y += 0.06) for (let x = -0.34; x < 0.35; x += 0.055) { const xx = x + (Math.round(y / 0.06) % 2 ? 0.027 : 0); if (dentro(xx, y)) pts.push([xx, y]); }
  return { testa: p, cont, pts };
})();
function mais(g, L, A, U, s, ts, w0) {
  const z = lerp(1.15, 1, morbido(ts, 27, 34)), cx = 0, cy = lerp(0, 0.04, morbido(ts, 34, 38)), k = U * z;
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sf = g.createRadialGradient(L / 2, A, 0, L / 2, A, Math.max(L, A));
  sf.addColorStop(0, hsl(40, 70, 10)); sf.addColorStop(0.4, hsl(300, 50, 6)); sf.addColorStop(1, hsl(250, 60, 2));
  g.fillStyle = sf; g.fillRect(0, 0, L, A);
  M.vista(g, L, A, k, cx, cy);
  const w = w0 / k, cresce = morbido(ts, 27.3, 31.5), apre = morbido(ts, 30.5, 33.5), stacca = morbido(ts, 34, 38), sposta = morbido(ts, 33.5, 36);
  const px = lerp(0, -0.55, sposta);   // la pianta si fa da parte quando nascono gli uomini
  // il terreno e la pianta: fusto a nodi, foglie lunghe, la pannocchia che si apre
  const suolo = new Path2D(); suolo.moveTo(-2, 0.45); for (let i = 0; i <= 40; i++) suolo.lineTo(-2 + i * 0.1, 0.45 + 0.012 * Math.sin(i * 1.7));
  neon(g, suolo, hsl(35, 100, 50), w, 0.5, false);
  const H = 0.8 * cresce, fusto = new Path2D(), foglie = new Path2D(), nodi = new Path2D(), sw = 0.01 * Math.sin(s.t * 0.9);
  fusto.moveTo(px - 0.012, 0.45); fusto.lineTo(px - 0.008 + sw, 0.45 - H); fusto.moveTo(px + 0.012, 0.45); fusto.lineTo(px + 0.008 + sw, 0.45 - H);
  for (let i = 1; i < 7; i++) { const y = 0.45 - H * i / 7; nodi.moveTo(px - 0.014, y); nodi.lineTo(px + 0.014, y); }
  for (let i = 0; i < 9; i++) {
    const u = (i + 1) / 10, y = 0.45 - H * u, sg = i % 2 ? 1 : -1, l = (0.38 - u * 0.2) * cresce, dr = 0.05 * Math.sin(s.t * 0.8 + i) + s.bassi * 0.02;
    foglie.moveTo(px, y); foglie.bezierCurveTo(px + sg * l * 0.4, y - 0.12, px + sg * l * 0.8, y - 0.08 + dr, px + sg * l, y + 0.06 + dr);
    foglie.moveTo(px, y + 0.008); foglie.bezierCurveTo(px + sg * l * 0.4, y - 0.1, px + sg * l * 0.78, y - 0.06 + dr, px + sg * l, y + 0.06 + dr);
  }
  // il pennacchio in cima
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22; foglie.moveTo(px + sw, 0.45 - H); foglie.quadraticCurveTo(px + sw + Math.cos(a) * 0.04, 0.45 - H + Math.sin(a) * 0.06, px + sw + Math.cos(a) * 0.08, 0.45 - H + Math.sin(a) * 0.04 + 0.04); }
  neon(g, fusto, hsl(100, 100, 45), w, 0.8, false); neon(g, nodi, hsl(80, 100, 55), w * 0.7, 0.6, false);
  neon(g, foglie, hsl(110, 100, 50), w * 0.9, 0.75 * cresce + s.medi * 0.2, false);
  // la pannocchia: le brattee si aprono e mostrano i chicchi nei quattro colori
  const pc = [px + 0.03, 0.45 - H * 0.55], chicchi = [];
  if (cresce > 0.6) {
    const br = new Path2D(), a0 = -1.0;
    for (const sg of [-1, 1]) { const a = a0 + sg * (0.1 + apre * 0.7); br.moveTo(pc[0], pc[1] + 0.02); br.quadraticCurveTo(pc[0] + Math.cos(a) * 0.08 + sg * 0.03, pc[1] + Math.sin(a) * 0.08, pc[0] + Math.cos(a) * 0.17, pc[1] + Math.sin(a) * 0.17); }
    neon(g, br, hsl(75, 90, 50), w, morbido(ts, 29.5, 31), false);
    const dir = [Math.cos(a0), Math.sin(a0)], nrm = [-dir[1], dir[0]];
    for (let i = 0; i < 12; i++) for (let j = -2; j <= 2; j++) {
      const u = i / 11, larg = 0.022 * Math.sin(Math.PI * (0.15 + u * 0.75));
      chicchi.push([pc[0] + dir[0] * u * 0.15 + nrm[0] * j / 2 * larg, pc[1] + dir[1] * u * 0.15 + nrm[1] * j / 2 * larg, (i * 5 + j + 2) % 4]);
    }
  }
  // gli uomini: i chicchi volano e diventano quattro corpi di luce (i primi padri: Balam-Quitzé, Balam-Acab, Mahucutah, Iqui-Balam)
  g.globalCompositeOperation = 'lighter';
  const sedi = [-0.15, 0.12, 0.39, 0.66], alt = 0.24;
  chicchi.forEach(([x, y, c], i) => {
    const vis = apre * (1 - morbido(ts, 34 + (i % 15) * 0.1, 35 + (i % 15) * 0.1) * 0.85);
    if (vis > 0.01) luce(g, x, y, 0.011, [50, 45, 355, 265][c], vis * (0.7 + s.alti * 0.4));
  });
  for (let f = 0; f < 4; f++) {
    const S = SAGOMA, bx = sedi[f], by = 0.45 - alt * 0.98, sc = alt, h = [50, 45, 355, 265][f];
    const pts = S.pts, n = pts.length;
    for (let i = 0; i < n; i++) {
      const d = 34 + f * 0.35 + hash(i + f * 99) * 1.6, p = morbido(ts, d, d + 1.6);
      if (p <= 0.01) continue;
      const src = chicchi.length ? chicchi[(i + f * 7) % chicchi.length] : [pc[0], pc[1]];
      const tx = bx + pts[i][0] * sc, ty = by + pts[i][1] * sc, arc = Math.sin(p * Math.PI) * 0.12;
      luce(g, lerp(src[0], tx, p), lerp(src[1], ty, p) - arc, 0.0075, h, 0.75 * (0.65 + 0.35 * Math.sin(s.t * 3 + i) + s.alti * 0.4));
    }
    const forma = morbido(ts, 36.5 + f * 0.4, 38.5 + f * 0.4);
    if (forma > 0.01) {
      const c = new Path2D(); M.linea(c, S.cont.map(([x, y]) => [bx + x * sc, by + y * sc]), true); M.linea(c, S.testa.map(([x, y]) => [bx + x * sc, by + y * sc]), true);
      neon(g, c, f === 1 ? 'hsl(45,80%,85%)' : hsl(h, 100, 62), w * 0.6, forma * (0.3 + s.bassi * 0.3), false);
      // il cuore che batte e il respiro (le righe del petto)
      luce(g, bx, by - 0.55 * sc, 0.03, h, forma * (0.5 + s.colpo * 0.6));
      const r = new Path2D(); for (let q = 0; q < 4; q++) { const yy = by + (-0.5 + q * 0.12) * sc, ww = (0.16 - q * 0.015) * sc * (1 + 0.05 * Math.sin(s.t * 2 + q)); r.moveTo(bx - ww, yy); r.quadraticCurveTo(bx, yy + 0.02 * sc, bx + ww, yy); }
      neon(g, r, hsl(h, 100, 60), w * 0.6, forma * 0.4, false);
    }
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- IV · il gioco della palla (41-56) ----------------
// il campo visto lungo il corridoio: due pareti con la panca inclinata e, in alto, gli anelli di pietra
const F = 0.9, H0 = 0.06;   // quanto «zoom» ha la prospettiva e dove sta l'orizzonte
const pr = (X, Y, Z) => [X * F / Z, H0 + Y * F / Z];
function palla(ts) {   // dove sta la palla (X, Y, Z): rimbalza da una parete all'altra, e alla fine passa nell'anello
  const t = ts - 41.5, ph = t / 1.05, i = Math.floor(ph), u = ph - i, da = i % 2 ? 1 : -1;
  let X = lerp(-0.55 * da, 0.55 * da, u), Y = 0.5 - Math.sin(Math.PI * u) * (0.45 + 0.15 * hash(i)), Z = 3.2 + 1.4 * Math.sin(t * 0.37);
  const fine = morbido(ts, 51, 52.6);
  if (fine > 0) { const R = [-0.79, -0.22, 4.6]; X = lerp(X, R[0], fine); Y = lerp(Y, R[1], fine) - Math.sin(fine * Math.PI) * 0.15; Z = lerp(Z, R[2], fine); }
  if (ts > 52.6) { const d = ts - 52.6; X = -0.79 - d * 0.25; Y = -0.22 + d * d * 0.4 - d * 0.1; Z = 4.6 + d * 0.3; }
  return [X, Y, Z];
}
function giocoPalla(g, L, A, U, s, ts, w0) {
  const k = U, oriz = A / 2 + H0 * k;
  M.cielo(g, L, A, [245, 60, 3, 260, 55, 9, 280, 50, 17], oriz);
  M.stelle(g, L, A, oriz, 0.9, s, 47, 120);
  M.vista(g, L, A, k, 0, 0);
  const w = w0 / k, entra = morbido(ts, 41, 43.5), goal = M.finestra(ts, 52.4, 55, 1.2);
  const pareti = new Path2D(), righe = new Path2D(), pieni = new Path2D();
  const Zs = [1.2, 9];
  for (const sg of [-1, 1]) {
    const q = [[0.55, 0.5], [0.8, 0.2], [0.8, -0.45]];   // piede della panca, cima della panca, cima del muro
    const poly = [pr(sg * 0.55, 0.5, Zs[0]), pr(sg * 0.8, 0.2, Zs[0]), pr(sg * 0.8, -0.45, Zs[0]), pr(sg * 0.8, -0.45, Zs[1]), pr(sg * 0.8, 0.2, Zs[1]), pr(sg * 0.55, 0.5, Zs[1])];
    M.linea(pieni, poly, true);
    for (const [X, Y] of q) { pareti.moveTo(...pr(sg * X, Y, Zs[0])); pareti.lineTo(...pr(sg * X, Y, Zs[1])); }
    for (let Z = 1.4; Z < 9; Z *= 1.22) { righe.moveTo(...pr(sg * 0.55, 0.5, Z)); righe.lineTo(...pr(sg * 0.8, 0.2, Z)); righe.lineTo(...pr(sg * 0.8, -0.45, Z)); }
  }
  // il pavimento e la linea di mezzo
  const pav = new Path2D(); pav.moveTo(...pr(-0.55, 0.5, 1.2)); pav.lineTo(...pr(-0.55, 0.5, 9)); pav.lineTo(...pr(0.55, 0.5, 9)); pav.lineTo(...pr(0.55, 0.5, 1.2));
  const mezzo = new Path2D(); mezzo.moveTo(...pr(0, 0.5, 1.2)); mezzo.lineTo(...pr(0, 0.5, 9)); for (const Z of [2.5, 4.6, 7]) { const c = pr(0, 0.5, Z); mezzo.moveTo(c[0] + 0.03 * F / Z * 3, c[1]); mezzo.ellipse(c[0], c[1], 0.09 * F / Z * 1.0, 0.03 * F / Z, 0, 0, TAU); }
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(8,4,16,.96)'; g.fill(pieni);
  neon(g, pareti, hsl(175, 100, 52), w, entra * (0.7 + s.bassi * 0.3), false);
  neon(g, righe, hsl(200, 100, 55), w * 0.6, entra * 0.4, false);
  neon(g, pav, hsl(40, 100, 55), w, entra * 0.6, false);
  neon(g, mezzo, hsl(40, 100, 60), w * 0.7, entra * (0.35 + s.medi * 0.4), false);
  // i rilievi sulle panche (giocatori incisi nella pietra, qui solo motivi a gradini)
  const ril = new Path2D();
  for (const sg of [-1, 1]) for (const Z of [2.2, 3.4, 5.8]) { const a = pr(sg * 0.6, 0.44, Z), b = pr(sg * 0.75, 0.26, Z + 0.5); ril.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); }
  neon(g, ril, hsl(300, 100, 60), w * 0.6, entra * 0.3, false);
  // gli anelli di pietra a metà dei muri, in alto
  for (const sg of [-1, 1]) {
    const c = pr(sg * 0.79, -0.22, 4.6), rx = 0.035 * F / 4.6, ry = 0.13 * F / 4.6, an = new Path2D();
    an.ellipse(c[0], c[1], rx, ry, 0, 0, TAU); an.moveTo(c[0] + rx * 0.45, c[1]); an.ellipse(c[0], c[1], rx * 0.45, ry * 0.5, 0, 0, TAU);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0a0612'; g.beginPath(); g.ellipse(c[0], c[1], rx, ry, 0, 0, TAU); g.fill();
    neon(g, an, hsl(46, 100, 60), w * 1.2, entra * (0.7 + (sg < 0 ? goal * 1.5 : 0)), true);
    if (sg < 0 && goal > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, c[0], c[1], 0.3 * goal, 45, goal); g.globalCompositeOperation = 'source-over'; }
  }
  // la palla di gomma con la sua scia (e l'ombra sul pavimento)
  g.globalCompositeOperation = 'lighter';
  for (let q = 14; q >= 0; q--) {
    const [X, Y, Z] = palla(ts - q * 0.025), p = pr(X, Y, Z), r = 0.085 * F / Z;
    if (q) luce(g, p[0], p[1], r * 2, 20, 0.12 * (1 - q / 15) * entra);
  }
  const [X, Y, Z] = palla(ts), p = pr(X, Y, Z), r = 0.085 * F / Z, om = pr(X, 0.5, Z);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.ellipse(om[0], om[1], r * 1.2, r * 0.3, 0, 0, TAU); g.fill();
  g.fillStyle = '#1a0b04'; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill();
  const b = new Path2D(); b.arc(p[0], p[1], r, 0, TAU); b.moveTo(p[0] - r, p[1]); b.quadraticCurveTo(p[0], p[1] + r * 0.6 * Math.sin(ts * 7), p[0] + r, p[1]);
  neon(g, b, hsl(22, 100, 58), w * 1.1, entra * (0.9 + s.colpo * 0.5), true);
  g.globalCompositeOperation = 'lighter';
  luce(g, p[0], p[1], r * 3, 25, (0.3 + s.colpo * 0.4) * entra);
  if (goal > 0.01) M.scintille(g, ...pr(-0.79, -0.22, 4.6), ts, 52.5, 1.5, 60, 3, 0.006, goal, 0.08);
  g.globalCompositeOperation = 'source-over';
}

// ---------------- V · Xibalbá (56-71) ----------------
// i pipistrelli: ala con le «dita» e il bordo a festoni. (x, y) il corpo, ap l'apertura delle ali (0-1), sc la grandezza
function pipistrello(g, x, y, sc, ap, w, a, h = 280, occhi = 0) {
  const lato = sg => {
    const p = new Path2D(), dita = new Path2D(), sp = lerp(0.35, 1, ap), alza = lerp(0.6, -0.15, ap);
    const pols = [x + sg * 0.25 * sc * sp, y - 0.18 * sc - alza * 0.1 * sc];   // il polso
    const punte = [[1, -0.35 + alza * 0.4], [1.05, 0.05 + alza * 0.3], [0.85, 0.35 + alza * 0.15], [0.5, 0.45]].map(([px, py]) => [x + sg * px * sc * sp, y + py * sc]);
    p.moveTo(x + sg * 0.06 * sc, y - 0.1 * sc); p.quadraticCurveTo(x + sg * 0.12 * sc * sp, y - 0.3 * sc, ...pols); p.quadraticCurveTo(pols[0] + sg * 0.3 * sc * sp, pols[1] - 0.12 * sc, ...punte[0]);
    let prev = punte[0];
    for (let i = 1; i < punte.length; i++) { const q = punte[i], mx = (prev[0] + q[0]) / 2 - sg * 0.13 * sc, my = (prev[1] + q[1]) / 2 - 0.07 * sc; p.quadraticCurveTo(mx, my, q[0], q[1]); prev = q; }
    p.quadraticCurveTo(x + sg * 0.25 * sc, y + 0.3 * sc, x + sg * 0.06 * sc, y + 0.2 * sc);
    for (const q of punte) { dita.moveTo(...pols); dita.quadraticCurveTo((pols[0] + q[0]) / 2, (pols[1] + q[1]) / 2 - 0.04 * sc, ...q); }
    dita.moveTo(x + sg * 0.06 * sc, y - 0.1 * sc); dita.lineTo(...pols);
    return [p, dita];
  };
  const corpo = new Path2D();
  corpo.ellipse(x, y + 0.05 * sc, 0.07 * sc, 0.16 * sc, 0, 0, TAU);
  corpo.moveTo(x - 0.06 * sc, y - 0.12 * sc); corpo.lineTo(x - 0.075 * sc, y - 0.28 * sc); corpo.lineTo(x - 0.02 * sc, y - 0.17 * sc);
  corpo.moveTo(x + 0.06 * sc, y - 0.12 * sc); corpo.lineTo(x + 0.075 * sc, y - 0.28 * sc); corpo.lineTo(x + 0.02 * sc, y - 0.17 * sc);
  for (const sg of [-1, 1]) {
    const [p, dita] = lato(sg);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(6,2,12,${0.9 * a})`; g.fill(p);
    neon(g, p, hsl(h, 100, 58), w, a, false);
    neon(g, dita, hsl(h - 20, 100, 55), w * 0.6, a * 0.6, false);
  }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(6,2,12,${a})`; g.fill(corpo);
  neon(g, corpo, hsl(h, 100, 60), w * 0.8, a, false);
  if (occhi > 0) { g.globalCompositeOperation = 'lighter'; luce(g, x - 0.025 * sc, y - 0.1 * sc, 0.025 * sc, 0, occhi * a); luce(g, x + 0.025 * sc, y - 0.1 * sc, 0.025 * sc, 0, occhi * a); g.globalCompositeOperation = 'source-over'; }
}
function xibalba(g, L, A, U, s, ts, w0) {
  const k = U; M.cielo(g, L, A, [270, 60, 2, 280, 60, 3, 300, 60, 5], A);
  M.vista(g, L, A, k, 0, 0);
  const w = w0 / k, scale = 1 - morbido(ts, 60.5, 61.5), quattro = M.finestra(ts, 61, 64.5, 1.2), casa = morbido(ts, 64, 66);
  // la scala ripida che scende nel buio (scorre verso l'alto: si scende)
  if (scale > 0.01) {
    const p = new Path2D(), sp = new Path2D(), d = (ts - 56) * 0.9;
    for (let i = 0; i < 26; i++) {
      const z = 1 + ((i - (d % 1)) * 0.35), y = 0.08 + 0.42 / z * 1.4, hw = 0.5 / z;
      if (z <= 0.3) continue;
      p.moveTo(-hw, y); p.lineTo(hw, y);
    }
    sp.moveTo(-0.7, 0.7); sp.lineTo(-0.02, 0.08); sp.moveTo(0.7, 0.7); sp.lineTo(0.02, 0.08);
    neon(g, p, hsl(275, 100, 60), w, scale * (0.5 + s.bassi * 0.3), false);
    neon(g, sp, hsl(300, 100, 55), w, scale * 0.6, false);
    g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.08, 0.3, 0, 0.25 * scale * (1 + s.colpo)); g.globalCompositeOperation = 'source-over';
  }
  // l'incrocio delle quattro strade: rossa, nera, bianca, gialla (la nera dice: «sono io la strada del re»)
  if (quattro > 0.01) {
    const col = [hsl(355, 100, 58), hsl(268, 100, 62), 'hsl(200,40%,92%)', hsl(50, 100, 58)], dirs = [[-1.2, 0.45], [-0.35, 0.7], [0.35, 0.7], [1.2, 0.45]];
    dirs.forEach(([dx, dy], i) => {
      const p = new Path2D(); p.moveTo(-0.012, 0.05); p.lineTo(dx - 0.1, dy); p.moveTo(0.012, 0.05); p.lineTo(dx + 0.1, dy);
      neon(g, p, col[i], w * 1.3, quattro * (i === 1 ? 0.9 + s.colpo * 0.5 : 0.65), i === 2);
    });
    g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.05, 0.1, 280, quattro * 0.5); g.globalCompositeOperation = 'source-over';
  }
  // la casa dei pipistrelli: la grotta, Camazotz al centro e lo sciame che gira
  if (casa > 0.01) {
    const arco = new Path2D(); arco.moveTo(-1.2, 0.55); arco.bezierCurveTo(-0.9, -0.7, 0.9, -0.7, 1.2, 0.55);
    const stal = new Path2D(); for (let i = 0; i < 14; i++) { const x = -0.8 + i * 0.123, y = -0.36 + Math.pow(Math.abs(x) / 0.9, 2) * 0.55 * 0.9; stal.moveTo(x - 0.025, y); stal.lineTo(x, y + 0.05 + 0.07 * hash(i)); stal.lineTo(x + 0.025, y); }
    neon(g, arco, hsl(285, 100, 50), w * 1.2, casa * 0.6, false); neon(g, stal, hsl(285, 80, 45), w * 0.8, casa * 0.45, false);
    const ap = 0.5 + 0.5 * Math.sin(s.t * 1.6) * 0.7 + s.colpo * 0.25;
    pipistrello(g, 0, -0.02 + 0.015 * Math.sin(s.t * 1.6), 0.55 * casa, clamp(ap, 0, 1), w, casa, 345, 0.9 + s.bassi);
    for (let i = 0; i < 26; i++) {
      const a = s.t * (0.6 + hash(i) * 0.5) + i * 0.9, r = 0.35 + 0.45 * hash(i + 5), q = morbido(ts, 64.5 + hash(i * 3) * 3, 65.5 + hash(i * 3) * 3);
      if (q <= 0.01) continue;
      pipistrello(g, Math.cos(a) * r * 1.3, -0.1 + Math.sin(a) * r * 0.45, 0.07 + 0.04 * hash(i + 9), 0.5 + 0.5 * Math.sin(s.t * 14 + i * 2), w * 0.7, q * casa * 0.85, 270 + hash(i) * 40);
    }
  }
}

// ---------------- VI-VII · Kukulcán e il Sole e la Luna (71-100) ----------------
// El Castillo: nove terrazze, la scalinata con le balaustre, il tempio in cima. luci: quanti triangoli di luce (0-7); testa 0-1
function castillo(g, s, w, luci, testa, a) {
  const base = 0.33, cima = -0.1, n = 9, hT = (base - cima) / n, hw = i => lerp(0.56, 0.2, i / n);
  const pieno = new Path2D(), fianco = new Path2D(), ter = new Path2D(), scala = new Path2D();
  for (let i = 0; i < n; i++) {
    const y0 = base - i * hT, y1 = y0 - hT, h0 = hw(i), h1 = h0 - 0.014;
    pieno.moveTo(-h0, y0); pieno.lineTo(-h1, y1); pieno.lineTo(h1, y1); pieno.lineTo(h0, y0); pieno.closePath();
    ter.moveTo(-h1, y1); ter.lineTo(h1, y1); ter.moveTo(-h0, y0 - hT * 0.45); ter.lineTo(-0.085, y0 - hT * 0.45); ter.moveTo(0.085, y0 - hT * 0.45); ter.lineTo(h0, y0 - hT * 0.45);
    fianco.moveTo(-h0, y0); fianco.lineTo(-h1, y1);
  }
  for (let i = 0; i <= 45; i++) { const y = base - (base - cima) * i / 45, hw2 = lerp(0.085, 0.07, i / 45); scala.moveTo(-hw2, y); scala.lineTo(hw2, y); }
  const bal = new Path2D(); bal.moveTo(-0.095, base); bal.lineTo(-0.078, cima); bal.moveTo(0.095, base); bal.lineTo(0.078, cima);
  const tempio = new Path2D(); tempio.rect(-0.15, cima - 0.09, 0.3, 0.09); tempio.rect(-0.16, cima - 0.105, 0.32, 0.018);
  const porte = new Path2D(); for (const x of [-0.07, -0.015, 0.04]) porte.rect(x, cima - 0.065, 0.03, 0.065);
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(10,5,10,.97)'; g.fill(pieno); g.fill(tempio);
  // il fianco al sole (a sinistra) è più caldo
  const lat = g.createLinearGradient(-0.6, 0, 0, 0); lat.addColorStop(0, 'rgba(255,120,40,.13)'); lat.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = lat; g.fill(pieno);
  neon(g, ter, hsl(42, 100, 58), w, a * (0.55 + s.bassi * 0.3), false);
  neon(g, fianco, hsl(30, 100, 58), w, a * 0.6, false);
  neon(g, scala, hsl(175, 100, 50), w * 0.55, a * 0.45, false);
  neon(g, bal, hsl(175, 100, 55), w, a * 0.7, false);
  neon(g, tempio, hsl(42, 100, 60), w, a * 0.8, false);
  neon(g, porte, hsl(25, 100, 60), w * 0.8, a * 0.7, false);
  // il serpente di luce: sette triangoli che scendono lungo la balaustra di sinistra
  const tri = new Path2D(), dy = (base - cima) / 7;
  for (let i = 0; i < 7; i++) {
    const q = clamp(luci - i, 0, 1); if (q <= 0) continue;
    const y0 = cima + i * dy + 0.005, y1 = y0 + dy - 0.01, xb = -0.095 + 0.017 * (1 - (y0 - cima) / (base - cima)), xi = xb - 0.035;
    tri.moveTo(xb, y0); tri.lineTo(xb - (xb - xi) * q, (y0 + y1) / 2); tri.lineTo(xb, y1); tri.closePath();
  }
  g.fillStyle = `rgba(255,200,80,${0.35 * a})`; g.fill(tri);
  neon(g, tri, hsl(46, 100, 62), w * 1.1, a * (0.9 + s.colpo * 0.5), true);
  // la testa di pietra del serpente ai piedi della balaustra
  const tx = -0.115, ty = base - 0.02, T = new Path2D();
  T.moveTo(tx + 0.03, ty - 0.03); T.lineTo(tx - 0.03, ty - 0.04); T.lineTo(tx - 0.075, ty - 0.015); T.lineTo(tx - 0.08, ty + 0.005); T.lineTo(tx - 0.04, ty + 0.0); T.lineTo(tx - 0.075, ty + 0.02); T.lineTo(tx - 0.02, ty + 0.02); T.lineTo(tx + 0.03, ty + 0.02);
  T.moveTo(tx - 0.045, ty - 0.02); T.arc(tx - 0.05, ty - 0.02, 0.006, 0, TAU);
  for (let i = 0; i < 4; i++) { T.moveTo(tx - 0.02 + i * 0.012, ty - 0.04); T.lineTo(tx - 0.01 + i * 0.014, ty - 0.065); }
  neon(g, T, hsl(lerp(175, 46, testa), 100, 60), w, a * (0.5 + testa * (0.8 + s.colpo * 0.6)), testa > 0.5);
  if (testa > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, tx - 0.04, ty, 0.12, 45, testa * a * (0.5 + s.bassi * 0.4)); g.globalCompositeOperation = 'source-over'; }
}
const CIELO_K = [[71, 250, 60, 6, 320, 55, 22, 25, 100, 48], [84, 255, 60, 5, 315, 55, 18, 18, 95, 42], [89, 250, 60, 3, 270, 55, 7, -75, 50, 14],
  [95, 240, 60, 6, 290, 55, 18, 25, 90, 38], [100, 220, 60, 16, 310, 55, 34, 40, 100, 58]];
function kukulcan(g, L, A, U, s, ts, w0) {
  const z = lerp(1.2, 1, morbido(ts, 71, 75)) * lerp(1, 0.9, morbido(ts, 86, 92)), cy = lerp(0.05, -0.02, morbido(ts, 86, 92)), k = U * z, oriz = A / 2 + (0.34 - cy) * k;
  M.cielo(g, L, A, curva(CIELO_K, ts), oriz);
  M.stelle(g, L, A, oriz, morbido(ts, 85, 89) * (1 - morbido(ts, 95, 100)), s, 53, 140);
  M.vista(g, L, A, k, 0, cy);
  const w = w0 / k;
  // il sole che tramonta a sinistra (equinozio, pomeriggio)
  const tramonta = morbido(ts, 81, 88.5);
  M.sole(g, -0.75, lerp(0.05, 0.42, tramonta), 0.07, s.t, s, w, 1 - morbido(ts, 87, 89), 30, 28);
  // la selva intorno
  const sel = new Path2D(); sel.moveTo(-2, 0.36);
  for (let i = 0; i <= 80; i++) { const x = -2 + i * 0.05; sel.lineTo(x, 0.31 - 0.035 * rumore(i * 0.6, 1) - 0.02 * Math.abs(Math.sin(i * 1.7))); }
  sel.lineTo(2, 0.9); sel.lineTo(-2, 0.9); sel.closePath();
  const luci = clamp((ts - 73.5) / 1.05, 0, 7) * (1 - morbido(ts, 87, 89)), testa = morbido(ts, 81, 82.5) * (1 - morbido(ts, 87, 89));
  castillo(g, s, w, luci, testa, 1);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(2,6,6,.98)'; g.fill(sel);
  neon(g, sel, hsl(150, 100, 45), w, 0.5 + s.medi * 0.3, false);
  // i gemelli salgono dal tempio e diventano il Sole e la Luna
  const sali = morbido(ts, 88.5, 95.5);
  if (sali > 0.001) {
    g.globalCompositeOperation = 'lighter';
    const giri = sali * 3 * Math.PI, r = 0.06 * Math.sin(sali * Math.PI);
    const p1 = [lerp(0, -0.45, liscio(sali)) + Math.cos(giri) * r, lerp(-0.2, -0.42, sali) + Math.sin(giri) * r * 0.5];
    const p2 = [lerp(0, 0.45, liscio(sali)) - Math.cos(giri) * r, lerp(-0.2, -0.45, sali) - Math.sin(giri) * r * 0.5];
    const nasce = morbido(ts, 94, 97);
    M.scintille(g, p1[0], p1[1], ts, 88.5, 6, 50, 9, 0.008, 0.7 * (1 - nasce), 0.03);
    M.scintille(g, p2[0], p2[1], ts, 88.5, 6, 50, 19, 0.008, 0.7 * (1 - nasce), 0.03);
    luce(g, p1[0], p1[1], lerp(0.05, 0.12, nasce), 42, 0.9);
    luce(g, p2[0], p2[1], lerp(0.04, 0.1, nasce), 200, 0.8);
    if (nasce > 0.01) {
      M.sole(g, p1[0], p1[1], 0.06 * nasce, s.t, s, w, nasce, 40, 32);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = `hsla(205,40%,88%,${nasce})`; g.beginPath(); g.arc(p2[0], p2[1], 0.045 * nasce, 0, TAU); g.fill();
      g.fillStyle = `hsla(${240},40%,8%,${nasce * 0.9})`; g.beginPath(); g.arc(p2[0] + 0.02 * nasce, p2[1] - 0.008, 0.04 * nasce, 0, TAU); g.fill();
      g.globalCompositeOperation = 'lighter'; luce(g, p2[0], p2[1], 0.2 * nasce, 205, 0.3 * nasce);
    }
    g.globalCompositeOperation = 'source-over';
  }
}

scena({
  id: 'maya', nome: 'I Maya', tema: 'Mesoamerica',
  storia: [['La selva di Tikal', 13], ['Il mare del principio', 14], ['Gli uomini di mais', 14], ['Il gioco della palla', 15], ['Xibalbá', 15], ['La piramide di Kukulcán', 15], ['Il Sole e la Luna', 14]],
  foto: 79,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w0 = Math.max(1, U * 0.0026);
    if (ts < 13) tikal(g, L, A, U, s, ts, w0);
    else if (ts < 27) principio(g, L, A, U, s, ts, w0);
    else if (ts < 41) mais(g, L, A, U, s, ts, w0);
    else if (ts < 56) giocoPalla(g, L, A, U, s, ts, w0);
    else if (ts < 71) xibalba(g, L, A, U, s, ts, w0);
    else kukulcan(g, L, A, U, s, ts, w0);
    for (const b of [13, 27, 41, 56, 71]) M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - b) / 1.1));
    M.velo(g, L, A, '#000', 1 - morbido(ts, 0, 2.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
