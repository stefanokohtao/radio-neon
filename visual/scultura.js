// Radio Neon · attrezzi per le figure «scolpite» (16/12/2026): animali, corpi e volti fatti di luce, non di contorni.
// L'idea: ogni figura ha un rilievo (quanto sporge in ogni punto), una luce che la colpisce di lato, e migliaia di
// trattini (il pelo) o di righe sottili (come i ritratti incisi sulle banconote) più o meno accesi secondo quella luce.
// Si calcola una volta sola e si tiene pronto: a ogni fotogramma si ristampa.
// Niente sagome piene con il bordo uguale dappertutto: all'utente sembrano «da bambini».
'use strict';

// da pochi punti a un contorno morbido e chiuso (un punto scritto due volte fa uno spigolo)
function scuCurva(pts, passi = 5) {
  const n = pts.length, out = [], m = i => { const a = pts[(i + n) % n], b = pts[(i + 1) % n]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  for (let i = 0; i < n; i++) {
    const a = m(i - 1), c = pts[i], b = m(i);
    for (let k = 0; k < passi; k++) { const t = k / passi, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); }
  }
  return out;
}
function scuDentro(poly, x, y) {
  let d = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; }
  return d;
}
// il rilievo di una figura: gonfia il contorno (spessore R) e aggiunge i volumi [x, y, rx, ry, quanto, rotazione]
function scuRilievo(poly, R, volumi = [], celle = 120) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const q = Math.max(x1 - x0, y1 - y0) / celle; x0 -= q * 2; y0 -= q * 2;
  const nx = Math.ceil((x1 - x0) / q) + 3, ny = Math.ceil((y1 - y0) / q) + 3;
  let z = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + i * q, y = y0 + j * q;
    if (!scuDentro(poly, x, y)) continue;
    let d2 = 1e9;
    for (let k = 0, p = poly[poly.length - 1]; k < poly.length; p = poly[k++]) {
      const c = poly[k], ex = c[0] - p[0], ey = c[1] - p[1], t = clamp(((x - p[0]) * ex + (y - p[1]) * ey) / (ex * ex + ey * ey + 1e-12), 0, 1), dx = x - p[0] - ex * t, dy = y - p[1] - ey * t;
      d2 = Math.min(d2, dx * dx + dy * dy);
    }
    const u = 1 - Math.min(1, Math.sqrt(d2) / R);
    let h = R * Math.sqrt(1 - u * u);
    for (const [vx, vy, rx, ry, a, rot = 0] of volumi) { const c = Math.cos(rot), s = Math.sin(rot), dx = x - vx, dy = y - vy, e = ((dx * c + dy * s) / rx) ** 2 + ((dy * c - dx * s) / ry) ** 2; if (e < 7) h += a * Math.exp(-e); }
    z[j * nx + i] = h;
  }
  for (let giro = 0; giro < 2; giro++) {   // ammorbidisce
    const b = new Float32Array(nx * ny);
    for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = j * nx + i; b[o] = z[o] * 0.36 + (z[o - 1] + z[o + 1] + z[o - nx] + z[o + nx]) * 0.12 + (z[o - nx - 1] + z[o - nx + 1] + z[o + nx - 1] + z[o + nx + 1]) * 0.04; }
    z = b;
  }
  const leggi = (x, y) => { const u = clamp((x - x0) / q, 0, nx - 1.01), v = clamp((y - y0) / q, 0, ny - 1.01), i = u | 0, j = v | 0, o = j * nx + i; return lerp(lerp(z[o], z[o + 1], u - i), lerp(z[o + nx], z[o + nx + 1], u - i), v - j); };
  return { x0, y0, x1, y1, q, poly, alto: leggi };
}
// quanta luce prende il punto (x,y) da una luce che viene da (lx,ly,lz)
function scuLuce(ril, x, y, [lx, ly, lz]) {
  const e = ril.q * 1.2, gx = (ril.alto(x + e, y) - ril.alto(x - e, y)) / (2 * e), gy = (ril.alto(x, y + e) - ril.alto(x, y - e)) / (2 * e);
  return Math.max(0, (-gx * lx - gy * ly + lz) / (Math.hypot(gx, gy, 1) * Math.hypot(lx, ly, lz)));
}
// il pelo: trattini curvi sparsi nella figura, con il verso preso dalle frecce più vicine [x, y, dx, dy].
// Ogni trattino: [x1, y1, cx, cy, x2, y2, livello 0-5, luce di taglio sì/no]
const SCU_LIVELLI = 6;
function scuPelo(ril, { n, lun, versi, luce: l1, taglio: l2, seme = 7, arruffa = 0.35, forza = 1, lunghi = null }) {
  const r = caso(seme), out = [];
  for (let prove = 0; out.length < n && prove < n * 6; prove++) {
    const x = lerp(ril.x0, ril.x1, r()), y = lerp(ril.y0, ril.y1, r());
    if (!scuDentro(ril.poly, x, y)) continue;
    let dx = 0, dy = 0;
    for (const [vx, vy, ax, ay] of versi) { const p = 1 / (((x - vx) ** 2 + (y - vy) ** 2) ** 1.5 + 1e-4), m = Math.hypot(ax, ay); dx += ax / m * p; dy += ay / m * p; }
    const a = Math.atan2(dy, dx) + (r() - 0.5) * arruffa, l = lun * (0.6 + 0.8 * r()) * (lunghi ? lunghi(x, y) : 1), b = a + (r() - 0.5) * 0.7;
    const k = scuLuce(ril, x, y, l1) ** 1.6 * forza, t = l2 ? scuLuce(ril, x, y, l2) ** 3.4 * forza : 0, taglio = t > k * 1.25, v = (taglio ? t : k) * (0.72 + 0.5 * r());
    out.push([x, y, x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l * 0.5 + Math.cos(b) * l * 0.5, y + Math.sin(a) * l * 0.5 + Math.sin(b) * l * 0.5, clamp(Math.floor(v * SCU_LIVELLI), 0, SCU_LIVELLI - 1), taglio]);
  }
  return out;
}
// il colore di ogni livello: dal buio tinto alla luce quasi bianca
function scuColore(h, liv, sat = 80) { const u = liv / (SCU_LIVELLI - 1); return hsl(h + 14 * (1 - u), lerp(sat * 0.75, sat, u), lerp(13, 84, Math.pow(u, 1.15)), lerp(0.75, 1, u)); }
// disegna i trattini. T sposta i punti (per le figure che si muovono)
function scuStampaPelo(g, peli, h, ht, w, T = null, sat = 80) {
  const gr = Array.from({ length: SCU_LIVELLI * 2 }, () => new Path2D());
  for (const [x1, y1, cx, cy, x2, y2, l, t] of peli) {
    const p = gr[l + (t ? SCU_LIVELLI : 0)];
    if (T) { const a = T(x1, y1), c = T(cx, cy), b = T(x2, y2); p.moveTo(a[0], a[1]); p.quadraticCurveTo(c[0], c[1], b[0], b[1]); } else { p.moveTo(x1, y1); p.quadraticCurveTo(cx, cy, x2, y2); }
  }
  g.lineCap = 'round';
  for (let l = 0; l < SCU_LIVELLI; l++) for (const q of [0, 1]) { g.strokeStyle = scuColore(q ? ht : h, l, sat); g.lineWidth = w * (0.75 + 0.5 * l / SCU_LIVELLI); g.stroke(gr[l + q * SCU_LIVELLI]); }
  g.lineCap = 'butt';
}
// l'orlo: il contorno acceso solo dove la luce lo prende di taglio. luci: [[lx, ly, tinta, forza], …]
function scuOrlo(g, poly, luci, w, T = null) {
  const op = g.globalCompositeOperation, n = poly.length; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  let area = 0; for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const v = area > 0 ? 1 : -1;
  for (const [lx, ly, h, f] of luci) {
    const gr = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], m = Math.hypot(lx, ly);
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue;
      const k = (dy * v * lx - dx * v * ly) / (l * m); if (k < 0.05) continue;
      const p = gr[Math.min(3, Math.floor(k * 4))], A = T ? T(a[0], a[1]) : a, B = T ? T(b[0], b[1]) : b; p.moveTo(A[0], A[1]); p.lineTo(B[0], B[1]);
    }
    gr.forEach((p, i) => { const k = (i + 1) / 4; g.strokeStyle = hsl(h, 95, 60 + 22 * k); g.globalAlpha = Math.min(1, 0.16 * k * f); g.lineWidth = w * 4.5; g.stroke(p); g.globalAlpha = Math.min(1, 0.95 * k * f); g.lineWidth = w * (0.5 + 0.8 * k); g.stroke(p); });
  }
  g.globalAlpha = 1; g.lineCap = 'butt'; g.globalCompositeOperation = op;
}
function scuCammino(poly, T = null) { const p = new Path2D(); poly.forEach(([x, y], i) => { const a = T ? T(x, y) : [x, y]; i ? p.lineTo(a[0], a[1]) : p.moveTo(a[0], a[1]); }); p.closePath(); return p; }
// incisione «da banconota»: righe orizzontali che salgono e scendono seguendo il rilievo, più larghe e accese dove c'è luce.
// luceDi(x, y) → [chiave, taglio] (0-1); alto(x, y) il rilievo; dentro(x, y) vero se si disegna
function scuIncidi(g, { x0, x1, y0, y1, righe, colonne, alza, dentro, alto, luceDi, h, ht, w, sat = 85 }) {
  const N = 8, gr = Array.from({ length: N * 2 }, () => new Path2D()), px = (x1 - x0) / colonne;
  for (let j = 0; j < righe; j++) {
    const y = lerp(y0, y1, (j + 0.5) / righe);
    let prima = null;
    for (let i = 0; i <= colonne; i++) {
      const x = x0 + i * px;
      if (!dentro(x, y)) { prima = null; continue; }
      const q = [x, y - alto(x, y) * alza];
      if (prima) { const [k, t] = luceDi(x - px / 2, y), ta = t > k, v = Math.max(k, t), l = clamp(Math.floor(v * N), 0, N - 1); if (v > 0.05) { const p = gr[l + (ta ? N : 0)]; p.moveTo(prima[0], prima[1]); p.lineTo(q[0], q[1]); } }
      prima = q;
    }
  }
  const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (let l = 0; l < N; l++) for (const q of [0, 1]) { const u = (l + 0.5) / N; g.strokeStyle = hsl((q ? ht : h) + 10 * (1 - u), sat, lerp(34, 86, u), lerp(0.28, 1, u)); g.lineWidth = w * lerp(0.35, 1.5, u); g.stroke(gr[l + q * N]); }
  g.lineCap = 'butt'; g.globalCompositeOperation = op;
}
// stampa una tela pronta; quando va disegnata piccola usa una copia già ridotta (se no i trattini fitti diventano puntini)
function scuStampa(g, tela, x, y, l, a) {
  const m = g.getTransform(), k = Math.abs(l) * Math.hypot(m.a, m.b) / tela.width;
  let t = tela;
  for (let q = k; q < 0.7 && t.width > 60; q *= 2) {
    if (!t._meta) { const c = document.createElement('canvas'); c.width = Math.ceil(t.width / 2); c.height = Math.ceil(t.height / 2); const z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(t, 0, 0, c.width, c.height); t._meta = c; }
    t = t._meta;
  }
  g.drawImage(t, x, y, l, a);
}
// prepara i disegni pesanti un po' prima che servano, uno alla volta, così la scena non ha scatti: [[secondo, funzione], …]
// (ogni funzione tiene da parte il suo disegno: richiamarla non costa niente)
function scuPrepara(ts, lavori) { for (const [t, f] of lavori) if (ts >= t && ts < t + 1) f(); }
// ---------------- il volto ----------------
// rilievo di un volto visto di fronte: origine tra gli occhi, mezza larghezza 1 agli zigomi; occhi a x = ±0.42, naso fino a 0.7,
// bocca a 0.98, mento a 1.45. chiuso: [sinistro, destro] quanto è abbassata la palpebra; eta: 0 giovane, 1 vecchio
function scuVoltoAlto(x, y, { chiuso = [1, 1], eta = 0.5 } = {}) {
  const ax = Math.abs(x), G = (u, v) => Math.exp(-u * u - v * v), larg = y < 0.35 ? 1.0 : 1.0 - 0.36 * Math.pow((y - 0.35) / 1.15, 1.5);
  const e = (x / larg) ** 2 + (y < 0.1 ? ((y - 0.1) / 1.32) ** 2 : ((y - 0.1) / 1.5) ** 2);
  if (e >= 1) return -1;
  let z = 0.95 * Math.pow(1 - e, 0.42);
  const arco = -0.2 - 0.1 * Math.sin(clamp((ax - 0.08) / 0.75, 0, 1) * Math.PI * 0.8) + 0.05 * Math.exp(-((ax / 0.14) ** 2));
  z += 0.15 * Math.exp(-(((y - arco) / 0.095) ** 2)) * liscio((0.86 - ax) / 0.25);                      // l'arcata
  z -= 0.27 * G((ax - 0.4) / 0.25, (y + 0.005) / 0.135) + 0.1 * G((ax - 0.17) / 0.08, (y + 0.02) / 0.12); // le orbite
  const ch = chiuso[x < 0 ? 0 : 1];
  z += (0.15 + 0.02 * ch) * G((ax - 0.42) / 0.165, (y - 0.025) / 0.09);                                  // il bulbo
  z -= 0.035 * ch * Math.exp(-(((y - 0.062 - 0.04 * (1 - ((ax - 0.42) / 0.2) ** 2)) / 0.013) ** 2)) * liscio((0.21 - Math.abs(ax - 0.42)) / 0.05);   // la fessura delle palpebre
  z -= 0.03 * eta * Math.exp(-(((y - 0.2 + 0.05 * ((ax - 0.42) / 0.2) ** 2) / 0.022) ** 2)) * liscio((0.24 - Math.abs(ax - 0.42)) / 0.08);          // la borsa sotto l'occhio
  const n = clamp((y + 0.2) / 0.82, 0, 1), dorso = (0.13 + 0.25 * n) * liscio((y + 0.3) / 0.18) * liscio((0.75 - y) / 0.13);
  z += dorso * Math.exp(-((ax / (0.085 + 0.055 * n)) ** 2)) + 0.05 * G(ax / 0.1, (y - 0.12) / 0.1);       // il naso, con la gobba
  z += 0.1 * G(ax / 0.12, (y - 0.61) / 0.085) + 0.17 * G((ax - 0.165) / 0.07, (y - 0.63) / 0.08);          // punta e pinne
  z -= 0.14 * G((ax - 0.09) / 0.055, (y - 0.735) / 0.03);                                                 // le narici
  z += 0.13 * G((ax - 0.62) / 0.2, (y - 0.3) / 0.13) - (0.07 + 0.12 * eta) * G((ax - 0.56) / 0.17, (y - 0.74) / 0.22);   // zigomi e guance scavate
  const sx = 0.22 + 0.22 * liscio((y - 0.62) / 0.45); z -= (0.03 + 0.04 * eta) * Math.exp(-(((ax - sx) / 0.035) ** 2)) * liscio((y - 0.6) / 0.08) * liscio((1.12 - y) / 0.12);   // le pieghe ai lati della bocca
  z -= 0.03 * G(ax / 0.035, (y - 0.82) / 0.07);                                                           // il solco sotto il naso
  z += 0.085 * G(ax / 0.25, (y - 0.93) / 0.045) + 0.085 * G(ax / 0.2, (y - 1.055) / 0.05) - 0.08 * G(ax / 0.3, (y - 0.985) / 0.017) - 0.05 * G(ax / 0.2, (y - 1.15) / 0.045);   // la bocca
  z += 0.15 * G(ax / 0.22, (y - 1.31) / 0.12) - 0.09 * G((ax - 0.86) / 0.13, (y + 0.2) / 0.28);            // mento e tempie
  for (let i = 0; i < 4; i++) z -= 0.016 * eta * Math.exp(-(((y + 0.46 + i * 0.12 + 0.03 * Math.cos(ax * 5)) / 0.018) ** 2)) * liscio((0.62 - ax) / 0.3);   // le rughe della fronte
  z -= 0.03 * eta * G((ax - 0.065) / 0.016, (y + 0.22) / 0.09);                                           // tra le sopracciglia
  return z;
}
// il volto inciso, pronto su una tela: 'px' punti per unità. Ritorna { tela, ox, oy, px }: l'origine del volto sulla tela
function scuVolto(px, { righe = 120, h = 175, ht = 275, luce: l1 = [-0.62, -0.62, 0.42], taglio: l2 = [0.95, -0.1, 0.12], chiuso, eta, spessore = 1, fondo = null } = {}) {
  const c = document.createElement('canvas'), ox = 1.12 * px, oy = 1.4 * px; c.width = Math.ceil(2.24 * px); c.height = Math.ceil(3.1 * px);
  const g = c.getContext('2d'), opz = { chiuso, eta }, Zf = (x, y) => scuVoltoAlto(x, y, opz), e = 0.011, m1 = Math.hypot(...l1), m2 = Math.hypot(...l2);
  const luceDi = (x, y) => {
    const z = Zf(x, y), a = Zf(x + e, y), b = Zf(x - e, y), d = Zf(x, y + e), f = Zf(x, y - e); if (a < 0 || b < 0 || d < 0 || f < 0 || z < 0) return [0, 0.4];
    const gx = (a - b) / (2 * e), gy = (d - f) / (2 * e), m = Math.hypot(gx, gy, 1);
    return [Math.pow(Math.max(0, (-gx * l1[0] - gy * l1[1] + l1[2]) / (m * m1)), 1.5), 0.9 * Math.pow(Math.max(0, (-gx * l2[0] - gy * l2[1] + l2[2]) / (m * m2)), 2.2)];
  };
  g.translate(ox, oy); g.scale(px, px);
  if (fondo) { const p = new Path2D(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; let q = 1.7; while (q > 0.1 && Zf(Math.cos(a) * q, Math.sin(a) * q) < 0) q -= 0.01; i ? p.lineTo(Math.cos(a) * q, Math.sin(a) * q) : p.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.fillStyle = fondo; g.fill(p); }
  scuIncidi(g, { x0: -1.02, x1: 1.02, y0: -1.22, y1: 1.6, righe, colonne: 190, alza: 0.1, dentro: (x, y) => Zf(x, y) >= 0, alto: Zf, luceDi, h, ht, w: 1.9 / righe * spessore });
  return { tela: c, ox, oy, px };
}
// ---------------- il corvo in volo ----------------
// i corvi di fianco, verso +x, penna per penna. Un'ala: [attacco x, y, punta x, y, larghezza] (y si schiaccia con il battito)
const SCU_PENNE = (() => {
  const p = [[], [], []];
  for (let i = 0; i < 9; i++) { const t = i / 8; p[0].push([lerp(0.06, -0.02, t), lerp(-0.5, -0.44, t), lerp(0.0, -0.5, Math.pow(t, 0.9)), lerp(-1.06, -0.66, Math.pow(t, 1.5)) - 0.05 * Math.sin(t * Math.PI), 0.042]); }   // le remiganti in punta, aperte a dita
  for (let i = 0; i < 9; i++) { const t = i / 8; p[0].push([lerp(0.0, -0.1, t), lerp(-0.42, -0.06, t), lerp(-0.47, -0.44, t) + 0.02 * Math.sin(t * 9), lerp(-0.58, -0.06, t), 0.045]); }
  for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const t = i / 9, k = 1 - r * 0.42; const x = lerp(0.09, 0.04, t), y = lerp(-0.52, -0.04, t), a = lerp(-2.0, -2.95, t); p[r + 1].push([x, y, x + Math.cos(a) * 0.32 * k, y + Math.sin(a) * 0.32 * k, 0.034]); }
  return p;
})();
function scuCorvoPenne(g, penne, M, h, l, w, al) {
  const fo = new Path2D(), ca = new Path2D();
  for (const [x1, y1, x2, y2, q] of penne) {
    const a = M(x1, y1), b = M(x2, y2), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * q, ny = dx / d * q, P = (t, k) => [a[0] + dx * t + nx * k, a[1] + dy * t + ny * k];
    fo.moveTo(a[0], a[1]); fo.bezierCurveTo(...P(0.35, 1), ...P(0.85, 1), b[0], b[1]); fo.bezierCurveTo(...P(0.85, -0.7), ...P(0.35, -0.9), a[0], a[1]); fo.closePath(); ca.moveTo(a[0], a[1]); ca.lineTo(...P(0.94, 0.05));
  }
  g.globalAlpha = al; g.fillStyle = hsl(h + 15, 55, 7); g.fill(fo); g.strokeStyle = hsl(h, 75, l); g.lineWidth = w; g.stroke(fo); g.globalAlpha = al * 0.6; g.strokeStyle = hsl(h + 20, 80, l + 14); g.lineWidth = w * 0.7; g.stroke(ca); g.globalAlpha = 1;
}
// c: dove sta l'ala (1 su, 0 di taglio, -1 giù); al: presenza; w: spessore minimo delle righe
function scuCorvo(g, c, h, w, al, s) {
  const q = Math.max(0.009, w * 0.55), ala = (ox, oy, k, spinta) => (x, y) => [ox + x * k - spinta * Math.abs(y) * (1 - Math.abs(c)) * 0.5, oy + y * (c * k) - 0.03];
  const lont = ala(0.09, -0.03, 0.88, 0.5), vic = ala(0.03, 0, 1, 0.5), b = s.bassi * 10;
  SCU_PENNE.forEach((p, i) => scuCorvoPenne(g, p, lont, h + 10, 30 + i * 4, q * 0.8, al * 0.8));
  scuCorvoPenne(g, [-2, -1, 0, 1, 2].map(i => [-0.2, i * 0.012, -0.7 + Math.abs(i) * 0.05, i * 0.04 - 0.02, 0.035]), (x, y) => [x, y], h, 42, q, al);   // la coda a cuneo
  // il corpo e la testa, coperti di piumette; la gola arruffata; il becco grosso
  const co = new Path2D(), pi = new Path2D(), be = new Path2D(), bl = new Path2D();
  co.moveTo(-0.3, -0.03); co.bezierCurveTo(-0.16, -0.12, 0.08, -0.14, 0.22, -0.13); co.bezierCurveTo(0.28, -0.19, 0.4, -0.19, 0.45, -0.11); co.quadraticCurveTo(0.46, -0.06, 0.42, -0.03); co.bezierCurveTo(0.36, 0.05, 0.28, 0.09, 0.16, 0.1); co.bezierCurveTo(0, 0.12, -0.18, 0.08, -0.3, 0.03); co.closePath();
  for (let r = 0; r < 5; r++) for (let i = 0; i < 15; i++) { const x = -0.22 + i * 0.043 + (r % 2) * 0.02, y = -0.095 + r * 0.04; if ((x - 0.08) ** 2 / 0.1 + (y + 0.005) ** 2 / 0.0115 > 1) continue; pi.moveTo(x + 0.018, y - 0.014); pi.quadraticCurveTo(x - 0.024, y, x + 0.018, y + 0.014); }
  for (let i = 0; i < 9; i++) { pi.moveTo(0.41 - i * 0.02, -0.01 + i * 0.006); pi.lineTo(0.37 - i * 0.024, 0.055 + i * 0.006); pi.moveTo(0.4 - i * 0.018, -0.15 + 0.012 * Math.abs(i - 3)); pi.lineTo(0.36 - i * 0.018, -0.135 + 0.012 * Math.abs(i - 3)); }
  be.moveTo(0.435, -0.125); be.bezierCurveTo(0.52, -0.145, 0.62, -0.11, 0.66, -0.045); be.quadraticCurveTo(0.6, -0.055, 0.56, -0.05); be.quadraticCurveTo(0.5, -0.02, 0.43, -0.035); be.closePath(); bl.moveTo(0.44, -0.075); bl.quadraticCurveTo(0.55, -0.085, 0.63, -0.06); bl.moveTo(0.46, -0.118); bl.quadraticCurveTo(0.55, -0.125, 0.61, -0.09);
  g.globalAlpha = al; g.fillStyle = hsl(h + 15, 55, 7); g.fill(co); g.fill(be); g.strokeStyle = hsl(h, 80, 58 + b); g.lineWidth = q; g.stroke(co); g.strokeStyle = hsl(h + 10, 75, 52 + b); g.lineWidth = q * 0.8; g.stroke(pi); g.strokeStyle = hsl(h, 40, 74); g.stroke(be); g.stroke(bl); g.globalAlpha = 1;
  SCU_PENNE.forEach((p, i) => scuCorvoPenne(g, p, vic, h, 46 + i * 9 + b, q, al));
  g.globalCompositeOperation = 'lighter'; luce(g, 0.385, -0.105, 0.03 * (1 + s.colpo), 45, al); g.globalCompositeOperation = 'source-over';
}
