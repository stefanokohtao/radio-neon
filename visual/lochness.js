// Radio Neon · «Loch Ness» (18/12/2026): il mostro del lago scozzese, al neon.
// Il lago di notte con le rovine del castello di Urquhart; san Colombano che sul fiume Ness ordina alla bestia di tornare
// indietro (lo racconta Adomnán nella «Vita di Colombano», VII secolo); la scia nel buio; il lungo collo sotto la luna;
// il sonar che scende nell'acqua nera di torba; Nessie che nuota tra anguille e salmoni; l'alba, e resta solo un'onda.
// Nessie è una statua vera (statue.js), fatta come un plesiosauro: niente ali, niente fuoco, niente creste.
// Da dire con onestà: è una leggenda. La famosa «foto del chirurgo» del 1934 era un falso; sonar e DNA (2018) non hanno
// trovato rettili (tantissimo DNA di anguilla, invece).
'use strict';
(() => {
const M = window.MESO, mo = M.morbido, curva = M.curva;

// ---------------- i materiali della statua ----------------
const MAT = () => [
  staMat(176, 32, 15, 0.3, 0.62),                 // 0 la pelle di Nessie: verde petrolio scuro, lucida d'acqua
  staMat(158, 22, 25, 0.2, 0.5),                  // 1 il ventre
  staMat(44, 90, 42, 0, 0.95, 0.7, 44, 52),       // 2 l'occhio: un punto d'ambra, piccolo
  staMat(238, 16, 20, 0, 0.15),                   // 3 la tonaca di lana
  staMat(28, 40, 22, 0, 0.3),                     // 4 il bastone
  staMat(22, 32, 46, 0, 0.35),                    // 5 le mani
];

// ---------------- Nessie: un plesiosauro ----------------
// corpo all'origine, la testa verso +x, y in giù, z verso chi guarda.
// P.collo: i punti [x, y, z, r] del collo dalla base alla nuca; P.testa: dove guarda il muso; P.rema e P.coda: le fasi del nuoto
function nessie(F, P) {
  const { collo, testa, rema = 0, coda = 0 } = P;
  F.gruppo(1);
  F.ovale(0, 0, 0, 0.58, 0.27, 0.3, 0, 0.04, 0.07, RV.pietra, 0.005, 16);
  F.ovale(0.05, 0.1, 0.05, 0.46, 0.15, 0.24, 1, 0.04, 0.07);
  const cd = [];
  for (let i = 0; i <= 4; i++) { const u = i / 4; cd.push([-0.42 - u * 0.62, 0.02 + u * 0.06 + Math.sin(coda - u * 2.2) * 0.06 * u, -0.02 * u, lerp(0.19, 0.012, Math.pow(u, 0.75))]); }
  F.fila(figCurva(cd, 12), 0, 0.04, RV.pietra, 0.003, 40, 0.12);
  F.fila(figCurva(collo, 24), 0, 0.03, RV.pietra, 0.003, 40, 0.1);
  // la testa: piccola, allungata, il muso affusolato
  const h = collo[collo.length - 1], c = Math.cos(testa), n = Math.sin(testa), ux = n, uy = -c;
  const Q = (a, b) => [h[0] + c * a + ux * b, h[1] + n * a + uy * b];   // a lungo il muso, b verso l'alto della testa
  F.ovale(...Q(0.06, 0.005), h[2], 0.12, 0.058, 0.07, 0, testa, 0.025, RV.pietra, 0.003, 50);                  // il cranio, piatto
  F.ovale(...Q(0.075, -0.03), h[2], 0.1, 0.036, 0.062, 0, testa + 0.08, 0.02);                                  // la mascella
  F.arto(...Q(0.12, 0.0), h[2], 0.05, ...Q(0.26, -0.018), h[2], 0.021, 0, 0.025);                              // il muso lungo
  for (const l of [-1, 1]) F.ovale(...Q(0.085, 0.03), h[2] + l * 0.04, 0.035, 0.016, 0.02, 0, testa, 0.012);   // l'arcata sopra gli occhi
  F.arto(h[0] + c * 0.04 - ux * 0.035, h[1] + n * 0.04 - uy * 0.035, h[2] + 0.03, 0.028, h[0] + c * 0.2 - ux * 0.028, h[1] + n * 0.2 - uy * 0.028, h[2] + 0.02, 0.012, 0, 0.02);   // la linea della bocca, appena
  F.gruppo(2); F.perla(...Q(0.08, 0.012), h[2] + 0.055, 0.009, 2); F.perla(...Q(0.08, 0.012), h[2] - 0.055, 0.009, 2);
  // le quattro pinne: lunghe, piatte, a remo, tirate indietro
  F.gruppo(3);
  for (const [px, fase, z, ln] of [[0.28, 0, 0.22, 0.6], [-0.3, 1.5, 0.2, 0.5], [0.28, 0.6, -0.22, 0.58], [-0.3, 2.1, -0.2, 0.48]]) {
    const a = 2.3 - 0.42 * Math.sin(rema + fase), ca = Math.cos(a), sa = Math.sin(a), bx = px, by = 0.12;
    F.ovale(bx + ca * ln * 0.3, by + sa * ln * 0.3, z, ln * 0.32, 0.07, 0.028, 0, a, 0.04);
    F.ovale(bx + ca * ln * 0.7, by + sa * ln * 0.7, z, ln * 0.33, 0.042, 0.018, 0, a + 0.15, 0.03);
  }
  F.gruppo(0);
}
// le pose del collo
const COLLO_NUOTO = ts => [[0.45, -0.08, 0, 0.16], [0.8, -0.28 + 0.03 * Math.sin(ts * 0.9), 0, 0.095], [1.1, -0.5 + 0.04 * Math.sin(ts * 0.9 - 0.8), 0, 0.068], [1.32, -0.6 + 0.04 * Math.sin(ts * 0.9 - 1.5), 0, 0.052]];
const COLLO_ALTO = t => [[0.38, -0.05, 0, 0.15], [0.48, -0.42, 0, 0.082], [0.43 + 0.02 * Math.sin(t * 0.6), -0.84, 0, 0.062], [0.54 + 0.03 * Math.sin(t * 0.6 - 0.7), -1.14, 0, 0.05]];
const COLLO_GOBBE = [[0.45, -0.08, 0, 0.16], [0.76, -0.22, 0, 0.1], [1.0, -0.1, 0, 0.07], [1.15, 0.06, 0, 0.052]];
// la statua si ricalcola un fotogramma sì e uno no, su una tela a parte grande come il foglio (la luce segue la musica lo stesso):
// leggere il disegno dalla scheda grafica è la parte che costa
function statuaLenta(g, st, chiave, fa) {
  const c = st.tele || (st.tele = {}), W = g.canvas.width, H = g.canvas.height;
  let t = c[chiave];
  if (!t || t.width !== W || t.height !== H) { t = c[chiave] = document.createElement('canvas'); t.width = W; t.height = H; t.n = 0; t.ts = -9; }
  if (t.n++ % 2 === 0 || Math.abs(st.ts - t.ts) > 0.2) {
    const x = t.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(g.getTransform()); fa(x); t.ts = st.ts;
  }
  const m = g.getTransform(), op = g.globalCompositeOperation; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(t, 0, 0); g.setTransform(m); g.globalCompositeOperation = op;
}
function disegnaNessie(g, st, P, o) {
  statuaLenta(g, st, 'nessie', x => {
    const F = st.F.vuota(); nessie(F, P);
    if (P.gira) F.gira(P.gira, 0.45, 0);
    statua(x, F, { mat: st.M, ...o });
  });
}

// ---------------- san Colombano, visto di spalle ----------------
function monaco(F, alza) {
  F.gruppo(1);
  F.arto(0, -0.72, 0, 0.21, 0, 0.92, 0.02, 0.4, 3, 0.08, RV.pieghe, 0.012, 13);    // la tonaca
  F.ovale(0, -0.7, 0, 0.27, 0.12, 0.16, 3, 0, 0.08, RV.pieghe, 0.006, 10);         // le spalle
  F.ovale(0, -0.98, -0.01, 0.14, 0.17, 0.15, 3, 0, 0.04, RV.pieghe, 0.005, 9); F.ovale(0, -1.08, 0.02, 0.09, 0.07, 0.1, 3, 0, 0.03);    // il cappuccio
  F.arto(0, -0.9, 0.1, 0.11, 0, -0.62, 0.15, 0.03, 3, 0.05, RV.pieghe, 0.005, 8); // la punta del cappuccio sulla schiena
  F.ovale(0, 0.1, 0.05, 0.05, 0.4, 0.05, 3, 0, 0.03, RV.pieghe, 0.005, 6);        // la cintura di corda che pende
  // il braccio destro si alza a benedire (la manica si allarga e scivola)
  const sh = [0.24, -0.68, 0], el = [lerp(0.3, 0.42, alza), lerp(-0.35, -0.95, alza), lerp(0.04, -0.08, alza)], wr = [lerp(0.28, 0.5, alza), lerp(-0.05, -1.32, alza), lerp(0.12, -0.16, alza)];
  F.arto(...sh, 0.095, ...el, 0.075, 3, 0.05, RV.pieghe, 0.005, 9); F.arto(...el, 0.075, ...wr, 0.085, 3, 0.03, RV.pieghe, 0.005, 9);
  F.gruppo(2); figMano(F, wr[0], wr[1] - 0.03, wr[2], 0.095, lerp(Math.PI / 2, -Math.PI / 2 + 0.15, alza), alza, 5, 1, 0);
  // il braccio sinistro tiene il bastone
  F.gruppo(1);
  const sh2 = [-0.25, -0.68, 0], el2 = [-0.36, -0.36, 0.06], wr2 = [-0.4, -0.12, 0.1];
  F.arto(...sh2, 0.11, ...el2, 0.1, 3, 0.05, RV.pieghe, 0.006, 9); F.arto(...el2, 0.1, ...wr2, 0.115, 3, 0.04, RV.pieghe, 0.006, 9);
  F.gruppo(3); F.arto(-0.44, -1.25, 0.1, 0.022, -0.44, 0.94, 0.1, 0.02, 4, 0.004); F.ovale(-0.43, -0.1, 0.13, 0.06, 0.07, 0.05, 5, 0, 0.01);
  F.gruppo(0);
}

// ---------------- il paesaggio ----------------
// le colline delle Highlands: tre file, più alte ai lati (il lago è una valle lunga e stretta). [parallasse, altezza, seme, tinta del fondo, del neon]
let CRESTE = null;
function creste() {
  if (CRESTE) return CRESTE;
  CRESTE = [[0.22, 0.34, 11, 258, 268], [0.5, 0.24, 23, 248, 300], [0.78, 0.14, 37, 232, 190]].map(([par, alt, seme, hf, hn], f) => {
    const p = new Path2D(), orlo = new Path2D();
    for (let i = 0; i <= 160; i++) {
      const x = -3 + i * 0.0375, v = 0.22 + 0.78 * liscio((Math.abs(x + 0.15 * (f - 1)) - 0.08) / 1.0);
      const y = -alt * v * (0.5 + 0.5 * rumore(x * 2.1 + seme, seme)) - 0.025 * rumore(x * 9, seme + 1) - 0.006;
      if (i) { p.lineTo(x, y); orlo.lineTo(x, y); } else { p.moveTo(x, 1); p.lineTo(x, y); orlo.moveTo(x, y); }
    }
    p.lineTo(3, 1); p.closePath();
    return { par, p, orlo, hf, hn, f };
  });
  return CRESTE;
}
// il castello di Urquhart sul suo promontorio: la Grant Tower (a sinistra intera, a destra crollata: la tempesta del 1715),
// le mura smozzicate lungo la riva, la porta con le due torri. Un solo contorno, così il neon non passa sulle giunte
let CAST = null;
function castello() {
  if (CAST) return CAST;
  const pts = [[0.28, 0.05], [0.28, 0.03], [0.36, 0.0], [0.45, -0.018], [0.56, -0.03], [0.6, -0.032],
    [0.6, -0.198], [0.594, -0.198], [0.594, -0.214], [0.603, -0.214], [0.603, -0.207], [0.609, -0.207], [0.609, -0.214], [0.618, -0.214], [0.618, -0.203],
    [0.632, -0.203], [0.637, -0.188], [0.643, -0.193], [0.65, -0.165], [0.656, -0.17], [0.663, -0.138], [0.669, -0.142], [0.674, -0.11], [0.68, -0.095], [0.68, -0.062]];
  for (let i = 1; i <= 8; i++) { const x = 0.68 + i * 0.0275; pts.push([x - 0.014, -0.058 - 0.01 * hash(i)], [x, -0.05 - 0.014 * hash(i + 7)]); }
  pts.push([0.9, -0.06], [0.9, -0.098], [0.907, -0.098], [0.907, -0.092], [0.914, -0.092], [0.914, -0.1], [0.921, -0.1], [0.925, -0.085], [0.945, -0.083], [0.95, -0.09],
    [0.958, -0.09], [0.958, -0.096], [0.966, -0.096], [0.97, -0.078], [0.972, -0.06], [0.99, -0.055], [1.0, -0.05], [1.02, -0.052], [1.035, -0.042], [1.05, -0.045], [1.06, -0.024],
    [1.2, -0.016], [1.6, -0.01], [2.6, -0.008], [2.6, 0.05]);
  const sag = new Path2D(); pts.forEach(([x, y], i) => i ? sag.lineTo(x, y) : sag.moveTo(x, y)); sag.closePath();
  const fin = [];   // le finestre vuote della torre
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const x = 0.61 + c * 0.022, y = -0.175 + r * 0.035; if (x < 0.655 - r * 0.0 && !(c === 2 && r < 2)) fin.push([x, y]); }
  CAST = { sag, fin };
  return CAST;
}
// la nebbia: lunghe strisce morbide che scorrono piano (due sprite: fredda e calda, per l'alba)
const NEB = [];
function nebSprite(i) {
  if (!NEB[i]) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32), col = i ? [255, 190, 170] : [160, 185, 255];
    gr.addColorStop(0, `rgba(${col},0.55)`); gr.addColorStop(0.5, `rgba(${col},0.2)`); gr.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64); NEB[i] = c;
  }
  return NEB[i];
}
function nebbia(g, ts, s, a, y0, alto, sale, caldo, seme, n = 12) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  for (const [sp, f] of [[nebSprite(0), 1 - caldo], [nebSprite(1), caldo]]) {
    if (f < 0.02) continue;
    for (let i = 0; i < n; i++) {
      const q = hash(i * 7 + seme), y = y0 + alto * hash(i * 5 + seme + 1) - sale * (0.08 + 0.25 * hash(i + seme)), x = ((q * 4 + ts * 0.014 * (0.4 + hash(i + 3))) % 4) - 2;
      const rw = 0.45 + 0.55 * hash(i + 11 + seme), rh = 0.022 + 0.035 * hash(i + 17 + seme);
      g.globalAlpha = Math.min(1, a * f * (0.09 + 0.07 * hash(i + 5)) * (0.85 + s.medi * 0.5));
      g.drawImage(sp, x - rw, y - rh, 2 * rw, 2 * rh);
    }
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
// anelli d'acqua che si allargano (visti di sbieco)
function anello(p, x, y, r, sch = 0.22) { p.moveTo(x + r, y); p.ellipse(x, y, r, r * sch, 0, 0, TAU); }

// ---------------- il lago (atti I, III, IV, VII) ----------------
const CAM_L = [[0, -0.15, -0.3, 1.0], [6, 0.0, -0.2, 1.0], [13.5, 0.3, -0.08, 1.15],
  [29, -0.15, 0.1, 1.3], [41, 0.2, 0.06, 1.3], [44, 0.3, -0.06, 1.2], [49, 0.32, -0.1, 1.3], [54.5, 0.3, -0.08, 1.32], [55.6, 0.3, -0.02, 1.35], [57.6, 0.3, 0.75, 1.6],
  [86, 0.15, 0.06, 1.3], [93, 0.08, -0.02, 1.1], [100, 0.02, -0.08, 0.98]];
const CIELO_N = [246, 60, 4, 256, 55, 9, 266, 50, 15], CIELO_A = [238, 50, 13, 300, 42, 25, 385, 85, 50];
const LUNA = [0.45, -0.36, 0.062];
let MARI = null;
function mari() {
  if (MARI) return MARI;
  const N = 96, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), im = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1, d = u * u + v * v; if (d > 0.96) continue;
    const m = clamp((rumore(u * 2.2 + 7, v * 2.2 + 3) * 0.7 + rumore(u * 6 + 1, v * 6) * 0.3 - 0.48) * 3, 0, 1), o = (j * N + i) * 4;
    im.data[o] = 70; im.data[o + 1] = 85; im.data[o + 2] = 150; im.data[o + 3] = Math.round(m * 120 * (1 - d * 0.5));
  }
  x.putImageData(im, 0, 0); MARI = c; return c;
}
function luna(g, s, a, w) {
  if (a <= 0.01) return;
  const [mx, my, mr] = LUNA;
  g.globalCompositeOperation = 'lighter';
  luce(g, mx, my, mr * 7, 225, 0.18 * a * (1 + s.bassi * 0.4)); luce(g, mx, my, mr * 2.4, 210, 0.32 * a);
  g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 0, mx, my, mr);
  gr.addColorStop(0, `rgba(235,240,255,${0.95 * a})`); gr.addColorStop(0.7, `rgba(190,205,250,${0.9 * a})`); gr.addColorStop(1, `rgba(150,170,235,${0.85 * a})`);
  g.fillStyle = gr; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
  // i mari della luna: un velo di rumore, preparato una volta (niente macchie che sembrino una faccia)
  g.globalAlpha = a * 0.55; g.drawImage(mari(), mx - mr, my - mr, 2 * mr, 2 * mr); g.globalAlpha = 1;
  const p = new Path2D(); p.arc(mx, my, mr * 1.04, 0, TAU);
  neon(g, p, hsl(215, 90, 75), w, a * (0.55 + s.alti * 0.4), false);
}
function lago(g, L, A, U, s, ts, w0, st) {
  const [cx, cy, z] = curva(CAM_L, ts), k = U * z, w = w0 / k;
  const alba = mo(ts, 87, 99.5), lunaV = 1 - mo(ts, 87, 93.5), oriz = A / 2 - cy * k;
  M.cielo(g, L, A, CIELO_N.map((v, i) => lerp(v, CIELO_A[i], alba)), Math.max(2, oriz));
  M.stelle(g, L, A, clamp(oriz, 2, A), 0.85 * (1 - alba), s, 41, 140);
  M.vista(g, L, A, k, cx, cy);
  luna(g, s, lunaV, w);
  if (alba > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, -0.6, 0.0, 1.1, 20, 0.45 * alba); luce(g, -0.6, -0.01, 0.35, 38, 0.55 * alba * (1 + s.bassi * 0.3)); g.globalCompositeOperation = 'source-over'; }
  // le colline e la nebbia che le separa
  for (const c of creste()) {
    M.vista(g, L, A, k, cx * c.par, cy * c.par);
    g.fillStyle = hsl(c.hf, 45 - alba * 15, 5 + c.f * 1.5 + alba * 6); g.fill(c.p);
    neon(g, c.orlo, hsl(c.hn + alba * (c.f === 2 ? -170 : 20), 100, 60), w * 0.9, (0.35 + 0.12 * c.f) * (0.75 + s.medi * 0.5), false);
    if (c.f === 1) nebbia(g, ts, s, 0.8 * (1 - alba * 0.5), -0.05, 0.05, alba * 0.6, alba, 3, 8);
  }
  // il castello
  const C = castello(), pc = 0.92;
  M.vista(g, L, A, k, cx * pc, cy * pc);
  g.fillStyle = hsl(250, 35, 4 + alba * 5); g.fill(C.sag);
  neon(g, C.sag, hsl(lerp(288, 330, alba), 100, 62), w, 0.55 + s.bassi * 0.35, false);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y] of C.fin) { g.fillStyle = hsl(205, 80, 70, (0.25 + 0.2 * s.alti) * lunaV); g.fillRect(x, y, 0.0045, 0.011); }
  g.globalCompositeOperation = 'source-over';
  // l'acqua del lago e i suoi riflessi
  const lx = L / 2 + (LUNA[0] - cx) * k, sx = L / 2 + (-0.6 - cx) * k;
  M.acqua(g, L, A, oriz, s, s.t, { h: lerp(224, 268, alba), luce: lerp(24, 46, alba), riflessi: [[lx, 212, 0.55 * lunaV], [sx, 26, 0.7 * alba]] });
  g.globalCompositeOperation = 'lighter';
  const ond = Math.sin(s.t * 1.3) * 0.004;
  const cr = creste()[2]; g.setTransform(k, 0, 0, -k * 0.55, L / 2 - cx * cr.par * k, oriz + ond * k); g.strokeStyle = hsl(cr.hn, 90, 60); g.globalAlpha = 0.16; g.lineWidth = w * 1.4; g.stroke(cr.orlo);
  g.setTransform(k, 0, 0, -k * 0.6, L / 2 - cx * pc * k, oriz - ond * k); g.strokeStyle = hsl(300, 90, 62); g.globalAlpha = 0.2 + s.bassi * 0.1; g.stroke(C.sag);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  M.vista(g, L, A, k, cx, cy);
  nebbia(g, ts, s, 1 - alba * 0.3, -0.03, 0.06, alba, alba, 9, 12);
  if (ts > 28 && ts < 42.5) scia(g, s, ts, w, st);
  if (ts > 41 && ts < 58) collo(g, L, A, s, ts, w, st);
  if (ts > 85) {   // l'alba: rimane solo un'onda che si allarga
    const p = new Path2D(), e = mo(ts, 87, 89);
    for (let i = 0; i < 6; i++) { const a = ts - 87.5 - i * 1.3; if (a > 0) anello(p, 0.28, 0.17, 0.015 + a * 0.075, 0.2); }
    neon(g, p, hsl(lerp(190, 30, alba), 100, 68), w * 1.1, e * (0.6 + s.bassi * 0.4) * (1 - mo(ts, 96, 100) * 0.4), false);
    if (ts < 89.5) { g.globalCompositeOperation = 'lighter'; luce(g, 0.28, 0.17, 0.03, 190, Math.sin(clamp((ts - 87.2) / 2.3, 0, 1) * Math.PI) * 0.7); g.globalCompositeOperation = 'source-over'; }
  }
  // la nebbia vicina: all'alba sale e si dirada
  nebbia(g, ts, s, (1 - mo(ts, 91, 100) * 0.75) * (ts > 28 && ts < 58 ? 0.55 : 1), 0.06, 0.2, mo(ts, 88, 100) * 1.6, alba, 17, 10);
}
// atto III · la scia, l'ombra sotto la superficie, le due gobbe che affiorano e spariscono
function scia(g, s, ts, w, st) {
  const a3 = M.finestra(ts, 29.5, 41.5, 2.5), p = clamp((ts - 29.5) / 11.5, 0, 1), ax = lerp(-0.85, 0.85, p), ay = 0.29 - 0.06 * p;
  if (a3 < 0.01) return;
  // l'ombra scura sotto l'acqua
  g.save(); g.translate(ax - 0.2, ay + 0.012); g.scale(1, 0.2);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 0.32); gr.addColorStop(0, `rgba(0,2,6,${0.75 * a3})`); gr.addColorStop(1, 'rgba(0,2,6,0)');
  g.fillStyle = gr; g.fillRect(-0.4, -0.4, 0.8, 0.8); g.restore();
  // la scia a «V» che si apre dietro
  const v = new Path2D(), ch = new Path2D();
  v.moveTo(ax - 0.75, ay - 0.06); v.quadraticCurveTo(ax - 0.3, ay - 0.022, ax, ay); v.quadraticCurveTo(ax - 0.3, ay + 0.026, ax - 0.75, ay + 0.075);
  for (let i = 1; i <= 7; i++) {
    const d = i * 0.085 + ((ts * 0.25) % 0.085), sp = d * 0.085, cx = ax - d;
    for (const l of [-1, 1]) { const y = ay + l * sp; ch.moveTo(cx - 0.018, y + l * 0.006); ch.quadraticCurveTo(cx, y - l * 0.003, cx + 0.02, y - l * 0.004); }
  }
  neon(g, v, hsl(188, 100, 64), w * 1.1, a3 * (0.55 + s.bassi * 0.5), false);
  neon(g, ch, hsl(200, 100, 70), w * 0.8, a3 * (0.45 + s.medi * 0.4), false);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const q = hash(i * 3 + Math.floor(ts * 2)); luce(g, ax - 0.04 - q * 0.3, ay + (hash(i + 9) - 0.5) * 0.04, 0.012 * (1 + s.colpo), 195, a3 * 0.6 * (0.4 + s.alti)); }
  luce(g, ax, ay, 0.05, 195, a3 * (0.3 + 0.4 * s.colpo));
  g.globalCompositeOperation = 'source-over';
  // le gobbe: affiorano per pochi secondi (la schiena e l'arco del collo)
  const em = M.finestra(ts, 35.5, 40.2, 2.4);
  if (em > 0.03) {
    const sc = 0.22, wf = -0.27 + 0.17 * em, xo = ax - 1.1 * sc, yo = ay - wf * sc;
    const r = new Path2D(); anello(r, xo, ay + 0.004, 0.08 * (0.8 + em * 0.3), 0.14); anello(r, xo + 0.8 * sc, ay + 0.004, 0.05 * (0.8 + em * 0.3), 0.16);
    neon(g, r, hsl(190, 100, 70), w, em * (0.5 + s.bassi * 0.4), false);
    disegnaNessie(g, st, { collo: COLLO_GOBBE, testa: 0.7, rema: ts * 1.4, coda: ts }, {
      x: xo, y: yo, sc, box: [-1.4, -0.45, 2.8, wf + 0.45], a: 1, luce: [0.5, -0.6, -0.35], luceC: [0.6, 0.65, 0.9], lato1: [-1, -0.3, 0], lato1C: [0.15, 1.2, 1.7],
      lato2: [1, -0.4, 0], lato2C: [1.5, 0.35, 1.7], cielo: [0.05, 0.07, 0.16], terra: [0.02, 0.05, 0.07], riflesso: [ay, 0.3, 0.5] });
  }
}
// atto IV · il collo si alza dall'acqua sotto la luna, guarda attorno, e torna giù
function collo(g, L, A, s, ts, w, st) {
  const su = mo(ts, 43, 48.5), giu = mo(ts, 53.6, 56.8), h = su - giu, yw = 0.16, sc = 0.5, xo = 0.2;
  const rip = new Path2D(), bx = xo + 0.4 * sc;
  for (let i = 0; i < 14; i++) { const a = ts - 43.4 - i * 0.95; if (a > 0 && a < 6) anello(rip, bx, yw, 0.02 + a * 0.055, 0.2); }
  neon(g, rip, hsl(192, 100, 66), w, (0.4 + s.bassi * 0.5) * (1 - mo(ts, 56, 57.5)), false);
  if (h < 0.01) return;
  const wf = lerp(-1.3, -0.33, h), yo = yw - wf * sc, gira = 0.55 * Math.sin((ts - 48.5) * 0.55) * mo(ts, 48.5, 50.5) * (1 - mo(ts, 53, 55));
  disegnaNessie(g, st, { collo: COLLO_ALTO(s.t), testa: 0.22 + 0.1 * Math.sin(s.t * 0.5), rema: 0, coda: 0, gira }, {
    x: xo, y: yo, sc, box: [-0.4, -1.5, 1.5, wf + 1.5], a: 1, luce: [0.25, -0.55, -0.6], luceC: [0.55, 0.62, 0.95],
    lato1: [-1, -0.25, 0], lato1C: [0.15 + s.alti * 0.3, 1.15 + s.medi * 0.6, 1.8], lato2: [1, -0.35, 0], lato2C: [1.5 + s.bassi * 0.8, 0.3, 1.8],
    cielo: [0.06, 0.08, 0.2], terra: [0.02, 0.05, 0.08], riflesso: [yw, 0.32, 0.5] });
  // l'acqua che scivola giù dal collo mentre sale
  g.globalCompositeOperation = 'lighter';
  const goc = mo(ts, 44.5, 46) * (1 - mo(ts, 50, 52));
  for (let i = 0; i < 10; i++) if (goc > 0.01) {
    const q = ((ts * 0.6 + hash(i)) % 1), x = bx + 0.02 + (hash(i + 4) - 0.5) * 0.05 + 0.04 * hash(i + 9), y = lerp(yw - 0.3 * hash(i + 2) - 0.05, yw, q * q);
    luce(g, x, y, 0.006, 195, goc * 0.8 * (1 - q * 0.6));
  }
  luce(g, bx, yw, 0.08, 195, 0.25 * h * (0.5 + s.colpo));
  g.globalCompositeOperation = 'source-over';
}

// ---------------- san Colombano sul fiume Ness (atto II) ----------------
const CROCE = [0.24, -0.16, 0.13];
// le parti fisse del fiume (il bosco sull'altra riva, la riva vicina, la croce): preparate una volta sola
let RIVE = null, CROCE_P = null;
function rive() {
  if (RIVE) return RIVE;
  const bosco = new Path2D(); bosco.moveTo(-2, 0.03);
  for (let i = 0; i <= 120; i++) { const x = -2 + i * 0.035, h = 0.025 + 0.055 * rumore(x * 3, 5) + 0.02 * hash(i); bosco.lineTo(x - 0.012, -h * 0.45); bosco.lineTo(x, -h); bosco.lineTo(x + 0.012, -h * 0.45); }
  bosco.lineTo(2.2, 0.03); bosco.closePath();
  const riva = new Path2D(); riva.moveTo(-2, 0.33); riva.bezierCurveTo(-0.6, 0.3, 0.2, 0.34, 2, 0.31); riva.lineTo(2, 2); riva.lineTo(-2, 2); riva.closePath();
  const orlo = new Path2D(); orlo.moveTo(-2, 0.33); orlo.bezierCurveTo(-0.6, 0.3, 0.2, 0.34, 2, 0.31);
  return (RIVE = { bosco, riva, orlo });
}
function croce() {
  if (CROCE_P) return CROCE_P;
  // la croce celtica di Iona: bracci larghi che si allargano in punta, il gambo lungo, l'anello attorno all'incrocio
  const [kx, ky, kr] = CROCE, p = new Path2D(), b = kr * 0.11, f = kr * 0.17;
  [[-b, -kr * 0.98], [-f, -kr], [f, -kr], [b, -kr * 0.98], [b, -b], [kr * 0.8, -b], [kr * 0.82, -f], [kr * 0.82, f], [kr * 0.8, b], [b, b], [b, kr * 1.4], [f, kr * 1.55], [-f, kr * 1.55], [-b, kr * 1.4], [-b, b],
    [-kr * 0.8, b], [-kr * 0.82, f], [-kr * 0.82, -f], [-kr * 0.8, -b], [-b, -b]].forEach(([u, v], i) => i ? p.lineTo(kx + u, ky + v) : p.moveTo(kx + u, ky + v));
  p.closePath(); p.moveTo(kx + kr * 0.5, ky); p.arc(kx, ky, kr * 0.5, 0, TAU); p.moveTo(kx + kr * 0.38, ky); p.arc(kx, ky, kr * 0.38, 0, TAU);
  return (CROCE_P = p);
}
function fiume(g, L, A, U, s, ts, w0, st) {
  const z = lerp(1.0, 1.14, mo(ts, 14, 29)), cx = lerp(-0.08, -0.02, mo(ts, 14, 29)), cy = 0.0, k = U * z, w = w0 / k, oriz = A / 2 - cy * k;
  M.cielo(g, L, A, [250, 60, 4, 262, 55, 8, 272, 50, 13], oriz);
  M.stelle(g, L, A, oriz, 0.9, s, 77, 130);
  M.vista(g, L, A, k, cx, cy);
  g.globalCompositeOperation = 'lighter'; luce(g, -0.6, -0.33, 0.3, 220, 0.25); luce(g, -0.6, -0.33, 0.035, 210, 0.9); g.globalCompositeOperation = 'source-over';
  const cs = creste();
  for (const c of [cs[0], cs[1]]) { M.vista(g, L, A, k, cx * c.par, cy * c.par); g.fillStyle = hsl(c.hf, 40, 5 + c.f * 1.5); g.fill(c.p); neon(g, c.orlo, hsl(c.hn, 100, 58), w * 0.9, 0.3 + 0.1 * c.f, false); }
  M.vista(g, L, A, k, cx, cy);
  // l'altra riva: un bosco di pini
  const { bosco, riva, orlo } = rive();
  g.fillStyle = '#03060a'; g.fill(bosco); neon(g, bosco, hsl(165, 90, 48), w * 0.8, 0.32 + s.medi * 0.25, false);
  // il fiume che scorre verso destra
  g.setTransform(1, 0, 0, 1, 0, 0);
  const yr0 = oriz, yr1 = A / 2 + (0.3 - cy) * k, gf = g.createLinearGradient(0, yr0, 0, yr1);
  gf.addColorStop(0, hsl(232, 55, 9)); gf.addColorStop(1, hsl(222, 60, 4)); g.fillStyle = gf; g.fillRect(0, yr0, L, yr1 - yr0 + 2);
  M.vista(g, L, A, k, cx, cy);
  const cor = new Path2D();
  for (let j = 0; j < 22; j++) { const d = Math.pow((j + 1) / 22, 1.4), y = 0.006 + d * 0.29; for (let q = 0; q < 3; q++) { const x = ((hash(j * 7 + q) * 3 + s.t * 0.05 * (0.4 + d)) % 3) - 1.5, l = 0.03 + 0.08 * hash(j + q * 5) * (0.5 + s.v[(j + q * 7) % 48]); cor.moveTo(x, y); cor.lineTo(x + l, y); } }
  neon(g, cor, hsl(205, 100, 62), w * 0.7, 0.35 + s.medi * 0.4, false);
  // Lugne che attraversa a nuoto
  const pn = mo(ts, 14.5, 27.5), nx = lerp(0.12, -0.16, pn), ny = lerp(0.04, 0.26, pn), nuota = new Path2D();
  nuota.moveTo(nx + 0.12, ny - 0.016); nuota.quadraticCurveTo(nx + 0.04, ny - 0.006, nx + 0.008, ny); nuota.quadraticCurveTo(nx + 0.04, ny + 0.008, nx + 0.12, ny + 0.02);
  for (let i = 0; i < 3; i++) { const a = (s.t * 0.7 + i / 3) % 1; anello(nuota, nx + 0.01 + a * 0.05, ny, 0.008 + a * 0.025, 0.25); }
  neon(g, nuota, hsl(195, 100, 70), w * 0.7, 0.5 * (1 - mo(ts, 26.5, 28)), false);
  g.globalCompositeOperation = 'lighter'; luce(g, nx, ny - 0.004, 0.009, 35, 0.7 * (1 - mo(ts, 26.5, 28))); g.globalCompositeOperation = 'source-over';
  // la bestia: arriva da destra come un'onda scura, si ferma davanti alla croce e torna indietro
  const arriva = mo(ts, 16.5, 21.6), torna = mo(ts, 23.2, 28.5), bx = lerp(1.25, 0.4, arriva) + torna * 1.0, by = lerp(0.06, 0.15, arriva) - torna * 0.1, dir = torna > 0.02 ? 1 : -1;
  const vel = Math.max(arriva * (1 - arriva), torna * (1 - torna)) * 4, alza = 0.025 + 0.02 * vel + 0.008 * Math.sin(s.t * 3);
  if (bx < 1.3) {
    const sc = new Path2D(), dorso = new Path2D();
    sc.moveTo(bx - dir * 0.5, by - 0.04); sc.quadraticCurveTo(bx - dir * 0.18, by - 0.012, bx + dir * 0.03, by); sc.quadraticCurveTo(bx - dir * 0.18, by + 0.016, bx - dir * 0.5, by + 0.05);
    neon(g, sc, hsl(188, 100, 62), w, 0.4 + 0.5 * vel, false);
    const cima = new Path2D();
    for (const [o, q, hh] of [[0, 0.1, 1.3], [-dir * 0.16, 0.07, 0.8]]) {
      const x = bx + o; dorso.moveTo(x - q, by); dorso.bezierCurveTo(x - q * 0.7, by - alza * hh, x + q * 0.7, by - alza * hh, x + q, by); dorso.closePath();
      cima.moveTo(x - q * 0.85, by - alza * hh * 0.3); cima.bezierCurveTo(x - q * 0.55, by - alza * hh * 0.95, x + q * 0.55, by - alza * hh * 0.95, x + q * 0.85, by - alza * hh * 0.3);
    }
    g.fillStyle = '#010205'; g.fill(dorso);
    neon(g, cima, hsl(270, 90, 62), w * 0.8, 0.35 + 0.3 * s.bassi, false);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) { const q = (s.t * 1.7 + hash(i)) % 1; luce(g, bx + dir * (0.07 + q * 0.04) + (hash(i + 3) - 0.5) * 0.04, by - alza - q * 0.05 * (0.4 + vel) + q * q * 0.06, 0.006, 195, (1 - q) * (0.3 + vel * 0.6)); }
    g.globalCompositeOperation = 'source-over';
  }
  // la riva vicina
  g.fillStyle = '#030407'; g.fill(riva); neon(g, orlo, hsl(150, 90, 50), w, 0.45 + s.bassi * 0.3, false);
  const erba = new Path2D();
  for (let i = 0; i < 70; i++) { const x = -1.4 + i * 0.04 + hash(i) * 0.02, y = 0.325 + 0.004 * Math.sin(x * 3); const a = -1.57 + 0.3 * Math.sin(s.t * 0.9 + i * 0.7) + (hash(i + 3) - 0.5) * 0.5, l = 0.02 + 0.03 * hash(i + 8); erba.moveTo(x, y); erba.quadraticCurveTo(x, y - l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); }
  neon(g, erba, hsl(140, 100, 52), w * 0.6, 0.35 + s.medi * 0.3, false);
  // la croce di luce: si disegna da sola quando il santo alza la mano, poi pulsa con la musica
  const cr = mo(ts, 20.2, 22.6), via = 1 - mo(ts, 27.3, 29), [kx, ky, kr] = CROCE;
  if (cr > 0.001 && via > 0.01) {
    // la croce celtica di Iona: bracci larghi che si allargano in punta, il gambo lungo, l'anello attorno all'incrocio
    const p = croce();
    const lun = kr * 16.5;
    g.globalCompositeOperation = 'lighter'; luce(g, kx, ky, kr * 4 * (1 + s.colpo * 0.3), 42, 0.35 * cr * via); luce(g, kx, ky, kr * 1.4, 48, 0.5 * cr * via); g.globalCompositeOperation = 'source-over';
    g.setLineDash([lun * cr + 1e-4, lun * 2]); neon(g, p, hsl(46, 100, 66), w * 1.6, via * (0.8 + s.colpo * 0.4), true); g.setLineDash([]);
    const rag = new Path2D(), on = mo(ts, 22, 23.5);
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU + s.t * 0.1, r0 = kr * 1.25, r1 = r0 + kr * (0.25 + 1.1 * s.v[(i * 3) % 48]) * on; rag.moveTo(kx + Math.cos(a) * r0, ky + Math.sin(a) * r0); rag.lineTo(kx + Math.cos(a) * r1, ky + Math.sin(a) * r1); }
    neon(g, rag, hsl(40, 100, 62), w * 0.7, 0.55 * on * via, false);
  }
  // il santo, di spalle
  const braccio = mo(ts, 19.4, 21.6) * (1 - mo(ts, 27.6, 29) * 0.4), sc = 0.21, xo = -0.5, yo = 0.42 - 0.95 * sc;
  statuaLenta(g, st, 'monaco', x => { const F = st.F.vuota(); monaco(F, braccio); F.gira(-0.25); statua(x, F, { x: xo, y: yo, sc, box: [-0.75, -1.6, 1.6, 2.65], mat: st.M, luce: [0.35, -0.5, -0.7], luceC: [0.45, 0.5, 0.8],
    lato1: [-1, -0.2, 0], lato1C: [0.2, 0.9 + s.medi * 0.5, 1.7], lato2: [1, -0.3, 0], lato2C: [lerp(0.7, 2.6, cr * via), lerp(0.3, 1.6, cr * via), lerp(1.4, 0.4, cr * via)],
    cielo: [0.05, 0.06, 0.16], terra: [0.03, 0.04, 0.06], punto: [(kx - xo) / sc, (ky - yo) / sc, -1.2, 60 * cr * via * (1 + s.colpo * 0.3)], puntoC: [2.2, 1.6, 0.6] }); });
  nebbia(g, ts, s, 0.7, 0.02, 0.2, 0, 0, 29, 9);
}

// ---------------- sott'acqua: il sonar e il regno della torba (atti V e VI) ----------------
const CAM_A = [[57, -0.3, -0.26, 1.0], [62, -0.3, 0.05, 1.0], [70.5, -0.32, 0.3, 1.15], [75, -0.1, 0.32, 1.15], [85.5, 0.8, 0.4, 1.15]];
const SUP = -0.5, BARCA = [-0.35, -0.47], CONO = 0.9, VS = 0.75;   // la superficie; il sonar sotto la barca; mezzo angolo del cono; velocità dell'onda
let TRONCHI = null;   // tronchi e sassi sul fondo: fissi, preparati una volta
const fondo = x => 0.86 + 0.12 * rumore(x * 1.7 + 4, 2) + 0.05 * rumore(x * 5 + 1, 7);
// ciò che il sonar trova: [x, y, tipo] (0 pesce, 1 tronco sommerso) e l'eco grande, la sagoma che nessuno sa dire cosa sia
const BERSAGLI = [[0.05, -0.12, 0], [0.12, -0.08, 0], [-0.75, 0.05, 0], [-0.7, 0.1, 0], [0.35, 0.3, 0], [-0.05, 0.62, 0], [0.3, 0.82, 1], [-0.95, 0.8, 1]];
const GRANDE = (() => {
  const p = [], c = [-0.6, 0.4], q = 0.14;
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; p.push([c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * 0.42]); }
  for (let i = 1; i <= 10; i++) { const u = i / 10; p.push([c[0] + q * (0.9 + u * 1.3), c[1] - q * (0.2 + u * 0.9 - 0.25 * u * u)]); }
  for (let i = 1; i <= 6; i++) { const u = i / 6; p.push([c[0] - q * (1 + u * 1.1), c[1] + q * 0.1 * u]); }
  for (const [x, y] of [[0.4, 0.45], [0.7, 0.6], [-0.4, 0.45], [-0.7, 0.55]]) p.push([c[0] + x * q, c[1] + y * q]);
  return p;
})();
// quanto risponde un punto a distanza d dalla barca: la somma degli echi dei «ping» passati
function eco(ts, x, y) {
  const dx = x - BARCA[0], dy = y - BARCA[1], d = Math.hypot(dx, dy);
  if (Math.abs(Math.atan2(dx, dy)) > CONO) return 0;
  let e = 0;
  for (let k = 0; k < 9; k++) { const t0 = 58.2 + k * 1.6; if (t0 > ts) break; const de = ts - t0 - d / VS; if (de >= 0 && de < 3) e += Math.exp(-de * 1.6); }
  return Math.min(1.2, e);
}
function abisso(g, L, A, U, s, ts, w0, st) {
  let [cx, cy, z] = curva(CAM_A, ts); const segui = mo(ts, 71, 75); cx = lerp(cx, -0.65 + (ts - 70.5) * 0.135 + 0.22, segui); cy = lerp(cy, 0.3 + mo(ts, 83, 86.5) * 0.12, segui);
  const k = U * z, w = w0 / k, torba = mo(ts, 69.5, 74), sonar = 1 - mo(ts, 70, 72.5);
  const ys = A / 2 + (SUP - cy) * k;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = hsl(240, 50, 3); g.fillRect(0, 0, L, Math.max(0, ys));
  const gr = g.createLinearGradient(0, ys, 0, ys + 1.5 * k);
  gr.addColorStop(0, hsl(lerp(205, 34, torba), 60, lerp(11, 12, torba))); gr.addColorStop(0.35, hsl(lerp(215, 26, torba), 60, lerp(5, 6, torba))); gr.addColorStop(1, hsl(lerp(225, 18, torba), 60, 1.5));
  g.fillStyle = gr; g.fillRect(0, Math.max(0, ys), L, A);
  M.vista(g, L, A, k, cx, cy);
  // la superficie vista da sotto e i raggi di luce che si perdono subito nella torba
  if (ys > -10) {
    const sp = new Path2D(); for (let i = 0; i <= 80; i++) { const x = cx - 1.2 + i * 0.03, y = SUP + 0.006 * Math.sin(x * 14 + s.t * 1.6) + 0.004 * Math.sin(x * 31 - s.t * 2.3); i ? sp.lineTo(x, y) : sp.moveTo(x, y); }
    neon(g, sp, hsl(lerp(195, 38, torba), 100, 65), w, 0.45 + s.medi * 0.35, false);
  }
  g.globalCompositeOperation = 'lighter';
  const rr = new Path2D();
  for (let i = 0; i < 5; i++) { const x = cx - 0.9 + i * 0.45 + Math.sin(s.t * 0.3 + i * 2) * 0.05, d = 0.03 + 0.03 * hash(i); rr.moveTo(x - d, SUP); rr.lineTo(x + d, SUP); rr.lineTo(x + d * 3 + 0.12, SUP + 0.75); rr.lineTo(x - d * 2 + 0.08, SUP + 0.75); rr.closePath(); }
  const lr = g.createLinearGradient(0, SUP, 0, SUP + 0.75), ar = 0.05 + 0.03 * s.medi, rc = torba > 0.5 ? '255,170,90' : '120,190,255';
  lr.addColorStop(0, `rgba(${rc},${ar.toFixed(3)})`); lr.addColorStop(1, `rgba(${rc},0)`); g.fillStyle = lr; g.fill(rr);
  // la torba che galleggia
  for (let i = 0; i < 90; i++) {
    const x = cx - 1.1 + ((hash(i) * 2.2 + s.t * 0.004 * (hash(i + 5) - 0.5)) % 2.2 + 2.2) % 2.2, y = SUP + 0.05 + ((hash(i + 40) + s.t * 0.006 * (0.3 + hash(i + 7))) % 1) * 1.4;
    luce(g, x, y, 0.004 * (0.5 + hash(i + 3)), lerp(190, 36, torba), (0.18 + 0.25 * s.alti) * (0.5 + 0.5 * Math.sin(s.t + i)));
  }
  g.globalCompositeOperation = 'source-over';
  // il fondo del lago: nel sonar si accende dove arriva l'eco
  const x0 = cx - 1.3, fp = new Path2D(), grp = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  fp.moveTo(x0, 3); let prima = null;
  for (let i = 0; i <= 90; i++) {
    const x = x0 + i * 0.03, y = fondo(x); fp.lineTo(x, y);
    if (prima) { const e = sonar > 0.01 ? eco(ts, x, y) * sonar : 0, b = clamp(Math.floor(e * 3.3), 0, 3); grp[b].moveTo(prima[0], prima[1]); grp[b].lineTo(x, y); }
    prima = [x, y];
  }
  fp.lineTo(x0 + 2.7, 3); fp.closePath();
  g.fillStyle = hsl(lerp(225, 25, torba), 40, 2.5); g.fill(fp);
  grp.forEach((p, b) => neon(g, p, hsl(lerp(165 - b * 8, 32, torba), 100, 55 + b * 6), w * (0.8 + b * 0.25), (0.22 + b * 0.3) * (0.8 + s.bassi * 0.3), false));
  // tronchi e sassi sul fondo
  const tr = TRONCHI || (TRONCHI = new Path2D());
  if (!TRONCHI.pronto) for (let i = 0; i < 9; i++) { const x = -1.2 + i * 0.37 + hash(i) * 0.15, y = fondo(x) - 0.005, a = (hash(i + 2) - 0.5) * 0.5, l = 0.05 + 0.08 * hash(i + 5); tr.moveTo(x, y); tr.lineTo(x + Math.cos(a) * l, y - 0.01 + Math.sin(a) * l * 0.3); tr.moveTo(x + l * 0.4, y - 0.004); tr.lineTo(x + l * 0.45, y - 0.03); }
  TRONCHI.pronto = true;
  neon(g, tr, hsl(lerp(170, 30, torba), 80, 45), w * 0.8, 0.3, false);
  if (sonar > 0.01) sonarDisegna(g, s, ts, w, sonar);
  if (torba > 0.01) torbaDisegna(g, s, ts, w, st, torba);
}
// atto V · la barca, i «ping» che scendono nel buio, gli echi che rispondono
function sonarDisegna(g, s, ts, w, a) {
  const [bx, by] = BARCA, scafo = new Path2D();
  scafo.moveTo(bx - 0.16, SUP - 0.005); scafo.quadraticCurveTo(bx - 0.12, SUP + 0.035, bx, SUP + 0.04); scafo.quadraticCurveTo(bx + 0.13, SUP + 0.035, bx + 0.16, SUP - 0.005); scafo.closePath();
  g.fillStyle = '#020306'; g.fill(scafo); neon(g, scafo, hsl(40, 100, 60), w, a * 0.7, false);
  g.globalCompositeOperation = 'lighter'; luce(g, bx, by + 0.005, 0.02 * (1 + s.colpo), 160, a * 0.9); g.globalCompositeOperation = 'source-over';
  // il cono e le onde del sonar
  const cono = new Path2D(), d0 = Math.PI / 2 - CONO, d1 = Math.PI / 2 + CONO;
  cono.moveTo(bx + Math.cos(d0) * 1.8, by + Math.sin(d0) * 1.8); cono.lineTo(bx, by); cono.lineTo(bx + Math.cos(d1) * 1.8, by + Math.sin(d1) * 1.8);
  g.setLineDash([0.02, 0.03]); neon(g, cono, hsl(160, 100, 55), w * 0.6, a * 0.22, false); g.setLineDash([]);
  for (let kq = 0; kq < 9; kq++) {
    const t0 = 58.2 + kq * 1.6, e = ts - t0; if (e < 0) break; if (e > 2.6) continue;
    const r = e * VS, p = new Path2D(); p.arc(bx, by, r, d0, d1);
    neon(g, p, hsl(162, 100, 60), w * 1.3, a * (1 - e / 2.6) * (0.7 + s.colpo * 0.5), true);
    const p2 = new Path2D(); p2.arc(bx, by, Math.max(0.001, r - 0.03), d0, d1); neon(g, p2, hsl(175, 100, 55), w * 0.6, a * (1 - e / 2.6) * 0.4, false);
  }
  // pesci e tronchi: compaiono solo quando l'eco li tocca
  const pes = new Path2D(); let fp = 0;
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, tipo] of BERSAGLI) {
    const e = eco(ts, x, y) * a; if (e < 0.03) continue;
    luce(g, x, y, 0.03 * (0.6 + e), 150, e * 0.5);
    if (tipo === 0) for (let i = 0; i < 4; i++) { const px = x + (hash(i + x * 9) - 0.5) * 0.08, py = y + (hash(i + y * 7) - 0.5) * 0.04; pes.moveTo(px + 0.02, py); pes.quadraticCurveTo(px, py - 0.008, px - 0.02, py); pes.lineTo(px - 0.028, py - 0.007); pes.moveTo(px - 0.02, py); pes.lineTo(px - 0.028, py + 0.007); pes.moveTo(px + 0.02, py); pes.quadraticCurveTo(px, py + 0.008, px - 0.02, py); fp = Math.max(fp, e); }
  }
  g.globalCompositeOperation = 'source-over';
  neon(g, pes, hsl(150, 100, 62), w * 0.8, Math.min(1, fp), false);
  // l'eco grande: ogni ping lo disegna un po' diverso, nessuno può dire cosa sia
  g.globalCompositeOperation = 'lighter';
  const ping = Math.floor((ts - 58.2) / 1.6), vic = mo(ts, 63, 69);
  GRANDE.forEach(([x, y], i) => {
    const e = eco(ts, x, y) * a; if (e < 0.03) return;
    const j = (1 - vic * 0.6) * 0.035, ox = (hash(i * 3 + ping * 31) - 0.5) * j, oy = (hash(i * 7 + ping * 17) - 0.5) * j;
    luce(g, x + ox, y + oy, 0.014 * (0.7 + e * 0.6), 140 + 20 * hash(i), e * (0.55 + 0.35 * vic));
  });
  luce(g, GRANDE[0][0] - 0.14, GRANDE[0][1], 0.35, 150, eco(ts, -0.6, 0.4) * a * 0.12);
  g.globalCompositeOperation = 'source-over';
}
// atto VI · nell'acqua nera di torba: Nessie nuota tra anguille e salmoni
function torbaDisegna(g, s, ts, w, st, a) {
  // le anguille, vicino al fondo (nel lago ce ne sono tantissime: il DNA del 2018 ha trovato soprattutto loro)
  const ang = new Path2D(), teste = [];
  for (let i = 0; i < 7; i++) {
    const d = i % 2 ? -1 : 1, lun = 0.22 + 0.1 * hash(i), x0 = -0.8 + ((hash(i * 3) * 2.6 + d * (ts - 70) * 0.045 * (0.6 + hash(i + 1))) % 2.6 + 2.6) % 2.6 - 0.2, y0 = 0.58 + 0.22 * hash(i + 6);
    for (let q = 0; q <= 16; q++) { const u = q / 16, x = x0 - d * lun * u, y = y0 + Math.sin(u * 7 - ts * 3.2 * (0.8 + 0.3 * hash(i)) + i) * 0.014 * (0.3 + u); q ? ang.lineTo(x, y) : ang.moveTo(x, y); }
    teste.push([x0, y0]);
  }
  neon(g, ang, hsl(68, 100, 55), w * 1.1, a * (0.45 + s.medi * 0.4), false);
  g.globalCompositeOperation = 'lighter'; for (const [x, y] of teste) luce(g, x, y, 0.008, 60, a * 0.7); g.globalCompositeOperation = 'source-over';
  // i salmoni: due banchi che vanno controcorrente
  const pes = new Path2D();
  for (let b = 0; b < 2; b++) {
    const d = b ? 1 : -1, bx = (b ? -0.7 : 1.4) + d * (ts - 70) * 0.09, by = b ? 0.05 : 0.18;
    for (let i = 0; i < 14; i++) {
      const x = bx + (hash(i + b * 30) - 0.5) * 0.36 + Math.sin(ts * 0.7 + i) * 0.015, y = by + (hash(i * 5 + b) - 0.5) * 0.16 + Math.sin(ts * 0.9 + i * 2) * 0.01, l = 0.035 + 0.015 * hash(i + 7), f = Math.sin(ts * 9 + i) * 0.006;
      pes.moveTo(x - d * l * 0.62, y - l * 0.05 + f); pes.bezierCurveTo(x - d * l * 0.1, y - l * 0.3, x + d * l * 0.7, y - l * 0.26, x + d * l, y);
      pes.bezierCurveTo(x + d * l * 0.7, y + l * 0.22, x - d * l * 0.1, y + l * 0.24, x - d * l * 0.62, y + l * 0.05 + f);
      pes.moveTo(x - d * l * 0.66, y + f); pes.lineTo(x - d * l * 1.0, y - l * 0.2 + f * 1.5); pes.lineTo(x - d * l * 0.86, y + f); pes.lineTo(x - d * l * 1.0, y + l * 0.2 + f * 1.5); pes.closePath();
      pes.moveTo(x + d * l * 0.05, y - l * 0.24); pes.lineTo(x - d * l * 0.12, y - l * 0.36); pes.lineTo(x - d * l * 0.22, y - l * 0.2);
    }
  }
  neon(g, pes, hsl(192, 100, 64), w * 0.8, a * (0.4 + s.alti * 0.5), false);
  // Nessie: emerge dal buio, nuota verso destra, alla fine scende verso il fondo
  const nx = -0.65 + (ts - 70.5) * 0.135, ny = 0.36 + 0.03 * Math.sin(ts * 0.6) + mo(ts, 83, 86.5) * 0.25, sc = 0.3, vis = mo(ts, 70.5, 74.5) * (1 - mo(ts, 84.5, 86.5) * 0.8);
  g.globalCompositeOperation = 'lighter'; luce(g, nx + 0.1, ny - 0.05, 0.6, 30, 0.12 * vis * (1 + s.bassi)); g.globalCompositeOperation = 'source-over';
  if (vis > 0.01) disegnaNessie(g, st, { collo: COLLO_NUOTO(ts), testa: 0.3 + 0.08 * Math.sin(ts * 0.9 - 2), rema: ts * 1.7, coda: ts * 1.3, gira: 0.3 + 0.1 * Math.sin(ts * 0.3) }, {
    x: nx, y: ny - mo(ts, 83, 86.5) * 0.0, sc, box: [-1.5, -0.85, 3.05, 1.45], a: vis, rivela: lerp(0.2, 1, mo(ts, 70.5, 74)), rivelaC: [0.2, 0.9, 0.8],
    luce: [0.15, -1, 0.35], luceC: [0.9, 0.7, 0.4], lato1: [-1, -0.3, 0], lato1C: [0.1, 1.1 + s.medi * 0.6, 1.3], lato2: [1, -0.2, 0], lato2C: [1.7 + s.bassi, 0.45, 0.9 + s.bassi * 0.6],
    cielo: [0.12, 0.08, 0.04], terra: [0.03, 0.02, 0.01] });
  // luci che le girano attorno sul battito
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) { const q = (s.t * 0.25 + i / 12) % 1, x = nx - 0.3 + q * 0.8, y = ny - 0.15 + Math.sin(q * 9 + i) * 0.12; luce(g, x, y, 0.006 + 0.01 * s.colpo, i % 2 ? 175 : 40, vis * (0.25 + 0.5 * s.colpo) * Math.sin(q * Math.PI)); }
  g.globalCompositeOperation = 'source-over';
}

scena({
  id: 'lochness', nome: 'Loch Ness', tema: 'Miti e creature',
  storia: [['Il lago nella notte', 14], ['San Colombano e la bestia', 15], ['Una scia nel buio', 13], ['Il collo sotto la luna', 15],
    ['Il sonar', 14], ['Il regno della torba', 15], ["L'alba sul lago", 14]],
  foto: 50,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w0 = Math.max(1, U * 0.0026);
    if (!st.F) { st.F = new Figura(); st.M = MAT(); }
    st.ts = ts;
    if (ts < 14 || (ts >= 29 && ts < 57.4) || ts >= 86) lago(g, L, A, U, s, ts, w0, st);
    else if (ts < 29) fiume(g, L, A, U, s, ts, w0, st);
    else abisso(g, L, A, U, s, ts, w0, st);
    // passaggi: dal buio all'inizio; il buio tra il lago e il fiume di quattordici secoli fa; l'acqua scura quando si scende; il buio prima dell'alba
    M.velo(g, L, A, '#000', 1 - mo(ts, 0, 2.5));
    M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - 14) / 1.2));
    M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - 29) / 1.2));
    M.velo(g, L, A, 'rgb(3,16,24)', Math.max(0, 1 - Math.abs(ts - 57.4) / 1.0));
    M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - 86) / 1.4));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
