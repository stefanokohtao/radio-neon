// Radio Neon · «Il codice di Leonardo» (19/12/2026): i taccuini di Leonardo da Vinci e i suoi enigmi, al neon.
// Sette atti: la pagina scritta a specchio (da destra a sinistra) che si raddrizza; l'Uomo vitruviano nel cerchio e nel
// quadrato; la divina proporzione e i solidi disegnati per Luca Pacioli; le macchine per volare; l'acqua e i suoi vortici;
// il Cenacolo per linee di prospettiva; il sorriso appena accennato e la firma a specchio.
// Solo Leonardo storico e le sue opere (niente del romanzo di Dan Brown). Le figure sono incise (scultura.js), preparate una volta.
'use strict';
(() => {
const PHI = (1 + Math.sqrt(5)) / 2;
const mo = (t, a, b) => liscio((t - a) / (b - a));
const vista = (g, L, A, k, cx, cy) => g.setTransform(k, 0, 0, k, L / 2 - cx * k, A / 2 - cy * k);
function tela(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(w)); c.height = Math.max(2, Math.ceil(h)); return c; }
// una copia piccolissima: ingrandita e sommata fa da alone morbido (lo «sfumato»), quasi gratis
function sfuma(c, k = 6) {
  if (!c._sf) { const m = tela(c.width / 2, c.height / 2), t = tela(c.width / k, c.height / k), x = m.getContext('2d'), y = t.getContext('2d'); x.drawImage(c, 0, 0, m.width, m.height); y.imageSmoothingQuality = 'high'; y.drawImage(m, 0, 0, t.width, t.height); c._sf = t; }
  return c._sf;
}
function velo(g, L, A, col, a) { if (a <= 0.003) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(0, 0, L, A); g.globalAlpha = 1; }
function fondo(g, L, A, c1, c2, cx = 0.5, cy = 0.5) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const gr = g.createRadialGradient(L * cx, A * cy, 0, L * cx, A * cy, Math.max(L, A) * 0.75);
  gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, L, A);
}
const spec = pts => pts.concat(pts.slice().reverse().map(([x, y]) => [-x, y]));
// i capelli: centinaia di fili dalla scriminatura giù lungo le tempie, accesi dove la luce (da sinistra in alto) li prende.
// Unità del volto (mezza larghezza = 1). fine = dove finiscono, onda = quanto sono mossi, largo = quanto si allargano cadendo
function chioma(g, { n, seme, q0 = 1.0, fine, onda, largo, solo = null, lw, h, luce: lu = 1, apre = 0.3 }) {
  const r = caso(seme), N = 6, gr = Array.from({ length: N }, () => new Path2D());
  for (let i = 0; i < n; i++) {
    const m = i % 2 ? 1 : -1, a0 = -Math.PI / 2 + m * (0.03 + 0.55 * r()), q = q0 + 0.12 * r(), fin = fine * (0.82 + 0.22 * r()), ph = r() * TAU, base = 0.3 + 0.7 * r(), ondina = onda * (0.6 + 0.8 * r()), sp = apre * r() * r();
    let pr = null;
    for (let j = 0; j <= 32; j++) {
      const u = j / 32; let x, y, nx, ny;
      if (u < 0.4) { const a = lerp(a0, -Math.PI / 2 + m * Math.PI * 0.47, u / 0.4); x = Math.cos(a) * (q + 0.04 * u); y = -0.12 + Math.sin(a) * 1.32 * q; nx = Math.cos(a); ny = Math.sin(a); }
      else { const v = (u - 0.4) / 0.6; x = m * (q * 0.99 + sp * liscio(v * 3) + largo * v * v + 0.02) + ondina * Math.sin(v * 9 + ph) * v; y = lerp(-0.12 - 0.124 * q, fin, v); nx = m; ny = 0.2; }
      if (solo && !solo(u)) { pr = null; continue; }
      if (pr) { const k = clamp(base * (0.25 + 0.85 * Math.max(0, -(nx * 0.6 + ny * 0.75))) + 0.18 * Math.sin(y * 5 + ph), 0, 0.999), p = gr[Math.floor(k * N)]; p.moveTo(pr[0], pr[1]); p.lineTo(x, y); }
      pr = [x, y];
    }
  }
  g.lineCap = 'round';
  gr.forEach((p, l) => { const u = (l + 0.5) / N; g.strokeStyle = hsl(h + 12 * (1 - u), 75, lerp(10, 70 * lu, Math.pow(u, 1.2)), lerp(0.45, 0.95, u)); g.lineWidth = lw * (0.7 + 0.6 * u); g.stroke(p); });
  g.lineCap = 'butt';
}

// ---------------- figure incise: contorno → rilievo → righe accese dalla luce (preparate una volta) ----------------
const LUCE = [-0.55, -0.65, 0.45], TAGLIO = [0.95, -0.2, 0.12];
function scolpisci(pts, R, vol, { px, passo, h, ht, luce1 = LUCE, taglio = TAGLIO, fondo: fo = 'rgb(9,5,8)', stoffa = false, forza = 1, passi = 5, celle = 120, dopo = null }) {
  const poly = scuCurva(pts, passi);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const m = passo * 4 + R * 0.5; x0 -= m; y0 -= m; x1 += m; y1 += m;
  const c = tela((x1 - x0) * px, (y1 - y0) * px), g = c.getContext('2d');
  g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px);
  const ril = scuRilievo(poly, R, vol, celle), p = scuCammino(poly);
  g.fillStyle = fo; g.fill(p);
  scuIncidi(g, { x0: ril.x0, x1: ril.x1, y0: ril.y0, y1: ril.y1, righe: Math.ceil((ril.y1 - ril.y0) / passo), colonne: 200, alza: stoffa ? 0.9 : 0.42,
    dentro: (x, y) => scuDentro(poly, x, y), alto: ril.alto, h, ht, w: passo * 0.45, sat: 82,
    luceDi: (x, y) => [Math.pow(scuLuce(ril, x, y, luce1), stoffa ? 1.9 : 1.6) * forza, 0.95 * Math.pow(scuLuce(ril, x, y, taglio), 2.8) * forza] });
  scuOrlo(g, poly, [[luce1[0], luce1[1], h, 0.55 * forza], [taglio[0], taglio[1], ht, 0.8 * forza]], passo * 0.55);
  if (dopo) dopo(g);
  return { c, x0, y0, px };
}
function stampa(g, T) { scuStampa(g, T.c, T.x0, T.y0, T.c.width / T.px, T.c.height / T.px); }
const PRONTE = {};
const pronta = (nome, fa) => PRONTE[nome] || (PRONTE[nome] = fa());

// ---------------- I · la pagina del taccuino, scritta a specchio ----------------
const PAG = { W: 1.5, H: 0.96, px: 900 };
const PAROLE = ['acqua', 'aria', 'vento', 'ucello', 'ale', 'moto', 'peso', 'forza', 'lume', 'ombra', 'occhio', 'natura', 'sperienza', 'proporzione', 'onde',
  'vortice', 'sole', 'luna', 'terra', 'linia', 'centro', 'cerchio', 'quadrato', 'misura', 'volo', 'penne', 'corpo', 'pittura', 'prospettiva'];
const FONT = '"Apple Chancery", "Snell Roundhand", "Savoye LET", cursive';
function testoTela() {
  return pronta('testo', () => {
    const px = PAG.px, c = tela(PAG.W * px, PAG.H * px), g = c.getContext('2d'), r = caso(41), righe = [];
    g.font = `italic ${Math.round(0.036 * px)}px ${FONT}`; g.fillStyle = hsl(28, 100, 74);
    for (let i = 0; i < 13; i++) {
      const y = 0.13 + i * 0.058, xr = 1.42 - (i % 3 === 1 ? 0.035 : 0), max = (i > 8 ? 0.48 : 0.76) - r() * 0.08;
      let s = '', w = 0;
      for (let k = 0; k < 20; k++) { const p = PAROLE[Math.floor(r() * PAROLE.length)], prova = s ? s + ' ' + p : p, m = g.measureText(prova).width / px; if (m > max) break; s = prova; w = m; }
      // da destra a sinistra, con le lettere rovesciate: come scriveva Leonardo
      g.save(); g.translate(xr * px, y * px); g.scale(-1, 1); g.fillText(s, 0, 0); g.restore();
      righe.push({ xr, w, y });
    }
    return { c, righe, px };
  });
}
function schizziTela() {
  return pronta('schizzi', () => {
    const px = PAG.px, c = tela(PAG.W * px, PAG.H * px), g = c.getContext('2d');
    g.setTransform(px, 0, 0, px, 0, 0); g.lineCap = 'round';
    const p = new Path2D(), q = new Path2D();
    // studio di cerchi: il fiore di sei lune, l'esagono, i diametri
    const C = [0.3, 0.27], R = 0.14; cerchio(p, C[0], C[1], R); poligono(q, C[0], C[1], R, 6, Math.PI / 6);
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6, x = C[0] + Math.cos(a) * R, y = C[1] + Math.sin(a) * R; const a0 = a + Math.PI - 1.05; q.moveTo(x + Math.cos(a0) * R, y + Math.sin(a0) * R); q.arc(x, y, R, a0, a + Math.PI + 1.05); p.moveTo(C[0], C[1]); p.lineTo(x, y); }
    cerchio(q, C[0], C[1], R * 0.5);
    // un'ala di pipistrello: le ossa a ventaglio e la membrana a festoni
    const S = [0.08, 0.6], pu = [];
    for (let i = 0; i < 6; i++) { const a = -0.55 + i * 0.27, l = 0.36 - Math.abs(i - 2) * 0.03; pu.push([S[0] + Math.cos(a) * l, S[1] + Math.sin(a) * l * 0.75]); p.moveTo(S[0], S[1]); p.quadraticCurveTo(S[0] + Math.cos(a - 0.1) * l * 0.5, S[1] + Math.sin(a - 0.1) * l * 0.38 - 0.02, pu[i][0], pu[i][1]); }
    for (let i = 1; i < pu.length; i++) { const a = pu[i - 1], b = pu[i]; q.moveTo(a[0], a[1]); q.quadraticCurveTo((a[0] + b[0]) / 2 - 0.035, (a[1] + b[1]) / 2, b[0], b[1]); }
    // un vortice d'acqua e una piccola vite aerea
    spirale(q, 0.6, 0.86, 0.004, 0.06, 3, 0, 1);
    p.moveTo(0.72, 0.1); p.lineTo(0.72, 0.03); q.moveTo(0.77, 0.05); q.ellipse(0.72, 0.05, 0.05, 0.016, 0, 0, TAU); q.moveTo(0.67, 0.05); q.quadraticCurveTo(0.72, 0.01, 0.77, 0.05);
    g.strokeStyle = hsl(190, 100, 62, 0.22); g.lineWidth = 0.008; g.stroke(p); g.stroke(q);
    g.strokeStyle = hsl(190, 100, 74, 0.95); g.lineWidth = 0.0022; g.stroke(p);
    g.strokeStyle = hsl(205, 100, 70, 0.8); g.lineWidth = 0.0018; g.stroke(q);
    return { c };
  });
}
function atto1(g, L, A, s, ts, w0) {
  fondo(g, L, A, hsl(268, 55, 9), hsl(240, 60, 2));
  const u = mo(ts, 0.5, 9.5), z = lerp(2.1, 1.0, u) * (1 + 0.012 * s.bassi), cx = lerp(0.42, 0, u), cy = lerp(-0.25, 0.01, u) + 0.004 * Math.sin(ts * 0.6);
  const k = Math.min(L / 1.75, A / 1.12) * z, w = w0 / k;
  vista(g, L, A, k, cx, cy);
  const T = testoTela(), S = schizziTela(), ox = -PAG.W / 2, oy = -PAG.H / 2, px = T.px;
  // lo specchio: la pagina gira su sé stessa e la scrittura si raddrizza
  const fl = mo(ts, 10.2, 12.9), sx = Math.cos(Math.PI * fl);
  g.transform(sx, 0, 0, 1, 0, 0);
  const pagina = new Path2D(); pagina.rect(ox, oy, PAG.W, PAG.H);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(26,12,10,0.85)'; g.fill(pagina);
  const bordo = new Path2D(); bordo.moveTo(ox + 0.01, oy); bordo.lineTo(ox + PAG.W - 0.004, oy + 0.006); bordo.lineTo(ox + PAG.W, oy + PAG.H - 0.01); bordo.lineTo(ox + 0.006, oy + PAG.H); bordo.closePath();
  neon(g, bordo, hsl(32, 100, 58), w * 1.2, 0.55 + 0.25 * s.bassi, false);
  // la piega del taccuino
  const piega = new Path2D(); piega.moveTo(ox + 0.012, oy + 0.02); piega.lineTo(ox + 0.012, oy + PAG.H - 0.02);
  neon(g, piega, hsl(32, 100, 58), w * 0.7, 0.3, false);
  g.globalCompositeOperation = 'lighter';
  const vs = mo(ts, 3.5, 8);
  if (vs > 0.01) { g.globalAlpha = vs * (0.75 + 0.35 * s.medi); g.drawImage(S.c, ox, oy, PAG.W, PAG.H); g.globalAlpha = 1; }
  let penna = null;
  T.righe.forEach((r, i) => {
    const p = clamp((ts - 0.8 - i * 0.62) / 0.85, 0, 1);
    if (p < 0.002) return;
    const x = r.xr - r.w * p;
    g.drawImage(T.c, x * px, (r.y - 0.042) * px, r.w * p * px, 0.058 * px, ox + x, oy + r.y - 0.042, r.w * p, 0.058);
    if (p < 1) penna = [ox + x, oy + r.y - 0.008];
  });
  const fiamma = mo(ts, 8.4, 10.2);
  if (fiamma > 0.01) { g.globalAlpha = fiamma * (0.4 + 0.6 * s.bassi + 0.4 * s.colpo); g.drawImage(sfuma(T.c), ox, oy, PAG.W, PAG.H); g.globalAlpha = 1; }
  if (penna) {   // la penna d'oca: la punta di luce scorre da destra a sinistra
    const [x, y] = penna, pe = new Path2D(); pe.moveTo(x, y); pe.quadraticCurveTo(x + 0.03, y - 0.07, x + 0.1, y - 0.15);
    for (let i = 1; i < 9; i++) { const t = 0.35 + i * 0.07, bx = x + 0.1 * t, by = y - 0.15 * t; pe.moveTo(bx, by); pe.lineTo(bx + 0.025 * t, by + 0.012); }
    neon(g, pe, hsl(45, 100, 66), w * 0.8, 0.8, true);
    g.globalCompositeOperation = 'lighter'; luce(g, x, y, 0.035 * (1 + 0.6 * s.colpo), 38, 0.9);
  }
  g.globalCompositeOperation = 'source-over';
  // la linea dello specchio
  const sp = Math.sin(Math.PI * fl);
  if (sp > 0.01) {
    vista(g, L, A, k, cx, cy);
    const ln = new Path2D(); ln.moveTo(0, -0.62); ln.lineTo(0, 0.62);
    neon(g, ln, hsl(190, 100, 70), w * 1.5, sp * (0.9 + 0.4 * s.colpo), true);
    g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, 0.3 * sp, 195, 0.3 * sp); g.globalCompositeOperation = 'source-over';
  }
}

// ---------------- II · l'Uomo vitruviano ----------------
// unità: l'altezza dell'uomo = 1 (testa in cima a y = 0, piedi a y = 1); ombelico a 0.4, centro del cerchio (raggio 0.6)
const TORSO = spec([[0.028, 0.118], [0.03, 0.15], [0.075, 0.163], [0.118, 0.175], [0.138, 0.2], [0.128, 0.23], [0.112, 0.255], [0.106, 0.3], [0.088, 0.36], [0.086, 0.4], [0.098, 0.45], [0.1, 0.49], [0.075, 0.515], [0.03, 0.535], [0.004, 0.54]]);
const TORSO_V = [[0.05, 0.225, 0.05, 0.03, 0.014], [-0.05, 0.225, 0.05, 0.03, 0.014], [0, 0.31, 0.035, 0.028, 0.008], [0, 0.358, 0.035, 0.026, 0.008], [0, 0.4, 0.007, 0.007, -0.01],
  [0.125, 0.2, 0.025, 0.03, 0.01], [-0.125, 0.2, 0.025, 0.03, 0.01], [0.06, 0.166, 0.045, 0.008, 0.004, 0.2], [-0.06, 0.166, 0.045, 0.008, 0.004, -0.2], [0.085, 0.44, 0.02, 0.05, 0.006], [-0.085, 0.44, 0.02, 0.05, 0.006]];
const BRACCIO = spec([[0.02, -0.03], [0.034, 0.0], [0.031, 0.05], [0.025, 0.12], [0.019, 0.17], [0.021, 0.22], [0.016, 0.27], [0.013, 0.295], [0.018, 0.315], [0.016, 0.35], [0.009, 0.376], [0.002, 0.386]]);
const BRACCIO_V = [[0, 0.02, 0.03, 0.04, 0.012], [0.004, 0.1, 0.02, 0.04, 0.008], [0, 0.21, 0.018, 0.035, 0.006]];
const GAMBA = [[0.05, -0.01], [0.052, 0.05], [0.046, 0.13], [0.034, 0.22], [0.033, 0.25], [0.038, 0.31], [0.03, 0.41], [0.02, 0.475], [0.024, 0.5], [0.045, 0.515], [0.048, 0.524],
  [0.0, 0.526], [-0.018, 0.515], [-0.016, 0.475], [-0.02, 0.41], [-0.028, 0.31], [-0.024, 0.25], [-0.027, 0.22], [-0.036, 0.13], [-0.042, 0.05], [-0.045, -0.01]];
const GAMBA_V = [[0.005, 0.12, 0.035, 0.08, 0.012], [0, 0.235, 0.022, 0.02, 0.006], [0.008, 0.32, 0.022, 0.05, 0.008]];
const PASSO = 0.0042, VPX = 1300;
const torsoT = () => pronta('torso', () => scolpisci(TORSO, 0.07, TORSO_V, { px: VPX, passo: PASSO, h: 22, ht: 190 }));
const braccioT = () => pronta('braccio', () => scolpisci(BRACCIO, 0.022, BRACCIO_V, { px: VPX, passo: PASSO, h: 22, ht: 190 }));
const gambaT = () => pronta('gamba', () => scolpisci(GAMBA, 0.032, GAMBA_V, { px: VPX, passo: PASSO, h: 22, ht: 190 }));
// la testa: il volto inciso con i capelli lunghi e mossi; unità del volto (mezza larghezza = 1), poi portata alle unità del corpo
const TB = 0.043, TY = 0.058;
function testaT() {
  return pronta('testa', () => {
    const px = 150, V = scuVolto(px, { righe: 84, h: 22, ht: 190, luce: [-0.55, -0.6, 0.45], taglio: [0.95, -0.2, 0.12], eta: 0.35, chiuso: [0.6, 0.6], spessore: 1.05, fondo: 'rgb(9,5,8)' });
    const X0 = -1.9, Y0 = -2.0, c = tela(3.8 * px, 4.6 * px), g = c.getContext('2d');
    g.setTransform(px, 0, 0, px, -X0 * px, -Y0 * px);
    const massa = new Path2D(); massa.ellipse(0, 0.05, 1.32, 1.7, 0, 0, TAU); g.fillStyle = 'rgb(9,5,8)'; g.fill(massa);
    chioma(g, { n: 120, seme: 9, q0: 1.0, fine: 1.75, onda: 0.13, largo: 0.3, lw: 0.014, h: 24, luce: 0.7, apre: 0.6 });
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(V.tela, (-X0) * px - V.ox, (-Y0) * px - V.oy);
    return { c, x0: X0 * TB, y0: TY + Y0 * TB, px: px / TB };
  });
}
// l'uomo: pa = quanto alza le braccia, pg = quanto apre le gambe; soloArti per il «fantasma» dell'altra posa
function uomo(g, pa, pg, al, soloArti) {
  if (al <= 0.01) return;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = al;
  const base = g.getTransform();
  for (const m of [-1, 1]) { g.setTransform(base); g.scale(m, 1); g.translate(0.055, 0.49); g.rotate(-0.27 * pg); stampa(g, gambaT()); }
  g.setTransform(base);
  if (!soloArti) stampa(g, torsoT());
  for (const m of [-1, 1]) { g.setTransform(base); g.scale(m, 1); g.translate(0.12, 0.19 - 0.012 * pa); g.rotate(-Math.PI / 2 - 0.42 * pa); stampa(g, braccioT()); }
  g.setTransform(base);
  if (!soloArti) stampa(g, testaT());
  g.globalAlpha = 1;
}
function parziale(p, pti, u) {   // una linea spezzata disegnata fino alla frazione u
  let tot = 0; for (let i = 1; i < pti.length; i++) tot += Math.hypot(pti[i][0] - pti[i - 1][0], pti[i][1] - pti[i - 1][1]);
  let resto = tot * u; p.moveTo(pti[0][0], pti[0][1]);
  for (let i = 1; i < pti.length && resto > 0; i++) { const a = pti[i - 1], b = pti[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, resto / l); p.lineTo(lerp(a[0], b[0], k), lerp(a[1], b[1], k)); resto -= l; }
}
function atto2(g, L, A, s, ts, w0) {
  const t = ts - 14;
  fondo(g, L, A, hsl(18, 55, 8), hsl(258, 55, 2), 0.5, 0.45);
  const z = lerp(0.96, 1.1, mo(t, 0, 16)) * (1 + 0.01 * s.bassi), k = Math.min(A / 1.42, L / 1.5) * z, w = w0 / k;
  vista(g, L, A, k, 0, 0.39 + 0.02 * Math.sin(t * 0.3));
  // la griglia di costruzione (ottavi dell'altezza: la testa è un ottavo dell'uomo)
  const gri = new Path2D();
  for (let i = -5; i <= 5; i++) { gri.moveTo(i / 8, -0.28); gri.lineTo(i / 8, 1.08); }
  for (let j = -2; j <= 8; j++) { gri.moveTo(-0.68, j / 8); gri.lineTo(0.68, j / 8); }
  neon(g, gri, hsl(260, 80, 55), w * 0.5, 0.18 * mo(t, 0, 2), false);
  const pc = mo(t, 0.3, 3.3), pq = mo(t, 1.0, 4.2);
  if (pc > 0) { const c = new Path2D(); c.arc(0, 0.4, 0.6, Math.PI / 2, Math.PI / 2 + TAU * pc); neon(g, c, hsl(44, 100, 60), w * 1.4, 0.75 + 0.45 * s.bassi, true); }
  if (pq > 0) { const q = new Path2D(); parziale(q, [[-0.5, 1], [0.5, 1], [0.5, 0], [-0.5, 0], [-0.5, 1]], pq); neon(g, q, hsl(188, 100, 60), w * 1.4, 0.75 + 0.45 * s.bassi, true); }
  // le tacche delle misure: si accendono a una a una con la musica
  const acc = Math.floor(clamp(t - 3, 0, 20) * 2.2), tac = new Path2D(), tacA = new Path2D();
  for (let i = 0; i <= 8; i++) for (let lato = 0; lato < 4; lato++) {
    const u = i / 8, [x, y, nx, ny] = [[-0.5 + u, 1, 0, 1], [0.5, 1 - u, 1, 0], [0.5 - u, 0, 0, -1], [-0.5, u, -1, 0]][lato], l = i % 2 ? 0.018 : 0.035;
    const p = (i + lato * 9) < acc && ((i + lato * 9 + acc) % 7 === 0) ? tacA : tac; if (i + lato * 9 >= acc) continue;
    p.moveTo(x, y); p.lineTo(x + nx * l, y + ny * l);
  }
  neon(g, tac, hsl(188, 100, 66), w, 0.7, false); neon(g, tacA, hsl(50, 100, 70), w * 1.3, 0.6 + s.colpo, true);
  // l'uomo: prima si accende dal basso, poi passa da una posa all'altra; l'altra posa resta come un'ombra di luce
  const vf = mo(t, 2.4, 6.2), ph = t < 6.5 ? 0 : 0.5 - 0.5 * Math.cos((t - 6.5) * TAU / 6.4), pp = liscio(ph);
  g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.42, 0.75, 22, 0.16 * vf * (1 + 0.6 * s.bassi)); g.globalCompositeOperation = 'source-over';
  uomo(g, 1 - pp, 1 - pp, 0.3 * vf * mo(t, 6.5, 9), true);
  uomo(g, pp, pp, vf, false);
  // la luce che lo «scrive» salendo dai piedi
  const sc = mo(t, 2.4, 6.4);
  if (sc > 0 && sc < 1) { const y = lerp(1.02, -0.02, sc), ln = new Path2D(); ln.moveTo(-0.3, y); ln.lineTo(0.3, y); neon(g, ln, hsl(30, 100, 66), w * 1.3, Math.sin(Math.PI * sc), true); }
  // i raggi dall'ombelico alle mani e ai piedi (tutti lunghi uguale: toccano il cerchio)
  const rg = mo(t, 8, 10) * (1 - mo(t, 14.6, 15.8));
  if (rg > 0.01) {
    const p = new Path2D(), sa = 0.42 * pp, fi = [0.12 + 0.385 * Math.cos(sa), 0.19 - 0.012 * pp - 0.385 * Math.sin(sa)], gp = 0.27 * pp, fo = [0.055 + 0.52 * Math.sin(gp), 0.49 + 0.52 * Math.cos(gp)];
    for (const m of [-1, 1]) { p.moveTo(0, 0.4); p.lineTo(m * fi[0], fi[1]); p.moveTo(0, 0.4); p.lineTo(m * fo[0], fo[1]); }
    neon(g, p, hsl(46, 100, 64), w * 0.8, rg * (0.35 + 0.5 * s.medi), false);
    g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.4, 0.05 * (1 + s.colpo), 46, rg); g.globalCompositeOperation = 'source-over';
  }
  // alla fine il cerchio si fa d'oro e diventa la spirale della proporzione
  const oro = mo(t, 13.5, 16);
  if (oro > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, 0, 0.4, 0.9 * oro, 45, 0.35 * oro); g.globalCompositeOperation = 'source-over'; }
}

// ---------------- III · la divina proporzione e i solidi per Luca Pacioli ----------------
function solido(tipo) {
  const v = [], P = PHI, cic = (a, b, c) => { v.push([a, b, c], [c, a, b], [b, c, a]); };
  if (tipo === 'icosa') for (const a of [-1, 1]) for (const b of [-1, 1]) cic(0, a, b * P);
  else if (tipo === 'dodeca') { for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) v.push([a, b, c]); for (const a of [-1, 1]) for (const b of [-1, 1]) cic(0, a / P, b * P); }
  else { const q = 1 + Math.SQRT2; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) cic(a, b, c * q); }
  let dm = 1e9; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) dm = Math.min(dm, Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]));
  const e = []; for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (Math.hypot(v[i][0] - v[j][0], v[i][1] - v[j][1], v[i][2] - v[j][2]) < dm * 1.01) e.push([i, j]);
  const R = Math.max(...v.map(p => Math.hypot(...p)));
  return { v: v.map(p => p.map(x => x / R)), e };
}
const SOLIDI = {};
function disegnaSolido(g, tipo, x, y, r, a, b, s, w, al, h) {
  if (al <= 0.01) return;
  const S = SOLIDI[tipo] || (SOLIDI[tipo] = solido(tipo)), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const P = S.v.map(([px, py, pz]) => { const x1 = px * ca + pz * sa, z1 = -px * sa + pz * ca, y1 = py * cb - z1 * sb, z2 = py * sb + z1 * cb, f = 3 / (3 + z2); return [x + x1 * r * f, y + y1 * r * f, z2]; });
  const dav = new Path2D(), die = new Path2D(), d = w * 2.2;
  for (const [i, j] of S.e) {
    const A = P[i], B = P[j];
    if (A[2] + B[2] < 0) {   // gli spigoli davanti sono travi vuote, come nei disegni di Leonardo («vacui»)
      const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * d, ny = dx / l * d;
      dav.moveTo(A[0] + nx, A[1] + ny); dav.lineTo(B[0] + nx, B[1] + ny); dav.moveTo(A[0] - nx, A[1] - ny); dav.lineTo(B[0] - nx, B[1] - ny);
    } else { die.moveTo(A[0], A[1]); die.lineTo(B[0], B[1]); }
  }
  neon(g, die, hsl(h + 30, 90, 50), w * 0.8, al * 0.45, false);
  neon(g, dav, hsl(h, 100, 62), w * 0.9, al * (0.85 + 0.35 * s.bassi), true);
  g.globalCompositeOperation = 'lighter';
  for (const p of P) if (p[2] < -0.2) luce(g, p[0], p[1], r * 0.09 * (1 + s.colpo), h, al * 0.35);
  g.globalCompositeOperation = 'source-over';
  return P;
}
function rettangoloAureo(p, x, y, W, H, n, u) {
  const q = new Path2D(); q.rect(x, y, W, H);
  let w = W, h = H;
  for (let i = 0; i < n; i++) {
    const f = clamp(u - i, 0, 1); if (f <= 0) break;
    const d = i % 4; let sq, cx, cy, a0;
    if (d === 0) { const s = h; sq = [x, y, s, s]; cx = x + s; cy = y + s; a0 = Math.PI; x += s; w -= s; }
    else if (d === 1) { const s = w; sq = [x, y, s, s]; cx = x; cy = y + s; a0 = Math.PI * 1.5; y += s; h -= s; }
    else if (d === 2) { const s = h; sq = [x + w - s, y, s, s]; cx = x + w - s; cy = y; a0 = 0; w -= s; }
    else { const s = w; sq = [x, y + h - s, s, s]; cx = x + s; cy = y + h - s; a0 = Math.PI / 2; h -= s; }
    q.rect(...sq);
    p.moveTo(cx + Math.cos(a0) * sq[2], cy + Math.sin(a0) * sq[2]); p.arc(cx, cy, sq[2], a0, a0 + Math.PI / 2 * f);
  }
  return q;
}
function atto3(g, L, A, s, ts, w0) {
  const t = ts - 30;
  fondo(g, L, A, hsl(270, 60, 9), hsl(235, 60, 2), 0.5, 0.42);
  const k = Math.min(A / 1.3, L / 2.1) * (1 + 0.012 * s.bassi), w = w0 / k;
  vista(g, L, A, k, 0, 0);
  // il rettangolo d'oro che si divide in quadrati; la spirale; poi si allarga e resta sullo sfondo, girando
  const sp = mo(t, 4.5, 8), z = 1 + 1.6 * sp, H = 0.62 * z, W = H * PHI;
  g.save(); g.rotate(0.12 * sp * Math.sin(ts * 0.2) + sp * (ts - 34.5) * 0.04);
  const spir = new Path2D(), ret = rettangoloAureo(spir, -W / 2, -H / 2, W, H, 10, mo(t, 0.3, 5.5) * 10);
  neon(g, ret, hsl(275, 90, 60), w, (0.5 - 0.32 * sp) * (0.8 + 0.4 * s.medi), false);
  neon(g, spir, hsl(44, 100, 60), w * 1.4, (1 - 0.55 * sp) * (0.8 + 0.4 * s.bassi), true);
  g.restore();
  // i solidi appesi a un filo, come nelle tavole del «De divina proportione»
  const gira = ts * 0.32 + s.fase * 0.25, cade = n => liscio((t - n) / 1.6);
  const pos = [['rombi', 0, 0.06, 0.3, 4.2, 44], ['icosa', -0.68, 0.1, 0.17, 6.0, 188], ['dodeca', 0.68, 0.1, 0.17, 7.6, 320]];
  const fili = new Path2D();
  for (const [tipo, x, y0, r, n, h] of pos) {
    const c = cade(n); if (c <= 0.01) continue;
    const y = lerp(-1.0, y0, c) + 0.012 * Math.sin(ts * 0.9 + x * 3), osc = 0.08 * Math.sin(ts * 0.7 + x);
    fili.moveTo(x, -1.2); fili.lineTo(x + osc * r, y - r * 0.98);
    disegnaSolido(g, tipo, x, y, r, gira * (tipo === 'rombi' ? 1 : -1.3) + x, 0.45 + 0.25 * Math.sin(ts * 0.4 + x), s, w, c * (1 - mo(t, 13, 14.2) * 0.3), h);
    if (tipo === 'icosa' && t > 9) {   // dentro l'icosaedro: tre rettangoli d'oro incrociati
      const S = SOLIDI.icosa, a = gira * -1.3 + x, b = 0.45 + 0.25 * Math.sin(ts * 0.4 + x), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), q = new Path2D();
      const P = S.v.map(([px, py, pz]) => { const x1 = px * ca + pz * sa, z1 = -px * sa + pz * ca, y1 = py * cb - z1 * sb, z2 = py * sb + z1 * cb, f = 3 / (3 + z2); return [x + x1 * r * f, y + y1 * r * f]; });
      for (let gr = 0; gr < 3; gr++) { const i = [0, 3, 6, 9].map(j => j + gr); const o = [i[0], i[1], i[3], i[2]]; o.forEach((j, m) => m ? q.lineTo(P[j][0], P[j][1]) : q.moveTo(P[j][0], P[j][1])); q.closePath(); }
      neon(g, q, hsl(46, 100, 60), w * 0.7, 0.5 * mo(t, 9, 11) * (0.7 + 0.5 * s.medi), false);
    }
  }
  neon(g, fili, hsl(30, 60, 55), w * 0.5, 0.35, false);
}

// ---------------- IV · le macchine per volare ----------------
function vite(g, x, y, R, Hh, rot, s, w, al) {   // la vite aerea: tela di lino avvolta a elica attorno all'albero
  if (al <= 0.01) return;
  const dav = new Path2D(), die = new Path2D(), N = 64, tilt = 0.32;
  const P = (th, r, z) => [x + Math.cos(th + rot) * r, y - z + Math.sin(th + rot) * r * tilt, Math.sin(th + rot)];
  for (const rr of [1, 0.72, 0.45]) {
    let pr = null;
    for (let i = 0; i <= N; i++) { const th = i / N * TAU * 1.05, q = P(th, R * rr, Hh * 0.25 + Hh * 0.75 * i / N); if (pr) { const p = q[2] > 0 ? dav : die; p.moveTo(pr[0], pr[1]); p.lineTo(q[0], q[1]); } pr = q; }
  }
  for (let i = 0; i <= 12; i++) { const th = i / 12 * TAU * 1.05, zz = Hh * 0.25 + Hh * 0.75 * i / 12, a = P(th, R * 0.06, zz), b = P(th, R, zz), p = b[2] > 0 ? dav : die; p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); }
  const alb = new Path2D(); alb.moveTo(x, y + Hh * 0.05); alb.lineTo(x, y - Hh * 1.2);
  const base = new Path2D(); base.ellipse(x, y + Hh * 0.1, R * 0.55, R * 0.55 * tilt, 0, 0, TAU);
  for (let i = 0; i < 4; i++) { const a = rot * 0.5 + i * Math.PI / 2; base.moveTo(x, y + Hh * 0.1); base.lineTo(x + Math.cos(a) * R * 0.55, y + Hh * 0.1 + Math.sin(a) * R * 0.55 * tilt); }
  neon(g, die, hsl(200, 90, 50), w * 0.7, al * 0.4, false);
  neon(g, base, hsl(30, 90, 55), w * 0.9, al * 0.7, false);
  neon(g, alb, hsl(40, 100, 60), w * 1.1, al, true);
  neon(g, dav, hsl(186, 100, 62), w, al * (0.85 + 0.3 * s.bassi), true);
}
function ornitottero(g, x, y, sc, c, s, w, al) {   // le ali battono come quelle del pipistrello: ossa a ventaglio e membrana
  if (al <= 0.01) return;
  const os = new Path2D(), mem = new Path2D(), corpo = new Path2D();
  corpo.ellipse(x, y, 0.035 * sc, 0.12 * sc, 0, 0, TAU); corpo.moveTo(x, y - 0.12 * sc); corpo.lineTo(x, y + 0.2 * sc);
  for (let i = -2; i <= 2; i++) { corpo.moveTo(x - 0.035 * sc, y + i * 0.04 * sc); corpo.lineTo(x + 0.035 * sc, y + i * 0.04 * sc); }
  corpo.moveTo(x - 0.1 * sc, y + 0.22 * sc); corpo.lineTo(x, y + 0.17 * sc); corpo.lineTo(x + 0.1 * sc, y + 0.22 * sc);   // la coda
  for (const m of [-1, 1]) {
    const S = [x + m * 0.03 * sc, y - 0.04 * sc], tip = [];
    for (let i = 0; i < 6; i++) {
      const a = -0.35 + i * 0.2, l = (0.42 - Math.abs(i - 1.5) * 0.04) * sc, tx = S[0] + m * Math.cos(a) * l, ty = S[1] + (Math.sin(a) * l * 0.6 - c * l * 0.55 * (1 - i * 0.08));
      tip.push([tx, ty]); os.moveTo(S[0], S[1]); os.quadraticCurveTo(S[0] + m * Math.cos(a) * l * 0.5, S[1] - c * l * 0.32 + Math.sin(a) * l * 0.25, tx, ty);
    }
    for (let i = 1; i < tip.length; i++) { const a = tip[i - 1], b = tip[i]; mem.moveTo(a[0], a[1]); mem.quadraticCurveTo((a[0] + b[0]) / 2 - m * 0.04 * sc, (a[1] + b[1]) / 2 - 0.01 * sc, b[0], b[1]); }
    mem.moveTo(tip[5][0], tip[5][1]); mem.quadraticCurveTo(S[0] + m * 0.05 * sc, y + 0.08 * sc, x + m * 0.035 * sc, y + 0.1 * sc);
  }
  neon(g, mem, hsl(300, 100, 62), w * 0.8, al * (0.6 + 0.4 * s.alti), false);
  neon(g, os, hsl(44, 100, 62), w, al, true);
  neon(g, corpo, hsl(28, 100, 58), w * 0.9, al * 0.85, false);
}
function nibbio(p, x, y, sc, c, dir) {   // un uccello che plana: due curve ad ala di gabbiano
  for (const m of [-1, 1]) { p.moveTo(x, y); p.quadraticCurveTo(x + m * sc * 0.45, y - sc * (0.35 + 0.4 * c), x + m * sc, y - sc * 0.1 * c + sc * 0.12 + dir * 0); }
}
function atto4(g, L, A, s, ts, w0) {
  const t = ts - 44;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const cy = lerp(0, -0.62, mo(t, 5, 15.5)), k = A / 1.0 * (1 + 0.01 * s.bassi), w = w0 / k;
  const cielo = g.createLinearGradient(0, 0, 0, A); cielo.addColorStop(0, hsl(242, 65, 3)); cielo.addColorStop(0.6 + 0.3 * mo(t, 5, 15), hsl(262, 55, 8)); cielo.addColorStop(1, hsl(290, 55, 13));
  g.fillStyle = cielo; g.fillRect(0, 0, L, A);
  const mezzo = L / k / 2 + 0.1;
  // le stelle (si muovono poco: sono lontane)
  vista(g, L, A, k, 0, cy * 0.15); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) { const x = (hash(i * 3.1) - 0.5) * 2 * mezzo, y = -0.75 + hash(i * 7.7) * 0.75; luce(g, x, y, 0.006 + 0.008 * hash(i), 200 + hash(i * 5) * 80, 0.5 + 0.4 * Math.sin(ts * 2 + i)); }
  g.globalCompositeOperation = 'source-over';
  // le colline toscane con i cipressi, tre file
  [[0.3, 0.06, 0.12, 265, 0.5], [0.55, 0.2, 0.09, 290, 0.7], [0.85, 0.36, 0.08, 18, 0.95]].forEach(([par, y0, amp, h, f], li) => {
    vista(g, L, A, k, 0, cy * par);
    const p = new Path2D(), cip = new Path2D(), y = x => y0 + amp * (rumore(x * 2.2 + li * 9, li) - 0.5) * 2 - 0.04 * Math.cos(x * 1.3 + li);
    for (let i = 0; i <= 60; i++) { const x = -mezzo + i / 60 * mezzo * 2; i ? p.lineTo(x, y(x)) : p.moveTo(x, y(x)); }
    const cresta = new Path2D(p); p.lineTo(mezzo, 2); p.lineTo(-mezzo, 2); p.closePath();
    g.fillStyle = hsl(h, 50, 3 + li * 1.5); g.fill(p);
    if (li === 1) for (let i = 0; i < 9; i++) { const x = -1 + i * 0.26 + hash(i) * 0.1, b = y(x) + 0.01, hc = 0.05 + 0.03 * hash(i + 4); cip.moveTo(x, b); cip.quadraticCurveTo(x - 0.012, b - hc * 0.5, x, b - hc); cip.quadraticCurveTo(x + 0.012, b - hc * 0.5, x, b); }
    neon(g, cresta, hsl(h, 100, 60), w * (0.8 + li * 0.2), f * (0.55 + 0.35 * s.medi), false);
    neon(g, cip, hsl(150, 100, 50), w * 0.7, 0.6, false);
  });
  vista(g, L, A, k, 0, cy);
  // la vite aerea: gira sempre più svelta, si stacca da terra e sale
  const su = mo(t, 3.5, 14), vx = -0.42 + 0.12 * su, vy = 0.36 - su * 1.1;
  vite(g, vx, vy, 0.17 * (1 - 0.35 * su), 0.13 * (1 - 0.35 * su), ts * (1.2 + 5 * mo(t, 0, 4)) + s.fase * 2, s, w, mo(t, 0, 1.5));
  if (su > 0.02 && su < 0.98) { g.globalCompositeOperation = 'lighter'; luce(g, vx, vy + 0.06, 0.12, 190, 0.3 * (1 + s.colpo)); g.globalCompositeOperation = 'source-over'; }
  // l'ornitottero sale dal basso verso le stelle, battendo le ali a tempo
  const ot = mo(t, 5, 15.5), batte = Math.sin(ts * 7.5) * (0.75 + 0.25 * s.colpo);
  ornitottero(g, lerp(0.42, 0.22, ot) + 0.03 * Math.sin(ts * 0.8), lerp(0.75, -0.82, ot) + 0.015 * Math.sin(ts * 1.3), lerp(0.9, 0.5, ot), batte, s, w, mo(t, 5, 6.5));
  // i nibbi che girano nelle correnti calde (Leonardo li studiò nel «Codice sul volo degli uccelli»)
  const ni = new Path2D(), vn = mo(t, 1.5, 4);
  for (let i = 0; i < 9; i++) { const a = ts * (0.35 + 0.06 * i) + i * 0.7, rr = 0.18 + 0.05 * (i % 3); nibbio(ni, 0.45 + Math.cos(a) * rr * 1.4 - (i > 5 ? 0.9 : 0), -0.35 - i * 0.07 + Math.sin(a) * rr * 0.4 + cy * 0.4, 0.028, Math.sin(ts * 5 + i * 1.3) * 0.6 + 0.3, 1); }
  neon(g, ni, hsl(48, 100, 66), w * 0.8, vn * (0.7 + 0.3 * s.alti), false);
}

// ---------------- V · l'acqua e i vortici ----------------
const VORTICI = [[-0.24, 0.22, 1, 0.16, 0.5], [0.24, 0.24, -1, 0.15, 1.0], [-0.55, 0.32, -1, 0.12, 1.8], [0.56, 0.3, 1, 0.13, 2.4], [0.02, 0.38, 1, 0.11, 3.2], [-0.85, 0.2, 1, 0.1, 4], [0.86, 0.18, -1, 0.1, 4.6]];
function atto5(g, L, A, s, ts, w0) {
  const t = ts - 60;
  fondo(g, L, A, hsl(212, 70, 9), hsl(240, 70, 2), 0.5, 0.35);
  const tuffo = mo(t, 8, 13), z = (1 + 2.4 * tuffo * tuffo) * (1 + 0.01 * s.bassi), k = Math.min(A / 1.25, L / 2) * z, cx = lerp(0, 0.24, tuffo), cy = lerp(0.04, 0.24, tuffo), w = w0 / k;
  vista(g, L, A, k, cx, cy);
  // il getto che cade, intrecciato come una treccia di capelli
  const getto = new Path2D(), vg = mo(t, 0, 1.2);
  for (let i = 0; i < 14; i++) {
    const x0 = (i / 13 - 0.5) * 0.07;
    for (let j = 0; j <= 30; j++) { const y = -0.75 + j / 30 * 0.82, x = x0 * (1 + 0.6 * (y + 0.75)) + 0.012 * Math.sin(y * 28 - ts * 9 + i * 1.7) * (0.5 + 0.5 * (y + 0.75)); j ? getto.lineTo(x, y) : getto.moveTo(x, y); }
  }
  neon(g, getto, hsl(190, 100, 64), w * 0.8, vg * (0.75 + 0.35 * s.alti), false);
  // la superficie dell'acqua
  const sup = new Path2D();
  for (let r = 0; r < 3; r++) for (let i = 0; i <= 50; i++) { const x = -1.2 + i / 50 * 2.4, y = 0.07 + r * 0.03 + 0.012 * Math.sin(x * 9 - ts * 2.2 + r) * Math.exp(-x * x * 1.5) + 0.02 * s.bassi * Math.exp(-x * x * 30); i ? sup.lineTo(x, y) : sup.moveTo(x, y); }
  neon(g, sup, hsl(200, 100, 60), w, 0.55 * vg, false);
  // i vortici: spirali che si avvolgono, ognuna nel suo verso
  const spi = new Path2D(), spi2 = new Path2D();
  for (const [x, y, v, R0, da] of VORTICI) {
    const c = mo(t, da, da + 2.2); if (c <= 0.01) continue;
    const R = R0 * c * (1 + 0.6 * tuffo) * (1 + 0.08 * s.bassi), n = 5;
    for (let j = 0; j < n; j++) {
      const p = j % 2 ? spi2 : spi;
      for (let i = 0; i <= 26; i++) { const u = i / 26, a = v * (ts * 1.6 + s.fase * 0.6) + j * TAU / n + v * Math.log(1 + u * 9) * 2.4, r = R * u; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.55; i ? p.lineTo(px, py) : p.moveTo(px, py); }
    }
  }
  neon(g, spi, hsl(186, 100, 60), w * 0.9, 0.85 + 0.3 * s.medi, true);
  neon(g, spi2, hsl(222, 100, 66), w * 0.8, 0.7 + 0.3 * s.medi, false);
  // le bolle che salgono
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 40; i++) { const f = (ts * (0.12 + 0.1 * hash(i)) + hash(i * 3)) % 1, x = (hash(i * 7) - 0.5) * 1.4 * (0.4 + f), y = 0.55 - f * 0.48; luce(g, x, y, 0.008 + 0.01 * hash(i * 9) + 0.008 * s.colpo, 192, (1 - f) * 0.6 * vg); }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- VI · il Cenacolo per linee di prospettiva ----------------
const VP = [0.012, -0.1];
function bustoPts(dx, sp, alza) {
  const testa = [[0.06, 0.03], [0.11, 0.09], [0.12, 0.18], [0.1, 0.27], [0.07, 0.32]].map(([x, y]) => [x + dx * (0.4 - y), y]);
  const r = testa.concat([[0.075, 0.37], [0.2 * sp, 0.42 - alza * 0.05], [0.34 * sp, 0.5 - alza * 0.08], [0.41 * sp, 0.62], [0.43 * sp, 0.8], [0.44 * sp, 1.0]]);
  const l = [[0.06, 0.03], [0.11, 0.09], [0.12, 0.18], [0.1, 0.27], [0.07, 0.32]].map(([x, y]) => [-x + dx * (0.4 - y), y]).reverse();
  return r.concat([[-0.44 * sp, 1.0], [-0.43 * sp, 0.8], [-0.41 * sp, 0.62], [-0.34 * sp, 0.5 + alza * 0.08], [-0.2 * sp, 0.42 + alza * 0.05], [-0.075, 0.37]], l);
}
const BUSTI = [[0, 1, 0, 22, 190], [0.25, 1.05, 1, 28, 176], [-0.3, 0.95, -1, 18, 200], [0.06, 1.3, 0, 205, 34]];
function bustoT(i) {
  return pronta('busto' + i, () => {
    const [dx, sp, alza, h, ht] = BUSTI[i];
    const vol = [[dx * 0.2, 0.1, 0.1, 0.06, 0.03], [dx * 0.08, 0.29, 0.06, 0.05, 0.03], [0.2 * sp, 0.62, 0.03, 0.25, 0.03, 0.2], [-0.2 * sp, 0.62, 0.03, 0.25, 0.03, -0.2], [0, 0.6, 0.15, 0.15, 0.04], [0, 0.8, 0.02, 0.2, -0.02]];
    return scolpisci(bustoPts(dx, sp, alza), 0.09, vol, { px: 210, passo: 0.017, h, ht, celle: 100, luce1: [-0.45, -0.7, 0.55], taglio: [0.95, -0.35, 0.15], fondo: 'rgb(8,5,10)' });
  });
}
// gli apostoli: a gruppi di tre, come nel dipinto; [x, variante, specchio, inclinazione, altezza]
const APOSTOLI = [[-0.64, 0, 1, -0.08, 0.19], [-0.55, 1, 1, 0.12, 0.2], [-0.46, 2, -1, -0.15, 0.185], [-0.33, 1, -1, 0.2, 0.2], [-0.24, 0, 1, -0.05, 0.21], [-0.15, 2, 1, 0.18, 0.19],
  [0.15, 2, -1, -0.18, 0.19], [0.24, 0, -1, 0.06, 0.21], [0.33, 1, 1, -0.22, 0.2], [0.46, 2, 1, 0.14, 0.185], [0.55, 1, -1, -0.1, 0.2], [0.64, 0, -1, 0.08, 0.19]];
function atto6(g, L, A, s, ts, w0) {
  const t = ts - 73;
  fondo(g, L, A, hsl(26, 50, 7), hsl(250, 60, 2), 0.5, 0.42);
  const ent = mo(t, 8.5, 14.5), z = (1 + 0.9 * ent * ent) * (1 + 0.01 * s.bassi), k = Math.min(A / 1.12, L / 1.9) * z, w = w0 / k;
  vista(g, L, A, k, lerp(0, VP[0], ent), lerp(-0.04, VP[1], ent));
  const raggi = mo(t, 0.2, 4), oriz = mo(t, 2.5, 5.5);
  // le linee che fuggono verso il punto di fuga (la tempia di Cristo); crescono partendo da lì
  const fuga = new Path2D(), F = 4.5;
  const verso = (x, y) => { const ex = VP[0] + (x - VP[0]) * lerp(1, F, raggi), ey = VP[1] + (y - VP[1]) * lerp(1, F, raggi); fuga.moveTo(VP[0] + (x - VP[0]) * 0.999, VP[1] + (y - VP[1]) * 0.999); fuga.lineTo(ex, ey); };
  for (let i = 0; i <= 8; i++) verso(-0.5 + i * 0.125, -0.42);                  // il soffitto a cassettoni
  verso(-0.5, 0.16); verso(0.5, 0.16);                                          // gli spigoli del pavimento
  for (let i = 0; i <= 4; i++) { verso(-0.5, -0.32 + i * 0.1); verso(0.5, -0.32 + i * 0.1); }   // gli arazzi alle pareti
  if (raggi > 0) neon(g, fuga, hsl(44, 100, 60), w * 0.7, raggi * (0.45 + 0.3 * s.medi), false);
  // la parete di fondo, le finestre, le travi del soffitto, gli arazzi
  if (oriz > 0.01) {
    const muro = new Path2D(), fin = new Path2D(), arazzi = new Path2D();
    muro.rect(-0.5, -0.42, 1, 0.58);
    for (const s2 of [1.25, 1.6, 2.1, 2.8, 3.8]) { const y = VP[1] + (-0.42 - VP[1]) * s2; muro.moveTo(VP[0] + (-0.5 - VP[0]) * s2, y); muro.lineTo(VP[0] + (0.5 - VP[0]) * s2, y); }
    fin.rect(-0.1, -0.34, 0.2, 0.36); fin.rect(-0.36, -0.29, 0.13, 0.28); fin.rect(0.23, -0.29, 0.13, 0.28);
    for (const m of [-1, 1]) for (const [a, b] of [[1.08, 1.32], [1.45, 1.78], [1.95, 2.4], [2.65, 3.3]]) {
      const P = (s2, y) => [VP[0] + (m * 0.5 - VP[0]) * s2, VP[1] + (y - VP[1]) * s2];
      const q = [P(a, -0.3), P(b, -0.3), P(b, 0.08), P(a, 0.08)]; arazzi.moveTo(...q[0]); q.slice(1).forEach(p => arazzi.lineTo(...p)); arazzi.closePath();
    }
    neon(g, muro, hsl(32, 100, 56), w * 0.8, oriz * 0.55, false);
    neon(g, arazzi, hsl(300, 90, 55), w * 0.7, oriz * 0.45, false);
    // il paesaggio della sera dietro le finestre
    g.globalCompositeOperation = 'lighter';
    luce(g, 0, -0.16, 0.42 * (1 + 0.15 * s.bassi), 38, oriz * (0.35 + 0.35 * s.bassi));
    luce(g, -0.295, -0.15, 0.2, 200, oriz * 0.3); luce(g, 0.295, -0.15, 0.2, 200, oriz * 0.3);
    g.globalCompositeOperation = 'source-over';
    const col = new Path2D(); for (const [x0, x1, y0] of [[-0.1, 0.1, -0.06], [-0.36, -0.23, -0.06], [0.23, 0.36, -0.06]]) { col.moveTo(x0, y0); col.quadraticCurveTo((x0 + x1) / 2, y0 - 0.04, x1, y0 + 0.01); }
    neon(g, col, hsl(160, 100, 50), w * 0.7, oriz * 0.6, false);
    neon(g, fin, hsl(45, 100, 66), w * 1.1, oriz * (0.8 + 0.3 * s.bassi), true);
  }
  // gli apostoli e Cristo, incisi; si accendono dal centro verso i lati
  const tv = 0.11;
  for (const [x, v, m, inc, hh] of APOSTOLI) {
    const al = mo(t, 4 + Math.abs(x) * 3.5, 5.5 + Math.abs(x) * 3.5); if (al <= 0.01) continue;
    const T = bustoT(v), base = g.getTransform();
    g.globalAlpha = al; g.translate(x, tv); g.rotate(inc * (1 + 0.1 * Math.sin(ts * 0.8 + x * 9))); g.scale(m * hh, hh); g.translate(0, -1); stampa(g, T); g.setTransform(base); g.globalAlpha = 1;
  }
  const ac = mo(t, 3.5, 5.5);
  if (ac > 0.01) { const T = bustoT(3), base = g.getTransform(); g.globalAlpha = ac; g.translate(0.01, tv + 0.005); g.scale(0.23, 0.23); g.translate(0, -1); stampa(g, T); g.setTransform(base); g.globalAlpha = 1; }
  // la tavola con la tovaglia, il pane e i bicchieri
  const tav = new Path2D(); tav.rect(-0.8, 0.1, 1.6, 0.21);
  g.fillStyle = 'rgb(6,4,9)'; g.globalAlpha = mo(t, 1.5, 3.5); g.fill(tav); g.globalAlpha = 1;
  const tov = new Path2D(); tov.moveTo(-0.8, 0.1); tov.lineTo(0.8, 0.1); tov.moveTo(-0.81, 0.135); tov.lineTo(0.81, 0.135);
  for (let i = 0; i <= 16; i++) { const x = -0.8 + i * 0.1; tov.moveTo(x, 0.135); tov.lineTo(x + 0.004, 0.31); }
  neon(g, tov, hsl(190, 100, 64), w * 0.8, mo(t, 1.5, 3.5) * 0.75, false);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 13; i++) { const x = -0.66 + i * 0.11 + 0.02 * hash(i); luce(g, x, 0.1, 0.012 + 0.004 * s.colpo, i % 2 ? 45 : 190, mo(t, 6, 8) * (0.5 + 0.3 * Math.sin(ts * 3 + i))); }
  // il punto di fuga: una luce che respira con la musica
  luce(g, VP[0], VP[1], 0.06 + 0.04 * s.bassi + 0.03 * s.colpo, 44, 0.6 * raggi + ent * 0.8);
  g.globalCompositeOperation = 'source-over';
}

// ---------------- VII · il sorriso appena accennato e la firma ----------------
// la dama: prima scolpita in tre dimensioni (statue.js), una volta sola; poi la scultura diventa un'incisione al neon
// (righe che salgono e si accendono con la luce, come per l'uomo e gli apostoli): niente pelle liscia, niente volto da bambola.
const GB = 0.128, GC = [-0.02, -0.21];   // mezza larghezza del volto e dove sta (tra gli occhi), in unità della scena
const GBOX = [-3.6, -2.2, 7.2, 8.4];
// da una figura dipinta a un'incisione: per ogni riga, tratti accesi secondo la luce del dipinto; la tinta dice da quale luce viene
function incidiTela(src, passo, tinte) {
  const W = src.width, H = src.height, d = src.getContext('2d').getImageData(0, 0, W, H).data, N = 12, gr = Array.from({ length: N * 4 }, () => new Path2D());
  const out = tela(W, H), g = out.getContext('2d');
  g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(6,5,8,0.94)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  for (let y = passo / 2; y < H; y += passo) {
    let prima = null; const yy = Math.floor(y);
    for (let x = 0; x < W; x += 2) {
      const o = (yy * W + x) * 4;
      if (d[o + 3] < 140) { prima = null; continue; }
      const r = d[o], v = d[o + 1], b = d[o + 2], lum = (0.3 * r + 0.59 * v + 0.11 * b) / 255, q = [x, y - lum * passo * 0.55];
      if (prima && lum > 0.035) { const l = clamp(Math.floor(Math.pow(lum, 0.85) * N), 0, N - 1), cl = b > r * 1.15 && b >= v * 0.9 ? 1 : r > v * 1.2 && b > v * 1.05 ? 2 : v > r * 1.05 && v >= b * 0.95 ? 3 : 0, p = gr[cl * N + l]; p.moveTo(prima[0], prima[1]); p.lineTo(q[0], q[1]); }
      prima = q;
    }
  }
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let cl = 0; cl < 4; cl++) for (let l = 0; l < N; l++) { const u = (l + 0.5) / N; g.strokeStyle = hsl(tinte[cl] + 10 * (1 - u), 85, lerp(30, 86, u), lerp(0.3, 1, u)); g.lineWidth = passo * lerp(0.16, 0.6, u); g.stroke(gr[cl * N + l]); }
  return out;
}
function damaT() {
  return pronta('dama', () => {
    const F = new Figura().vuota(), pelle = staMat(28, 40, 50, 0, 0.25), M = [
      pelle, staMat(24, 50, 14, 0.1, 0.4), staMat(165, 40, 12, 0.1, 0.35), staMat(42, 95, 52, 1, 0.85), staMat(200, 30, 30, 0.2, 0.9),   // 0 pelle, 1 capelli, 2 abito, 3 oro, 4 velo
      pelle, pelle, pelle, pelle, pelle,
      pelle, staMat(30, 25, 80, 0, 0.6), staMat(26, 55, 16, 0.2, 0.9), staMat(26, 35, 30, 0, 0.3), staMat(12, 30, 40, 0.1, 0.4), pelle, pelle];   // 10-16 i tratti del volto (niente sopracciglia, come nel ritratto)
    F.gruppo(0); F.volto(0, 0, 0, 1, 0, { chiuso: 0.3, eta: 0.02, k: 0.04, m0: 10, guarda: 0.25 });
    F.gruppo(1); F.arto(0, 1.0, -0.3, 0.5, 0, 2.2, -0.35, 0.58, 0, 0.15); F.ovale(0, 2.75, -0.1, 1.75, 0.8, 0.55, 0, 0, 0.35);
    F.gruppo(2); F.ovale(0, -0.32, -0.12, 1.07, 1.06, 0.72, 1, 0, 0.02, RV.ciocche, 0.02, 2.4);
    for (const l of [-1, 1]) for (const [dx, dz, r] of [[0, 0, 1], [0.16, -0.18, 0.95]]) F.fila([[l * 0.25, -1.36, -0.06 + dz, 0.22 * r], [l * (1.0 + dx), -0.6, -0.03 + dz, 0.25 * r], [l * (1.14 + dx), 0.6, 0.02 + dz, 0.25 * r], [l * (1.38 + dx), 1.9, 0.08 + dz, 0.25 * r], [l * (1.7 + dx), 3.4, 0.04 + dz, 0.18 * r]], 1, 0.25, RV.ciocche, 0.015, 6);
    F.gruppo(3);
    for (const l of [-1, 1]) F.arto(l * 0.5, 2.45, -0.75, 0.5, l * 2.6, 3.35, -0.85, 0.72, 2, 0.6, RV.pieghe, 0.04, 2.2);
    F.ovale(0, 5.5, -1.0, 3.35, 3.0, 1.0, 2, 0, 0.6, RV.pieghe, 0.05, 2.2);
    for (let i = 0; i <= 30; i++) { const u = i / 30, x = lerp(-1.8, 1.8, u), y = 2.45 + 0.75 * Math.pow(Math.max(0, 1 - (x / 1.8) ** 2), 0.8), z = F.z(x, y); if (z > -5) F.pezzo(PZ.anello, x, y, z + 0.02, 0.075, 0.06, 0.03, 0.6, 3); }
    F.gruppo(4); F.arto(-1.1, -0.55, 0.15, 0.025, 0, -1.05, 0.45, 0.025, 4, 0.01); F.arto(0, -1.05, 0.45, 0.025, 1.1, -0.55, 0.15, 0.025, 4, 0.01);
    const dip = statuaTela(F, { box: GBOX, mat: M, luce: [-0.6, -0.5, 0.6], luceC: [2.2, 1.85, 1.45], lato1: [-1, -0.2, 0], lato1C: [0.15, 1.3, 2.2], lato2: [1, 0.25, -0.35], lato2C: [0.6, 0.12, 0.5], cielo: [0.08, 0.1, 0.16], terra: [0.1, 0.06, 0.05] }, 120);
    return dip;
  });
}
const damaIncisa = () => pronta('damaIncisa', () => incidiTela(damaT(), 3.2, [30, 190, 305, 168]));
function paesaggioT() {   // il paesaggio dietro di lei: rocce, strade che serpeggiano, un fiume, un ponte ad archi (linee pronte, disegnate dal vivo)
  return pronta('paesaggio', () => {
    const monti = [], trat = [];
    for (let f = 0; f < 3; f++) {   // le montagne: più lontane = più alte, più azzurre, più tenui; sotto la cresta, i tratteggi delle rocce
      const p = new Path2D(), q = new Path2D(), y0 = [-0.3, -0.19, -0.07][f], Y = x => y0 - 0.12 * Math.abs(Math.sin(x * (3 + f) + f * 2)) * (0.6 + 0.4 * rumore(x * 6, f)) - (x > 0 ? 0.03 : 0) * (2 - f) - 0.025 * rumore(x * 20, f + 3);
      for (let i = 0; i <= 90; i++) { const x = -1.3 + i / 90 * 2.6; i ? p.lineTo(x, Y(x)) : p.moveTo(x, Y(x)); }
      for (const [dy, se] of [[0.03, 1], [0.065, 2]]) { let su = false; for (let i = 0; i <= 90; i++) { const x = -1.3 + i / 90 * 2.6, y = Y(x + 0.02 * se) + dy + 0.01 * Math.sin(x * 17 + se); if (rumore(x * 4 + se * 5, f + se) > 0.5) { su ? q.lineTo(x, y) : q.moveTo(x, y); su = true; } else su = false; } }
      monti.push(p); trat.push(q);
    }
    const strada = new Path2D(); strada.moveTo(-1.0, 0.36); strada.bezierCurveTo(-0.7, 0.1, -1.05, 0.0, -0.75, -0.12); strada.bezierCurveTo(-0.6, -0.2, -0.85, -0.25, -0.7, -0.3);
    const fiume = new Path2D(); fiume.moveTo(0.6, -0.26); fiume.bezierCurveTo(0.9, -0.15, 0.55, -0.05, 0.8, 0.05); fiume.bezierCurveTo(1.0, 0.15, 0.85, 0.3, 1.1, 0.38);
    const ponte = new Path2D(); ponte.moveTo(0.78, 0.115); ponte.lineTo(1.12, 0.1); for (let i = 0; i < 4; i++) { const x = 0.8 + i * 0.075; ponte.moveTo(x, 0.16); ponte.quadraticCurveTo(x + 0.035, 0.11, x + 0.07, 0.16); }
    return { monti, trat, strada, fiume, ponte };
  });
}
function firmaT() {
  return pronta('firma', () => {
    const c = tela(900, 150), g = c.getContext('2d');
    g.font = `italic 92px ${FONT}`; g.fillStyle = hsl(40, 100, 72); g.textBaseline = 'middle';
    const w = g.measureText('Leonardo da Vinci').width;
    g.translate(450 + w / 2, 80); g.scale(-1, 1); g.fillText('Leonardo da Vinci', 0, 0);
    return { c, w: w / 900 };
  });
}
function atto7(g, L, A, s, ts, w0) {
  const t = ts - 87;
  fondo(g, L, A, hsl(200, 45, 8), hsl(250, 60, 2), 0.55, 0.35);
  const u = mo(t, 0.3, 6.8), z = lerp(2.7, 1.0, u) * (1 + 0.008 * s.bassi), k = Math.min(A / 1.0, L / 1.6) * z, w = w0 / k;
  const cx = lerp(GC[0], 0, u), cy = lerp(GC[1] + 0.98 * GB, 0.02, u);
  // il paesaggio, lontano: si muove meno
  const P = paesaggioT();
  vista(g, L, A, k, cx * 0.7, cy * 0.7);
  const wl = w0 / k, ar = 0.75 + 0.3 * s.medi;
  P.monti.forEach((p, f) => { neon(g, p, hsl([205, 185, 165][f], 90, [62, 55, 48][f]), wl * 0.8, ar * [0.35, 0.45, 0.55][f], false); neon(g, P.trat[f], hsl([205, 185, 165][f], 80, 50), wl * 0.6, ar * [0.22, 0.28, 0.34][f], false); });
  neon(g, P.strada, hsl(32, 90, 55), wl * 0.8, 0.45 * ar, false);
  neon(g, P.fiume, hsl(192, 100, 62), wl, (0.45 + 0.3 * s.bassi) * ar, false);
  neon(g, P.ponte, hsl(40, 90, 60), wl * 0.8, 0.55 * ar, false);
  // la dama
  vista(g, L, A, k, cx, cy);
  const D = damaIncisa(), resp = GB * (1 + 0.004 * Math.sin(ts * 1.1));
  g.save(); g.translate(GC[0], GC[1]); g.scale(resp, resp);
  scuStampa(g, D, GBOX[0], GBOX[1], GBOX[2], GBOX[3]);
  // lo sfumato: la stessa figura, sfocata, sommata piano (respira con i bassi); un lume caldo sul sorriso
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.3 + 0.3 * s.bassi; g.drawImage(sfuma(D), GBOX[0], GBOX[1], GBOX[2], GBOX[3]); g.globalAlpha = 1;
  for (const m of [-1, 1]) luce(g, m * 0.3, 0.97, 0.22, 34, 0.1 + 0.08 * s.medi);
  luce(g, 0, 0.4, 2.6 * (1 + 0.05 * s.bassi), 32, 0.08);
  g.restore();
  g.globalCompositeOperation = 'source-over';
  // la firma: scritta a specchio da destra a sinistra, poi lo specchio la raddrizza
  const F = firmaT(), fp = mo(t, 7, 10.5), fl = mo(t, 11, 13);
  if (fp > 0.002) {
    const fw = 0.55, fh = fw / 6, fx = 0.6, fy = 0.38, sx = Math.cos(Math.PI * fl);
    vista(g, L, A, k, cx, cy); g.translate(fx, fy); g.scale(sx, 1);
    const tot = F.w, a = 0.5 - tot / 2, vis = tot * fp, x0 = a + tot - vis;
    g.globalCompositeOperation = 'lighter';
    g.drawImage(F.c, x0 * 900, 0, vis * 900, 150, -fw / 2 + x0 * fw, -fh / 2, vis * fw, fh);
    if (fp >= 1) { g.globalAlpha = 0.5 + 0.6 * s.bassi; g.drawImage(sfuma(F.c), -fw / 2, -fh / 2, fw, fh); g.globalAlpha = 1; }
    if (fp < 1) luce(g, -fw / 2 + x0 * fw, 0.005, 0.03 * (1 + s.colpo), 40, 0.9);
    g.globalCompositeOperation = 'source-over';
    const sp = Math.sin(Math.PI * fl);
    if (sp > 0.01) { vista(g, L, A, k, cx, cy); const ln = new Path2D(); ln.moveTo(fx, fy - 0.09); ln.lineTo(fx, fy + 0.09); neon(g, ln, hsl(190, 100, 70), w * 1.4, sp, true); }
  }
}

// ---------------- la scena ----------------
const BORDI = [14, 30, 44, 60, 73, 87];
scena({
  id: 'davinci', nome: 'Il codice di Leonardo', tema: 'Enigmi e invenzioni',
  storia: [['Il taccuino a specchio', 14], ["L'Uomo vitruviano", 16], ['La divina proporzione', 14], ['Le macchine per volare', 16], ["L'acqua e i vortici", 13], ['Il Cenacolo', 14], ['Il sorriso e la firma', 14]],
  foto: 24,
  disegna(g, L, A, s, st) {
    const ts = s.ts, U = Math.min(L, A), w0 = Math.max(1, U * 0.0026);
    // i disegni pesanti si preparano prima, uno per fotogramma, nel buio tra un atto e l'altro (lì un attimo di pausa non si vede;
    // a metà atto la dama, ~0,4 s, fermava i solidi che girano)
    scuPrepara(ts, [[0.2, testoTela], [0.6, schizziTela], [13.7, torsoT], [13.9, braccioT], [14.05, gambaT], [14.2, testaT], [43.75, damaT],
      [59.75, damaIncisa], [60, () => sfuma(damaIncisa())], [72.7, () => bustoT(0)], [72.85, () => bustoT(1)], [73, () => bustoT(2)], [73.15, () => bustoT(3)], [86.5, firmaT]]);
    if (ts < 14) atto1(g, L, A, s, ts, w0);
    else if (ts < 30) atto2(g, L, A, s, ts, w0);
    else if (ts < 44) atto3(g, L, A, s, ts, w0);
    else if (ts < 60) atto4(g, L, A, s, ts, w0);
    else if (ts < 73) atto5(g, L, A, s, ts, w0);
    else if (ts < 87) atto6(g, L, A, s, ts, w0);
    else atto7(g, L, A, s, ts, w0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const b of BORDI) velo(g, L, A, '#000', 1 - Math.abs(ts - b) / 0.9);
    velo(g, L, A, 'rgb(255,215,150)', 0.3 * Math.max(0, 1 - Math.abs(ts - 30) / 0.35));   // il lampo d'oro tra l'uomo e la proporzione
    velo(g, L, A, '#000', 1 - mo(ts, 0, 2.2));
    // nel buio prima dell'ultimo atto la dama passa una volta alla scheda grafica (invisibile), così il primo fotogramma dell'atto non si ferma
    if (ts >= 86.6 && ts < 87 && !st.caldo) { st.caldo = true; const D = damaIncisa(); g.globalAlpha = 0.01; g.drawImage(D, 0, 0, 2, 2); g.drawImage(sfuma(D), 0, 0, 2, 2); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
