// Radio Neon · visual dei druidi: Cerchio di pietre, Quercia sacra, Awen del bardo, Dio cervo (13/12/2026)
// Ogni scena racconta una storia in atti (vedi «STORIE» in motore.js). Tutto sta dentro una funzione che parte da sola,
// così i nomi di questo file non si scontrano con quelli degli altri file dei visual.
'use strict';
(() => {

// ---------------- attrezzi comuni dei druidi ----------------
// valore che passa morbido da una «chiave» all'altra: k = [[secondo, valore], ...]
function chiave(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], liscio((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
}
// colore a metà tra due [tinta, saturazione, luce]
const misto = (a, b, k, al = 1) => hsl(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), al);
// tre momenti di luce (notte, alba, giorno) mescolati: ritorna [tinta, saturazione, luce]
const trio = (k1, k2, a, b, c) => [0, 1, 2].map(j => lerp(lerp(a[j], b[j], k1), c[j], k2));
// bagliore schiacciato (nebbia, luce per terra): da usare con 'lighter'
function alone(g, x, y, rx, ry, h, a) {
  if (a <= 0.003 || rx <= 0.5 || ry <= 0.5) return;
  g.globalAlpha = Math.min(1, a); g.drawImage(bagliore(h), x - rx, y - ry, 2 * rx, 2 * ry); g.globalAlpha = 1;
}
// neon più leggero (due passate invece di quattro), per i disegni con tante linee
function neonLeggero(g, p, col, w, forza = 1) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.3 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// Storie allungate a 7 atti (16/12/2026): ogni scena tiene due orologi. «tn» è il secondo della storia di oggi;
// «ts» è il secondo della storia di prima (5 atti, 60 s), su cui sono scritti tutti i momenti degli atti vecchi:
// negli atti nuovi sta fermo. orologio(tn, tappe) lo calcola: tappe = [[secondo di oggi, secondo di prima], ...].
// Quindi: i momenti del racconto vecchio si scrivono con ts e fra(ts, a, b); ciò che si muove sempre (vento, giri,
// luccichii) usa tn; gli atti nuovi usano peso(s, i), daAtto(s, i), avanti(s, i) con il numero dell'atto di oggi.
function orologio(t, k) {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (t - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
}
// da 0 a 1, morbido, mentre t passa da a a b
const fra = (t, a, b) => liscio((t - a) / (b - a));
function quad(p, a, b, c, d) { p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); p.lineTo(c[0], c[1]); p.lineTo(d[0], d[1]); p.closePath(); }
function linea(p, pts) { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); }

// Ogham: le 20 lettere come [lato, tacche]: 1 a destra del fusto, -1 a sinistra, 0 di traverso, 2 tacche corte (vocali)
const OGHAM = [];
for (const lato of [1, -1, 0, 2]) for (let n = 1; n <= 5; n++) OGHAM.push([lato, n]);
const lungOgham = (l, k) => (OGHAM[l % 20][1] + 1) * k * 0.3;
function letteraOgham(p, x, y, ux, uy, k, l) {
  const [lato, n] = OGHAM[l % 20], nx = -uy, ny = ux, q = k * 0.3;
  for (let i = 1; i <= n; i++) {
    const cx = x + ux * q * i, cy = y + uy * q * i;
    if (lato === 1) { p.moveTo(cx, cy); p.lineTo(cx + nx * k, cy + ny * k); }
    else if (lato === -1) { p.moveTo(cx, cy); p.lineTo(cx - nx * k, cy - ny * k); }
    else if (lato === 0) { p.moveTo(cx - nx * k * 0.75 - ux * q * 0.6, cy - ny * k * 0.75 - uy * q * 0.6); p.lineTo(cx + nx * k * 0.75 + ux * q * 0.6, cy + ny * k * 0.75 + uy * q * 0.6); }
    else { p.moveTo(cx - nx * k * 0.3, cy - ny * k * 0.3); p.lineTo(cx + nx * k * 0.3, cy + ny * k * 0.3); }
  }
}
// una riga di ogham lungo un fusto: da (x,y) per «lun» pixel verso (ux,uy); «quanto» 0-1 è la parte già incisa.
// Ritorna la punta dove si sta incidendo (per le scintille).
function scrittaOgham(p, x, y, ux, uy, lun, k, seme, quanto = 1) {
  const fine = lun * clamp(quanto, 0, 1);
  if (fine <= k * 0.5) return null;
  p.moveTo(x, y); p.lineTo(x + ux * fine, y + uy * fine);
  let d = k * 0.5;
  for (let i = 0; i < 60; i++) {
    const l = Math.floor(hash(seme * 31 + i * 7) * 20), lu = lungOgham(l, k);
    if (d + lu > fine) break;
    letteraOgham(p, x + ux * d, y + uy * d, ux, uy, k, l);
    d += lu + k * 0.45;
  }
  return [x + ux * fine, y + uy * fine];
}
// triskele: tre spirali che nascono dal centro e si avvolgono; «quanto» 0-1 le fa crescere
function triskele(p, x, y, r, rot, quanto = 1) {
  const n = 64, giri = 1.6, m = Math.max(2, Math.ceil(n * clamp(quanto, 0, 1)));
  for (let j = 0; j < 3; j++) {
    const a = rot + j * TAU / 3, sx = x + Math.cos(a) * r * 0.5, sy = y + Math.sin(a) * r * 0.5;
    for (const f of [1, 0.74]) for (let i = 0; i <= m; i++) {
      const u = i / n, an = a + Math.PI + u * giri * TAU, rr = r * 0.5 * f * (1 - u * 0.92);
      const px = sx + Math.cos(an) * rr, py = sy + Math.sin(an) * rr;
      i ? p.lineTo(px, py) : p.moveTo(px, py);
    }
  }
}
// druido incappucciato visto di fianco (solo la tunica): piedi in (x,y), alto k pixel, verso 1 = guarda a destra.
// passo fa ondeggiare la tunica. Ritorna una funzione che converte i punti della figura in pixel.
function sagomaDruido(p, x, y, k, verso, passo) {
  const sw = Math.sin(passo) * 0.05, by = Math.abs(Math.sin(passo)) * 0.025;
  const Q = (u, v) => [x + u * k * verso, y + (v - by) * k];
  linea(p, [[0.03, -1], [0.13, -0.9], [0.15, -0.8], [0.12, -0.74], [0.17, -0.66], [0.22, -0.4], [0.27 + sw, 0], [-0.25 + sw * 0.5, 0], [-0.2, -0.45], [-0.15, -0.78], [-0.07, -0.95]].map(([u, v]) => Q(u, v)));
  p.closePath();
  return Q;
}
// con la torcia: alza (0-1) la solleva. Ritorna la punta della torcia.
function figuraDruido(p, x, y, k, verso, passo, alza) {
  const Q = sagomaDruido(p, x, y, k, verso, passo);
  const sp = Q(0.06, -0.7), m = Q(0.25, -0.78 - 0.12 * alza), t0 = Q(0.21, -0.6 - 0.12 * alza), t1 = Q(0.31, -1.08 - 0.2 * alza);
  p.moveTo(sp[0], sp[1]); p.lineTo(m[0], m[1]);
  p.moveTo(t0[0], t0[1]); p.lineTo(t1[0], t1[1]);
  return t1;
}
// fiammelle di un fuoco: base in (x,y), alte h pixel, larghe w; tinta h0; con 'lighter'
function fiamme(g, x, y, w, h, t, n, seme, h0, a) {
  const p = new Path2D(), q = new Path2D();
  for (let j = 0; j < n; j++) {
    const u = n > 1 ? j / (n - 1) - 0.5 : 0, bx = x + u * w, alta = h * (0.45 + 0.55 * rumore(t * 2.6 + j * 3.1, seme + j)) * (1 - Math.abs(u) * 0.9);
    const bw = w / n * 0.9, cima = bx + Math.sin(t * 5.3 + j * 1.7) * bw * 0.9;
    p.moveTo(bx - bw, y); p.quadraticCurveTo(bx - bw * 0.9, y - alta * 0.55, cima, y - alta); p.quadraticCurveTo(bx + bw * 0.9, y - alta * 0.55, bx + bw, y); p.closePath();
    q.moveTo(bx - bw * 0.5, y); q.quadraticCurveTo(bx - bw * 0.45, y - alta * 0.35, cima * 0.4 + bx * 0.6, y - alta * 0.62); q.quadraticCurveTo(bx + bw * 0.45, y - alta * 0.35, bx + bw * 0.5, y); q.closePath();
  }
  g.fillStyle = hsl(h0, 100, 50, 0.5 * a); g.fill(p);
  g.fillStyle = hsl(h0 + 25, 100, 68, 0.65 * a); g.fill(q);
}

// ---------- Cerchio di pietre: la notte del solstizio, dalle stelle all'alba ----------
// Il mondo: terra piana (Y verso l'alto), il cerchio ha centro in (0,0) e raggio 1;
// la camera guarda verso +Z dal punto (camX, camH, -d).
const SENTIERO = (() => {   // il sentiero della processione, dalle colline fino all'ingresso del cerchio
  const c = [[-13, 36], [-7, 24], [-10, 15], [-5.5, 9], [-3, 6.5], [-4.4, 3.8], [-2.3, 1.9], [-2.0, -0.4], [-1.3, -1.5], [-0.4, -1.6], [0, -1.25]];
  const pts = [];
  for (let i = 0; i < c.length - 1; i++) {
    const p0 = c[Math.max(0, i - 1)], p1 = c[i], p2 = c[i + 1], p3 = c[Math.min(c.length - 1, i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16, t2 = t * t, t3 = t2 * t;
      const f = (a, b, e, d) => 0.5 * (2 * b + (-a + e) * t + (2 * a - 5 * b + 4 * e - d) * t2 + (-a + 3 * b - 3 * e + d) * t3);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  pts.push(c[c.length - 1]);
  const lun = [0];
  for (let i = 1; i < pts.length; i++) lun.push(lun[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = lun[lun.length - 1], inizio = lun[3 * 16] - 2;
  return { pts, lun, tot, inizio, v: (tot - inizio) / 12.3 };   // v: il primo druido arriva all'ingresso a 24,3 s
})();
function lungoSentiero(d) {
  const { pts, lun } = SENTIERO;
  d = clamp(d, 0, SENTIERO.tot);
  let i = 1; while (i < lun.length - 1 && lun[i] < d) i++;
  const k = (d - lun[i - 1]) / Math.max(1e-6, lun[i] - lun[i - 1]);
  return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)];
}
// i blocchi di pietra: 4 angoli di base [X,Z], centro, base y0, cima (un'altezza per angolo)
const PIETRE = (() => {
  const b = [];
  const blocco = (X, Z, tx, tz, w, th, y0, alte, tipo, i) => {
    const rx = tz, rz = -tx, c = [];
    for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) c.push([X + tx * w / 2 * a + rx * th / 2 * e, Z + tz * w / 2 * a + rz * th / 2 * e]);
    b.push({ c, C: [X, Z], y0, y1: alte, tipo, i, og: 99 });
  };
  const N = 16, H = 0.52;
  for (let i = 1; i < N; i++) {   // l'anello esterno, con l'ingresso verso di noi
    const a = i * TAU / N;
    blocco(Math.sin(a), -Math.cos(a), Math.cos(a), Math.sin(a), 0.17, 0.11, 0, [0, 1, 2, 3].map(k => H * (0.93 + 0.07 * hash(i * 4 + k))), 'ritto', i);
    if (i < N - 1) {
      const a2 = (i + 0.5) * TAU / N, rr = Math.cos(Math.PI / N);
      blocco(Math.sin(a2) * rr, -Math.cos(a2) * rr, Math.cos(a2), Math.sin(a2), 2 * Math.sin(Math.PI / N) + 0.1, 0.11, H * 0.93, [H + 0.07, H + 0.07, H + 0.07, H + 0.07], 'trave', 40 + i);
    }
  }
  // i triliti a ferro di cavallo: quello grande in fondo guarda l'alba
  [[Math.PI, 0.6, 0.8], [Math.PI - 1.05, 0.64, 0.66], [Math.PI + 1.05, 0.64, 0.66]].forEach(([a, R, h], j) => {
    const X = Math.sin(a) * R, Z = -Math.cos(a) * R, tx = Math.cos(a), tz = Math.sin(a);
    for (const e of [-1, 1]) blocco(X + tx * 0.2 * e, Z + tz * 0.2 * e, tx, tz, 0.18, 0.14, 0, [0, 1, 2, 3].map(k => h * (0.96 + 0.04 * hash(j * 8 + k + e * 3))), 'ritto', 20 + j * 2 + (e > 0 ? 1 : 0));
    blocco(X, Z, tx, tz, 0.62, 0.15, h * 0.97, [h + 0.11, h + 0.11, h + 0.11, h + 0.11], 'trave', 30 + j);
  });
  // l'ogham si accende pietra dopo pietra, da quelle in fondo
  b.filter(x => x.tipo === 'ritto').sort((x, y) => y.C[1] - x.C[1]).forEach((x, r) => { x.og = 26.5 + r * 0.42; });
  return b;
})();
const DRUIDI = 8;
// i due orologi (vedi «orologio»): atti di oggi I 0-13, II 13-26, III 26-40, IV 40-55 (nuovo), V 55-68, VI 68-81, VII 81-96 (nuovo)
const ORE_CERCHIO = [[0, 0], [13, 12], [26, 24], [40, 37], [55, 37], [68, 49], [81, 60], [96, 60]];
// atto IV: le costellazioni degli antenati. [posto nel cielo (frazioni di L e A), grandezza, tinta, tratti in un riquadro da -1 a 1]
const ANTENATI = [
  [0.17, 0.33, 0.17, 45, [   // il cervo
    [[0.8, -0.5], [0.5, -0.6], [0.3, -0.25], [-0.1, -0.2], [-0.6, -0.15], [-0.72, 0.1], [-0.1, 0.16], [0.45, 0.1], [0.56, -0.3], [0.8, -0.5]],
    [[0.5, -0.6], [0.42, -0.92], [0.55, -1.2]], [[0.42, -0.92], [0.2, -1.08]], [[0.5, -0.6], [0.7, -0.88], [0.92, -1.1]], [[0.7, -0.88], [0.92, -0.8]],
    [[0.45, 0.1], [0.5, 0.5], [0.42, 0.9]], [[0.25, 0.12], [0.17, 0.55], [0.25, 0.9]], [[-0.5, 0.13], [-0.44, 0.55], [-0.52, 0.9]], [[-0.72, 0.1], [-0.82, 0.5], [-0.72, 0.9]],
    [[-0.6, -0.15], [-0.78, -0.22]]]],
  [0.5, 0.17, 0.15, 265, [   // il corvo ad ali aperte
    [[0.15, -0.62], [0, -0.46], [0, -0.1], [0, 0.34], [-0.18, 0.62], [0.18, 0.62], [0, 0.34]],
    [[0, -0.2], [-0.45, -0.44], [-0.95, -0.32], [-1.16, 0.04], [-0.8, 0.12], [-0.5, 0.08], [0, 0.1]], [[-0.95, -0.32], [-0.8, 0.12]], [[-0.45, -0.44], [-0.5, 0.08]],
    [[0, -0.2], [0.45, -0.44], [0.95, -0.32], [1.16, 0.04], [0.8, 0.12], [0.5, 0.08], [0, 0.1]], [[0.95, -0.32], [0.8, 0.12]], [[0.45, -0.44], [0.5, 0.08]]]],
  [0.83, 0.33, 0.15, 12, [   // il cinghiale dalla schiena irta
    [[-1.0, 0.2], [-0.95, 0.08], [-0.62, -0.18], [-0.5, -0.5], [-0.4, -0.3], [-0.15, -0.55], [0.3, -0.4], [0.72, -0.2], [0.8, 0.1], [0.55, 0.3], [0, 0.38], [-0.45, 0.4], [-0.7, 0.38], [-0.92, 0.3], [-1.0, 0.2]],
    [[-0.86, 0.26], [-0.78, 0.16], [-0.8, 0.03]], [[-0.68, 0.02], [-0.67, 0.03]],
    [[-0.35, -0.42], [-0.4, -0.63]], [[-0.15, -0.55], [-0.17, -0.79]], [[0.05, -0.5], [0.07, -0.73]], [[0.25, -0.42], [0.3, -0.61]], [[0.45, -0.34], [0.52, -0.5]], [[0.72, -0.2], [0.9, -0.32], [0.95, -0.18]],
    [[-0.4, 0.4], [-0.44, 0.62], [-0.4, 0.86]], [[-0.18, 0.38], [-0.14, 0.62], [-0.18, 0.86]], [[0.5, 0.31], [0.42, 0.6], [0.5, 0.86]], [[0.72, 0.2], [0.8, 0.55], [0.74, 0.86]]]],
].map(q => q.concat(q[4].reduce((a, tr) => a + tr.reduce((x, p, i) => x + (i ? Math.hypot(p[0] - tr[i - 1][0], p[1] - tr[i - 1][1]) : 0), 0), 0)));
// atto VII: i luoghi sacri lontani [X, Z, quante pietre] e le vie che li legano tra loro
const LUOGHI = [[-6, 5.5, 4], [6.5, 6.5, 3], [-2.5, 10.5, 5], [3.5, 13, 4], [-11, 13.5, 3], [11.5, 15.5, 5], [0.3, 21, 3], [-16, 23, 4], [15, 25, 3], [-5, 30, 4], [6, 34, 3]];
const LEGAMI = [[0, 2], [1, 3], [2, 3], [0, 4], [1, 5], [2, 6], [3, 6], [4, 7], [5, 8], [4, 2], [5, 3], [6, 9], [6, 10], [7, 9], [8, 10]];
// posto attorno al fuoco: metà vanno a sinistra, metà a destra
const postoDruido = i => (i % 2 ? -1 : 1) * (2.4 - Math.floor(i / 2) * 0.58);
function doveDruido(i, ts) {   // [X, Z, in cammino?] oppure null se non è ancora partito
  const S = SENTIERO, dd = S.inizio + (ts - 12 - i * 0.85) * S.v;
  if (dd < S.inizio) return null;
  if (dd <= S.tot) { const [X, Z] = lungoSentiero(dd); return [X, Z, dd]; }
  const e = (dd - S.tot);
  if (e < 0.75) return [0, -1.25 + e, dd];
  const pos = postoDruido(i), a = Math.sign(pos) * Math.min(Math.abs(pos), (e - 0.75) / 0.5);
  return [0.5 * Math.sin(a), -0.5 * Math.cos(a), Math.abs(a) < Math.abs(pos) ? dd : -1];
}

scena({
  id: 'cerchio', nome: 'Cerchio di pietre', tema: 'Druidi',
  storia: [['Notte sul cerchio', 13], ['Processione delle torce', 13], ['Il fuoco e il canto', 14], ['Il cielo degli antenati', 15], ["L'alba del solstizio", 13], ['Il sole del triskele', 13], ['Le vie di luce', 15]],
  foto: 65,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = orologio(tn, ORE_CERCHIO), w = Math.max(1, U * 0.0022);
    if (!st.stelle) {
      const r = caso(1601);
      st.stelle = Array.from({ length: 230 }, () => ({ r: 0.03 + Math.pow(r(), 0.8) * 1.05, a: r() * TAU, k: r(), h: [210, 50, 190, 280][Math.floor(r() * 4)] }));
      // la Via Lattea: una fascia di polvere di stelle (in coordinate del cielo, gira con lui)
      st.via = Array.from({ length: 260 }, () => { const u = r(), sp = (r() + r() + r() - 1.5) * 0.09; return [lerp(0.25, 1.1, u), 0.6 + u * 1.9 + sp / lerp(0.25, 1.1, u), r()]; });
      st.cadenti = [];
      st.nebbia = Array.from({ length: 9 }, () => [r() * 6 - 3, r() * 6 - 2, r()]);
      st.scintille = []; st.canto = [];
    }
    // la camera: da lontano e in alto, poi giù fino a terra per l'alba, poi si rialza piano
    // gli atti nuovi: IV il cielo degli antenati (la camera guarda in su), VII le vie di luce (la camera sale e si allontana)
    const ant = peso(s, 3, 4), antK = peso(s, 3, 2.5), antA = avanti(s, 3), vie = daAtto(s, 6, 3), vieA = avanti(s, 6), sal = liscio(vieA * 1.5);
    const d = chiave(ts, [[0, 7.2], [12, 4.8], [24, 4.0], [37, 3.5], [45, 2.75], [60, 3.1]]) + 0.8 * ant + 3.9 * sal;
    const camH = chiave(ts, [[0, 2.3], [12, 1.25], [24, 1.0], [37, 0.85], [45, 0.3], [60, 0.6]]) - 0.25 * ant + 1.4 * sal;
    const hy = A * (chiave(ts, [[0, 0.34], [12, 0.4], [24, 0.45], [37, 0.5], [45, 0.6], [60, 0.66]]) + 0.16 * ant - 0.16 * sal);
    const camX = 0.35 * Math.sin(tn * 0.13) * (1 - fra(ts, 33, 41)), F = Math.min(A * 1.3, L * 0.95), cx = L / 2;
    const P = (X, Y, Z) => { const z = Z + d; if (z < 0.12) return null; const k = F / z; return [cx + (X - camX) * k, hy - (Y - camH) * k, k]; };
    const cam = [camX, camH, -d];
    // la luce: notte → fuoco → alba → giorno d'oro
    const fuoco = fra(ts, 25, 27.5) * (1 - 0.7 * fra(ts, 41, 50)), alba = fra(ts, 37, 47), giorno = fra(ts, 49, 57);
    const tremo = 0.85 + 0.15 * rumore(s.t * 6, 3) + s.colpo * 0.15;

    // cielo
    const NOTTE = [[232, 60, 4], [245, 50, 9], [258, 45, 16]], ALBA = [[225, 50, 20], [325, 50, 38], [388, 100, 60]], GIORNO = [[210, 60, 34], [395, 80, 62], [408, 100, 76]];
    const tinta = i => { const m = [0, 1, 2].map(j => lerp(lerp(NOTTE[i][j], ALBA[i][j], alba), GIORNO[i][j], giorno)); return hsl(m[0], m[1], m[2]); };
    const cielo = g.createLinearGradient(0, 0, 0, hy);
    cielo.addColorStop(0, tinta(0)); cielo.addColorStop(0.6, tinta(1)); cielo.addColorStop(1, tinta(2));
    g.fillStyle = cielo; g.fillRect(0, 0, L, hy + 2);
    // le stelle girano attorno alla polare e lasciano la scia
    // (19/12/2026) dopo l'alba le stelle erano ancora disegnate al 3% (~500 luci e tre scie a ogni fotogramma, invisibili sul cielo del giorno):
    // ora sfumano a zero entro la fine dell'atto V e negli atti VI e VII non si disegnano più
    const stelleA = (1 - alba * 0.97) * (1 - fra(ts, 45, 47.5)), cieloT = tn - 0.75 * clamp(tn - s.inizi[3], 0, s.durate[3]);
    if (stelleA > 0.01) {
      const px = L * 0.3, py = hy * 0.3, D = Math.hypot(L, A), rot = -cieloT * 0.045, tl = (0.03 + 0.42 * fra(ts, 1, 22)) * (1 - 0.65 * ant);
      // niente clip() qui (19/12/2026): colline e terra, opache, si dipingono dopo e coprono già tutto ciò che scende sotto l'orizzonte
      const scie = [new Path2D(), new Path2D(), new Path2D()];
      g.globalCompositeOperation = 'lighter';
      st.stelle.forEach((q, i) => {
        const r = q.r * D, a = q.a + rot, x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
        if (y - r * tl > hy + 10 || x < -r * tl || x > L + r * tl) return;
        scie[i % 3].moveTo(x, y); scie[i % 3].arc(px, py, r, a, a + tl);
        if (y > hy + U * 0.02) return;   // la stella è già sotto le colline: si vede solo la scia
        luce(g, x, y, U * (0.003 + q.k * 0.005) * (1 + s.alti * 1.5 * q.k), q.h, stelleA * (0.4 + 0.6 * Math.abs(Math.sin(tn * (0.7 + q.k) + q.a * 9))));
      });
      luce(g, px, py, U * 0.03 * (1 + s.colpo * 0.3), 200, stelleA);
      st.via.forEach(([rr, aa, k], i) => {
        const r = rr * D, a = aa + rot, x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
        if (y > hy || x < 0 || x > L || y < 0) return;
        if (i % 13 === 0) alone(g, x, y, U * 0.13, U * 0.13, 250 + k * 60, 0.08 * stelleA);
        luce(g, x, y, U * 0.004 * (0.5 + k), 200 + k * 60, stelleA * (0.35 + 0.4 * k));
      });
      // stelle cadenti, a volte, sui battiti
      if (s.battito && (ts < 36 || antK > 0.5) && Math.random() < 0.35) st.cadenti.push({ x: Math.random() * L, y: Math.random() * hy * 0.6, a: 0.5 + Math.random() * 0.6, t: 0 });
      st.cadenti = st.cadenti.filter(c => (c.t += s.dt) < 0.9);
      if (st.cadenti.length) {
        const p = new Path2D();
        for (const c of st.cadenti) { const v = U * 1.4, x = c.x + Math.cos(c.a) * v * c.t, y = c.y + Math.sin(c.a) * v * c.t; p.moveTo(x, y); p.lineTo(x - Math.cos(c.a) * U * 0.12, y - Math.sin(c.a) * U * 0.12); luce(g, x, y, U * 0.012, 200, 1 - c.t); }
        neon(g, p, hsl(200, 90, 80), w * 0.7, stelleA, false);
      }
      // atto IV: le stelle si legano tra loro e disegnano gli animali degli antenati (cervo, corvo, cinghiale)
      if (antK > 0.01) {
        const dr = rot + (s.inizi[3] + s.durate[3] * 0.55 * 0.25) * 0.045, c = Math.cos(dr), sn = Math.sin(dr);
        ANTENATI.forEach(([fx, fy, sz, h, tratti, lun], f) => {
          const cres = fra(antA, 0.05 + f * 0.19, 0.38 + f * 0.19), fino = cres * lun;
          if (cres <= 0) return;
          const bx = fx * L - px, by = fy * A - py, k = sz * U, ox = px + bx * c - by * sn, oy = py + bx * sn + by * c;
          const T = (x, y) => [ox + (x * c - y * sn) * k, oy + (x * sn + y * c) * k];
          let fatto = 0, n = 0;
          const stella = q => luce(g, q[0], q[1], U * (0.011 + 0.013 * hash(n * 7.3 + f)) * (1 + s.colpo * 0.5), n++ % 3 ? 205 : h, antK * stelleA);
          const p = new Path2D();
          alone(g, ox, oy, k * 1.5, k * 1.3, h, 0.13 * antK * cres);
          for (const tr of tratti) {
            if (fatto >= fino) break;
            let prima = T(tr[0][0], tr[0][1]);
            stella(prima);
            for (let i = 1; i < tr.length && fatto < fino; i++) {
              const l = Math.hypot(tr[i][0] - tr[i - 1][0], tr[i][1] - tr[i - 1][1]), q = clamp((fino - fatto) / l, 0, 1);
              const b = T(lerp(tr[i - 1][0], tr[i][0], q), lerp(tr[i - 1][1], tr[i][1], q));
              p.moveTo(prima[0], prima[1]); p.lineTo(b[0], b[1]);
              if (q >= 1) stella(b); else luce(g, b[0], b[1], U * 0.02, 50, antK);
              fatto += l; prima = b;
            }
          }
          neon(g, p, hsl(h, 90, 72), w * 0.8, antK * stelleA * (0.5 + 0.35 * s.medi + 0.3 * s.colpo), false);
        });
      }
      [215, 45, 280].forEach((h, j) => neonLeggero(g, scie[j], hsl(h, 90, 70), w * 0.5, stelleA * (0.4 + s.alti * 0.5)));
      g.globalCompositeOperation = 'source-over';
    }
    // la falce di luna che tramonta
    const lunaY = hy - U * 0.4 + U * 0.5 * fra(ts, 0, 42), lunaX = L * 0.8, m = U * 0.045;
    if (lunaY < hy + m) {
      g.globalCompositeOperation = 'lighter'; luce(g, lunaX, lunaY, m * 5, 220, 0.35 * (1 - alba)); g.globalCompositeOperation = 'source-over';
      const p = new Path2D(); p.arc(lunaX, lunaY, m, -1.797, 1.797); p.arc(lunaX - m * 0.45, lunaY, m, 1.344, -1.344, true); p.closePath();
      g.fillStyle = hsl(50, 60, 88, 1 - alba * 0.6); g.fill(p);
    }
    // il sole del solstizio: sorge esattamente nel trilite grande
    const sole = fra(ts, 38.5, 47.5), rs = U * lerp(0.05, 0.07, giorno), tk = fra(ts, 49.5, 54.5);
    const sy = hy + rs * 1.2 - (rs * 1.2 + U * 0.075) * sole - U * 0.25 * fra(ts, 50, 57) + U * 0.115 * sal, sx = cx;
    if (sole > 0) {
      g.globalCompositeOperation = 'lighter';
      luce(g, sx, sy, U * (0.55 + 0.25 * giorno) * (1 + s.bassi * 0.1), 32, 0.7 * sole * (1 - 0.3 * tk));
      luce(g, sx, sy, rs * 2.6, 48, sole * (1 - 0.6 * tk));
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = hsl(48, 100, 88, sole * (1 - tk)); g.beginPath(); g.arc(sx, sy, rs, 0, TAU); g.fill();
    }
    // colline lontane
    const cresta = [];
    for (let i = 0; i <= 48; i++) cresta.push([i / 48 * L, hy - U * (0.01 + 0.05 * Math.pow(rumore(i * 0.18 + 3, 1.5), 1.6) * (0.4 + 0.6 * Math.abs(i / 24 - 1)))]);
    const colle = new Path2D(); linea(colle, cresta); colle.lineTo(L, hy + 2); colle.lineTo(0, hy + 2); colle.closePath();
    const crestaP = new Path2D(); linea(crestaP, cresta);
    g.fillStyle = hsl(...trio(alba, giorno, [240, 35, 7], [290, 30, 15], [380, 35, 30])); g.fill(colle);
    neon(g, crestaP, hsl(lerp(220, 30, alba), 90, 60), w * 0.7, 0.25 + 0.5 * alba, false);
    // la terra
    const terra = g.createLinearGradient(0, hy, 0, A);
    terra.addColorStop(0, hsl(...trio(alba, giorno, [245, 30, 8], [300, 25, 16], [385, 30, 28])));
    terra.addColorStop(1, hsl(...trio(alba, giorno, [240, 30, 3], [270, 25, 6], [370, 25, 12])));
    g.fillStyle = terra; g.fillRect(0, hy, L, A - hy);

    // il sentiero, un nastro chiaro sul prato
    const sl = [], sr = [];
    for (let i = 0; i < SENTIERO.pts.length; i += 2) {
      const [X, Z] = SENTIERO.pts[i], [X2, Z2] = SENTIERO.pts[Math.min(i + 2, SENTIERO.pts.length - 1)];
      const dx = X2 - X, dz = Z2 - Z, n = Math.hypot(dx, dz) || 1, nx = -dz / n * 0.16, nz = dx / n * 0.16;
      const a = P(X + nx, 0, Z + nz), b = P(X - nx, 0, Z - nz);
      if (a && b) { sl.push(a); sr.push(b); }
    }
    const nastro = new Path2D(); linea(nastro, sl.concat(sr.reverse())); nastro.closePath();
    g.fillStyle = hsl(lerp(230, 35, alba), 25, lerp(16, 34, alba), 0.5); g.fill(nastro);

    // luci per terra: il fuoco, le torce, la nebbia
    const fp = P(0, 0, 0);
    g.globalCompositeOperation = 'lighter';
    if (fp && fuoco > 0) alone(g, fp[0], fp[1], fp[2] * 1.7, fp[2] * 1.7 * camH / (d + 0.01) * 1.0, 25, 0.5 * fuoco * tremo);
    const nebbiaA = (1 - fra(ts, 20, 30)) * 0.12 + 0.05 * alba * (1 - giorno);
    for (const [X, Z, k] of st.nebbia) {
      const q = P(X + Math.sin(tn * 0.1 + k * 6) * 0.6, 0.05, Z);
      if (q) alone(g, q[0], q[1], q[2] * (1.2 + k), q[2] * (0.25 + k * 0.1), alba > 0.5 ? 330 : 225, nebbiaA);
    }
    g.globalCompositeOperation = 'source-over';
    // all'alba le pietre allungano l'ombra verso di noi
    const ombraL = 2.4 * alba * (1 - 0.5 * giorno);
    if (ombraL > 0.02) {
      const om = new Path2D();
      for (const b of PIETRE) {
        if (b.tipo !== 'ritto') continue;
        const xs = b.c.map(c => c[0]), i0 = xs.indexOf(Math.min(...xs)), i1 = xs.indexOf(Math.max(...xs));
        const a = b.c[i0], e = b.c[i1];
        const q = [P(a[0], 0, a[1]), P(e[0], 0, e[1]), P(e[0], 0, e[1] - ombraL), P(a[0], 0, a[1] - ombraL)];
        if (q.every(Boolean)) quad(om, ...q);
      }
      g.fillStyle = `rgba(12,2,24,${0.5 * alba})`; g.fill(om);
    }
    // il raggio dell'alba che attraversa il cerchio, per terra
    const raggio = fra(ts, 43, 46.5) * (1 - 0.4 * giorno);
    if (raggio > 0) {
      const a = P(-0.1, 0, 0.6), b = P(0.1, 0, 0.6), c = P(0.42, 0, -d + 0.45), e = P(-0.42, 0, -d + 0.45);
      if (a && b && c && e) {
        const gr = g.createLinearGradient(0, a[1], 0, c[1]);
        gr.addColorStop(0, hsl(45, 100, 75, 0.75 * raggio)); gr.addColorStop(1, hsl(30, 100, 60, 0));
        g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; const p = new Path2D(); quad(p, a, b, c, e); g.fill(p); g.globalCompositeOperation = 'source-over';
      }
    }
    // il canto: cerchi che si allargano per terra attorno al fuoco, a ogni battito
    if (s.battito && fuoco > 0.4 && alba < 0.8) st.canto.push(tn);
    st.canto = st.canto.filter(t0 => tn - t0 < 2.4 && tn >= t0);
    if (st.canto.length) {
      const p = new Path2D();
      for (const t0 of st.canto) {
        const r = 0.25 + (tn - t0) * 0.55;
        for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = P(Math.sin(a) * r, 0.01, -Math.cos(a) * r); if (q) i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
      }
      neon(g, p, hsl(30, 100, 62), w * 1.3, 0.9 * fuoco * (1 - alba), false);
    }
    // nell'ultimo atto il cerchio si accende come una ruota di luce per terra
    if (giorno > 0) {
      const p = new Path2D();
      for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, q = P(Math.sin(a) * 1.18, 0.005, -Math.cos(a) * 1.18); if (q) i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + tn * 0.15, q0 = P(Math.sin(a) * 0.3, 0.005, -Math.cos(a) * 0.3), q1 = P(Math.sin(a + 0.3) * 1.18, 0.005, -Math.cos(a + 0.3) * 1.18); if (q0 && q1) { p.moveTo(q0[0], q0[1]); p.lineTo(q1[0], q1[1]); } }
      neon(g, p, hsl(42 + 20 * Math.sin(tn * 0.7), 100, 62), w, giorno * (0.45 + s.bassi * 0.6), false);
    }
    // atto VII: le vie di luce. Dal cerchio partono linee dritte per terra fino ai luoghi sacri lontani, che si accendono
    // uno dopo l'altro e si legano tra loro; sulle colline si accendono i fuochi; uno stormo passa davanti al sole.
    if (vie > 0.01) {
      const vp = new Path2D(), lg = new Path2D(), teste = [], zMin = -d + 0.35;
      // un tratto per terra da (X1,Z1) verso (X2,Z2), fino alla parte q; ritorna la punta sullo schermo
      const via = (p, X1, Z1, X2, Z2, q) => {
        let X = lerp(X1, X2, q), Z = lerp(Z1, Z2, q);
        if (Z1 < zMin) return null;
        if (Z < zMin) { const k = (zMin - Z1) / (Z - Z1); X = lerp(X1, X, k); Z = zMin; }
        const a = P(X1, 0.004, Z1), b = P(X, 0.004, Z);
        if (!a || !b) return null;
        p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
        return b;
      };
      const mete = LUOGHI.map(([X, Z]) => [X, Z]).concat([[-5.5, -4.6], [5.5, -4.6], [0, -8]]), accesi = [];
      mete.forEach(([X, Z], i) => {
        const lun = Math.hypot(X, Z), q = clamp((vieA - 0.05) / (0.05 + 0.4 * lun / 36), 0, 1);
        if (q <= 0) { accesi.push(0); return; }
        const b = via(vp, X / lun * 1.18, Z / lun * 1.18, X, Z, q);
        if (b && q < 1) teste.push(b);
        accesi.push(fra(vieA, 0.1 + 0.4 * lun / 36, 0.16 + 0.4 * lun / 36));
        // un battito di luce che corre lungo la via
        const u = (tn * 0.22 + i * 0.37) % 1;
        if (b && u < q) { const m = P(lerp(X / lun * 1.18, X, u), 0.004, lerp(Z / lun * 1.18, Z, u)); if (m && lerp(Z / lun * 1.18, Z, u) > zMin) teste.push([m[0], m[1], m[2] * 0.5]); }
      });
      LEGAMI.forEach(([i, j], n) => { const q = fra(vieA, 0.5 + n * 0.018, 0.68 + n * 0.018); if (q > 0) { const b = via(lg, LUOGHI[i][0], LUOGHI[i][1], LUOGHI[j][0], LUOGHI[j][1], q); if (b && q < 1) teste.push(b); } });
      // cerchi che si allargano sul prato, dal cerchio di pietre verso l'orizzonte
      for (let n = 0; n < 4; n++) {
        const e = (tn * 0.55 + n * 1.75) % 7, r = 1.3 + e, on = new Path2D();
        let su = false;
        for (let i = 0; i <= 56; i++) { const a = i / 56 * TAU, Z = -Math.cos(a) * r, q = Z > zMin ? P(Math.sin(a) * r, 0.004, Z) : null; if (q) { su ? on.lineTo(q[0], q[1]) : on.moveTo(q[0], q[1]); su = true; } else su = false; }
        neon(g, on, hsl(48, 100, 66), w * 0.8, vie * 0.55 * (1 - e / 7) * liscio(e * 2), false);
      }
      neon(g, vp, hsl(48, 100, 68), w * 1.3, vie * (0.75 + s.bassi * 0.5));
      neon(g, lg, hsl(28, 100, 64), w * 0.9, vie * (0.55 + s.medi * 0.5), false);
      // i luoghi: piccole pietre erette e, quando la via li raggiunge, una colonna di luce che sale al cielo
      LUOGHI.forEach(([X, Z, n], i) => {
        const q = P(X, 0, Z); if (!q) return;
        const k = q[2], acc = accesi[i], pp = new Path2D();
        for (let j = 0; j < n; j++) { const a = j / n * TAU + i, x = q[0] + Math.cos(a) * k * 0.42, y = q[1] + Math.sin(a) * k * 0.42 * camH / (Z + d), h = k * (0.5 + 0.45 * hash(i * 9 + j)), ww = Math.max(0.6, k * 0.085); linea(pp, [[x - ww, y], [x - ww * 0.8, y - h * 0.8], [x - ww * 0.15, y - h], [x + ww * 0.7, y - h * 0.86], [x + ww, y]]); pp.closePath(); }
        g.fillStyle = hsl(385, 30, 13); g.globalAlpha = vie; g.fill(pp); g.globalAlpha = 1;
        neonLeggero(g, pp, hsl(lerp(300, 46, acc), 100, 66), Math.max(0.6, w * 0.35), vie * (0.3 + 0.5 * acc));
        if (acc <= 0) return;
        const alto = k * 7 * acc, gr = g.createLinearGradient(0, q[1], 0, q[1] - alto);
        gr.addColorStop(0, hsl(48, 100, 78, 0.55 * acc * vie * (0.7 + s.bassi * 0.6))); gr.addColorStop(1, hsl(40, 100, 70, 0));
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = gr; g.fillRect(q[0] - k * 0.13, q[1] - alto, k * 0.26, alto);
        luce(g, q[0], q[1] - k * 0.1, k * 1.1 * acc * (1 + s.colpo * 0.3), 45, 0.7 * vie);
        g.globalCompositeOperation = 'source-over';
      });
      g.globalCompositeOperation = 'lighter';
      for (const b of teste) luce(g, b[0], b[1], Math.max(U * 0.012, (b[2] || 0) * 0.25) * (1 + s.colpo * 0.4), 50, vie);
      // i fuochi sulle colline
      [4, 11, 19, 29, 37, 44].forEach((i, j) => {
        const on = fra(vieA, 0.5 + j * 0.06, 0.58 + j * 0.06) * vie, f = 0.75 + 0.25 * rumore(s.t * 7 + j * 9, j);
        if (on > 0) { luce(g, cresta[i][0], cresta[i][1] - U * 0.006, U * 0.03 * f * (1 + s.bassi * 0.4), 25, on); luce(g, cresta[i][0], cresta[i][1] - U * 0.008, U * 0.009 * f, 50, on); }
      });
      g.globalCompositeOperation = 'source-over';
      // lo stormo, in fila a punta di freccia
      const uc = new Path2D();
      for (let j = 0; j < 13; j++) {
        const u = vieA * 1.2 - 0.1, fila = Math.ceil(j / 2), lato = j % 2 ? 1 : -1, k = U * 0.017;
        const x = L * (-0.08 + 1.16 * u) - fila * U * 0.034 + Math.sin(tn * 0.9 + j) * U * 0.004, y = hy * (0.62 - 0.42 * u) + lato * fila * U * 0.017 + Math.sin(tn * 1.3 + j * 2) * U * 0.004, ala = Math.sin(tn * 7.5 + j * 1.3);
        uc.moveTo(x - k, y - k * 0.55 * ala); uc.quadraticCurveTo(x - k * 0.4, y - k * 0.3, x, y); uc.quadraticCurveTo(x + k * 0.4, y - k * 0.3, x + k, y - k * 0.55 * ala);
      }
      g.strokeStyle = `rgba(34,10,44,${0.85 * vie})`; g.lineWidth = Math.max(1, w * 1.1); g.stroke(uc);
    }

    // pietre, druidi e fuoco, dal più lontano al più vicino
    const cose = [];
    for (const b of PIETRE) cose.push([b.C[1] + (b.tipo === 'trave' ? -0.09 : 0), () => pietraBlocco(g, b, P, cam, s, fuoco, alba, giorno, w, ts)]);
    const torce = [];
    for (let i = 0; i < DRUIDI; i++) {
      const q = doveDruido(i, ts);
      if (!q) continue;
      cose.push([q[1], () => {
        const pp = P(q[0], 0, q[1]);
        if (!pp) return;
        const dentro = Math.hypot(q[0], q[1]) < 0.6;
        const dopo = doveDruido(i, ts + 0.1), verso = dentro && q[2] < 0 ? Math.sign(-q[0]) || 1 : (dopo && P(dopo[0], 0, dopo[1]) ? Math.sign(P(dopo[0], 0, dopo[1])[0] - pp[0]) || 1 : 1);
        const k = pp[2] * 0.26, passo = q[2] > 0 ? q[2] * 9 : 0;
        const alza = q[2] < 0 ? clamp(s.colpo * 0.7 * fuoco + 0.8 * giorno + 0.4 * alba + antK * (0.45 + 0.45 * Math.sin(tn * 1.3 + i * 0.8)), 0, 1) : 0;
        const p = new Path2D(), cima = figuraDruido(p, pp[0], pp[1], k, verso, passo, alza);
        g.fillStyle = hsl(lerp(250, 380, fuoco * 0.5), 25, 7 + 10 * alba); g.fill(p);
        neon(g, p, hsl(lerp(32, 45, alba), 100, 62), Math.max(1, k * 0.022), 0.55 + 0.3 * fuoco, false);
        torce.push([cima[0], cima[1], k, i]);
        g.globalCompositeOperation = 'lighter';
        alone(g, pp[0], pp[1], k * 1.4, k * 1.4 * camH / (d + q[1]), 28, 0.35 * (1 - alba * 0.6));
        g.globalCompositeOperation = 'source-over';
      }]);
    }
    cose.push([0, () => {
      if (!fp || fuoco <= 0) return;
      const k = fp[2], legna = new Path2D();
      for (const [a, b, c, e] of [[-0.16, 0.02, 0.13, -0.03], [0.15, 0.03, -0.12, -0.04], [-0.05, 0.06, 0.04, -0.07]]) { legna.moveTo(fp[0] + a * k, fp[1] + b * k * 0.4); legna.lineTo(fp[0] + c * k, fp[1] + e * k * 0.4); }
      g.strokeStyle = '#140804'; g.lineWidth = Math.max(2, k * 0.035); g.stroke(legna);
      neon(g, legna, hsl(18, 100, 50), Math.max(1, k * 0.008), fuoco, false);
      g.globalCompositeOperation = 'lighter';
      fiamme(g, fp[0], fp[1] - k * 0.01, k * 0.3, k * 0.62 * fuoco * (1 + s.bassi * 0.5 + s.colpo * 0.3), s.t, 6, 7, 16, fuoco);
      luce(g, fp[0], fp[1] - k * 0.16, k * 1.1 * fuoco * tremo, 28, 0.6);
      g.globalCompositeOperation = 'source-over';
    }]);
    cose.sort((a, b) => b[0] - a[0]);
    for (const [, f] of cose) f();

    g.globalCompositeOperation = 'lighter';
    // le fiammelle delle torce
    for (const [x, y, k, i] of torce) {
      const f = 0.8 + 0.2 * rumore(s.t * 8 + i * 5, i);
      luce(g, x, y - k * 0.04, k * 0.35 * f * (1 - alba * 0.5), 30, 0.9);
      luce(g, x, y - k * 0.05, k * 0.09 * f, 50, 1);
    }
    // scintille del fuoco: salgono di più sui battiti
    if (fuoco > 0.05) {
      const nuove = s.dt * (5 + 30 * s.energia) * fuoco + (s.battito ? 22 * fuoco : 0);
      for (let n = Math.floor(nuove + Math.random()); n > 0; n--) st.scintille.push({ X: (Math.random() - 0.5) * 0.15, Y: 0.1, Z: (Math.random() - 0.5) * 0.15, vx: (Math.random() - 0.5) * 0.15, vy: 0.35 + Math.random() * 0.5, vz: (Math.random() - 0.5) * 0.15, v: 1, h: 20 + Math.random() * 30 });
    }
    for (let i = st.scintille.length - 1; i >= 0; i--) {
      const q = st.scintille[i];
      q.X += (q.vx + Math.sin(s.t * 2 + q.h) * 0.05) * s.dt; q.Y += q.vy * s.dt; q.Z += q.vz * s.dt; q.v -= s.dt * 0.4;
      if (q.v <= 0 || st.scintille.length > 300) { st.scintille.splice(i, 1); continue; }
      const p = P(q.X, q.Y, q.Z);
      if (p) luce(g, p[0], p[1], p[2] * 0.02 * (0.5 + q.v), q.h, q.v);
    }
    // atto IV: le faville del fuoco salgono in spirale fino al cielo e diventano stelle; il canto sale in cerchi di luce
    if (antK > 0.01 && fp) {
      const base = fp[1] - fp[2] * 0.45, cima = hy * 0.1;
      for (let j = 0; j < 84; j++) {
        const u = (tn * (0.06 + 0.05 * hash(j + 800)) + hash(j * 3 + 810)) % 1, amp = U * (0.012 + 0.1 * u * u);
        const x = fp[0] + Math.sin(u * 9 + j * 2.4 + tn * 0.5) * amp + (hash(j + 820) - 0.5) * U * 0.03 * u;
        luce(g, x, lerp(base, cima, u), U * lerp(0.011, 0.005, u) * (1 + s.alti), u < 0.55 ? 22 + 50 * u : 210, antK * Math.sin(Math.PI * Math.min(1, u * 1.04)) * 0.9);
      }
      for (let n = 0; n < 5; n++) {
        const u = (tn * 0.1 + n / 5) % 1, rx = U * (0.035 + 0.26 * u), on = new Path2D();
        on.ellipse(fp[0], lerp(base, cima, u), rx, rx * 0.2, 0, 0, TAU);
        neon(g, on, hsl(lerp(38, -75, u), 100, 66), w, antK * 0.75 * Math.sin(Math.PI * u) * (0.7 + s.bassi * 0.6), false);
      }
    }
    // il fascio di luce del sole nell'aria
    if (raggio > 0) {
      const gr = g.createLinearGradient(0, sy, 0, A);
      gr.addColorStop(0, hsl(45, 100, 70, 0.3 * raggio)); gr.addColorStop(1, hsl(35, 100, 60, 0));
      g.fillStyle = gr; const p = new Path2D(); quad(p, [sx - rs * 0.7, sy], [sx + rs * 0.7, sy], [cx + L * 0.22, A], [cx - L * 0.22, A]); g.fill(p);
    }
    g.globalCompositeOperation = 'source-over';
    // il sole sacro diventa un triskele di luce
    if (tk > 0) {
      const R = U * lerp(0.07, 0.15, tk) * (1 - 0.15 * sal) * (1 + s.bassi * 0.08), rot = tn * 0.6, p = new Path2D();
      // il disco diventa un medaglione rosso scuro, su cui il triskele brilla d'oro
      const med = g.createRadialGradient(sx, sy, 0, sx, sy, R * 1.2);
      med.addColorStop(0, hsl(15, 90, 30, tk)); med.addColorStop(0.8, hsl(345, 85, 16, tk)); med.addColorStop(1, hsl(330, 80, 10, 0));
      g.fillStyle = med; g.beginPath(); g.arc(sx, sy, R * 1.2, 0, TAU); g.fill();
      triskele(p, sx, sy, R * 0.9, rot, tk);
      const anelli = new Path2D(); cerchio(anelli, sx, sy, R * 1.12); cerchio(anelli, sx, sy, R * 1.25);
      for (let i = 0; i < 24; i++) { const a = i / 24 * TAU - tn * 0.2, r0 = R * 1.35, r1 = R * (1.55 + 0.35 * s.v[(i * 2) % 48] + (i % 2) * 0.25); anelli.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); anelli.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1); }
      neon(g, anelli, hsl(40 + 30 * Math.sin(tn * 0.5), 100, 62), w * 1.1, tk * (0.6 + s.medi * 0.6));
      // il triskele al neon (19/12/2026): le due passate larghe (le più care: una spirale stretta con tratti larghi ~40 px)
      // si preparano su una tela e si ristampano ruotate; le due sottili si disegnano dal vivo come prima.
      // La tela si rifà solo quando il triskele cresce (atto VI) o cambia grandezza di più del 2% (atto VII).
      const fz = tk * (0.9 + s.colpo * 0.5), colT = hsl(28 + 40 * tk, 100, 70), Rb = R / (1 + s.bassi * 0.08), mT = Math.max(2, Math.ceil(64 * clamp(tk, 0, 1)));
      let T = st.trisk;
      if (!T || T.m !== mT || T.w !== w || Math.abs(Rb / T.R - 1) > 0.02) {
        const mezzo = Math.ceil(0.9 * Rb + 7 * w + 4);
        const c = T && T.c.width >= 2 * mezzo ? T.c : document.createElement('canvas');
        if (c.width < 2 * mezzo) c.width = c.height = 2 * Math.ceil(mezzo * 1.15);
        const x = c.getContext('2d'), h = c.width / 2, q = new Path2D();
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height);
        triskele(q, h, h, Rb * 0.9, 0, tk);
        // preparate con forza 1,5 (così si ristampano con forza fino a 1,5 senza arrivare al limite di globalAlpha)
        x.globalCompositeOperation = 'lighter'; x.strokeStyle = colT;
        x.globalAlpha = 0.09 * 1.5; x.lineWidth = w * 14; x.stroke(q);
        x.globalAlpha = 0.22 * 1.5; x.lineWidth = w * 6; x.stroke(q);
        T = st.trisk = { c, m: mT, w, R: Rb };
      }
      if (fz > 0.01) {
        g.save();
        g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, fz / 1.5);
        g.translate(sx, sy); g.rotate(rot); g.scale(R / T.R, R / T.R);
        g.drawImage(T.c, -T.c.width / 2, -T.c.width / 2);
        g.restore();
        g.globalCompositeOperation = 'lighter'; g.strokeStyle = colT;
        g.globalAlpha = Math.min(1, 0.85 * fz); g.lineWidth = w * 2; g.stroke(p);
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.globalAlpha = Math.min(1, 0.55 * fz); g.lineWidth = w * 0.8; g.stroke(p);
        g.globalAlpha = 1;
      }
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 3; j++) { const a = rot + j * TAU / 3; luce(g, sx + Math.cos(a) * R * 0.5, sy + Math.sin(a) * R * 0.5, R * 0.16 * (1 + s.colpo * 0.6), 50, tk * 0.7); }
      luce(g, sx, sy, R * 0.12 * (1 + s.colpo), 60, tk);
      g.globalCompositeOperation = 'source-over';
    }
  },
});
// una pietra (o un architrave) come un blocco: facce che vediamo, luce della luna, del fuoco e dell'alba, ogham
function pietraBlocco(g, b, P, cam, s, fuoco, alba, giorno, w, tv) {
    const basso = [], alto = [];
    for (let k = 0; k < 4; k++) { const [X, Z] = b.c[k], p = P(X, b.y0, Z), q = P(X, b.y1[k], Z); if (!p || !q) return; basso.push(p); alto.push(q); }
    const linee = new Path2D();
    let caldo = 0, meglio = -1, kk = -1;
    for (let k = 0; k < 4; k++) {
      const k2 = (k + 1) % 4, a = b.c[k], e = b.c[k2], mx = (a[0] + e[0]) / 2, mz = (a[1] + e[1]) / 2;
      let nx = mx - b.C[0], nz = mz - b.C[1]; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
      const vx = cam[0] - mx, vz = cam[2] - mz, vista = (nx * vx + nz * vz) / Math.hypot(vx, vz);
      if (vista <= 0) continue;
      if (vista > meglio) { meglio = vista; kk = k; }
      const fd = Math.hypot(mx, mz) + 0.01, verso = Math.max(0, -(nx * mx + nz * mz) / fd);
      const caldoF = clamp(fuoco * verso * 1.3 / (0.45 + fd * fd), 0, 1); caldo = Math.max(caldo, caldoF);
      const luna = 0.5 + 0.5 * (nx * 0.7 - nz * 0.7), l = 6 + 7 * luna * (1 - alba) + 3 * alba + 8 * giorno + caldoF * 30;
      const f = new Path2D(); quad(f, basso[k], basso[k2], alto[k2], alto[k]);
      g.fillStyle = hsl(lerp(lerp(228, 382, caldoF), 300, alba * (1 - giorno) * 0.4), lerp(16, 70, caldoF), clamp(l, 3, 50)); g.fill(f);
      quad(linee, basso[k], basso[k2], alto[k2], alto[k]);
    }
    if (cam[1] > (b.y1[0] + b.y1[2]) / 2) {   // la cima, se la vediamo dall'alto
      const f = new Path2D(); quad(f, alto[0], alto[1], alto[2], alto[3]);
      g.fillStyle = hsl(lerp(230, 398, alba), lerp(15, 70, alba), 11 + 4 * (1 - alba) + 20 * alba + caldo * 12); g.fill(f);
      quad(linee, alto[0], alto[1], alto[2], alto[3]);
    }
    neonLeggero(g, linee, hsl(lerp(lerp(218, 388, clamp(caldo * 1.5, 0, 1)), 402, alba), 100, 62), w * 0.9, 0.3 + caldo * 0.9 + alba * 0.45 + s.bassi * 0.25);
    // l'ogham inciso sulla faccia che vediamo meglio
    if (b.tipo === 'ritto' && kk >= 0 && tv > b.og) {
      const k2 = (kk + 1) % 4, bm = [(basso[kk][0] + basso[k2][0]) / 2, (basso[kk][1] + basso[k2][1]) / 2], tm = [(alto[kk][0] + alto[k2][0]) / 2, (alto[kk][1] + alto[k2][1]) / 2];
      const largo = Math.hypot(basso[k2][0] - basso[kk][0], basso[k2][1] - basso[kk][1]), lettera = largo * 0.3;
      if (lettera > 1.5) {
        const x0 = lerp(bm[0], tm[0], 0.12), y0 = lerp(bm[1], tm[1], 0.12), x1 = lerp(bm[0], tm[0], 0.88), y1 = lerp(bm[1], tm[1], 0.88), lun = Math.hypot(x1 - x0, y1 - y0);
        const q = fra(tv, b.og, b.og + 1.8), p = new Path2D(), punta = scrittaOgham(p, x0, y0, (x1 - x0) / lun, (y1 - y0) / lun, lun, lettera, b.i, q);
        const h = lerp(lerp(172, 405, alba), 30 + b.i * 9, giorno * 0.5);
        neonLeggero(g, p, hsl(h, 100, 70), Math.max(1, lettera * 0.085), 0.6 + 0.45 * s.colpo + 0.3 * s.v[(b.i * 3) % 48]);
        if (punta && q < 1) { g.globalCompositeOperation = 'lighter'; luce(g, punta[0], punta[1], lettera * 2.5, 50, 1); g.globalCompositeOperation = 'source-over'; }
      }
    }
}


// foglia di quercia (lobata) in un riquadro: gambo in 0, punta in 1
const FOGLIA = (() => {
  const su = [], giu = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, w = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.04)), 0.8) * (0.74 + 0.26 * Math.cos(u * Math.PI * 9 + 0.6));
    su.push([u, w]); giu.push([u, -w]);
  }
  return su.concat(giu.reverse());
})();
// ---------- La quercia sacra: il bosco, la luna piena, il vischio d'oro, l'ogham nelle vene, l'Uomo Verde ----------
// La quercia sta in piedi nel punto Z = 10 del bosco: base in (0,0), Y verso l'alto, alta circa 4.
const QUERCIA = (() => {
  const r = caso(808), seg = [], ciuffi = [], radici = [], catene = [];
  function ramo(x, y, a, l, w, n, D, catena) {
    const piega = (r() - 0.5) * 0.45;
    const xm = x + Math.sin(a + piega) * l * 0.5, ym = y + Math.cos(a + piega) * l * 0.5;
    const x2 = xm + Math.sin(a - piega * 0.7) * l * 0.5, y2 = ym + Math.cos(a - piega * 0.7) * l * 0.5;
    seg.push([x, y, xm, ym, w, w * 0.84, D], [xm, ym, x2, y2, w * 0.84, w * 0.7, D + l / 2]);
    if (catena) catena.push([xm, ym, D + l / 2], [x2, y2, D + l]);
    if (n >= 2) ciuffi.push([xm + (r() - 0.5) * 0.1, ym + 0.05, 0.15 + r() * 0.1, D + l / 2]);
    if (n >= 4) { ciuffi.push([x2, y2 + 0.04, 0.2 + r() * 0.12, D + l, 1]); return; }
    const figli = 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < figli; i++) {
      const sp = (i - (figli - 1) / 2) * 0.85 + (r() - 0.5) * 0.35;
      ramo(x2, y2, clamp(a + sp, -1.75, 1.75), l * (0.64 + r() * 0.12), w * 0.66, n + 1, D + l, i === 0 ? catena : null);
    }
  }
  // il tronco e i quattro grandi rami
  seg.push([0, 0, 0.02, 0.75, 0.52, 0.42, 0], [0.02, 0.75, -0.02, 1.45, 0.42, 0.36, 0.75]);
  const tronco = [[0, 0, 0], [0.02, 0.75, 0.75], [-0.02, 1.45, 1.45]];
  [[-1.05, 1.0, 0.2], [-0.4, 1.05, 0.22], [0.28, 1.1, 0.22], [0.92, 0.95, 0.19]].forEach(([a, l, w]) => { const c = tronco.slice(); catene.push(c); ramo(-0.02, 1.45, a, l, w, 1, 1.45, c); });
  // il ramo basso, dritto, dove sale il druido e cresce il vischio
  seg.push([0.12, 0.78, 0.927, 1.048, 0.17, 0.14, 0.78], [0.927, 1.048, 1.733, 1.316, 0.14, 0.1, 1.63]);
  const basso = [[0, 0, 0], [0.12, 0.78, 0.78], [0.927, 1.048, 1.63], [1.733, 1.316, 2.48]];
  catene.push(basso);
  ramo(1.733, 1.316, 0.85, 0.6, 0.09, 3, 2.48, basso);
  // le radici, sotto terra
  function radice(x, y, a, l, w, n) {
    const piega = (r() - 0.5) * 0.6;
    const xm = x + Math.sin(a + piega) * l * 0.5, ym = y - Math.cos(a + piega) * l * 0.5;
    const x2 = xm + Math.sin(a - piega) * l * 0.5, y2 = ym - Math.cos(a - piega) * l * 0.5;
    radici.push([x, y, xm, ym, w], [xm, ym, x2, y2, w * 0.8]);
    if (n >= 3) return;
    for (const e of [-1, 1]) radice(x2, y2, a + e * 0.45 + (r() - 0.5) * 0.3, l * 0.62, w * 0.6, n + 1);
  }
  for (const a of [-1.45, -1.0, -0.5, 0, 0.5, 1.0, 1.45]) radice(Math.sin(a) * 0.15, 0.02, a, 0.7 + r() * 0.2, 0.1, 1);
  // le forme pronte (coordinate della quercia): corpo pieno, bordi, chioma dietro e davanti, radici
  const corpo = new Path2D(), bordi = new Path2D(), radP = new Path2D();
  const pezzo = (p, b, [x, y, x2, y2, w, w2]) => {
    const dx = x2 - x, dy = y2 - y, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n;
    // in senso antiorario, come gli archi: così le parti sovrapposte non si bucano
    p.moveTo(x - nx * w / 2, y - ny * w / 2); p.lineTo(x2 - nx * w2 / 2, y2 - ny * w2 / 2); p.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2); p.lineTo(x + nx * w / 2, y + ny * w / 2); p.closePath();
    p.moveTo(x2 + w2 / 2, y2); p.arc(x2, y2, w2 / 2, 0, TAU);
    if (b) { b.moveTo(x - nx * w / 2, y - ny * w / 2); b.lineTo(x2 - nx * w2 / 2, y2 - ny * w2 / 2); b.moveTo(x + nx * w / 2, y + ny * w / 2); b.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2); }
  };
  seg.forEach(q => pezzo(corpo, bordi, q));
  corpo.moveTo(-0.5, 0); corpo.lineTo(0.5, 0); corpo.lineTo(0.27, 0.28); corpo.lineTo(-0.27, 0.28); corpo.closePath();   // il piede che si allarga
  bordi.moveTo(-0.5, 0); bordi.quadraticCurveTo(-0.26, 0.05, -0.24, 0.3); bordi.moveTo(0.5, 0); bordi.quadraticCurveTo(0.25, 0.05, 0.22, 0.3);
  radici.forEach(q => pezzo(radP, null, q));
  const fine = Math.max(...seg.map(q => q[6])) + 0.7;
  // la neve dell'inverno (atto V): una riga sul lato di sopra dei rami che non sono troppo ritti
  const neve = new Path2D();
  for (const [x, y, x2, y2, w, w2] of seg) {
    const dx = x2 - x, dy = y2 - y, n = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) / n < 0.45 || w < 0.03) continue;
    const e = dx > 0 ? 1 : -1, nx = -dy / n * e, ny = dx / n * e;
    neve.moveTo(x + nx * w * 0.45, y + ny * w * 0.45); neve.lineTo(x2 + nx * w2 * 0.45, y2 + ny * w2 * 0.45);
  }
  return { seg, ciuffi, radici, catene, corpo, bordi, radP, fine, neve };
})();
const pianoRamo = X => 0.78 + (X - 0.12) * 0.332;   // altezza del ramo basso
// un ciuffo della chioma: macchia frastagliata, e sulle punte tre foglie di quercia che sporgono
// (tutto in senso antiorario, così l'unione delle forme non si buca)
function chioma(p, [x, y, rr, , punta], seme) {
  for (let i = 0; i <= 18; i++) {   // bordo a zig-zag: sembra fatto di foglie
    const a = i / 18 * TAU, r2 = rr * (i % 2 ? 0.88 : 1.05) * (1 + 0.07 * Math.sin(a * 3 + seme));
    i ? p.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2) : p.moveTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
  }
  p.closePath();
  if (!punta) return;
  const th = Math.atan2(y - 2.4, x);
  for (const e of [-0.75, 0, 0.75]) {
    const f = th + e + Math.sin(seme * 3 + e) * 0.2, bx = x + Math.cos(f) * rr * 0.78, by = y + Math.sin(f) * rr * 0.78, c = Math.cos(f), s = Math.sin(f), l = 0.15;
    for (let i = FOGLIA.length - 1; i >= 0; i -= 3) { const [u, v] = FOGLIA[i], px = bx + (u * c - v * s) * l, py = by + (u * s + v * c) * l; i === FOGLIA.length - 1 ? p.moveTo(px, py) : p.lineTo(px, py); }
    p.closePath();
  }
}
// punto e direzione a distanza D lungo una catena di rami
function lungoCatena(c, D) {
  for (let i = 1; i < c.length; i++) if (D <= c[i][2]) {
    const a = c[i - 1], b = c[i], k = (D - a[2]) / Math.max(1e-6, b[2] - a[2]), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), dx / n, dy / n];
  }
  return null;
}
function foglia(p, vene, x, y, ang, lun) {
  const c = Math.cos(ang), s = Math.sin(ang);
  FOGLIA.forEach(([u, v], i) => { const px = x + (u * c - v * s) * lun, py = y + (u * s + v * c) * lun; i ? p.lineTo(px, py) : p.moveTo(px, py); });
  p.closePath();
  vene.moveTo(x, y); vene.lineTo(x + c * lun * 0.92, y + s * lun * 0.92);
  for (const u of [0.3, 0.5, 0.7]) { vene.moveTo(x + c * lun * u, y + s * lun * u); vene.lineTo(x + (c * (u + 0.12) - s * 0.15) * lun, y + (s * (u + 0.12) + c * 0.15) * lun); vene.moveTo(x + c * lun * u, y + s * lun * u); vene.lineTo(x + (c * (u + 0.12) + s * 0.15) * lun, y + (s * (u + 0.12) - c * 0.15) * lun); }
}
// il ciuffo di vischio: rametti a forcella, foglie a nastro e bacche bianche. Ritorna le bacche.
function vischio(p, fo, x, y, k, rot) {
  const bacche = [];
  for (let i = 0; i < 9; i++) {
    const a = rot - Math.PI / 2 + (i - 4) * 0.6, l = k * (0.15 + 0.04 * (i % 2)), x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l;
    p.moveTo(x, y); p.lineTo(x1, y1);
    bacche.push([x1, y1]);
    for (const e of [-0.5, 0.5]) {
      const b = a + e, x2 = x1 + Math.cos(b) * k * 0.08, y2 = y1 + Math.sin(b) * k * 0.08;
      p.moveTo(x1, y1); p.lineTo(x2, y2);
      for (const f of [-0.35, 0.35]) {
        const c = b + f, lx = x2 + Math.cos(c) * k * 0.035, ly = y2 + Math.sin(c) * k * 0.035;
        fo.moveTo(lx + Math.cos(c) * k * 0.035, ly + Math.sin(c) * k * 0.035); fo.ellipse(lx, ly, k * 0.04, k * 0.012, c, 0, TAU);
      }
      if (i % 2) bacche.push([x2, y2]);
    }
  }
  return bacche;
}
// il volto di foglie dell'Uomo Verde: [u, v, angolo in gradi (verso l'alto è 90), grandezza], in mezze larghezze del volto
const VOLTO = [
  ...[150, 125, 100, 80, 55, 30].map(a => [Math.cos(a * Math.PI / 180) * 0.72, 0.42 + Math.sin(a * Math.PI / 180) * 0.6, a, 0.62]),
  [0, 0.42, 90, 0.62],
  [0.16, 0.24, 15, 0.42], [0.42, 0.3, 8, 0.4], [0.68, 0.24, -8, 0.36], [-0.16, 0.24, 165, 0.42], [-0.42, 0.3, 172, 0.4], [-0.68, 0.24, 188, 0.36],
  [0.62, -0.12, -28, 0.46], [0.8, 0.08, 4, 0.42], [-0.62, -0.12, 208, 0.46], [-0.8, 0.08, 176, 0.42],
  [0.05, -0.37, -18, 0.56], [0.05, -0.42, -48, 0.5], [-0.05, -0.37, 198, 0.56], [-0.05, -0.42, 228, 0.5],
  ...[-125, -108, -90, -72, -55].map(a => [Math.cos(a * Math.PI / 180) * 0.15, -0.6 + Math.sin(a * Math.PI / 180) * 0.08, a, 0.66]),
  ...Array.from({ length: 8 }, (_, i) => { const a = -20 - i * 20 + (i > 3 ? -20 : 0); return [Math.cos(a * Math.PI / 180) * 1.0, -0.15 + Math.sin(a * Math.PI / 180) * 0.85, a, 0.5]; }),
  [0, 0.12, -90, 0.46],
];
// i due orologi (vedi «orologio»): atti di oggi I 0-13, II 13-25, III 25-39, IV 39-52, V 52-68 (nuovo), VI 68-81, VII 81-96 (nuovo)
const ORE_QUERCIA = [[0, 0], [13, 12], [25, 23], [39, 36], [52, 48], [68, 48], [81, 60], [96, 60]];
// atto VII: i racemi che escono dalla bocca dell'Uomo Verde. Steli che ondeggiano, da cui nascono volute che si arricciano
// sempre più strette, con foglie e fiori. Unità: mezza larghezza del volto, centro del volto in (0,0), y verso l'alto;
// qui c'è il lato destro (il sinistro è lo specchio). Ogni punto ricorda la distanza dalla bocca: così tutto cresce in ordine.
const RACEMI = (() => {
  const r = caso(7717), steli = [], foglie = [], gemme = [];
  function tratto(x, y, a, lun, d0, curva, liv, poi) {
    const n = Math.max(6, Math.ceil(lun / 0.035)), ds = lun / n, pts = [[x, y, d0]];
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      a += curva(u) * ds; x += Math.cos(a) * ds; y += Math.sin(a) * ds;
      pts.push([x, y, d0 + u * lun]);
      if (poi) poi(i, n, x, y, a, d0 + u * lun);
    }
    steli.push({ pts, liv });
    return [x, y, a];
  }
  function voluta(x, y, a, lun, d0, verso, liv) {
    const f = tratto(x, y, a, lun, d0, u => verso * (1.5 + 23.75 * Math.pow(u, 1.5)) / lun, liv, (i, n, px, py, pa, d) => {
      if (i === Math.round(n * 0.2)) foglie.push([px, py, pa - verso * 1.0, 0.2 + r() * 0.08, d]);
      if (i === Math.round(n * 0.3) && liv < 2 && lun > 0.55) voluta(px, py, pa - verso * 0.75, lun * 0.55, d, -verso, liv + 1);
    });
    gemme.push([f[0], f[1], d0 + lun, liv]);
  }
  function stelo(x, y, a, lun, giro, onde, amp, verso) {
    let prossima = 0.5;
    const f = tratto(x, y, a, lun, 0, u => (giro + amp * Math.cos(u * onde * TAU) * onde * TAU) / lun, 0, (i, n, px, py, pa, d) => {
      if (d < prossima || d > lun - 0.3) return;
      voluta(px, py, pa + verso * 0.6, lerp(1.65, 0.95, d / lun) * (0.85 + r() * 0.3), d, verso, 1);
      foglie.push([px, py, pa - verso * 0.9, 0.24 + r() * 0.1, d]);
      verso = -verso; prossima = d + 0.62 + r() * 0.25;
    });
    voluta(f[0], f[1], f[2], 1.3, lun, verso, 1);
  }
  stelo(0.15, -0.5, -0.35, 5.6, 2.5, 2.5, 0.4, 1);     // sale lungo il lato del volto
  stelo(0.1, -0.58, -1.25, 4.3, 2.1, 2, 0.4, -1);      // scende sotto il mento e si allarga
  return { steli, foglie, gemme, lun: Math.max(...gemme.map(q => q[2])) };
})();

scena({
  id: 'quercia', nome: 'La quercia sacra', tema: 'Druidi',
  storia: [['Il bosco delle lucciole', 13], ['Sorge la luna piena', 12], ["Il falcetto d'oro", 14], ["L'ogham nelle radici", 13], ['Le stagioni della quercia', 16], ["L'Uomo Verde", 13], ['Il soffio verde', 15]],
  foto: 94,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = orologio(tn, ORE_QUERCIA), w = Math.max(1, U * 0.0022), Zo = 10, Q = QUERCIA;
    // atto V, le stagioni: autunno (i colori e le foglie che cadono), inverno (rami nudi, neve), primavera (gemme e fiori)
    const stA = avanti(s, 4), aut = fra(stA, 0.02, 0.15) * (1 - fra(stA, 0.42, 0.5)), inv = fra(stA, 0.36, 0.47) * (1 - fra(stA, 0.63, 0.73)), pri = fra(stA, 0.66, 0.78) * (1 - fra(stA, 0.93, 1));
    const fogl = 1 - fra(stA, 0.2, 0.43) * (1 - fra(stA, 0.67, 0.9));   // quanta chioma c'è
    // atto VII, il soffio verde: i racemi escono dalla bocca
    const sofA = avanti(s, 6), sof = daAtto(s, 6, 1.5);
    if (!st.tronchi) {
      const r = caso(4242);
      st.tronchi = [];
      while (st.tronchi.length < 46) {
        const X = (r() * 2 - 1) * 9, Z = -1 + r() * 24;
        if (Math.abs(X) < 1.3 && Z < Zo) continue;
        if (Math.abs(X) < 3.8 && Z > Zo - 5 && Z < Zo + 7) continue;
        st.tronchi.push({ X, Z, w: 0.22 + r() * 0.3, f: r() });
      }
      st.tronchi.sort((a, b) => b.Z - a.Z);
      st.lucciole = Array.from({ length: 90 }, () => ({ X: (r() * 2 - 1) * 4.5, Y: 0.2 + r() * 2.4, Z: -1 + r() * 16, f: r() * TAU, k: r() }));
      st.stelle = Array.from({ length: 110 }, () => [r(), r() * 0.6, r()]);
      st.nebbia = Array.from({ length: 10 }, () => [(r() * 2 - 1) * 4, r() * 16, r()]);
      st.brilli = [];
    }
    // la camera cammina nel bosco, si ferma davanti alla quercia, guarda il druido, scende alle radici, sale al volto
    const camZ = chiave(ts, [[0, -3], [12, 2.6], [23, 3.0], [27.5, 6.2], [34, 6.0], [38, 4.0], [43, 3.0], [48, 3.3], [54, 7.2], [60, 7.5]]) - 0.7 * liscio(sofA * 1.4);
    const camY = chiave(ts, [[0, 0.9], [12, 1.15], [23, 1.4], [27.5, 0.95], [34, 0.95], [38, 0.45], [43, 1.8], [48, 2.0], [54, 1.95], [60, 1.95]]) + 0.025 * Math.sin(tn * 4.2) * (1 - fra(ts, 10, 13));
    const camX = chiave(ts, [[0, 0], [23, 0], [27.5, 0.55], [34, 0.55], [38, 0.15], [48, 0], [60, 0]]) + 0.12 * Math.sin(tn * 0.21) * (1 - fra(ts, 50, 54));
    const hy = A * 0.55, F = Math.min(A * 1.1, L * 0.9), cx = L / 2;
    const P = (X, Y, Z) => { const z = Z - camZ; if (z < 0.25) return null; const k = F / z; return [cx + (X - camX) * k, hy - (Y - camY) * k, k]; };
    const kO = F / (Zo - camZ), ox = cx - camX * kO, oy = hy + camY * kO, S = (X, Y) => [ox + X * kO, oy - Y * kO];
    const luna = fra(ts, 12.5, 21.5), radici = fra(ts, 34.3, 36.5) * (1 - 0.65 * fra(ts, 46, 50)), uomo = fra(ts, 48, 50);

    // cielo, stelle, luna
    const cielo = g.createLinearGradient(0, 0, 0, hy);
    cielo.addColorStop(0, misto([236, 60, 4], [232, 55, 9], luna)); cielo.addColorStop(1, misto([245, 40, 9], [218, 45, 24], luna));
    g.fillStyle = cielo; g.fillRect(0, 0, L, hy + 2);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, k] of st.stelle) luce(g, x * L, y * A, U * 0.004 * (0.5 + k), 210, (0.35 + 0.4 * Math.sin(tn * (0.8 + k) + k * 50)) * (1 - 0.6 * luna));
    const mx = cx + U * 0.2, my = lerp(hy + U * 0.12, hy - U * 0.37, luna), mr = U * 0.12;
    if (luna > 0) {
      luce(g, mx, my, mr * 4.5 * (1 + s.bassi * 0.1), 215, 0.55 * luna * (1 - 0.6 * uomo));
      luce(g, mx, my, mr * 2.2, 50, 0.6 * luna * (1 - 0.8 * uomo));
      // raggi di luna tra gli alberi
      for (let i = 0; i < 6 * (1 - uomo); i++) {
        const a = 2.05 + i * 0.09 + Math.sin(tn * 0.1 + i) * 0.02, l = Math.max(L, A) * 1.5, b = 0.012 + 0.01 * (i % 2);
        const p = new Path2D(); p.moveTo(mx, my); p.lineTo(mx + Math.cos(a - b) * l, my + Math.sin(a - b) * l); p.lineTo(mx + Math.cos(a + b) * l, my + Math.sin(a + b) * l); p.closePath();
        g.fillStyle = hsl(205, 80, 70, 0.035 * luna * (0.6 + s.alti)); g.fill(p);
      }
    }
    g.globalCompositeOperation = 'source-over';
    if (luna > 0) {
      const dl = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, 0, mx, my, mr);
      const lv = luna * (1 - 0.85 * uomo);   // nell'ultimo atto la luna si vela: conta il volto
      dl.addColorStop(0, hsl(50, 70, 96, lv)); dl.addColorStop(1, hsl(210, 40, 78, lv));
      g.fillStyle = dl; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
      g.fillStyle = hsl(220, 25, 60, 0.22 * lv);   // i mari della luna
      for (const [u, v, rr] of [[-0.3, -0.25, 0.28], [0.2, -0.1, 0.22], [0.05, 0.3, 0.3], [-0.35, 0.25, 0.16]]) { g.beginPath(); g.arc(mx + u * mr, my + v * mr, rr * mr, 0, TAU); g.fill(); }
    }
    if (inv > 0.01 && luna > 0) {   // inverno: l'alone di ghiaccio attorno alla luna
      const al = new Path2D(); cerchio(al, mx, my, mr * 2.6); cerchio(al, mx, my, mr * 2.74);
      neonLeggero(g, al, hsl(200, 80, 80), w * 0.7, 0.4 * inv);
      g.globalCompositeOperation = 'lighter';
      for (const e of [-1, 1]) luce(g, mx + e * mr * 2.67, my, mr * 0.55, 200, 0.5 * inv);
      g.globalCompositeOperation = 'source-over';
    }
    // la foresta lontana e la terra
    if (st.cimaL !== L || st.cimaA !== A) {   // il profilo dipende solo dalla grandezza della tela: si prepara una volta
      const cima = [];
      for (let i = 0; i <= 60; i++) cima.push([i / 60 * L, hy - U * (0.07 + 0.07 * rumore(i * 0.45, 7) + 0.03 * Math.abs(Math.sin(i * 1.7)))]);
      st.fl = new Path2D(); linea(st.fl, cima); st.fl.lineTo(L, hy + 2); st.fl.lineTo(0, hy + 2); st.fl.closePath();
      st.cl = new Path2D(); linea(st.cl, cima); st.cimaL = L; st.cimaA = A;
    }
    g.fillStyle = hsl(232, 40, 5 + 4 * luna); g.fill(st.fl);
    neon(g, st.cl, hsl(210, 70, 65), w * 0.6, 0.15 + 0.35 * luna, false);
    const terra = g.createLinearGradient(0, hy, 0, A);
    terra.addColorStop(0, hsl(235, 35, 6 + 3 * luna)); terra.addColorStop(1, hsl(245, 40, 2));
    g.fillStyle = terra; g.fillRect(0, hy, L, A - hy);
    g.globalCompositeOperation = 'lighter';
    if (uomo < 1) for (const [X, Z, k] of st.nebbia) { const q = P(X + Math.sin(tn * 0.12 + k * 5) * 0.8, 0.15, Z); if (q && q[2] < U * 0.5) alone(g, q[0], q[1], q[2] * (1.4 + k), q[2] * 0.22, 215, (0.07 + 0.05 * luna) * (1 - uomo)); }
    if (inv > 0.01) {   // inverno: la terra imbiancata
      g.fillStyle = `rgba(150,185,255,${0.14 * inv})`; g.fillRect(0, hy, L, A - hy);
      alone(g, ox, oy + kO * 0.06, kO * 3.4, kO * 0.32, 205, 0.5 * inv);
    }
    g.globalCompositeOperation = 'source-over';

    // i tronchi del bosco (quelli dietro la quercia, poi la quercia, poi quelli davanti)
    // (raccolti in fasce di profondità dello stesso colore: un solo riempimento e un solo tratto per fascia)
    const tronchi = (lista, alfa = 1) => {
      const fasce = [];
      for (const q of lista) {
        const p0 = P(q.X, 0, q.Z); if (!p0) continue;
        const k = p0[2], x = p0[0], y = p0[1], r = q.w * k;
        if (x + r < -20 || x - r > L + 20) continue;
        const f = Math.min(5, Math.floor(clamp((q.Z - camZ) / 18, 0, 1) * 6));
        const b = fasce[f] || (fasce[f] = { p: new Path2D(), l: new Path2D(), lw: 0 });
        b.p.moveTo(x - r * 0.9, y); b.p.quadraticCurveTo(x - r * 0.5, y - r * 0.5, x - r * 0.46, y - r * 1.8); b.p.lineTo(x - r * 0.38, -5); b.p.lineTo(x + r * 0.38, -5); b.p.lineTo(x + r * 0.46, y - r * 1.8); b.p.quadraticCurveTo(x + r * 0.5, y - r * 0.5, x + r * 0.9, y); b.p.closePath();
        b.l.moveTo(x + r * 0.43, y - r * 1.8); b.l.lineTo(x + r * 0.36, -5); b.lw = Math.max(b.lw, r * 0.07);
      }
      for (let f = 5; f >= 0; f--) {
        const b = fasce[f]; if (!b) continue;
        const nb = (f + 0.5) / 6;
        g.globalAlpha = alfa; g.fillStyle = hsl(230, 30, 3 + nb * 11 + luna * nb * 4); g.fill(b.p);
        g.strokeStyle = hsl(205, 80, 72, (0.12 + 0.38 * luna) * (1 - nb * 0.6)); g.lineWidth = Math.max(1, Math.min(b.lw, U * 0.004)); g.globalAlpha = alfa; g.stroke(b.l); g.globalAlpha = 1;
      }
    };
    // quando arriva l'Uomo Verde i tronchi dietro la quercia sfumano (prima sparivano di colpo a volto formato)
    if (uomo < 1) tronchi(st.tronchi.filter(q => q.Z > Zo), 1 - uomo);

    // la quercia
    const lw = 1 / kO, frontR = (ts - 34.2) * 0.85, frontT = (ts - 37.2) * 0.8;
    g.setTransform(kO, 0, 0, -kO, ox, oy);
    if (radici > 0 && oy < A * 1.3) {   // le radici sotto terra, che si accendono a partire dal vischio caduto
      g.globalAlpha = radici; g.fillStyle = hsl(30, 40, 8); g.fill(Q.radP); g.globalAlpha = 1;
      const acc = new Path2D(), spente = new Path2D();
      for (const [x, y, x2, y2] of Q.radici) { const p = Math.hypot(x - 1.07, y) < frontR ? acc : spente; p.moveTo(x, y); p.lineTo(x2, y2); }
      neon(g, spente, hsl(30, 60, 45), w * lw * 0.6, 0.25 * radici, false);
      neonLeggero(g, acc, hsl(80 + 20 * Math.sin(tn), 100, 60), w * lw * 1.4, radici * (0.8 + s.bassi * 0.6));
    }
    // la chioma: prima il bordo poi il pieno, così resta acceso solo il contorno esterno.
    // Ogni ciuffo si disegna una volta sola: spento (dietro o davanti ai rami) oppure acceso dalla luce che sale.
    // (le forme della chioma si ricostruiscono solo quando cambia qualcosa: quali ciuffi si vedono, quali sono accesi, le stagioni)
    const hc = 150 - 40 * uomo;
    let nAcc = 0, firma = ''; const lumi = [], tipo = [];
    Q.ciuffi.forEach((c, i) => {
      tipo[i] = -1;
      const sx = ox + c[0] * kO, sy = oy - c[1] * kO, sr = c[2] * 1.5 * kO;   // fuori dallo schermo non si disegna
      if (sx + sr < 0 || sx - sr > L || sy + sr < 0 || sy - sr > A) return;
      // nelle stagioni la chioma cade e rinasce, un ciuffo dopo l'altro
      const kq = fogl >= 1 ? 1 : clamp(fogl * 1.7 - hash(i * 5.3) * 0.7, 0, 1);
      if (kq < 0.05) return;
      if (c[3] < frontT) { tipo[i] = i % 3; nAcc++; if (i % 3 === 0) lumi.push(c); } else tipo[i] = i % 3 ? 3 : 4;
    });
    if (fogl >= 1) firma = tipo.join(',');
    if (fogl < 1 || firma !== st.chiomaFirma) {
      const pp = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()];   // accesi (tre gruppi), dietro, davanti
      Q.ciuffi.forEach((c, i) => {
        if (tipo[i] < 0) return;
        const kq = fogl >= 1 ? 1 : clamp(fogl * 1.7 - hash(i * 5.3) * 0.7, 0, 1);
        chioma(pp[tipo[i]], kq < 1 ? [c[0], c[1], c[2] * kq, c[3], c[4]] : c, i);
      });
      st.chiomaP = pp; st.chiomaFirma = fogl >= 1 ? firma : null;
    }
    const accesi = st.chiomaP.slice(0, 3), dietro = st.chiomaP[3], davanti = st.chiomaP[4];
    // il contorno: una riga sottile (l'alone largo costava troppo); i ciuffi accesi hanno in più dei bagliori
    const bordo = (p, col, a) => { g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.globalAlpha = Math.min(1, 0.9 * a); g.lineWidth = w * lw * 1.4; g.stroke(p); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
    bordo(dietro, hsl(200, 70, 62), 0.25 + 0.4 * luna);
    g.fillStyle = hsl(hc, 40, 5 + 3 * luna); g.fill(dietro);
    g.fillStyle = '#05040a'; g.fill(Q.corpo);
    bordo(Q.bordi, hsl(lerp(208, 195, inv), 70, 66 + 22 * inv), 0.2 + 0.4 * luna + 0.5 * inv);
    bordo(davanti, hsl(190, 70, 62), 0.25 + 0.4 * luna);
    g.fillStyle = hsl(hc - 10, 45, 7 + 4 * luna); g.fill(davanti);
    if (frontT > 0) {   // le vene di luce che salgono dal tronco fino alla chioma, che si accende ciuffo dopo ciuffo
      if (nAcc) {
        const fa = (0.9 + s.alti * 0.6) * (1 - 0.5 * uomo);
        g.globalCompositeOperation = 'lighter';
        if (uomo < 1) for (const c of lumi) luce(g, c[0], c[1], Math.min(c[2] * 3, U * 0.12 / kO), lerp(95, 35, aut), 0.32 * fa * (1 - uomo) * fogl);   // nel primo piano finale costerebbero troppo
        g.globalCompositeOperation = 'source-over';
        // i ciuffi accesi sono in tre gruppi: di solito dello stesso verde, d'autunno oro, arancio e rosso, in primavera verdi teneri
        accesi.forEach((p, j) => bordo(p, hsl(lerp(lerp(85 + 30 * Math.sin(tn * 0.5), [52, 32, 12][j], aut), 100 + 12 * j, pri), 100, 60), fa * 1.1));
        accesi.forEach((p, j) => { g.fillStyle = hsl(lerp(lerp(100 - 10 * uomo, [44, 24, 6][j], aut), 82 + 10 * j, pri), lerp(70, 88, aut), 17 + 6 * s.bassi - 6 * uomo + 8 * aut + 6 * pri); g.fill(p); });
      }
      const vene = new Path2D();
      for (const [x, y, x2, y2, , , D] of Q.seg) if (D < frontT) { vene.moveTo(x, y); const k = clamp((frontT - D) / 0.4, 0, 1); vene.lineTo(lerp(x, x2, k), lerp(y, y2, k)); }
      neonLeggero(g, vene, hsl(lerp(52, 190, inv), 100, 62), w * lw * 1.3, (0.7 + s.medi * 0.6) * (1 - 0.5 * uomo) * (1 - 0.55 * inv));
    }
    if (inv > 0.01) {   // inverno: la neve posata sui rami e la brina che luccica
      g.strokeStyle = hsl(205, 60, 93, 0.9 * inv); g.lineWidth = 0.03; g.stroke(Q.neve);
      g.globalCompositeOperation = 'lighter';
      Q.seg.forEach(([x, y, x2, y2], i) => { if (i % 2) return; const tw = Math.pow(Math.abs(Math.sin(tn * (1.2 + hash(i) * 2) + i)), 6); luce(g, (x + x2) / 2, (y + y2) / 2, 0.05 + 0.07 * tw, 200, inv * (0.25 + 0.75 * tw)); });
      g.globalCompositeOperation = 'source-over';
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    // autunno: le foglie si staccano dalla chioma, scendono dondolando e restano per terra finché non le copre la neve
    if (stA > 0.04 && stA < 0.6) {
      const fo = [new Path2D(), new Path2D()], ve = new Path2D(), e0 = tn - s.inizi[4], la = 1 - fra(stA, 0.46, 0.58);
      for (let j = 0; j < 64; j++) {
        const c = Q.ciuffi[(j * 7 + 3) % Q.ciuffi.length], e = e0 - 1.2 - hash(j * 1.7 + 5) * 5.4;
        if (e <= 0) continue;
        const terra = 0.03 + hash(j + 40) * 0.06, giu = Math.min(e, (c[1] - terra) / 0.8);   // cade a 0,8 al secondo, poi resta dov'è
        const X = c[0] + 0.3 * Math.sin(giu * 1.9 + j) * Math.min(1, giu) + 0.13 * giu * (hash(j + 9) - 0.3), [x, y] = S(X, c[1] - 0.8 * giu);
        if (x < -20 || x > L + 20 || y > A + 20) continue;
        foglia(fo[j % 2], ve, x, y, j * 2.4 + giu * 2.6 * (j % 2 ? 1 : -1), kO * (0.11 + 0.05 * hash(j + 77)));
      }
      g.globalAlpha = la;
      g.fillStyle = hsl(34, 90, 30); g.fill(fo[0]); g.fillStyle = hsl(8, 85, 27); g.fill(fo[1]);
      g.globalAlpha = 1;
      neonLeggero(g, fo[0], hsl(46, 100, 60), w * 0.6, la * (0.7 + s.alti * 0.5));
      neonLeggero(g, fo[1], hsl(18, 100, 58), w * 0.6, la * (0.7 + s.alti * 0.5));
    }
    if (frontR > 0 && frontR < 3) {   // l'onda di luce per terra quando il vischio tocca il suolo
      const q = S(1.07, 0), p = new Path2D(); p.ellipse(q[0], q[1], frontR * kO, frontR * kO * 0.12, 0, 0, TAU);
      neon(g, p, hsl(70, 100, 65), w * 1.2, (1 - frontR / 3) * 1.2);
    }
    // le lettere ogham che salgono lungo le vene
    if (frontT > 0 && frontT < Q.fine + 2) {
      const og = new Path2D();
      Q.catene.forEach((c, ci) => {
        for (let j = 0; j < 7; j++) {
          const q = lungoCatena(c, frontT - 0.15 - j * 0.3);
          if (!q) continue;
          const [x, y] = S(q[0], q[1]);
          letteraOgham(og, x, y, q[2], -q[3], kO * 0.07, (ci * 5 + j * 3) % 20);
        }
      });
      neon(g, og, hsl(48, 100, 70), Math.max(1, kO * 0.008), 1 + s.colpo * 0.5);
    }

    // il druido bianco: arriva, sale sul ramo, alza il falcetto e taglia il vischio
    if (ts > 23.3 && uomo < 1) {   // nell'ultimo atto si fa da parte: sparisce
      let X, Y, passo = 0, braccio = -0.5;
      if (ts < 25.5) { const u = (ts - 23.3) / 2.2; X = lerp(-1.6, -0.34, u); Y = 0; passo = u * 14; }
      else if (ts < 27.3) { const u = liscio((ts - 25.5) / 1.8); X = lerp(-0.34, 0.08, u); Y = u * (pianoRamo(0.12) + 0.06); passo = u * 9; braccio = 1.2; }
      else if (ts < 28.4) { const u = (ts - 27.3) / 1.1; X = lerp(0.12, 0.66, u); Y = pianoRamo(X) + 0.06; passo = u * 7; braccio = 0.2; }
      else { X = 0.66; Y = pianoRamo(X) + 0.06; braccio = lerp(0.3, 1.45, fra(ts, 28.4, 29.3)) + 0.06 * Math.sin(ts * 9) * (ts < 30.2 ? 1 : 0) - 1.1 * fra(ts, 30.25, 30.5) + 1.3 * fra(ts, 30.8, 32); }
      const [x, y] = S(X, Y), k = kO * 0.42, p = new Path2D(), Qd = sagomaDruido(p, x, y, k, 1, passo);
      g.globalAlpha = 1 - uomo; g.fillStyle = hsl(45, 25, 78); g.fill(p);
      neon(g, p, hsl(200, 60, 85), Math.max(1, k * 0.012), (0.5 + 0.3 * luna) * (1 - uomo), false);
      const sp = Qd(0.06, -0.7), mano = [sp[0] + Math.cos(braccio) * k * 0.32, sp[1] - Math.sin(braccio) * k * 0.32];
      const br = new Path2D(); br.moveTo(sp[0], sp[1]); br.lineTo(mano[0], mano[1]);
      g.globalAlpha = 1 - uomo; g.strokeStyle = hsl(45, 25, 78); g.lineWidth = Math.max(2, k * 0.07); g.stroke(br); g.globalAlpha = 1;
      // il falcetto d'oro
      const c = [mano[0] + Math.cos(braccio) * k * 0.1, mano[1] - Math.sin(braccio) * k * 0.1], a0 = Math.atan2(mano[1] - c[1], mano[0] - c[0]);
      const fa = new Path2D(); fa.moveTo(mano[0], mano[1]); fa.arc(c[0], c[1], k * 0.1, a0, a0 + 3.4);
      neon(g, fa, hsl(46, 100, 60), Math.max(1, k * 0.02), (1 + s.colpo * 0.6) * (1 - uomo));
      if (ts > 30.2 && ts < 30.9) { g.globalCompositeOperation = 'lighter'; luce(g, c[0], c[1], k * 0.6, 48, 1 - Math.abs(ts - 30.5) / 0.4); g.globalCompositeOperation = 'source-over'; }
    }
    // il vischio: brilla sul ramo, cade piano dopo il taglio, resta per terra
    if (ts > 12 && uomo < 1) {
      const u = clamp((ts - 30.5) / 3.4, 0, 1), VX = 1.0 + 0.1 * Math.sin(u * 7) * u, VY = lerp(1.15, 0.1, Math.pow(u, 1.6)), rot = Math.sin(u * 6) * 0.5 * u + u * 0.6;
      const [x, y] = S(VX, VY), p = new Path2D(), fo = new Path2D(), bacche = vischio(p, fo, x, y, kO, rot), al = 1 - uomo;
      g.globalAlpha = al; g.fillStyle = hsl(75, 60, 55, 0.55); g.fill(fo); g.globalAlpha = 1;
      neon(g, p, hsl(60, 90, 62), Math.max(1, kO * 0.006), al * (0.6 + 0.5 * luna));
      neon(g, fo, hsl(85, 100, 62), Math.max(1, kO * 0.003), al * (0.5 + s.alti * 0.5), false);
      g.globalCompositeOperation = 'lighter';
      luce(g, x, y - kO * 0.1, kO * 0.35 * (1 + s.bassi * 0.3), 70, al * (0.25 + 0.35 * luna + 0.5 * (u > 0 && u < 1 ? 1 : 0)));
      for (const [bx, by] of bacche) luce(g, bx, by, kO * 0.02 * (1 + s.alti), 60, al);
      g.globalCompositeOperation = 'source-over';
      if (u > 0 && u < 1 && Math.random() < 0.8) st.brilli.push({ x: x + (Math.random() - 0.5) * kO * 0.25, y: y + (Math.random() - 0.5) * kO * 0.15, v: 1, h: 50 + Math.random() * 40 });
    }

    // i tronchi davanti alla quercia
    tronchi(st.tronchi.filter(q => q.Z <= Zo));

    // l'Uomo Verde: le foglie volano dalla chioma e formano un volto, che apre gli occhi
    if (uomo > 0) {
      const fx = 0, fy = 1.95, sv = 0.62 * (1 + s.bassi * 0.03), [vx, vy] = S(fx, fy), R = sv * kO;
      const ombra = g.createRadialGradient(vx, vy, R * 0.6, vx, vy, Math.max(L, A) * 0.75);
      ombra.addColorStop(0, 'rgba(0,4,2,0)'); ombra.addColorStop(1, `rgba(0,3,2,${0.75 * uomo})`);
      g.fillStyle = ombra; g.fillRect(0, 0, L, A);
      g.globalCompositeOperation = 'lighter'; luce(g, vx, vy, R * 1.7, 110, 0.4 * uomo * (1 + s.bassi * 0.4)); g.globalCompositeOperation = 'source-over';
      const ma = new Path2D(); ma.ellipse(vx, vy - R * 0.08, R * 0.92, R * 1.2, 0, 0, TAU);
      g.fillStyle = hsl(120, 55, 6, 0.85 * uomo); g.fill(ma);
      const fo = new Path2D(), vene = new Path2D(), n = VOLTO.length;
      VOLTO.forEach(([u, v, a, gr], i) => {
        const arrivo = 48.6 + (i / n) * 4.4, k = liscio((ts - arrivo + 2) / 2);
        if (k <= 0) return;
        const cf = Q.ciuffi[(i * 7) % Q.ciuffi.length], x0 = cf[0], y0 = cf[1];
        const x1 = fx + u * sv, y1 = fy + v * sv, xm = (x0 + x1) / 2 + Math.sin(i) * 0.5, ym = Math.max(y0, y1) + 0.6;
        const X = lerp(lerp(x0, xm, k), lerp(xm, x1, k), k), Y = lerp(lerp(y0, ym, k), lerp(ym, y1, k), k);
        const resp = 1 + 0.06 * Math.sin(tn * 1.3 + i) * k + s.v[(i * 3) % 48] * 0.08;
        const [x, y] = S(X, Y);
        foglia(fo, vene, x, y, -(a * Math.PI / 180) + (1 - k) * (i % 2 ? 4 : -4), gr * R * resp);
      });
      g.fillStyle = hsl(112, 60, 13); g.fill(fo);
      neon(g, fo, hsl(95 + 25 * Math.sin(tn * 0.6), 100, 55), w * 1.1, 0.7 + s.medi * 0.6, false);
      neon(g, vene, hsl(55, 100, 62), w * 0.6, 0.6 + s.alti * 0.5, false);
      // gli occhi e la bocca
      const apri = fra(ts, 54.3, 56) * (1 - 0.95 * clamp(1 - Math.abs(ts - 58.4) / 0.15, 0, 1)) * (1 - 0.95 * sof * clamp(1 - Math.abs((tn % 4.7) - 2.3) / 0.14, 0, 1)), guarda = Math.sin(tn * 0.9) * 0.05;
      const occhi = new Path2D();
      for (const e of [-1, 1]) {
        const [ex, ey] = S(fx + e * 0.33 * sv, fy + 0.03 * sv), ew = 0.17 * R, eh = 0.09 * R * apri + 0.004 * R;
        const oc = new Path2D();   // un tracciato per occhio: riempiendo il secondo non si spegne il primo
        oc.moveTo(ex - ew, ey); oc.quadraticCurveTo(ex, ey - eh * 2, ex + ew, ey); oc.quadraticCurveTo(ex, ey + eh * 2, ex - ew, ey); oc.closePath();
        occhi.addPath(oc);
        if (apri > 0.05) {
          g.fillStyle = '#020803'; g.fill(oc);
          g.globalCompositeOperation = 'lighter';
          luce(g, ex + guarda * R, ey, eh * 2.2 * (1 + s.colpo * 0.4), 45, apri);
          luce(g, ex + guarda * R, ey, R * 0.35, 90, 0.25 * apri);
          g.globalCompositeOperation = 'source-over';
          g.fillStyle = '#000'; g.beginPath(); g.ellipse(ex + guarda * R, ey, ew * 0.12, Math.min(eh * 0.9, ew * 0.4), 0, 0, TAU); g.fill();
        }
      }
      neon(g, occhi, hsl(70, 100, 60), w * 1.2, uomo * (0.8 + s.colpo * 0.5));
      const [bx, by] = S(fx, fy - 0.52 * sv), bocca = new Path2D();
      bocca.ellipse(bx, by, (0.16 + 0.03 * sof) * R, (0.03 + 0.05 * s.bassi + 0.055 * sof) * R * uomo, 0, 0, TAU);
      g.fillStyle = '#010402'; g.fill(bocca); neon(g, bocca, hsl(100, 100, 55), w, uomo * 0.7, false);
      // atto VII: il soffio verde. Dalla bocca escono i racemi, che crescono, mettono foglie e fioriscono
      if (sof > 0.01) {
        const G = RACEMI.lun * clamp((sofA - 0.02) / 0.7, 0, 1) + 0.01, st0 = new Path2D(), st1 = new Path2D(), fo = new Path2D(), ve = new Path2D(), fiori = new Path2D(), punte = [], cuori = [];
        for (const m of [1, -1]) {
          RACEMI.steli.forEach(({ pts, liv }, n) => {
            if (pts[0][2] >= G) return;
            const p = liv ? st1 : st0;
            p.moveTo(vx + pts[0][0] * R * m, vy - pts[0][1] * R);
            let i = 1;
            for (; i < pts.length && pts[i][2] <= G; i++) p.lineTo(vx + pts[i][0] * R * m, vy - pts[i][1] * R);
            if (i < pts.length) punte.push([vx + pts[i - 1][0] * R * m, vy - pts[i - 1][1] * R, 1]);   // la punta che cresce
            if (!liv) for (let b = 0; b < 3; b++) { const q = pts[Math.floor(((tn * 0.16 + b / 3 + n * 0.2) % 1) * pts.length)]; if (q[2] < G) punte.push([vx + q[0] * R * m, vy - q[1] * R, 0.6]); }   // la linfa che corre
          });
          for (const [x, y, a, gr, d] of RACEMI.foglie) {
            const k = liscio((G - d) / 0.5);
            if (k > 0) foglia(fo, ve, vx + x * R * m, vy - y * R, (m > 0 ? -a : Math.PI + a) + Math.sin(tn * 1.1 + x * 5) * 0.08, gr * R * k * (1 + s.v[Math.floor(d * 7) % 48] * 0.15));
          }
          for (const [x, y, d, liv] of RACEMI.gemme) {
            const k = liscio((G - d) / 0.6);
            if (k <= 0) continue;
            const px = vx + x * R * m, py = vy - y * R, rr = R * (liv > 1 ? 0.05 : 0.1) * k * (1 + s.colpo * 0.2);
            if (liv < 2) for (let j = 0; j < 3; j++) spirale(fiori, px, py, rr * 0.08, rr, 0.8, j * TAU / 3 + tn * 0.7 * m, m);
            cuori.push([px, py, rr, liv]);
          }
        }
        neon(g, st0, hsl(86, 100, 58), w * 1.8, sof * (0.8 + s.bassi * 0.5));
        neonLeggero(g, st1, hsl(108 + 20 * Math.sin(tn * 0.5), 100, 58), w * 1.1, sof * (0.75 + s.medi * 0.5));
        g.fillStyle = hsl(112, 60, 12, sof); g.fill(fo);
        neon(g, fo, hsl(96, 100, 56), w * 0.9, sof * (0.65 + s.medi * 0.5), false);
        g.strokeStyle = hsl(55, 100, 62, 0.55 * sof); g.lineWidth = Math.max(1, w * 0.45); g.stroke(ve);
        neonLeggero(g, fiori, hsl(46, 100, 64), w * 0.8, sof * (0.8 + s.alti * 0.6));
        g.globalCompositeOperation = 'lighter';
        luce(g, bx, by, R * 0.4 * (1 + s.bassi * 0.4), 100, 0.5 * sof);
        for (const [x, y, k] of punte) luce(g, x, y, R * 0.07 * k * (1 + s.colpo * 0.5), 70, sof);
        for (const [x, y, rr, liv] of cuori) luce(g, x, y, liv > 1 ? rr * 1.6 : rr * 0.7, liv > 1 ? 60 : 45, sof * (0.7 + s.alti * 0.5));
        g.globalCompositeOperation = 'source-over';
      }
    }

    if (inv > 0.01) {   // inverno: i cristalli di neve più grandi scendono girando
      const cr = new Path2D();
      for (let j = 0; j < 8; j++) {
        const x = (hash(j * 4.1 + 400) * 0.9 + 0.05) * L + Math.sin(tn * 0.4 + j * 2) * U * 0.04, y = ((hash(j * 2.7 + 410) + tn * (0.035 + 0.02 * hash(j + 420))) % 1.1 - 0.05) * A;
        const rr = U * (0.018 + 0.016 * hash(j + 430)), rot = tn * 0.3 * (j % 2 ? 1 : -1) + j;
        for (let b = 0; b < 6; b++) {
          const a = rot + b * TAU / 6, c = Math.cos(a), sn = Math.sin(a);
          cr.moveTo(x, y); cr.lineTo(x + c * rr, y + sn * rr);
          for (const u of [0.45, 0.72]) for (const e of [-1, 1]) { const a2 = a + e * 1.05; cr.moveTo(x + c * rr * u, y + sn * rr * u); cr.lineTo(x + c * rr * u + Math.cos(a2) * rr * 0.28, y + sn * rr * u + Math.sin(a2) * rr * 0.28); }
        }
      }
      neonLeggero(g, cr, hsl(195, 90, 82), w * 0.7, inv * (0.7 + s.alti * 0.5));
    }
    // lucciole: vagano nel bosco, poi si raccolgono attorno alla quercia e al volto
    g.globalCompositeOperation = 'lighter';
    if (inv > 0.01) for (let j = 0; j < 130; j++) {   // la neve
      const x = ((hash(j * 2.1 + 310) + Math.sin(tn * 0.5 + j) * 0.012 + tn * 0.006) % 1) * L, y = ((hash(j * 3.3 + 320) + tn * (0.05 + 0.07 * hash(j + 300))) % 1) * A;
      luce(g, x, y, U * (0.004 + 0.007 * hash(j + 330)), 205, inv * (0.5 + 0.4 * hash(j + 340)));
    }
    if (pri > 0.01) {   // primavera: i fiori sulla chioma nuova e i petali nel vento
      Q.ciuffi.forEach((c, i) => {
        const k = i % 2 ? 0 : fra(stA, 0.72 + 0.12 * hash(i * 3.1), 0.8 + 0.12 * hash(i * 3.1));
        if (k > 0) for (let j = 0; j < 3; j++) { const [x, y] = S(c[0] + (hash(i * 7 + j) - 0.5) * c[2] * 1.5, c[1] + (hash(i * 9 + j) - 0.5) * c[2] * 1.5); luce(g, x, y, kO * 0.055 * k * (1 + s.alti * 0.6), j === 1 ? 50 : 335, pri * 0.9); }
      });
      for (let j = 0; j < 46; j++) luce(g, ((hash(j * 2.3 + 500) + tn * 0.02 + Math.sin(tn * 0.6 + j) * 0.01) % 1) * L, ((hash(j * 3.9 + 510) + tn * (0.03 + 0.03 * hash(j + 520))) % 1) * A, U * 0.006, 340, pri * 0.7);
    }
    if (stA > 0.66 && uomo < 1) for (let j = 0; j < 60; j++) {   // dopo l'inverno il prato resta fiorito, fino al volto
      const k = fra(stA, 0.68 + 0.22 * hash(j * 1.9 + 600), 0.76 + 0.22 * hash(j * 1.9 + 600)) * (1 - uomo), q = k > 0 && P((hash(j * 3.7 + 610) * 2 - 1) * 4.2, 0.03, Zo - 3 + hash(j * 5.3 + 620) * 5.5);
      if (q) luce(g, q[0], q[1], Math.min(U * 0.02, q[2] * 0.07) * k * (1 + s.alti * 0.5), [335, 50, 285, 190, 20][j % 5], 0.85 * k);
    }
    const raduna = fra(ts, 14, 24) * (1 - 0.3 * fra(ts, 34, 40));
    st.lucciole.forEach((q, i) => {
      let X = q.X + Math.sin(tn * 0.5 + q.f) * 0.5, Y = q.Y + Math.sin(tn * 0.7 + q.f * 2) * 0.3, Z = q.Z + Math.cos(tn * 0.4 + q.f) * 0.5;
      const a = q.f + tn * (0.15 + q.k * 0.2), rr = 1.4 + q.k * 1.8;
      const gx = Math.cos(a) * rr, gy = lerp(2.4, 1.95, uomo) + Math.sin(a * 1.3) * lerp(1.6, 1.2, uomo), gz = Zo - 0.6 + Math.sin(a) * 0.8;
      const kk = Math.max(raduna, uomo);
      X = lerp(X, gx, kk); Y = lerp(Y, gy, kk); Z = lerp(Z, gz, kk);
      const p = P(X, Y, Z); if (!p || p[0] < -50 || p[0] > L + 50 || p[1] < -50 || p[1] > A + 50) return;
      const bl = Math.pow(Math.max(0, Math.sin(tn * (1.5 + q.k) + q.f * 5)), 3);
      luce(g, p[0], p[1], Math.min(U * 0.035, p[2] * 0.065) * (1 + s.alti), 75 + q.k * 30, (0.3 + bl) * (1 - 0.85 * inv));
    });
    // scintille d'oro del vischio che cade
    for (let i = st.brilli.length - 1; i >= 0; i--) {
      const b = st.brilli[i]; b.y += s.dt * U * 0.03; b.v -= s.dt * 0.7;
      if (b.v <= 0 || st.brilli.length > 200) { st.brilli.splice(i, 1); continue; }
      luce(g, b.x, b.y, U * 0.008 * b.v, b.h, b.v);
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// ---------- Awen del bardo: tre gocce, i tre raggi, l'ogham, i tre mondi, l'arpa ----------
// Si disegna in «unità»: 1 = il lato corto della tela, (0,0) è il centro; la camera ingrandisce e sale.
// il simbolo dell'Awen: tre punti, tre raggi /|\ e tre cerchi; k1 raggi, k2 cerchi (0-1)
const AWEN_PUNTI = [[-0.18, -0.58], [0, -0.7], [0.18, -0.58]], AWEN_CIME = [[-0.15, -0.4], [0, -0.5], [0.15, -0.4]], AWEN_PIEDI = [[-0.55, 0.6], [0, 0.7], [0.55, 0.6]];
function simboloAwen(g, x, y, R, k1, k2, w, fz, s, h0) {
  const raggi = new Path2D();
  for (let i = 0; i < 3; i++) {
    if (k1 <= 0) break;
    const [ax, ay] = AWEN_CIME[i], [bx, by] = AWEN_PIEDI[i], ex = lerp(ax, bx, k1), ey = lerp(ay, by, k1);
    const dx = ex - ax, dy = ey - ay, n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, w0 = 0.012, w1 = lerp(0.012, 0.05, k1);
    raggi.moveTo(x + (ax + nx * w0) * R, y + (ay + ny * w0) * R); raggi.lineTo(x + (ex + nx * w1) * R, y + (ey + ny * w1) * R);
    raggi.lineTo(x + (ex - nx * w1) * R, y + (ey - ny * w1) * R); raggi.lineTo(x + (ax - nx * w0) * R, y + (ay - ny * w0) * R); raggi.closePath();
  }
  if (k1 > 0) { g.fillStyle = hsl(h0 + 10, 100, 75, 0.55 * fz); g.fill(raggi); neon(g, raggi, hsl(h0, 100, 62), w * 1.2, fz * (0.9 + s.bassi * 0.6)); }
  if (k2 > 0) {
    const cc = new Path2D();
    [0.88, 1.0, 1.12].forEach((r, i) => { const a0 = -Math.PI / 2 + i * 0.6; cc.moveTo(x + Math.cos(a0) * r * R, y + Math.sin(a0) * r * R); cc.arc(x, y, r * R, a0, a0 + TAU * k2); });
    neon(g, cc, hsl(h0 + 25, 100, 62), w, fz * (0.7 + s.medi * 0.6));
  }
}
// i tre mondi: ognuno dentro il suo cerchio
function mondo(g, tipo, x, y, r, ts, s, w, fz) {
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  const f = g.createLinearGradient(0, y - r, 0, y + r);
  if (tipo === 0) {   // il cielo: stelle, falce di luna, uccelli, vento a spirale
    f.addColorStop(0, '#0a0a3a'); f.addColorStop(1, '#5a2a8a'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) luce(g, x + (hash(i) * 2 - 1) * r, y + (hash(i + 40) * 2 - 1) * r, r * 0.05 * (0.6 + s.alti), 200 + i * 9, fz * (0.4 + 0.5 * Math.abs(Math.sin(ts * 1.5 + i))));
    g.globalCompositeOperation = 'source-over';
    const p = new Path2D(), lx = x + r * 0.35, ly = y - r * 0.35, m = r * 0.16;
    p.arc(lx, ly, m, -1.797, 1.797); p.arc(lx - m * 0.45, ly, m, 1.344, -1.344, true); p.closePath();
    g.fillStyle = hsl(50, 80, 85, fz); g.fill(p);
    const u = new Path2D();
    for (let i = 0; i < 4; i++) { const bx = x + (((ts * 0.06 + i * 0.27) % 1.2) - 0.6) * 2 * r, by = y + r * (0.1 + 0.12 * Math.sin(i * 2 + ts * 0.5)), al = Math.sin(ts * 7 + i) * 0.35, k = r * 0.07; u.moveTo(bx - k, by - k * al); u.quadraticCurveTo(bx - k * 0.4, by - k * 0.3, bx, by); u.quadraticCurveTo(bx + k * 0.4, by - k * 0.3, bx + k, by - k * al); }
    spirale(u, x - r * 0.35, y + r * 0.45, r * 0.02, r * 0.2, 1.6, ts * 0.8, 1);
    neon(g, u, hsl(190, 100, 75), w * 0.8, fz * (0.7 + s.medi * 0.5));
  } else if (tipo === 1) {   // il mare: onde e il salmone della sapienza che salta
    f.addColorStop(0, '#0a5070'); f.addColorStop(1, '#021028'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    const o = new Path2D();
    for (let j = 0; j < 5; j++) { const yy = y - r * 0.15 + j * r * 0.22; for (let i = 0; i <= 24; i++) { const xx = x - r + i / 24 * 2 * r, ww = yy + Math.sin(i * 0.8 + ts * (1.6 + j * 0.3) + j) * r * 0.04 * (1 + s.bassi); i ? o.lineTo(xx, ww) : o.moveTo(xx, ww); } }
    neon(g, o, hsl(185, 100, 60), w * 0.8, fz * (0.6 + s.medi * 0.5), false);
    const u = ((ts * 0.3) % 1.4), sx = x - r * 0.7 + u * r * 1.0, sy = y + r * 0.1 - Math.sin(Math.min(1, u) * Math.PI) * r * 0.6, ang = Math.cos(Math.min(1, u) * Math.PI) * -0.9;
    if (u < 1) {
      const c = Math.cos(ang), sn = Math.sin(ang), k = r * 0.14, P = (a, b) => [sx + (a * c - b * sn) * k, sy + (a * sn + b * c) * k], pe = new Path2D();
      linea(pe, [P(1.3, 0), P(0.5, -0.42), P(-0.6, -0.3), P(-1.1, 0), P(-1.6, -0.4), P(-1.5, 0), P(-1.6, 0.4), P(-1.1, 0), P(-0.6, 0.3), P(0.5, 0.38)]); pe.closePath();
      g.fillStyle = hsl(15, 80, 45, fz); g.fill(pe); neon(g, pe, hsl(30, 100, 65), w * 0.8, fz);
      g.globalCompositeOperation = 'lighter'; const e = P(0.8, -0.1); luce(g, e[0], e[1], k * 0.25, 50, fz); g.globalCompositeOperation = 'source-over';
    }
  } else {   // la terra: colline, la quercia, le pietre, il sole
    f.addColorStop(0, '#f0a040'); f.addColorStop(0.5, '#a04060'); f.addColorStop(1, '#1a3010'); g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.globalCompositeOperation = 'lighter'; luce(g, x - r * 0.3, y - r * 0.1, r * 0.5 * (1 + s.bassi * 0.3), 40, fz * 0.9); g.globalCompositeOperation = 'source-over';
    const c = new Path2D(); c.moveTo(x - r, y + r);
    for (let i = 0; i <= 20; i++) c.lineTo(x - r + i / 10 * r, y + r * (0.2 + 0.12 * Math.sin(i * 0.5 + 1)));
    c.lineTo(x + r, y + r); c.closePath();
    g.fillStyle = hsl(120, 50, 12, fz); g.fill(c);
    const d = new Path2D(), qx = x + r * 0.3, qy = y + r * 0.12;
    d.moveTo(qx, qy); d.lineTo(qx, qy - r * 0.3);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.45; d.moveTo(qx, qy - r * 0.22); d.lineTo(qx + Math.cos(a) * r * 0.22, qy - r * 0.22 + Math.sin(a) * r * 0.22); }
    cerchio(d, qx, qy - r * 0.42, r * 0.2 * (1 + s.medi * 0.15));
    for (let i = 0; i < 3; i++) d.rect(x - r * 0.62 + i * r * 0.14, y + r * 0.08, r * 0.06, r * 0.16);
    g.fillStyle = hsl(110, 60, 10, fz); g.fill(d);
    neon(g, d, hsl(95, 100, 60), w * 0.8, fz * (0.7 + s.medi * 0.5), false);
    neon(g, c, hsl(80, 100, 55), w * 0.8, fz * 0.6, false);
  }
  g.restore();
  const b = new Path2D(); cerchio(b, x, y, r);
  neon(g, b, hsl([210, 185, 95][tipo], 100, 65), w * 1.2, fz * (0.8 + s.bassi * 0.5));
}
// l'arpa celtica: colonna, collo a S, cassa armonica, corde che vibrano con la musica. k fa comparire tutto (0-1)
function arpa(g, x, y, H, k, ts, s, w, st) {
  const P = (a, b) => [x + a * H, y + b * H];
  const colonna = new Path2D(), collo = new Path2D(), cassa = new Path2D(), nodi = new Path2D(), corde = new Path2D();
  const c0 = P(-0.42, 0.5), c1 = P(-0.5, -0.42), cm = P(-0.64, 0.02);
  colonna.moveTo(c0[0], c0[1]); colonna.quadraticCurveTo(cm[0], cm[1], c1[0], c1[1]);
  const n1 = P(-0.22, -0.66), n2 = P(0.16, -0.12), n3 = P(0.42, -0.36);
  collo.moveTo(c1[0], c1[1]); collo.bezierCurveTo(n1[0], n1[1], n2[0], n2[1], n3[0], n3[1]);
  // la cassa: più larga in basso
  const b0 = P(-0.36, 0.5), b1 = P(0.42, -0.36), dx = b1[0] - b0[0], dy = b1[1] - b0[1], nl = Math.hypot(dx, dy), nx = dy / nl, ny = -dx / nl;
  cassa.moveTo(b1[0], b1[1]); cassa.lineTo(b0[0], b0[1]); cassa.lineTo(b0[0] - nx * H * 0.17, b0[1] - ny * H * 0.17); cassa.quadraticCurveTo(lerp(b0[0], b1[0], 0.5) - nx * H * 0.14, lerp(b0[1], b1[1], 0.5) - ny * H * 0.14, b1[0] - nx * H * 0.05, b1[1] - ny * H * 0.05); cassa.closePath();
  // intreccio celtico sulla colonna
  for (const fa of [0, Math.PI]) for (let i = 0; i <= 40; i++) {
    const u = i / 40, bx = (1 - u) * (1 - u) * c0[0] + 2 * u * (1 - u) * cm[0] + u * u * c1[0], by = (1 - u) * (1 - u) * c0[1] + 2 * u * (1 - u) * cm[1] + u * u * c1[1];
    const o = Math.sin(u * TAU * 4 + fa + ts * 0.8) * H * 0.025;
    i ? nodi.lineTo(bx + o, by) : nodi.moveTo(bx + o, by);
  }
  for (let i = 0; i < 4; i++) { const u = 0.2 + i * 0.2, px = lerp(b0[0], b1[0], u) - nx * H * 0.07, py = lerp(b0[1], b1[1], u) - ny * H * 0.07; spirale(nodi, px, py, H * 0.005, H * 0.035, 1.5, ts * 0.5 + i, i % 2 ? 1 : -1); }
  // il collo come bezier: altezza alla x data (cerco per punti)
  const neck = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30, a = 1 - u; neck.push([a * a * a * c1[0] + 3 * a * a * u * n1[0] + 3 * a * u * u * n2[0] + u * u * u * n3[0], a * a * a * c1[1] + 3 * a * a * u * n1[1] + 3 * a * u * u * n2[1] + u * u * u * n3[1]]); }
  const altoA = xx => { for (let i = 1; i < neck.length; i++) if (neck[i][0] >= xx) { const q = (xx - neck[i - 1][0]) / (neck[i][0] - neck[i - 1][0] || 1); return lerp(neck[i - 1][1], neck[i][1], q); } return neck[neck.length - 1][1]; };
  const N = 16, note = [];
  for (let i = 0; i < N; i++) {
    if (i / N > k * 1.3 - 0.3) break;
    const xx = lerp(b0[0], b1[0], 0.06 + i / N * 0.86), y0 = altoA(xx) + H * 0.02, y1 = lerp(b0[1], b1[1], (xx - b0[0]) / dx);
    const v = s.v[Math.min(47, 2 + i * 2.6 | 0)], amp = H * 0.03 * v * v * 2, f = ts * 40 + i * 1.7;
    for (let j = 0; j <= 12; j++) { const u = j / 12, xo = Math.sin(Math.PI * u) * Math.sin(f) * amp; j ? corde.lineTo(xx + xo, lerp(y0, y1, u)) : corde.moveTo(xx + xo, y0); }
    if (v > 0.38 && Math.random() < v * 0.3) note.push([xx, lerp(y0, y1, 0.3 + Math.random() * 0.5), 140 + i * 14]);
  }
  g.globalAlpha = k; g.fillStyle = '#1a0c24'; g.fill(cassa); g.globalAlpha = 1;
  neon(g, cassa, hsl(32, 100, 58), w * 1.4, k * (0.8 + s.bassi * 0.5));
  neon(g, colonna, hsl(42, 100, 60), w * 3, k * (0.8 + s.bassi * 0.4));
  neon(g, collo, hsl(42, 100, 60), w * 3, k * (0.8 + s.bassi * 0.4));
  neon(g, nodi, hsl(170, 100, 60), w * 0.9, k * (0.6 + s.medi * 0.6), false);
  neon(g, corde, hsl(55, 100, 80), w * 0.6, 0.6 + s.alti * 0.8, false);
  for (const nt of note) st.note.push({ x: nt[0], y: nt[1], vx: (Math.random() - 0.3) * H * 0.3, vy: -H * (0.1 + Math.random() * 0.2), v: 1, h: nt[2] });
}
// atto VII: un uccello di Rhiannon visto dall'alto, in (x,y), che vola verso (dx,dy): sottile come una rondine,
// con la testa, le ali a falce (ap, 0-1, è quanto sono aperte) e la coda a forbice. I nastri della coda li disegna la scena.
function uccelloRhiannon(g, x, y, dx, dy, b, ap, h, w, fz) {
  const Q = (a, c) => [x + (dx * a - dy * c) * b, y + (dy * a + dx * c) * b];
  const corpo = new Path2D(), ali = new Path2D(), penne = new Path2D();
  corpo.moveTo(...Q(1.32, 0)); corpo.lineTo(...Q(1.05, 0.07)); corpo.quadraticCurveTo(...Q(0.95, 0.17), ...Q(0.8, 0.12)); corpo.quadraticCurveTo(...Q(0.3, 0.25), ...Q(-0.5, 0.1));
  corpo.lineTo(...Q(-1.5, 0.42)); corpo.lineTo(...Q(-0.8, 0)); corpo.lineTo(...Q(-1.5, -0.42)); corpo.lineTo(...Q(-0.5, -0.1));
  corpo.quadraticCurveTo(...Q(0.3, -0.25), ...Q(0.8, -0.12)); corpo.quadraticCurveTo(...Q(0.95, -0.17), ...Q(1.05, -0.07)); corpo.closePath();
  for (const e of [-1, 1]) {
    const tx = -0.5 - 0.55 * (1 - ap), ty = 0.22 + 1.45 * ap;
    ali.moveTo(...Q(0.52, e * 0.14)); ali.quadraticCurveTo(...Q(0.62, e * (0.25 + 0.75 * ap)), ...Q(tx, e * ty));
    ali.quadraticCurveTo(...Q(0.05, e * (0.2 + 0.5 * ap)), ...Q(-0.08, e * 0.14)); ali.closePath();
    for (const u of [0.4, 0.62, 0.82]) { penne.moveTo(...Q(0.28, e * 0.15)); penne.lineTo(...Q(lerp(0.3, tx, u) + 0.12, e * (0.15 + (ty - 0.15) * u * 0.82))); }
  }
  g.fillStyle = hsl(h, 85, 26, 0.85 * fz); g.fill(ali);
  neon(g, ali, hsl(h, 100, 66), w, fz, false);
  g.strokeStyle = hsl(h, 80, 86, 0.6 * fz); g.lineWidth = w * 0.6; g.stroke(penne);
  g.fillStyle = hsl(h + 15, 90, 86, fz); g.fill(corpo);
  neon(g, corpo, hsl(h, 100, 70), w * 0.8, fz, false);
}
// i due orologi (vedi «orologio»): atti di oggi I 0-12, II 12-25, III 25-38, IV 38-53 (nuovo), V 53-66, VI 66-80, VII 80-96 (nuovo)
const ORE_AWEN = [[0, 0], [12, 11], [25, 23], [38, 35], [53, 35], [66, 47], [80, 60], [96, 60]];

scena({
  id: 'awen', nome: 'Awen del bardo', tema: 'Druidi',
  storia: [['Tre gocce di luce', 12], ["I tre raggi dell'Awen", 13], ["L'ogham inciso", 13], ['La finestra di Fionn', 15], ['Terra, mare e cielo', 13], ["L'arpa del bardo", 14], ['Gli uccelli di Rhiannon', 16]],
  foto: 75,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = orologio(tn, ORE_AWEN);
    // atto IV, la finestra di Fionn: le lettere lasciano la pietra e si dispongono sui cinque cerchi; atto VII, gli uccelli di Rhiannon
    const finA = avanti(s, 3), fin = daAtto(s, 3, 1.5) * (1 - fra(ts, 35.4, 37.8)), ucA = avanti(s, 6), uc = daAtto(s, 6, 1.5);
    if (!st.stelle) {
      const r = caso(3131);
      st.stelle = Array.from({ length: 170 }, () => [r(), r(), r()]);
      st.nubi = Array.from({ length: 7 }, () => [r(), r(), r()]);
      st.scintille = []; st.note = [];
    }
    // la camera: ferma sul lago, poi si stringe sull'ogham, poi sale verso il cielo dei tre mondi
    const z = chiave(ts, [[0, 1.0], [11, 1.06], [23, 1.16], [26, 1.0], [35, 1.08], [38.5, 0.95], [47, 1.0], [51, 1.06], [60, 1.12]]) - 0.1 * peso(s, 3, 3) - 0.1 * liscio(ucA * 2);
    const fy = chiave(ts, [[0, 0], [23, 0], [26, 0.0], [35, 0.0], [38.5, -0.68], [60, -0.68]]) - 0.18 * peso(s, 3, 3);
    const Z = U * z, w = Math.max(1, U * 0.0022) / Z, alto = -A / 2 / Z + fy, basso = A / 2 / Z + fy, lato = L / 2 / Z;
    // cielo (in pixel): sale di colore mentre la camera sale
    const sali = fra(ts, 35, 39);
    // sfondo e nubi: quando stanno fermi (quasi sempre) si dipingono una volta su una tela e si ristampano
    const dipingiCielo = c => {
      const cielo = c.createLinearGradient(0, 0, 0, A);
      cielo.addColorStop(0, misto([250, 70, 4], [265, 75, 7], sali)); cielo.addColorStop(1, misto([270, 60, 16], [300, 60, 14], sali));
      c.fillStyle = cielo; c.fillRect(0, 0, L, A);
      c.globalCompositeOperation = 'lighter';
      for (const [x, y, k] of st.nubi) alone(c, x * L, ((y * 1.4 - fy * 0.35) % 1.4 - 0.2) * A, U * (0.3 + k * 0.4), U * (0.2 + k * 0.2), [280, 200, 320][Math.floor(k * 3)], 0.12);
      c.globalCompositeOperation = 'source-over';
    };
    const chiaveCielo = L + 'x' + A + '|' + fy + '|' + sali;
    if (st.cieloK !== chiaveCielo && st.cieloUlt === chiaveCielo) {   // fermo da due fotogrammi: si prepara la tela
      if (!st.cieloC) st.cieloC = document.createElement('canvas');
      st.cieloC.width = L; st.cieloC.height = A;
      dipingiCielo(st.cieloC.getContext('2d')); st.cieloK = chiaveCielo;
    }
    if (st.cieloK === chiaveCielo) g.drawImage(st.cieloC, 0, 0); else dipingiCielo(g);   // in movimento: si dipinge dal vivo
    st.cieloUlt = chiaveCielo;
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, k] of st.stelle) luce(g, x * L, (((y * 1.5 - fy * 0.5) % 1.5 + 1.5) % 1.5 - 0.25) * A, U * 0.004 * (0.4 + k), 200 + k * 100, 0.3 + 0.5 * Math.abs(Math.sin(tn * (0.6 + k) + k * 30)));
    g.globalCompositeOperation = 'source-over';

    g.setTransform(Z, 0, 0, Z, L / 2, A / 2 - fy * Z);
    const yw = 0.27, lago = yw < basso;
    // il simbolo: dove sta e quanto è grande in ogni atto
    const ax = 0, ay = chiave(ts, [[0, -0.1], [23, -0.1], [26, -0.32], [35, -0.32], [38.5, -0.72], [47, -0.72], [50, -1.0], [60, -1.0]]);
    const R = chiave(ts, [[0, 0.27], [23, 0.27], [26, 0.1], [35, 0.1], [38.5, 0.065], [47, 0.065], [50, 0.06], [60, 0.06]]);
    const k1 = fra(ts, 11.3, 15), k2 = fra(ts, 14, 18.5), ill = fra(ts, 17, 20);
    const sale = 0.65 * (1 - fra(ts, 23.3, 26.5) + fra(ts, 38, 41));   // la pietra sale dal lago (e ci torna quando la camera sale ai mondi)
    // tutto ciò che si specchia nel lago
    const scena0 = (fz) => {
      // la riva lontana: colline, il boschetto sacro, tre pietre
      let rv = st.riva;   // dipende solo da «lato»: si rifà solo quando la camera cambia
      if (st.rivaL !== lato) {
        rv = new Path2D(); rv.moveTo(-lato - 0.1, yw);
        for (let i = 0; i <= 40; i++) { const x = -lato + i / 40 * 2 * lato; rv.lineTo(x, yw - 0.03 - 0.05 * Math.pow(rumore(i * 0.25 + 5, 2), 2)); }
        rv.lineTo(lato + 0.1, yw); rv.closePath();
        for (let i = 0; i < 9; i++) { const x = -lato * 0.85 + hash(i + 20) * lato * 0.55 + (i > 4 ? lato * 1.05 : 0), h = 0.05 + hash(i + 31) * 0.06, rr = 0.025 + hash(i + 5) * 0.02; rv.moveTo(x - 0.004, yw - 0.02); rv.lineTo(x - 0.004, yw - h); rv.arc(x, yw - h - rr * 0.7, rr, Math.PI / 2 + 0.2, Math.PI / 2 - 0.2 + TAU); rv.lineTo(x + 0.004, yw - 0.02); rv.closePath(); }
        for (const x of [-0.42, -0.36, 0.4]) rv.rect(x, yw - 0.075, 0.018, 0.06);
        st.riva = rv; st.rivaL = lato;
      }
      g.fillStyle = hsl(255, 40, 7); g.fill(rv);
      neon(g, rv, hsl(280, 80, 60), w * 0.6, fz * 0.3, false);
      // fasci di luce dietro l'Awen
      if (ill > 0) {
        const fa = new Path2D(), rr = R * 3.2;
        for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + tn * 0.05, b = 0.03; fa.moveTo(ax, ay); fa.lineTo(ax + Math.cos(a - b) * rr, ay + Math.sin(a - b) * rr); fa.lineTo(ax + Math.cos(a + b) * rr, ay + Math.sin(a + b) * rr); fa.closePath(); }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(45, 100, 70, 0.07 * ill * fz * (1 + s.bassi)); g.fill(fa);
        luce(g, ax, ay, R * 2.4 * (1 + s.colpo * 0.2), 40, 0.45 * ill * fz); g.globalCompositeOperation = 'source-over';
      }
      if (ts < 23) simboloAwen(g, ax, ay, R, k1, k2, w, fz, s, 42);
      // le tre gocce: cadono e diventano i tre punti
      g.globalCompositeOperation = 'lighter';
      [2.6, 5.0, 7.4].forEach((ta, i) => {
        const [px, py] = AWEN_PUNTI[i], X = ax + px * R, Y = ay + py * R, u = (ts - ta + 1.5) / 1.5;
        if (u < 0) return;
        if (u < 1) {
          const y0 = alto - 0.05, yy = lerp(y0, Y, u * u);
          for (let k = 0; k < 12; k++) luce(g, X, yy - k * 0.03 * u, 0.024 * (1 - k / 13), 48 + k * 8, fz * (1 - k / 13));
          luce(g, X, yy, 0.05, 40, 0.6 * fz);
        } else {
          const e = ts - ta;
          luce(g, X, Y, R * 0.12 * (1 + s.bassi * 0.5 + Math.max(0, 1 - e * 2)), 45, fz);
          luce(g, X, Y, R * 0.045, 60, fz);
          if (e < 1.2) { g.globalCompositeOperation = 'source-over'; const o = new Path2D(); cerchio(o, X, Y, R * (0.05 + e * 0.5)); neon(g, o, hsl(48, 100, 70), w, fz * (1 - e / 1.2)); g.globalCompositeOperation = 'lighter'; }
        }
      });
      g.globalCompositeOperation = 'source-over';
      // la pietra dell'ogham, che sale dal lago
      if (ts > 23.2 && sale < 0.65) {
        g.save(); g.beginPath(); g.rect(-lato - 1, alto - 1, 2 * lato + 2, yw - alto + 1); g.clip(); g.translate(0, sale);
        const sx = 0, sb = yw, sn = new Path2D(), dx = new Path2D(), sp = new Path2D();
        linea(sn, [[-0.12, sb], [-0.005, sb], [0, -0.2], [-0.055, -0.19], [-0.1, -0.13], [-0.13, 0.02]]); sn.closePath();
        linea(dx, [[-0.005, sb], [0.11, sb], [0.115, 0.02], [0.09, -0.13], [0.045, -0.185], [0, -0.2]]); dx.closePath();
        g.fillStyle = hsl(240, 20, 10); g.fill(sn); g.fillStyle = hsl(235, 18, 17); g.fill(dx);
        linea(sp, [[-0.005, sb], [0, -0.2]]);
        const li = new Path2D();   // licheni e crepe
        for (let i = 0; i < 9; i++) { const lx = (hash(i * 3) - 0.5) * 0.2, ly = -0.15 + hash(i * 5) * 0.38; li.moveTo(lx + 0.008, ly); li.arc(lx, ly, 0.004 + hash(i) * 0.008, 0, TAU); }
        li.moveTo(0.07, -0.1); li.lineTo(0.05, -0.04); li.lineTo(0.08, 0.05); li.moveTo(-0.08, 0.1); li.lineTo(-0.06, 0.16);
        neon(g, li, hsl(150, 60, 55), w * 0.6, fz * 0.35, false);
        neon(g, sn, hsl(220, 80, 65), w * 0.8, fz * 0.5, false); neon(g, dx, hsl(220, 80, 65), w * 0.8, fz * 0.5, false);
        const q = fra(ts, 26.2, 34.2), og = new Path2D(), y0 = sb - 0.04, y1 = -0.17, lun = y0 - y1;
        const punta = scrittaOgham(og, sx - 0.004, y0, 0.006, -1, lun, 0.045, 7, q);
        neon(g, og, hsl(lerp(175, 48, fra(ts, 33, 35)), 100, 62), w * 1.3, fz * (0.9 + s.colpo * 0.6) * (1 - 0.75 * fra(finA, 0.03, 0.3)));
        neon(g, sp, hsl(200, 100, 70), w * 0.6, fz * 0.4, false);
        if (punta && q < 1 && fz > 0.9) {
          g.globalCompositeOperation = 'lighter'; luce(g, punta[0], punta[1], 0.05 * (1 + s.colpo), 45, 1); g.globalCompositeOperation = 'source-over';
          if (Math.random() < 0.6 || s.battito) for (let n = s.battito ? 14 : 2; n > 0; n--) st.scintille.push({ x: punta[0], y: punta[1] + sale, vx: (Math.random() - 0.5) * 0.4, vy: -Math.random() * 0.35, v: 1, h: 30 + Math.random() * 30 });
        }
        g.restore();
      }
    };
    scena0(1);
    // il lago: specchio scuro con riflessi, increspature dove cadono le gocce
    if (lago) {
      const fl = g.createLinearGradient(0, yw, 0, basso);
      fl.addColorStop(0, 'rgba(10,6,40,.82)'); fl.addColorStop(1, 'rgba(2,1,10,.97)');
      g.fillStyle = fl; g.fillRect(-lato - 0.1, yw, 2 * lato + 0.2, basso - yw + 0.1);
      g.save(); g.beginPath(); g.rect(-lato - 1, yw, 2 * lato + 2, basso - yw + 1); g.clip(); g.translate(0, 2 * yw); g.scale(1, -1);
      scena0(0.3);
      g.restore();
      const sh = new Path2D();
      for (let i = 0; i < 26; i++) { const yy = yw + 0.01 + Math.pow(hash(i), 1.5) * (basso - yw), xx = (hash(i + 9) * 2 - 1) * lato + Math.sin(tn * 0.4 + i) * 0.05, l = 0.03 + hash(i + 3) * 0.12; sh.moveTo(xx - l, yy); sh.lineTo(xx + l, yy); }
      neon(g, sh, hsl(260, 80, 70), w * 0.6, 0.25 + s.alti * 0.4, false);
      const inc = new Path2D();
      [2.6, 5.0, 7.4].forEach((ta, i) => { for (let j = 0; j < 3; j++) { const e = ts - ta - j * 0.35; if (e > 0 && e < 3) inc.ellipse(ax + AWEN_PUNTI[i][0] * R, yw + 0.04, e * 0.16, e * 0.022, 0, 0, TAU); } });
      neon(g, inc, hsl(200, 100, 70), w * 0.8, 0.6, false);
      // lo spruzzo di luce quando una goccia tocca il lago
      [2.6, 5.0, 7.4].forEach((ta, i) => { if (ts >= ta && ts - s.dt < ta && ts - ta < 0.5) for (let n = 0; n < 36; n++) st.scintille.push({ x: ax + AWEN_PUNTI[i][0] * R, y: yw, vx: (Math.random() - 0.5) * 0.5, vy: -0.25 - Math.random() * 0.45, v: 1, h: 190 + Math.random() * 30 }); });
      const ln = new Path2D(); ln.moveTo(-lato - 0.1, yw); ln.lineTo(lato + 0.1, yw); neon(g, ln, hsl(270, 90, 65), w * 0.8, 0.4, false);
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 6; i++) alone(g, (hash(i + 70) * 2 - 1) * lato + Math.sin(tn * 0.1 + i) * 0.1, yw - 0.01, 0.4, 0.04, 260, 0.12);
      if (fin > 0.01) { alone(g, 0, yw + 0.05, 0.5, 0.06, 178, 0.3 * fin * (0.7 + s.bassi)); alone(g, 0, yw + 0.03, 0.16, 0.035, 48, 0.3 * fin); }   // la finestra di Fionn si specchia come un chiarore
      g.globalCompositeOperation = 'source-over';
    }
    // atto IV: la finestra di Fionn (l'antico schema dell'ogham). Le venti lettere si staccano dalla pietra, volano
    // e si posano sui cinque cerchi attorno all'Awen: una famiglia per ogni lato, la lettera di n tacche sul cerchio n.
    if (fin > 0.01) {
      const sc = R / 0.1, rotW = 0.045 * (tn - s.inizi[3]), RA = n => (0.165 + 0.034 * n) * sc;
      g.globalCompositeOperation = 'lighter'; luce(g, ax, ay, RA(4) * 1.7, 180, 0.16 * fin * fra(finA, 0.05, 0.4)); g.globalCompositeOperation = 'source-over';
      const cer = new Path2D();
      for (let n = 0; n < 5; n++) {
        const k = fra(finA, 0.05 + n * 0.035, 0.36 + n * 0.035), a0 = rotW * (n % 2 ? -1 : 1) + n * 1.3, r = RA(n) * (1 + 0.012 * s.v[n * 8] * 3);
        if (k > 0) { cer.moveTo(ax + Math.cos(a0) * r, ay + Math.sin(a0) * r); cer.arc(ax, ay, r, a0, a0 + TAU * k); }
      }
      neon(g, cer, hsl(178, 100, 60), w * 0.9, fin * (0.55 + s.medi * 0.5));
      const lt = new Path2D(), voli = [];
      for (let l = 0; l < 20; l++) {
        const fam = Math.floor(l / 5), n = l % 5, k = liscio((finA - 0.04 - l * 0.017) / 0.26);
        const ang = rotW - Math.PI / 2 + fam * TAU / 4, r = RA(n), tx = ax + Math.cos(ang) * r, ty = ay + Math.sin(ang) * r;
        const x0 = -0.004, y0 = lerp(yw - 0.06, -0.16, (l + 0.5) / 20), dx = tx - x0, dy = ty - y0, gobba = Math.sin(Math.PI * k) * 0.11 * (l % 2 ? 1 : -1);
        const px = lerp(x0, tx, k) - dy * gobba, py = lerp(y0, ty, k) + dx * gobba;
        const th = lerp(-Math.PI / 2, ang - Math.PI / 2, k) + Math.sin(Math.PI * k) * 1.6, ux = Math.cos(th), uy = Math.sin(th), gr = lerp(0.04, 0.027 * sc, k), q = gr * 0.3;
        if (k <= 0) continue;   // è ancora sulla pietra
        letteraOgham(lt, px - ux * q * (n + 2) / 2, py - uy * q * (n + 2) / 2, ux, uy, gr, l);
        if (k < 1) voli.push([px, py]);
      }
      neon(g, lt, hsl(48, 100, 66), w * 1.2, fin * (0.9 + s.colpo * 0.5));
      // ai quattro angoli le lettere aggiunte (forfeda): croce, rombo, spirale, grata
      const ff = new Path2D();
      for (let j = 0; j < 4; j++) {
        const k = fra(finA, 0.56 + j * 0.05, 0.68 + j * 0.05), a = rotW - Math.PI / 4 + j * TAU / 4, r = RA(2), x = ax + Math.cos(a) * r, y = ay + Math.sin(a) * r, q = 0.021 * sc * k;
        if (k <= 0) continue;
        const er = [Math.cos(a) * q, Math.sin(a) * q], et = [-Math.sin(a) * q, Math.cos(a) * q], pt = (u, v) => [x + er[0] * u + et[0] * v, y + er[1] * u + et[1] * v];
        if (j === 0) { ff.moveTo(...pt(-1, -1)); ff.lineTo(...pt(1, 1)); ff.moveTo(...pt(-1, 1)); ff.lineTo(...pt(1, -1)); }
        else if (j === 1) { linea(ff, [pt(-1.2, 0), pt(0, 1), pt(1.2, 0), pt(0, -1)]); ff.closePath(); }
        else if (j === 2) spirale(ff, x, y, q * 0.1, q * 1.2, 1.6, a, 1);
        else for (const u of [-0.5, 0.5]) { ff.moveTo(...pt(u, -1.1)); ff.lineTo(...pt(u, 1.1)); ff.moveTo(...pt(-1.1, u)); ff.lineTo(...pt(1.1, u)); }
      }
      neon(g, ff, hsl(305, 100, 66), w * 1.1, fin * (0.8 + s.alti * 0.6));
      // un'onda che si allarga oltre l'ultimo cerchio, e i lumi che corrono sui cerchi
      const u = (s.fase * 0.45) % 1, on = new Path2D(); cerchio(on, ax, ay, RA(4) * (1.06 + 0.3 * u));
      neon(g, on, hsl(178, 100, 65), w * 0.7, fin * fra(finA, 0.5, 0.7) * (1 - u) * 0.6, false);
      g.globalCompositeOperation = 'lighter';
      for (let n = 0; n < 5; n++) { const a = tn * (0.5 + 0.17 * n) * (n % 2 ? -1 : 1) + n * 2, r = RA(n); luce(g, ax + Math.cos(a) * r, ay + Math.sin(a) * r, 0.02 * sc * (1 + s.colpo * 0.5), 180, fin * fra(finA, 0.36 + n * 0.035, 0.45 + n * 0.035)); }
      for (let j = 0; j < 36; j++) { const a = j / 36 * TAU - rotW * 0.6, r = RA(4) * 1.13; luce(g, ax + Math.cos(a) * r, ay + Math.sin(a) * r, 0.008 * sc * (1 + 2.5 * s.v[(j * 4) % 48]), j % 9 ? 178 : 305, fin * fra(finA, 0.45 + j * 0.006, 0.55 + j * 0.006) * 0.9); }   // la corona di punti
      for (const [x, y] of voli) { luce(g, x, y, 0.035 * (1 + s.alti), 48, fin); if (Math.random() < 0.25) st.scintille.push({ x, y, vx: (Math.random() - 0.5) * 0.1, vy: -Math.random() * 0.08, v: 0.8, h: 40 + Math.random() * 20 }); }
      g.globalCompositeOperation = 'source-over';
    }
    // i tre mondi: cielo in alto, mare e terra in basso; girano e si legano con il nodo celtico
    const km = fra(ts, 35, 38);
    if (km > 0) {
      const giro = (ts - 35) * 0.07 + 0.25 * (ts - 47) * fra(ts, 47, 50) + 0.3 * Math.max(0, tn - s.inizi[6]), cx = 0, cy = chiave(ts, [[35, -0.72], [47, -0.72], [51, -0.66]]);
      const rr = chiave(ts, [[35, 0.27], [47, 0.27], [51, 0.4]]), rm = chiave(ts, [[35, 0.19], [47, 0.19], [51, 0.08]]);
      const kn = fra(ts, 42, 45) * (1 - fra(ts, 47, 49.5));
      if (kn > 0) {   // la triquetra che lega i tre mondi (sta dietro: i petali spuntano tra un cerchio e l'altro)
        const nd = new Path2D(), Rn = rr * 1.3;
        for (const f of [1, 0.88]) for (let i = 0; i <= 180; i++) { const t = i / 180 * Math.PI * kn, rho = Rn * f * Math.cos(3 * t), a = t + Math.PI / 2 + giro; i ? nd.lineTo(cx + Math.cos(a) * rho, cy + Math.sin(a) * rho) : nd.moveTo(cx + Math.cos(a) * rho, cy + Math.sin(a) * rho); }
        cerchio(nd, cx, cy, rr * 0.42 * kn);
        neon(g, nd, hsl(45, 100, 62), w * 1.4, kn * (0.9 + s.colpo * 0.5));
      }
      const ex = chiave(ts, [[47, 1], [51, 1.55]]);   // poi i mondi girano larghi attorno all'arpa
      for (let i = 0; i < 3; i++) {
        const k = fra(ts, 35.3 + i * 1.6, 37 + i * 1.6), a = -Math.PI / 2 + i * TAU / 3 + giro, x = cx + Math.cos(a) * rr * k * ex, y = cy + Math.sin(a) * rr * k * lerp(1, 0.55, (ex - 1) / 0.55);
        if (k > 0.01) mondo(g, i, x, y, rm * k, tn, s, w, k);
      }
    }
    // l'arpa del bardo
    const ka = fra(ts, 47.3, 51);
    if (ka > 0) {
      const H = chiave(ts, [[47, 0.48], [60, 0.54]]), hx = 0, hy2 = -0.66;
      // il bardo, come un'ombra di luce dietro l'arpa: cappuccio, barba bianca, le mani pizzicano le corde
      const bk = H * 1.2, piedi = [hx + H * 0.52, hy2 + H * 0.52], Qb = (x, y) => [piedi[0] + x * bk, piedi[1] + y * bk];
      const re = Math.sin(tn * 0.8) * 0.01, bp = new Path2D();
      bp.moveTo(...Qb(0.06 + re, -1.0)); bp.quadraticCurveTo(...Qb(-0.1, -0.95), ...Qb(-0.15, -0.8)); bp.quadraticCurveTo(...Qb(-0.17, -0.7), ...Qb(-0.2, -0.62));
      bp.quadraticCurveTo(...Qb(-0.22, -0.3), ...Qb(-0.32, 0)); bp.lineTo(...Qb(0.3, 0)); bp.quadraticCurveTo(...Qb(0.24, -0.45), ...Qb(0.2, -0.68));
      bp.quadraticCurveTo(...Qb(0.2, -0.9), ...Qb(0.06 + re, -1.0)); bp.closePath();
      // il bardo è fatto di cielo: dentro il mantello brillano le stelle
      const bg = g.createLinearGradient(0, piedi[1] - bk, 0, piedi[1]);
      bg.addColorStop(0, hsl(255, 60, 18, 0.9 * ka)); bg.addColorStop(1, hsl(285, 60, 10, 0.55 * ka));
      g.fillStyle = bg; g.fill(bp);
      // (luce dentro un clip è lenta: le stelle tutte dentro il mantello si disegnano senza clip, solo quelle sul bordo con il clip)
      const pp = st.pp || (st.pp = document.createElement('canvas').getContext('2d')), bordo = [];
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) {
        const x = piedi[0] + (hash(i + 500) - 0.5) * bk * 0.55, y = piedi[1] - hash(i + 600) * bk * 0.95, r = bk * 0.012 * (1 + s.v[i % 48] * 2);
        let tutta = pp.isPointInPath(bp, x, y);
        for (let j = 0; j < 8 && tutta; j++) tutta = pp.isPointInPath(bp, x + Math.cos(j * TAU / 8) * r * 1.1, y + Math.sin(j * TAU / 8) * r * 1.1);
        if (tutta) luce(g, x, y, r, 200 + i * 4, 0.7 * ka); else bordo.push([x, y, r, 200 + i * 4]);
      }
      if (bordo.length) { g.save(); g.clip(bp); for (const [x, y, r, h] of bordo) luce(g, x, y, r, h, 0.7 * ka); g.restore(); }
      g.globalCompositeOperation = 'source-over';
      neon(g, bp, hsl(260, 90, 75), w * 1.1, 0.75 * ka, false);
      // il volto nell'ombra del cappuccio, con gli occhi e la barba di luce
      const vo = Qb(-0.07, -0.8), fv = new Path2D();
      fv.ellipse(vo[0], vo[1] + bk * 0.01, bk * 0.05, bk * 0.065, 0.15, 0, TAU);
      g.fillStyle = hsl(260, 50, 5, ka); g.fill(fv);
      const ba = new Path2D(), on = Math.sin(tn * 1.3) * 0.012, fi = new Path2D();
      ba.moveTo(...Qb(-0.125, -0.77)); ba.quadraticCurveTo(...Qb(-0.07, -0.745), ...Qb(-0.015, -0.77)); ba.quadraticCurveTo(...Qb(-0.03, -0.64), ...Qb(-0.085 + on, -0.53));
      ba.quadraticCurveTo(...Qb(-0.13, -0.64), ...Qb(-0.125, -0.77)); ba.closePath();
      for (let i = 0; i < 3; i++) { fi.moveTo(...Qb(-0.1 + i * 0.025, -0.75)); fi.quadraticCurveTo(...Qb(-0.09 + i * 0.012, -0.66), ...Qb(-0.085 + on, -0.57)); }
      g.fillStyle = hsl(225, 30, 82, 0.9 * ka); g.fill(ba);
      neon(g, ba, hsl(220, 60, 90), w * 0.8, 0.7 * ka, false);
      g.strokeStyle = hsl(235, 30, 60, ka); g.lineWidth = w * 0.6; g.stroke(fi);
      g.globalCompositeOperation = 'lighter';
      for (const e of [-1, 1]) luce(g, vo[0] + e * bk * 0.02 - bk * 0.01, vo[1] - bk * 0.01, bk * 0.012 * (1 + s.colpo), 45, ka);
      g.globalCompositeOperation = 'source-over';
      // le maniche: dalla spalla alle corde
      const spalla = Qb(-0.12, -0.6), mani = new Path2D(), punte = [];
      for (let j = 0; j < 2; j++) {
        const mx = hx + H * (j ? 0.12 : -0.08) + Math.sin(tn * (5 + j) + j) * H * 0.03 * (0.5 + s.medi), my = hy2 + H * (j ? 0.05 : -0.12) + Math.cos(tn * 4 + j) * H * 0.02;
        tubo(mani, spalla, [lerp(spalla[0], mx, 0.5) + H * 0.04, lerp(spalla[1], my, 0.5) + H * 0.1], [mx, my], bk * 0.09, bk * 0.04);
        punte.push([mx, my]);
      }
      g.fillStyle = hsl(265, 55, 16, 0.9 * ka); g.fill(mani);
      neon(g, mani, hsl(260, 90, 78), w * 1.1, 0.85 * ka, false);
      g.globalCompositeOperation = 'lighter';
      for (const [mx, my] of punte) luce(g, mx, my, H * 0.05 * (1 + s.colpo), 50, ka * 0.8);
      g.globalCompositeOperation = 'source-over';
      arpa(g, hx, hy2, H, ka, tn, s, w, st);
    }
    // il simbolo resta come sigillo, sopra la pietra, in mezzo ai mondi, in cima all'arpa
    if (ts >= 23) { simboloAwen(g, ax, ay, R, 1, 1, w, 1, s, 42); g.globalCompositeOperation = 'lighter'; luce(g, ax, ay, R * 2, 45, fra(ts, 23, 25) * (0.5 + s.colpo * 0.4)); g.globalCompositeOperation = 'source-over'; }
    // atto VII: gli uccelli di Rhiannon. Tre uccelli di luce escono dalle corde dell'arpa e, volando, intrecciano
    // attorno al bardo un nodo a tre anse, che resta acceso come una collana di perle di luce.
    if (uc > 0.01 && tn >= s.inizi[6]) {
      const e = tn - s.inizi[6], om = 0.72, kx = 0.2, ky = 0.15;
      const nodo = th => [(Math.sin(th) + 2 * Math.sin(2 * th)) * kx, -0.66 + (Math.cos(th) - 2 * Math.cos(2 * th)) * ky];
      // dove sta l'uccello i al secondo e1 dell'atto: all'inizio esce dall'arpa
      const dove = (i, e1) => { const q = nodo(om * (e1 - 1) + i * TAU / 3), k = liscio(e1 / 2.6); return [lerp(0.02, q[0], k), lerp(-0.62, q[1], k)]; };
      const kq = clamp((e - 2.2) / (TAU / 3 / om), 0, 1);
      if (kq > 0) {   // il nodo già intrecciato: un filo sottile con una collana di perle di luce, ogni ansa del colore del suo uccello
        const nd = new Path2D(), n = Math.ceil(70 * kq), perle = [];
        for (let i = 0; i < 3; i++) for (let j = 0; j <= n; j++) {
          const a = nodo(om * 1.2 + i * TAU / 3 + (TAU / 3) * kq * j / n);
          j ? nd.lineTo(a[0], a[1]) : nd.moveTo(a[0], a[1]);
          if (j % 2 === 0) perle.push([a[0], a[1], i, j]);
        }
        neon(g, nd, hsl(45 + 15 * Math.sin(tn * 0.6), 100, 64), w * 0.6, uc * (0.22 + s.bassi * 0.3), false);
        g.globalCompositeOperation = 'lighter';
        for (const [x, y, i, j] of perle) luce(g, x, y, 0.007 + 0.03 * Math.pow(s.v[(j * 3 + i * 16) % 48], 2) + 0.006 * Math.abs(Math.sin(tn * 2 + j * 0.9 + i)), [45, 178, 312][i], uc * 0.85);
        g.globalCompositeOperation = 'source-over';
      }
      [45, 178, 312].forEach((h, i) => {
        const p0 = dove(i, e), p1 = dove(i, e + 0.03), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, cres = liscio(e / 1.5);
        // la coda: tre nastri lunghi che seguono la strada già fatta, sempre più tenui
        const code = [new Path2D(), new Path2D(), new Path2D()];
        for (let n = 0; n < 3; n++) {
          let prima = null, fascia = -1;
          for (let j = 0; j <= 30; j++) {
            const e1 = e - j * 0.06;
            if (e1 < 0) break;
            const a = dove(i, e1), b = dove(i, e1 + 0.02), tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
            const o = (Math.sin(j * 0.45 - tn * 7 + n * 2.1) * 0.02 + (n - 1) * 0.024) * (j / 30), q = [a[0] - ty / tl * o, a[1] + tx / tl * o], f = Math.min(2, Math.floor(j / 10.01));
            if (f !== fascia) { fascia = f; code[f].moveTo(...(prima || q)); }
            code[f].lineTo(q[0], q[1]);
            prima = q;
          }
        }
        code.forEach((p, f) => neon(g, p, hsl(h + f * 12, 100, 68), w * (1.1 - f * 0.25), uc * cres * [0.85, 0.5, 0.24][f], f === 0));
        uccelloRhiannon(g, p0[0], p0[1], dx / l, dy / l, 0.062 * cres, 0.35 + 0.65 * Math.abs(Math.sin(tn * 8 + i * 2)), h, w, uc);
        g.globalCompositeOperation = 'lighter';
        luce(g, p0[0], p0[1], 0.09 * cres * (1 + s.colpo * 0.4), h, 0.5 * uc);
        g.globalCompositeOperation = 'source-over';
        if (Math.random() < s.dt * (6 + 20 * s.alti)) st.note.push({ x: p0[0], y: p0[1], vx: -dx / l * 0.05 + (Math.random() - 0.5) * 0.06, vy: -dy / l * 0.05 + (Math.random() - 0.5) * 0.06, v: 1, h });
      });
    }
    // scintille e note
    g.globalCompositeOperation = 'lighter';
    for (let i = st.scintille.length - 1; i >= 0; i--) {
      const p = st.scintille[i]; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.vy += s.dt * 0.6; p.v -= s.dt * 1.1;
      if (p.v <= 0 || st.scintille.length > 250) { st.scintille.splice(i, 1); continue; }
      luce(g, p.x, p.y, 0.012 * p.v, p.h, p.v);
    }
    for (let i = st.note.length - 1; i >= 0; i--) {
      const p = st.note[i]; p.x += p.vx * s.dt; p.y += p.vy * s.dt; p.v -= s.dt * 0.5;
      if (p.v <= 0 || st.note.length > 200) { st.note.splice(i, 1); continue; }
      luce(g, p.x + Math.sin(tn * 3 + p.h) * 0.01, p.y, 0.018 * p.v, p.h, p.v);
    }
    g.globalCompositeOperation = 'source-over';
    g.setTransform(1, 0, 0, 1, 0, 0);
  },
});

// ---------- Il dio cervo: nebbia, il cervo bianco, le corna-albero, il dio cornuto, la ruota dell'anno ----------
// Anche qui si disegna in «unità» (1 = lato corto della tela, centro in 0,0); la terra è a y = 0.3.
// le corna come un albero: segmenti [x1, y1, x2, y2, livello] e foglie [x, y, angolo]; x verso «fuori», y in su (negativo)
const CORNA = (() => {
  const r = caso(1312), seg = [], foglie = [];
  function ramo(x, y, a, l, n) {
    const x2 = x + Math.sin(a) * l, y2 = y - Math.cos(a) * l;
    seg.push([x, y, x2, y2, n]);
    if (n >= 6 || l < 0.05) { foglie.push([x2, y2, a]); return; }
    ramo(x2, y2, a + 0.1 + (r() - 0.5) * 0.25, l * 0.84, n + 1);                 // la stanga continua
    if (n < 5) ramo(x2, y2, a - 0.85 + (r() - 0.5) * 0.3, l * 0.58, n + 2);      // il pugnale verso dentro
    else foglie.push([x2, y2, a - 0.6]);
  }
  ramo(0, 0, 0.45, 0.36, 0);
  return { seg, foglie };
})();
// disegna le corna: radice (x,y) in unità, scala k, m = 1 verso destra / -1 verso sinistra; cresci 0-1; foglie 0-1.
// Sono di osso: ogni tratto è curvo, si assottiglia, ha i solchi per il lungo e un lato in luce
// L'osso dipende solo da posto, scala, verso, crescita e giro: quando le corna stanno ferme i suoi tracciati si riusano (CORNA_OSSA)
const CORNA_OSSA = new Map();
function corna(g, x, y, k, m, cresci, foglieK, w, s, ts, forza, hue, giro = 0, scuro = 0) {
  if (forza <= 0.01) return [];
  const punte = [], c = Math.cos(giro), sn = Math.sin(giro);
  const R = (u, v) => [x + (u * c - v * sn) * k * m, y + (u * sn * m * m + v * c) * k], largo = n => 0.021 * Math.pow(Math.max(0.05, 1 - n / 7.2), 1.15);
  const chiaveOsso = [x, y, k, m, cresci, giro].join();
  let ossa = CORNA_OSSA.get(chiaveOsso);
  if (!ossa) {
    const osso = new Path2D(), nodi = new Path2D(), luceP = new Path2D(), solchi = new Path2D(), punta = new Path2D();
    CORNA.seg.forEach(([x1, y1, x2, y2, n], i) => {
      const f = clamp(cresci * 8 - n, 0, 1);
      if (f <= 0) return;
      const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l, piega = (n < 2 ? 0.09 : 0.14) * l * (i % 3 ? -1 : 1), P = [];
      for (let j = 0; j <= 7; j++) {
        const t = j / 7 * f, b = 4 * t * (1 - t) * piega * 0.5, q = lerp(largo(n), largo(n + 1.1), t) * (n ? 1 : 1 + 0.5 * Math.exp(-t * 14)) * (f < 1 ? lerp(1, 0.15, j / 7) : 1) + 0.0012 * Math.sin(t * 40 + i * 2) * (n < 3 ? 1 : 0);
        P.push([x1 + dx * t + nx * b, y1 + dy * t + ny * b, q]);
      }
      const lato = v => P.map(([a, b, q]) => R(a + nx * q * v, b + ny * q * v)), A = lato(1), B = lato(-1);
      linea(osso, A.concat(B.slice().reverse())); osso.closePath();
      if (n < 5) { linea(solchi, lato(0.45)); linea(solchi, lato(-0.1)); linea(luceP, lato(-0.82)); } else linea(punta, lato(0));
      const e = P[7], E = R(e[0], e[1]), re = e[2] * k; nodi.moveTo(E[0] + re, E[1]); nodi.arc(E[0], E[1], re, 0, TAU);
    });
    if (CORNA_OSSA.size > 24) CORNA_OSSA.clear();
    CORNA_OSSA.set(chiaveOsso, ossa = { osso, nodi, luceP, solchi, punta });
  }
  const { osso, nodi, luceP, solchi, punta } = ossa;
  const lj = g.lineJoin, lc = g.lineCap; g.lineJoin = g.lineCap = 'round';
  g.globalCompositeOperation = 'lighter';   // l'alone: luci sfumate lungo l'osso
  CORNA.seg.forEach(([x1, y1, x2, y2, n]) => { if (cresci * 8 - n < 0.5) return; for (const t of [0.25, 0.75]) { const q = R(lerp(x1, x2, t), lerp(y1, y2, t)); luce(g, q[0], q[1], k * (0.1 - n * 0.008), hue, 0.14 * forza * (0.7 + s.bassi)); } });
  g.globalCompositeOperation = 'source-over';
  if (scuro > 0.01) { g.globalAlpha = 0.85 * scuro; g.strokeStyle = 'rgb(6,8,26)'; g.lineWidth = w * 3; g.stroke(osso); }   // davanti alla luna: un bordo scuro
  g.globalAlpha = Math.min(1, forza); g.fillStyle = hsl(hue - 8, 34, 25); g.fill(osso); g.fill(nodi);
  g.strokeStyle = hsl(hue - 15, 45, 9); g.lineWidth = Math.max(k * 0.003, w * 0.3); g.stroke(solchi);
  g.strokeStyle = hsl(hue + 4, 62, 84); g.lineWidth = Math.max(k * 0.0055, w * 0.55); g.stroke(luceP);
  g.strokeStyle = hsl(hue + 35, 70, 70); g.lineWidth = Math.max(k * 0.0075, w * 0.6); g.stroke(punta);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, forza * (0.12 + s.bassi * 0.5)); g.strokeStyle = hsl(hue + 8, 90, 70); g.lineWidth = Math.max(k * 0.009, w); g.stroke(luceP);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.lineJoin = lj; g.lineCap = lc;
  if (foglieK > 0) {
    const fo = new Path2D(), ve = new Path2D();
    CORNA.foglie.forEach(([fx, fy, a], i) => {
      const [px, py] = R(fx, fy), ang = -Math.PI / 2 + (a + giro) * m + Math.sin(ts * 1.5 + i) * 0.2;
      foglia(fo, ve, px, py, ang, k * 0.105 * foglieK * (1 + s.v[(i * 5) % 48] * 0.3));
      punte.push([px, py]);
    });
    g.globalAlpha = forza; g.fillStyle = hsl(128, 55, 13); g.fill(fo); g.globalAlpha = 1;
    neon(g, fo, hsl(112 + 20 * Math.sin(ts * 0.4), 85, 56), w * 0.55, forza * foglieK * (0.55 + s.alti * 0.5), false);
    neon(g, ve, hsl(90, 80, 62), w * 0.4, forza * foglieK * 0.6, false);
  }
  return punte;
}
// il gufo visto di fronte, ad ali aperte: ogni penna è disegnata una per una, con il calamo e le barre scure.
// (x,y) il petto, b l'unità (l'ala è lunga circa 2), al 0-1 il battito delle ali
function gufoInVolo(g, x, y, b, al, s) {
  const P = (u, v) => [x + u * b, y + v * b];
  const strati = [];   // dal più lontano al più vicino: remiganti, poi le copritrici
  const penna = (e, u, v, a, l, q, st) => (strati[st] = strati[st] || []).push([e, u, v, a, l, q]);
  const su = -0.34 * al, pu = 1.0, pv = -0.42 + su;   // il polso dell'ala
  for (const e of [-1, 1]) {
    for (let i = 0; i < 10; i++) { const t = i / 9; penna(e, pu - 0.03 * i, pv + 0.02 * i, lerp(-0.22, 1.28, Math.pow(t, 0.85)) - al * 0.35 * (1 - t), lerp(0.98, 0.8, t) * (1 - 0.12 * Math.abs(t - 0.25)), 0.085, 0); }
    for (let i = 0; i < 9; i++) { const t = (i + 0.5) / 9; penna(e, lerp(0.95, 0.12, t), lerp(pv, -0.18, t) + 0.05, lerp(1.32, 1.62, t), lerp(0.8, 0.66, t), 0.085, 0); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const t = i / 12; penna(e, lerp(1.12, 0.1, t), lerp(pv - 0.02, -0.22, t) - 0.03 + r * 0.01, lerp(0.35, 1.6, Math.pow(t, 0.5)), (0.46 - r * 0.13) * lerp(0.85, 1, Math.sin(t * Math.PI)), 0.06, r + 1); }
  }
  for (let i = 0; i < 7; i++) { const t = i / 6 * 2 - 1; penna(1, t * 0.1, 0.42, Math.PI / 2 - t * 0.42, 0.52 - 0.05 * Math.abs(t), 0.075, 0); }
  const luna = s.bassi * 12;
  strati.forEach((penne, st) => {
    const fo = new Path2D(), ca = new Path2D(), ba = new Path2D();
    for (const [e, u, v, a, l, q] of penne) {
      const c = Math.cos(a) * e, d = Math.sin(a), Q = (t, k) => P(u * (e) + c * l * t - d * e * q * k, v + d * l * t + Math.cos(a) * q * k);
      fo.moveTo(...Q(0, 0)); fo.bezierCurveTo(...Q(0.3, -1), ...Q(0.85, -1), ...Q(1, 0)); fo.bezierCurveTo(...Q(0.88, 0.9), ...Q(0.3, 0.9), ...Q(0, 0)); fo.closePath();
      ca.moveTo(...Q(0.02, 0)); ca.lineTo(...Q(0.96, 0));
      for (let j = 2; j < (st ? 5 : 7); j++) { const t = j / (st ? 5.4 : 7.4); ba.moveTo(...Q(t, -0.62)); ba.quadraticCurveTo(...Q(t + 0.06, 0), ...Q(t, 0.62)); }
    }
    g.fillStyle = hsl(226, 34, 9 + st * 3); g.fill(fo);
    g.strokeStyle = hsl(222, 40, 5, 0.8); g.lineWidth = b * 0.035; g.stroke(ba);
    g.strokeStyle = hsl(212, 55, 48 + st * 8 + luna, 0.75); g.lineWidth = Math.max(0.5, b * 0.0075); g.stroke(fo);
    g.strokeStyle = hsl(205, 60, 70, 0.5); g.lineWidth = Math.max(0.4, b * 0.005); g.stroke(ca);
  });
  // il corpo: un uovo coperto di piumette a file, come tegole
  const co = new Path2D(), pi = new Path2D(), st = new Path2D(); co.ellipse(...P(0, 0.08), b * 0.25, b * 0.5, 0, 0, TAU); g.fillStyle = hsl(228, 32, 12); g.fill(co);
  for (let r = 0; r < 10; r++) { const v = -0.2 + r * 0.075, l = 0.235 * Math.sqrt(Math.max(0, 1 - ((v - 0.08) / 0.5) ** 2)), n = 7; for (let i = 0; i < n; i++) { const u = ((i + (r % 2) * 0.5) / (n - 0.5) * 2 - 1) * l; pi.moveTo(...P(u - 0.028, v)); pi.quadraticCurveTo(...P(u, v + 0.085), ...P(u + 0.028, v)); st.moveTo(...P(u, v + 0.005)); st.lineTo(...P(u, v + 0.04)); } }
  g.strokeStyle = hsl(212, 50, 60 + luna, 0.7); g.lineWidth = Math.max(0.5, b * 0.008); g.stroke(pi); g.strokeStyle = hsl(30, 40, 62, 0.55); g.lineWidth = Math.max(0.5, b * 0.01); g.stroke(st);
  // la testa: i due dischi di piume attorno agli occhi, i ciuffi, il becco
  const te = new Path2D(); te.moveTo(...P(-0.27, -0.5)); te.quadraticCurveTo(...P(-0.28, -0.62), ...P(-0.2, -0.72)); te.quadraticCurveTo(...P(-0.12, -0.6), ...P(0, -0.6)); te.quadraticCurveTo(...P(0.12, -0.6), ...P(0.2, -0.72)); te.quadraticCurveTo(...P(0.28, -0.62), ...P(0.27, -0.5)); te.bezierCurveTo(...P(0.3, -0.25), ...P(0.12, -0.14), ...P(0, -0.12)); te.bezierCurveTo(...P(-0.12, -0.14), ...P(-0.3, -0.25), ...P(-0.27, -0.5)); te.closePath();
  g.fillStyle = hsl(228, 34, 13); g.fill(te); g.strokeStyle = hsl(212, 55, 62, 0.7); g.lineWidth = Math.max(0.5, b * 0.008); g.stroke(te);
  const di = new Path2D(); for (const e of [-1, 1]) for (let i = 0; i < 34; i++) { const a = i / 34 * TAU, r1 = 0.055, r2 = 0.115 + 0.02 * Math.cos(a * 2) + 0.012 * (i % 2); di.moveTo(...P(e * 0.115 + Math.cos(a) * r1, -0.4 + Math.sin(a) * r1)); di.quadraticCurveTo(...P(e * 0.115 + Math.cos(a + 0.12) * r2 * 0.7, -0.4 + Math.sin(a + 0.12) * r2 * 0.7), ...P(e * 0.115 + Math.cos(a) * r2, -0.4 + Math.sin(a) * r2)); }
  g.strokeStyle = hsl(32, 45, 66, 0.8); g.lineWidth = Math.max(0.4, b * 0.006); g.stroke(di);
  for (const e of [-1, 1]) { const [ox, oy] = P(e * 0.115, -0.4); g.fillStyle = hsl(36, 95, 50); g.beginPath(); g.arc(ox, oy, b * 0.05, 0, TAU); g.fill(); g.fillStyle = '#020208'; g.beginPath(); g.arc(ox, oy, b * 0.028, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ox + b * 0.012, oy - b * 0.014, b * 0.008, 0, TAU); g.fill(); }
  const be = new Path2D(); be.moveTo(...P(-0.022, -0.36)); be.quadraticCurveTo(...P(0, -0.4), ...P(0.022, -0.36)); be.quadraticCurveTo(...P(0.015, -0.29), ...P(0, -0.265)); be.quadraticCurveTo(...P(-0.015, -0.29), ...P(-0.022, -0.36)); g.fillStyle = hsl(34, 30, 30); g.fill(be); g.strokeStyle = hsl(38, 60, 75); g.stroke(be);
  g.globalCompositeOperation = 'lighter'; for (const e of [-1, 1]) luce(g, ...P(e * 0.115, -0.4), b * 0.11 * (1 + s.colpo * 0.4), 38, 0.5); g.globalCompositeOperation = 'source-over';
}
// cinematica a due ossa: anca H, piede F, lunghezze; lato = da che parte piega il ginocchio
function ginocchio(hx, hy, fx, fy, l1, l2, lato) {
  const dx = fx - hx, dy = fy - hy, d = clamp(Math.hypot(dx, dy), 0.01, l1 + l2 - 1e-4), a = Math.atan2(dy, dx);
  const b = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [hx + Math.cos(a - b * lato) * l1, hy + Math.sin(a - b * lato) * l1];
}
// il cervo bianco, di profilo verso destra: il corpo è fatto di migliaia di peli di luce che seguono i muscoli, le zampe di
// ossa e tendini con lo stesso pelo. T converte i punti del cervo (garrese alto 1, y in su negativo) in unità.
// p: fase del passo, amp: ampiezza del passo (0 = fermo), testa: quanto alza la testa
const CERVO = {
  corpo: [[1.14, -1.2], [1.145, -1.245], [1.11, -1.285], [1.02, -1.325], [0.94, -1.375], [0.88, -1.425], [0.81, -1.445], [0.75, -1.4], [0.68, -1.31], [0.58, -1.2], [0.46, -1.09], [0.31, -1.02], [0.16, -0.975], [-0.05, -0.95], [-0.26, -0.955], [-0.42, -0.95], [-0.52, -0.905], [-0.575, -0.81],
    [-0.58, -0.7], [-0.54, -0.6], [-0.45, -0.56], [-0.33, -0.595], [-0.12, -0.585], [0.1, -0.54], [0.26, -0.515], [0.37, -0.53], [0.47, -0.6], [0.55, -0.71], [0.595, -0.84], [0.655, -0.975], [0.735, -1.1], [0.81, -1.175], [0.89, -1.195], [1.0, -1.17], [1.09, -1.17]],
  volumi: [[0.33, -0.76, 0.13, 0.2, 0.09, 0.25], [-0.42, -0.74, 0.15, 0.18, 0.1, -0.25], [-0.04, -0.74, 0.24, 0.15, 0.06], [0.55, -0.98, 0.07, 0.24, 0.05, 0.65], [0.88, -1.28, 0.09, 0.08, 0.05, 0.4], [0.97, -1.31, 0.05, 0.02, -0.03, 0.5], [1.06, -1.23, 0.07, 0.04, 0.03], [0.17, -0.72, 0.035, 0.17, -0.035, 0.2], [-0.23, -0.68, 0.035, 0.15, -0.035, -0.3]],
  versi: [[1.1, -1.24, -1, -0.3], [0.95, -1.36, -1, -0.65], [0.92, -1.22, -1, 0.1], [0.8, -1.3, -0.8, 0.5], [0.62, -1.18, -0.8, 0.8], [0.7, -1.05, -0.65, 1], [0.6, -0.85, -0.35, 1], [0.45, -1.02, -0.8, 0.7], [0.35, -0.75, -0.4, 1], [0.1, -0.95, -1, 0.15], [0, -0.75, -1, 0.35], [0, -0.58, -1, -0.02], [-0.35, -0.92, -1, 0.2], [-0.4, -0.72, -0.6, 0.9], [-0.55, -0.75, -0.2, 1]],
  orecchie: [[[0.82, -1.41], [0.75, -1.47], [0.62, -1.53], [0.55, -1.535], [0.55, -1.535], [0.6, -1.46], [0.7, -1.4], [0.79, -1.375]], [[0.84, -1.42], [0.8, -1.52], [0.71, -1.61], [0.65, -1.63], [0.65, -1.63], [0.68, -1.53], [0.74, -1.45], [0.81, -1.4]]],
  coda: [[-0.5, -0.91], [-0.57, -0.87], [-0.63, -0.76], [-0.625, -0.68], [-0.625, -0.68], [-0.57, -0.72], [-0.54, -0.8]],
};
// [anca x, anca y, sfasamento, osso alto, osso basso, lato del ginocchio, vicina?]
const CERVO_ZAMPE = [[0.36, -0.68, 0.75, 0.34, 0.36, 1, 1], [-0.4, -0.7, 0.5, 0.36, 0.38, -1, 1], [0.36, -0.68, 0.25, 0.34, 0.36, 1, 0], [-0.4, -0.7, 0, 0.36, 0.38, -1, 0]];
const largoZampa = (t, dietro) => chiave(t, dietro ? [[0, 0.3], [0.4, 0.23], [0.8, 0.105], [1, 0.082], [1.2, 0.052], [1.7, 0.044], [1.87, 0.058], [2, 0.042]] : [[0, 0.19], [0.4, 0.125], [0.85, 0.07], [1, 0.074], [1.18, 0.047], [1.7, 0.04], [1.87, 0.055], [2, 0.04]]);
// I disegni pesanti (cervo, dio, bestie) si preparano A PEZZI: ogni lavoro è un elenco di passi; la scena ne fa uno ogni
// tanto durante l'atto I (vedi «PREPARA_CERVO»), così non c'è più un fotogramma da 100-250 ms. Se un disegno serve prima
// (salti con --al), «finisci» fa subito i passi che mancano: il risultato è identico.
// (l'ultimo passo restituisce il disegno pronto)
function aPezzi(passi) { return { passi, i: 0, esito: null }; }
function unPasso(L) { if (L.esito !== null) return false; const r = L.passi[L.i++](); if (L.i >= L.passi.length) L.esito = r; return true; }
function finisci(L) { while (unPasso(L)); return L.esito; }
const cervoLavoro = (() => {
  const luna = [0.45, -0.8, 0.42], taglio = [-0.95, 0.25, 0.1], fai = (pts, R, vol, o) => { const poly = scuCurva(pts, 5), ril = scuRilievo(poly, R, vol, o.celle || 130); return { poly, peli: scuPelo(ril, { luce: luna, taglio, versi: CERVO.versi, ...o }) }; };
  const oCorpo = { n: 7200, lun: 0.048, forza: 1.06, arruffa: 0.3, lunghi: (x, y) => x > 0.95 ? 0.5 : x > 0.5 && y > -1.15 + (x - 0.5) * 0.4 && y < -0.65 ? 1.9 : 1 };
  let poly, ril, corpo;
  return aPezzi([
    () => { poly = scuCurva(CERVO.corpo, 5); ril = scuRilievo(poly, 0.2, CERVO.volumi, 130); },
    () => { corpo = { poly, peli: scuPelo(ril, { luce: luna, taglio, versi: CERVO.versi, ...oCorpo }) }; },
    () => {
      const orecchie = CERVO.orecchie.map((o, i) => fai(o, 0.04, [[0.68 + i * 0.05, -1.46 - i * 0.07, 0.09, 0.016, -0.03, 0.5]], { n: 150, lun: 0.045, forza: i ? 0.6 : 1.1, celle: 50, versi: [[0.7, -1.47, -1, -0.5]] }));
      const coda = fai(CERVO.coda, 0.05, [], { n: 150, lun: 0.06, forza: 1.1, celle: 50, versi: [[-0.57, -0.8, -0.3, 1]] });
      // i peli delle zampe: quanto lungo l'osso (0-2), di traverso (-1, 1), lunghezza, livello
      const r = caso(88), zampe = Array.from({ length: 460 }, () => { const t = Math.pow(r(), 1.15) * 1.97, v = (r() * 2 - 1) * 0.97, l = Math.max(0, 0.3 + 0.75 * Math.sqrt(1 - v * v) * (0.62 + 0.55 * v)) * (0.75 + 0.45 * r()); return [t, v, (0.05 + 0.05 * r()) * (t > 1 ? 1 : 0.9), clamp(Math.floor(l * 6), 0, 5)]; });
      return { corpo, orecchie, coda, zampe };
    },
  ]);
})();
function cervoPreparato() { return finisci(cervoLavoro); }
// mem (facoltativo): quando il cervo e la camera restano fermi per due fotogrammi di fila, le sue parti (senza gli orli
// di luce, che seguono la musica) si disegnano una volta su tre tele grandi quanto lui e poi si ristampano pixel per pixel.
function cervoBianco(g, T, s, w, p, amp, testa, alfa, ts, mem) {
  const C = cervoPreparato(), passo = 0.42 * amp, u1 = T(0, 0), u2 = T(1, 0), k = Math.hypot(u2[0] - u1[0], u2[1] - u1[1]), wp = Math.max(0.0036 * k, w * 0.45), tinta = 212;
  const M = (x, y) => T(x, y, testa), Mt = (x, y) => T(x, y, true);
  // le zampe: prima la geometria (serve anche per gli zoccoli), poi il disegno
  const zampe = CERVO_ZAMPE.map(([hx, hy, off, l1, l2, lato, vicina]) => {
    const q = (p + off) % 1; let fx, fy;
    if (q < 0.6) { fx = passo / 2 - (q / 0.6) * passo; fy = 0; } else { const u = (q - 0.6) / 0.4; fx = -passo / 2 + u * passo; fy = -0.1 * Math.sin(Math.PI * u) * amp; }
    const dietro = hx < 0, F = [hx + fx, fy], Fa = [F[0], F[1] - 0.045], K = ginocchio(hx, hy, Fa[0], Fa[1], l1, l2 - 0.045, lato);
    const punto = (t, v) => {   // un punto della zampa: t lungo le due ossa, v di traverso; la giuntura è arrotondata
      const a = [lerp(hx, K[0], t), lerp(hy, K[1], t)], b = [lerp(K[0], Fa[0], t - 1), lerp(K[1], Fa[1], t - 1)], m = liscio((t - 0.88) / 0.24), x = lerp(a[0], b[0], m), y = lerp(a[1], b[1], m);
      const ang = Math.atan2(lerp(K[1] - hy, Fa[1] - K[1], m), lerp(K[0] - hx, Fa[0] - K[0], m)), l = largoZampa(t, dietro) / 2 * v;
      return T(x + Math.sin(ang) * l, y - Math.cos(ang) * l);
    };
    const sx = [], dx = []; for (let i = 0; i <= 20; i++) { sx.push(punto(i / 10, 1)); dx.push(punto(i / 10, -1)); }
    return { q, vicina, punto, bordo: sx.concat(dx.reverse()), P: (a, b) => T(F[0] + a, F[1] + b) };
  });
  const ordine = zampe.map(z => [z.P(0, 0), z.vicina, z.q < 0.6]);
  const zampa = (gg, { vicina, punto, bordo, P }) => {
    const forma = new Path2D(); linea(forma, bordo); forma.closePath();
    gg.globalAlpha = alfa; gg.fillStyle = hsl(222, 45, vicina ? 17 : 11); gg.fill(forma);
    const gr = Array.from({ length: 6 }, () => new Path2D());
    for (const [t, v, l, liv] of C.zampe) { const a = punto(t, v), b = punto(Math.min(2, t + l), v * 0.98); const q2 = gr[vicina ? liv : Math.max(0, liv - 2)]; q2.moveTo(a[0], a[1]); q2.lineTo(b[0], b[1]); }
    gr.forEach((q2, i) => { gg.strokeStyle = scuColore(tinta, i, 45); gg.lineWidth = wp; gg.stroke(q2); });
    const z = new Path2D();   // lo zoccolo fesso, scuro e lucido
    linea(z, [P(-0.028, -0.055), P(0.022, -0.062), P(0.05, -0.004), P(0.045, 0), P(-0.022, 0)]); z.closePath();
    gg.fillStyle = '#0b1226'; gg.fill(z); gg.strokeStyle = hsl(205, 60, vicina ? 74 : 40); gg.lineWidth = wp * 0.8; gg.stroke(z);
  };
  const parte = (gg, { poly, peli }, fondo) => { gg.globalAlpha = alfa; gg.fillStyle = fondo; gg.fill(scuCammino(poly, Mt)); scuStampaPelo(gg, peli, tinta, 268, wp, Mt, 42); };
  const orlo = ({ poly }, forza) => { g.save(); scuOrlo(g, poly, [[0.45, -0.8, 195, forza * alfa], [-1, 0.2, 275, forza * alfa * 0.6]], wp * 1.5, Mt); g.restore(); };
  // tre strati (prima le zampe lontane, poi le vicine), ognuno seguito dai suoi orli di luce
  const strati = [
    gg => { for (const z of zampe.slice().sort((a, b) => a.vicina - b.vicina)) zampa(gg, z); parte(gg, C.orecchie[1], hsl(222, 45, 8)); parte(gg, C.coda, hsl(222, 45, 12)); },
    gg => parte(gg, C.corpo, hsl(222, 42, 13)),
    gg => parte(gg, C.orecchie[0], hsl(222, 45, 12)),
  ];
  const orli = [() => { orlo(C.orecchie[1], 0.4); orlo(C.coda, 0.5); }, () => orlo(C.corpo, 0.75 + s.bassi * 0.35), () => orlo(C.orecchie[0], 0.6)];
  let tele = null;
  if (mem && alfa === 1) {
    const m = g.getTransform(), b = T(1, -1, true), chiave = [m.a, m.b, m.c, m.d, m.e, m.f, g.canvas.width, g.canvas.height, wp, u1[0], u1[1], b[0], b[1], amp, amp ? p : 0, testa ? 1 : 0].join();
    if (mem.tele && mem.chiave === chiave) tele = mem.tele;
    else if (mem.prima === chiave) {   // fermo da due fotogrammi: si prepara la copia
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const segna = ([x, y]) => { const X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); };
      for (const pz of [C.corpo, C.coda, ...C.orecchie]) for (const [x, y] of pz.poly) segna(Mt(x, y));
      for (const z of zampe) { z.bordo.forEach(segna); segna(z.P(-0.06, 0)); segna(z.P(0.08, 0)); }
      const mar = 0.15 * k * Math.hypot(m.a, m.b) + 6, W = g.canvas.width, H = g.canvas.height;
      const bx = Math.max(0, Math.floor(x0 - mar)), by = Math.max(0, Math.floor(y0 - mar)), bw = Math.min(W, Math.ceil(x1 + mar)) - bx, bh = Math.min(H, Math.ceil(y1 + mar)) - by;
      if (bw > 0 && bh > 0) {
        mem.c = mem.c || [0, 1, 2].map(() => document.createElement('canvas'));
        tele = strati.map((f, i) => {
          const c = mem.c[i]; c.width = bw; c.height = bh;
          const gg = c.getContext('2d'); gg.setTransform(m.a, m.b, m.c, m.d, m.e - bx, m.f - by); gg.lineJoin = 'round'; f(gg);
          return { c, bx, by };
        });
        mem.tele = tele; mem.chiave = chiave;
      }
    }
    mem.prima = chiave;
  }
  g.save(); g.globalAlpha = alfa; g.lineJoin = 'round';
  strati.forEach((f, i) => {
    if (tele) { const { c, bx, by } = tele[i]; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(c, bx, by); g.restore(); } else f(g);
    orli[i]();
  });
  // bocca, narice, occhio scuro e lucido
  const tr = new Path2D(); tr.moveTo(...Mt(1.135, -1.2)); tr.quadraticCurveTo(...Mt(1.08, -1.2), ...Mt(1.0, -1.212));
  g.globalAlpha = alfa; g.strokeStyle = 'rgba(8,12,30,.9)'; g.lineWidth = wp * 1.8; g.lineCap = 'round'; g.stroke(tr);
  const el = (x, y, a, b, rot, col) => { const q = Mt(x, y); g.fillStyle = col; g.beginPath(); g.ellipse(q[0], q[1], a * k, b * k, rot, 0, TAU); g.fill(); };
  el(1.128, -1.243, 0.02, 0.012, 0.6, '#070b1c'); el(0.955, -1.307, 0.036, 0.023, 0.5, 'rgba(8,12,30,.85)'); el(0.957, -1.308, 0.022, 0.018, 0.4, '#020308'); el(0.965, -1.316, 0.006, 0.005, 0, '#eaf6ff');
  g.restore(); g.globalAlpha = 1;
  const oc = Mt(0.957, -1.308);
  g.globalCompositeOperation = 'lighter'; luce(g, oc[0], oc[1], 0.05 * k, 200, alfa * (0.16 + s.colpo * 0.4)); g.globalCompositeOperation = 'source-over';
  return { zoccoli: ordine, muso: M(1.13, -1.21), corna: [M(0.86, -1.42), M(0.82, -1.43)], P: CERVO.corpo.map(([x, y]) => Mt(x, y)) };
}
// ---------- il dio: un corpo scolpito a righe di luce, come un'incisione (unità: altezza da seduto 1, terra a y = 0) ----------
const specchio = pts => pts.concat(pts.slice().reverse().map(([x, y]) => [-x, y])), due = v => v.flatMap(([x, y, a, b, q, r = 0]) => x ? [[x, y, a, b, q, r], [-x, y, a, b, q, -r]] : [[x, y, a, b, q, r]]);
const DIO_LUCE = [-0.4, -0.78, 0.42], DIO_STOFFA = [-0.45, -0.42, 0.75], DIO_ORO = [0.95, -0.22, 0.12];   // la luna dall'alto, il torque d'oro dalla sua mano
const DIO = {
  busto: specchio([[0.05, -0.83], [0.055, -0.79], [0.11, -0.757], [0.2, -0.742], [0.265, -0.715], [0.298, -0.655], [0.29, -0.6], [0.24, -0.565], [0.222, -0.5], [0.197, -0.41], [0.176, -0.335], [0.178, -0.25], [0.185, -0.15]]),
  bustoVol: due([[0.105, -0.615, 0.085, 0.052, 0.05], [0, -0.6, 0.014, 0.1, -0.03], [0.245, -0.665, 0.05, 0.06, 0.045], [0.12, -0.728, 0.09, 0.012, 0.022, -0.12], [0.1, -0.7, 0.08, 0.014, -0.018, -0.1], [0.036, -0.48, 0.028, 0.024, 0.022], [0.036, -0.42, 0.027, 0.024, 0.022], [0.034, -0.36, 0.026, 0.026, 0.02], [0, -0.42, 0.008, 0.13, -0.02],
    [0.125, -0.46, 0.035, 0.1, 0.024, -0.3], [0.17, -0.52, 0.014, 0.05, 0.02, -0.5], [0.155, -0.475, 0.014, 0.045, 0.02, -0.5], [0, -0.3, 0.012, 0.014, -0.05], [0.105, -0.545, 0.1, 0.012, -0.028], [0.035, -0.79, 0.012, 0.05, 0.02, 0.35]]),
  coscia: [[0.06, -0.24], [0.2, -0.29], [0.38, -0.25], [0.52, -0.165], [0.59, -0.09], [0.575, -0.03], [0.5, -0.005], [0.36, -0.01], [0.2, -0.05], [0.06, -0.1]],
  stinco: [[0.575, -0.085], [0.52, -0.135], [0.4, -0.155], [0.22, -0.135], [0.02, -0.1], [-0.12, -0.085], [-0.2, -0.09], [-0.28, -0.075], [-0.325, -0.04], [-0.31, -0.005], [-0.2, 0.006], [-0.06, -0.005], [0.1, -0.02], [0.3, -0.015], [0.5, 0], [0.57, -0.03]],
};
const PIEGHE = [[0.2, -0.2, 0.012, 0.09, -0.02, 0.5], [0.28, -0.19, 0.01, 0.09, -0.016, 0.6], [0.14, -0.2, 0.012, 0.07, -0.02, 0.35], [0.5, -0.1, 0.05, 0.05, 0.02, 0]];   // le pieghe delle brache
const STINCO = [[0.46, -0.09, 0.1, 0.04, 0.02, 0.1], [0.2, -0.08, 0.2, 0.012, 0.012, 0.15], [-0.13, -0.045, 0.012, 0.05, -0.025, 0], ...[0, 1, 2, 3, 4].map(i => [-0.3 + i * 0.008, -0.066 + i * 0.013, 0.02, 0.004, 0.01, 0])];
const dioLavoro = (() => {   // a pezzi (vedi «aPezzi»): per ogni parte prima il rilievo, poi l'incisione
  const px = 700, ox = 0.66 * px, oy = 1.08 * px;
  let c, g, pz;
  const forma = (pts, R, vol) => () => { const poly = scuCurva(pts, 6); pz = { poly, ril: scuRilievo(poly, R, vol, 170) }; };
  const pezzo = (righe, forza, stoffa) => () => {
    const { poly, ril } = pz, p = scuCammino(poly);
    g.fillStyle = 'rgb(4,10,16)'; g.fill(p);
    scuIncidi(g, { x0: ril.x0, x1: ril.x1, y0: ril.y0, y1: ril.y1, righe, colonne: 210, alza: stoffa ? 0.9 : 0.42, dentro: (x, y) => scuDentro(poly, x, y), alto: ril.alto, h: 162, ht: 38, w: 0.0026, sat: 78,
      luceDi: (x, y) => [Math.pow(scuLuce(ril, x, y, stoffa ? DIO_STOFFA : DIO_LUCE), stoffa ? 1.9 : 1.7) * forza, 0.95 * Math.pow(scuLuce(ril, x, y, DIO_ORO), 2.8) * forza] });
    scuOrlo(g, poly, [[DIO_LUCE[0], DIO_LUCE[1], 165, 0.6 * forza], [1, -0.15, 38, 0.8 * forza]], 0.0032);
  };
  const gira = pts => pts.map(([x, y]) => [-x, y]);
  return aPezzi([
    () => { c = document.createElement('canvas'); c.width = 1.32 * px; c.height = Math.ceil(1.14 * px); g = c.getContext('2d'); g.translate(ox, oy); g.scale(px, px); },
    forma(DIO.busto, 0.16, DIO.bustoVol), pezzo(118, 1.05),
    forma(gira(DIO.coscia), 0.15, PIEGHE.map(([x, y, a, b, q, r]) => [-x, y, a, b, q, -r])), pezzo(60, 0.72, true), forma(DIO.coscia, 0.15, PIEGHE), pezzo(60, 0.72, true),
    forma(gira(DIO.stinco), 0.085, STINCO.map(([x, y, a, b, q, r]) => [-x, y, a, b, q, -r])), pezzo(46, 0.72, true), forma(DIO.stinco, 0.085, STINCO), pezzo(46, 0.78, true),
    () => {
      // le spirali dipinte col guado, come i guerrieri celti
      const gu = new Path2D(); for (const l of [-1, 1]) { spirale(gu, l * 0.11, -0.625, 0.003, 0.036, 2.2, 0, l); spirale(gu, l * 0.36, -0.2, 0.003, 0.04, 2.4, 1, l); spirale(gu, l * 0.45, -0.165, 0.003, 0.026, 2, 2, -l); spirale(gu, l * 0.28, -0.215, 0.003, 0.026, 2, 2, -l); }
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = hsl(198, 100, 62, 0.22); g.lineWidth = 0.009; g.stroke(gu); g.strokeStyle = hsl(198, 100, 76, 0.85); g.lineWidth = 0.0024; g.stroke(gu); g.globalCompositeOperation = 'source-over';
      return { c, ox, oy, px, volto: scuVolto(150, { righe: 74, h: 162, ht: 38, luce: [-0.42, -0.66, 0.42], taglio: [0.95, -0.2, 0.12], eta: 0.55, chiuso: [0.25, 0.25], spessore: 1.05, fondo: 'rgb(4,10,16)' }) };
    },
  ]);
})();
function dioTela() { return finisci(dioLavoro); }
// un braccio inciso: anelli di luce attorno alle due ossa a → c → b (in unità G, con Pd che le porta sulla tela)
// (i tracciati dipendono solo dalla posa: a braccio fermo si riusano, vedi BRACCI)
const BRACCI = new Map();
function braccioInciso(g, Pd, a, c, b, w, fz, oro) {
  const chiave = [a, c, b, Pd(0, 0), Pd(1, 1), oro].join();
  let br = BRACCI.get(chiave);
  if (!br) { if (BRACCI.size > 12) BRACCI.clear(); BRACCI.set(chiave, br = braccioTracciati(Pd, a, c, b, oro)); }
  const { forma, gr, mn, mo } = br, N = gr.length / 2;
  g.globalAlpha = clamp(fz * 1.8, 0, 1); g.fillStyle = 'rgb(4,10,16)'; g.fill(forma); g.globalAlpha = 1;
  g.globalAlpha = clamp(fz * 1.8, 0, 1); g.fillStyle = 'rgb(6,20,24)'; g.fill(mn); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  g.globalAlpha = fz; g.strokeStyle = oro > 0.5 ? hsl(44, 85, 72) : hsl(162, 75, 70); g.lineWidth = w * 0.75; g.stroke(mo); g.globalAlpha = 1;
  gr.forEach((p, i) => { const u = ((i % N) + 0.5) / N; g.globalAlpha = fz; g.strokeStyle = hsl((i >= N ? 38 : 162) + 10 * (1 - u), 78, lerp(30, 86, u), lerp(0.3, 1, u)); g.lineWidth = w * lerp(0.35, 0.95, u); g.stroke(p); });
  g.globalAlpha = 1; g.lineCap = 'butt'; g.globalCompositeOperation = 'source-over';
}
function braccioTracciati(Pd, a, c, b, oro) {
  const punto = (t, v) => {
    const m = liscio((t - 0.82) / 0.36), x = lerp(lerp(a[0], c[0], t), lerp(c[0], b[0], t - 1), m), y = lerp(lerp(a[1], c[1], t), lerp(c[1], b[1], t - 1), m), an = Math.atan2(lerp(c[1] - a[1], b[1] - c[1], m), lerp(c[0] - a[0], b[0] - c[0], m));
    const l = chiave(t, [[-0.16, 0.004], [-0.1, 0.036], [0, 0.056], [0.2, 0.062], [0.5, 0.055], [0.9, 0.038], [1.05, 0.04], [1.3, 0.044], [1.7, 0.028], [1.93, 0.021], [2.05, 0.026]]), gonfio = 0.02 * Math.sqrt(Math.max(0, 1 - v * v));
    return [x - Math.sin(an) * l * v + Math.cos(an) * gonfio, y + Math.cos(an) * l * v + Math.sin(an) * gonfio, an, l];
  };
  const bordo = []; for (let i = -2; i <= 24; i++) bordo.push(punto(i / 12 * 1.02, 1)); for (let i = 24; i >= -2; i--) bordo.push(punto(i / 12 * 1.02, -1));
  const forma = new Path2D(); linea(forma, bordo.map(([x, y]) => Pd(x, y))); forma.closePath();
  const N = 5, gr = Array.from({ length: N * 2 }, () => new Path2D());
  for (let i = 0; i <= 92; i++) {
    const t = -0.15 + i / 92 * 2.18; let q0 = null;
    for (let j = 0; j <= 10; j++) {
      const v = -1 + j / 5, q = punto(t, v), Q = Pd(q[0], q[1]);
      if (q0) {
        const vm = v - 0.1, nx = -Math.sin(q[2]) * vm, ny = Math.cos(q[2]) * vm, nz = Math.sqrt(Math.max(0, 1 - vm * vm)), muscolo = 0.82 + 0.3 * Math.sin(clamp(t, 0, 1) * Math.PI) * nz;
        const k = Math.pow(Math.max(0, nx * DIO_LUCE[0] + ny * DIO_LUCE[1] + nz * 0.55), 1.1) * muscolo * 1.25, o = oro * Math.pow(Math.max(0, nx * 0.95 - ny * 0.3 + nz * 0.15), 2), ta = o > k;
        const l = clamp(Math.floor(Math.max(k, o) * N), 0, N - 1), p = gr[l + (ta ? N : 0)]; p.moveTo(q0[0], q0[1]); p.lineTo(Q[0], Q[1]);
      }
      q0 = Q;
    }
  }
  // la mano chiusa a pugno: dorso e quattro dita
  const mn = new Path2D(), mo = new Path2D(), [bx, by] = b, dir = a[0] < 0 ? -1 : 1;
  mn.ellipse(...Pd(bx, by - 0.018), Math.abs(Pd(0.036, 0)[0] - Pd(0, 0)[0]), Math.abs(Pd(0.036, 0)[0] - Pd(0, 0)[0]) * 1.05, 0, 0, TAU);
  for (let i = 0; i < 4; i++) { const y = by - 0.043 + i * 0.0165; mo.moveTo(...Pd(bx - dir * 0.033, y + 0.004)); mo.quadraticCurveTo(...Pd(bx - dir * 0.002, y - 0.009), ...Pd(bx + dir * 0.022, y + 0.002)); mo.quadraticCurveTo(...Pd(bx + dir * 0.03, y + 0.007), ...Pd(bx + dir * 0.018, y + 0.011)); }
  mo.moveTo(...Pd(bx - dir * 0.034, by + 0.012)); mo.quadraticCurveTo(...Pd(bx - dir * 0.046, by - 0.02), ...Pd(bx - dir * 0.03, by - 0.052));
  return { forma, gr, mn, mo };
}
// capelli e barba del dio: ciocche sottili che si muovono piano. dietro: i capelli; davanti: la barba
function dioChiome(g, Pd, G, s, tn, w, fz, davanti) {
  const p = [new Path2D(), new Path2D(), new Path2D()];
  const ciocca = (x0, y0, x1, y1, curva, i, n) => { for (let j = 0; j < n; j++) { const d = (j / (n - 1) - 0.5), o = Math.sin(tn * 0.9 + i * 1.3) * 0.006; p[(i + j) % 3].moveTo(...Pd(x0 + d * 0.022, y0)); p[(i + j) % 3].bezierCurveTo(...Pd(lerp(x0, x1, 0.3) + curva + d * 0.03, lerp(y0, y1, 0.33)), ...Pd(lerp(x0, x1, 0.7) - curva * 0.8 + d * 0.03 + o, lerp(y0, y1, 0.7)), ...Pd(x1 + d * 0.004 + o * 1.6, y1)); } };
  if (davanti) for (let i = 0; i < 25; i++) { const u = i / 24 * 2 - 1, au = Math.abs(u); ciocca(u * 0.077, -0.83 + 0.052 * (1 - au * au), u * 0.06, -0.755 + 0.125 * (1 - au) + 0.014 * hash(i), u * 0.012 + 0.005 * (i % 2 ? 1 : -1), i, 5); }
  else for (const l of [-1, 1]) for (let i = 0; i < 9; i++) ciocca(l * (0.03 + i * 0.006), -1.0 + i * 0.012, l * (0.1 + i * 0.013), -0.69 + 0.03 * hash(i * 3) - i * 0.006, l * (0.045 + 0.006 * (i % 3)), i + (l > 0 ? 20 : 0), 6);
  g.globalAlpha = fz; g.lineCap = 'round';
  if (davanti) { const f = new Path2D(); f.moveTo(...Pd(-0.078, -0.84)); f.quadraticCurveTo(...Pd(-0.06, -0.74), ...Pd(0, -0.65)); f.quadraticCurveTo(...Pd(0.06, -0.74), ...Pd(0.078, -0.84)); f.quadraticCurveTo(...Pd(0, -0.74), ...Pd(-0.078, -0.84)); g.fillStyle = 'rgba(4,10,16,.85)'; g.fill(f); }
  [[170, 60, 34], [158, 65, 56], [44, 70, 68]].forEach(([h, a, l], i) => { g.strokeStyle = hsl(h, a, l * (1 + s.medi * 0.25), i === 2 ? 0.75 : 0.9); g.lineWidth = w * 0.42; g.stroke(p[i]); });
  g.globalAlpha = 1; g.lineCap = 'butt';
}
// un tubo lungo la curva a → b con controllo c, largo w0 all'inizio e w1 alla fine (braccia del dio)
function tubo(p, a, c, b, w0, w1) {
  const s1 = [], s2 = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, x = (1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], y = (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1];
    const dx = 2 * (1 - u) * (c[0] - a[0]) + 2 * u * (b[0] - c[0]), dy = 2 * (1 - u) * (c[1] - a[1]) + 2 * u * (b[1] - c[1]), n = Math.hypot(dx, dy) || 1, ww = lerp(w0, w1, u) / 2;
    s1.push([x - dy / n * ww, y + dx / n * ww]); s2.push([x + dy / n * ww, y - dx / n * ww]);
  }
  linea(p, s1.concat(s2.reverse())); p.closePath();
}
// gli otto simboli delle feste (riquadro da -1 a 1)
const FESTE = [
  [275, p => spirale(p, 0, 0, 0.9, 0.05, 2.2, 0, -1)],                                                                       // Samhain: la spirale degli antenati
  [205, p => { for (let i = 0; i < 8; i++) { const a = i * TAU / 8, b = a + TAU / 16; p.moveTo(0, 0); p.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95); p.moveTo(Math.cos(b) * 0.4, Math.sin(b) * 0.4); p.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95); } }],   // Yule: la stella del sole che torna
  [185, p => { p.rect(-0.22, -0.22, 0.44, 0.44); p.moveTo(-0.1, -0.22); p.lineTo(-0.1, -0.95); p.moveTo(0.22, -0.1); p.lineTo(0.95, -0.1); p.moveTo(0.1, 0.22); p.lineTo(0.1, 0.95); p.moveTo(-0.22, 0.1); p.lineTo(-0.95, 0.1); }],   // Imbolc: la croce di Brigida
  [120, p => { p.ellipse(0, 0.15, 0.5, 0.7, 0, 0, TAU); p.moveTo(0, -0.55); p.quadraticCurveTo(-0.1, -0.85, -0.45, -0.9); p.moveTo(0, -0.55); p.quadraticCurveTo(0.15, -0.95, 0.5, -0.8); }],   // Ostara: l'uovo che germoglia
  [345, p => { p.moveTo(0, 0.9); p.quadraticCurveTo(-0.8, 0.4, -0.2, -0.3); p.quadraticCurveTo(-0.1, 0.1, 0, -0.9); p.quadraticCurveTo(0.35, -0.2, 0.25, 0.1); p.quadraticCurveTo(0.7, 0.2, 0, 0.9); }],   // Beltane: il fuoco
  [48, p => { cerchio(p, 0, 0, 0.42); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; p.moveTo(Math.cos(a) * 0.58, Math.sin(a) * 0.58); p.lineTo(Math.cos(a) * 0.95, Math.sin(a) * 0.95); } }],   // Litha: il sole
  [35, p => { p.moveTo(0, 0.95); p.lineTo(0, -0.9); for (let i = 0; i < 4; i++) { const y = -0.7 + i * 0.32; p.moveTo(0, y + 0.2); p.quadraticCurveTo(-0.35, y + 0.05, -0.3, y - 0.15); p.moveTo(0, y + 0.2); p.quadraticCurveTo(0.35, y + 0.05, 0.3, y - 0.15); } }],   // Lughnasadh: la spiga
  [15, p => { p.moveTo(0, -0.55); p.bezierCurveTo(-0.95, -0.9, -0.95, 0.6, 0, 0.75); p.bezierCurveTo(0.95, 0.6, 0.95, -0.9, 0, -0.55); p.moveTo(0, -0.55); p.quadraticCurveTo(0.05, -0.8, 0.25, -0.95); }],   // Mabon: la mela del raccolto
];
// atto VI: gli animali che si radunano attorno al dio, scolpiti nella luce (vedi scultura.js). Di profilo, verso destra:
// piedi a y = 0, y in su negativa, garrese alto circa 1. corpo: il contorno con le due zampe vicine; lontane: le altre due;
// volumi: muscoli e ossa del rilievo [x, y, rx, ry, quanto, rotazione]; versi: dove va il pelo [x, y, dx, dy].
const BESTIE = {
  lupo: { n: 8200, lun: 0.062, R: 0.2, occhio: [0.775, -1.125, 0.016], naso: [1.015, -1.05, 0.026],
    corpo: [[1.04, -1.04], [1.03, -1.085], [0.96, -1.1], [0.86, -1.125], [0.78, -1.175], [0.7, -1.245], [0.645, -1.28], [0.645, -1.28], [0.625, -1.46], [0.61, -1.475], [0.61, -1.475], [0.54, -1.38], [0.5, -1.27], [0.42, -1.2],
      [0.3, -1.12], [0.16, -1.05], [0, -0.995], [-0.22, -0.965], [-0.45, -0.965], [-0.62, -0.935], [-0.74, -0.87], [-0.83, -0.76], [-0.92, -0.58], [-0.98, -0.4], [-0.98, -0.2], [-0.95, -0.15], [-0.95, -0.15], [-0.87, -0.3], [-0.8, -0.5],
      [-0.755, -0.6], [-0.745, -0.46], [-0.8, -0.335], [-0.8, -0.335], [-0.765, -0.25], [-0.745, -0.1], [-0.76, -0.02], [-0.74, 0], [-0.6, 0], [-0.58, -0.035], [-0.66, -0.09], [-0.69, -0.24], [-0.68, -0.33], [-0.56, -0.44], [-0.44, -0.52],
      [-0.34, -0.575], [-0.1, -0.53], [0.12, -0.47], [0.2, -0.45], [0.235, -0.36], [0.235, -0.2], [0.225, -0.06], [0.22, 0], [0.36, 0], [0.385, -0.03], [0.32, -0.085], [0.315, -0.22], [0.345, -0.4], [0.43, -0.52],
      [0.53, -0.66], [0.6, -0.8], [0.66, -0.9], [0.73, -0.955], [0.85, -0.965], [0.96, -0.972], [1.02, -0.99]],
    lontane: [[[0.66, -1.24], [0.7, -1.4], [0.715, -1.44], [0.715, -1.44], [0.755, -1.33], [0.75, -1.2]], [[-0.5, -0.56], [-0.56, -0.36], [-0.6, -0.3], [-0.55, -0.2], [-0.515, -0.05], [-0.53, 0], [-0.38, 0], [-0.37, -0.035], [-0.44, -0.085], [-0.475, -0.22], [-0.46, -0.32], [-0.32, -0.45], [-0.28, -0.58]],
      [[0.26, -0.52], [0.36, -0.36], [0.4, -0.18], [0.415, -0.05], [0.41, 0], [0.54, 0], [0.56, -0.03], [0.5, -0.085], [0.485, -0.22], [0.5, -0.4], [0.52, -0.56]]],
    volumi: [[0.26, -0.72, 0.15, 0.22, 0.1, 0.3], [-0.6, -0.66, 0.14, 0.2, 0.1, -0.3], [-0.1, -0.74, 0.26, 0.14, 0.04], [0.68, -1.1, 0.11, 0.09, 0.06], [0.93, -1.05, 0.1, 0.035, 0.03], [0.78, -1.09, 0.06, 0.02, -0.03], [0.5, -0.98, 0.1, 0.2, 0.05, 0.7], [0.4, -0.86, 0.04, 0.2, -0.04, 0.5], [0.58, -1.36, 0.02, 0.07, -0.05, 0.1]],
    versi: [[1, -1.06, -1, -0.05], [0.8, -1.15, -1, -0.4], [0.75, -1.02, -1, 0.25], [0.58, -1.38, -0.15, -1], [0.5, -1.15, -1, 0.5], [0.55, -0.85, -0.6, 1], [0.3, -1.05, -1, 0.35], [0.3, -0.7, -0.5, 1], [0, -0.95, -1, 0.1], [-0.1, -0.7, -1, 0.3], [-0.1, -0.55, -1, 0.15], [-0.5, -0.92, -1, 0.2], [-0.6, -0.65, -0.5, 1], [-0.9, -0.55, -0.35, 1], [-0.95, -0.25, 0, 1], [-0.7, -0.2, 0.05, 1], [0.28, -0.3, 0, 1], [-0.45, -0.2, 0.05, 1], [0.45, -0.2, 0.05, 1]],
    lunghi: (x, y) => x > 0.8 ? 0.45 : y > -0.35 && x > -0.8 ? 0.5 : x < -0.78 ? 1.5 : x > 0.2 && x < 0.65 && y < -0.6 ? 1.45 : 1,
    segni: [[[0.79, -1.015], [0.9, -1.035], [1.02, -1.025]], [[0.57, -1.44], [0.585, -1.33], [0.6, -1.27]]] },
  cinghiale: { n: 7600, lun: 0.07, R: 0.22, occhio: [0.71, -0.575, 0.013], naso: [1.062, -0.3, 0.026],
    corpo: [[1.06, -0.385], [1.06, -0.385], [1.085, -0.23], [1.085, -0.23], [1.02, -0.2], [0.9, -0.17], [0.78, -0.185], [0.65, -0.25], [0.52, -0.36], [0.43, -0.34], [0.375, -0.24], [0.355, -0.1], [0.37, 0], [0.37, 0], [0.25, 0], [0.25, 0], [0.25, -0.12], [0.225, -0.26], [0.16, -0.32],
      [0, -0.285], [-0.22, -0.3], [-0.42, -0.37], [-0.54, -0.35], [-0.62, -0.25], [-0.61, -0.1], [-0.6, 0], [-0.6, 0], [-0.72, 0], [-0.72, 0], [-0.715, -0.12], [-0.765, -0.25], [-0.765, -0.25], [-0.76, -0.34], [-0.82, -0.46],
      [-0.84, -0.62], [-0.77, -0.75], [-0.62, -0.83], [-0.4, -0.89], [-0.16, -0.97], [0.06, -1.02], [0.24, -0.98], [0.36, -0.88], [0.43, -0.81], [0.43, -0.81], [0.46, -0.95], [0.5, -1], [0.5, -1], [0.56, -0.88], [0.56, -0.77], [0.64, -0.71], [0.75, -0.62], [0.87, -0.51], [0.98, -0.425]],
    lontane: [[[-0.4, -0.4], [-0.47, -0.25], [-0.43, -0.1], [-0.43, 0], [-0.32, 0], [-0.33, -0.1], [-0.35, -0.22], [-0.24, -0.36]], [[0.36, -0.4], [0.46, -0.26], [0.47, -0.1], [0.46, 0], [0.57, 0], [0.56, -0.1], [0.56, -0.24], [0.6, -0.4]]],
    volumi: [[0.22, -0.66, 0.2, 0.24, 0.11, 0.1], [-0.62, -0.58, 0.15, 0.19, 0.09], [-0.2, -0.62, 0.26, 0.18, 0.06], [0.64, -0.42, 0.13, 0.13, 0.09, 0.4], [0.92, -0.36, 0.11, 0.05, 0.04, 0.4], [0.71, -0.565, 0.05, 0.025, -0.03, 0.5], [0.84, -0.27, 0.05, 0.1, -0.03, 0.5], [0.46, -0.6, 0.04, 0.2, -0.05, -0.2], [0.5, -0.88, 0.025, 0.07, -0.05]],
    versi: [[1, -0.36, -1, -0.25], [0.7, -0.58, -1, -0.6], [0.7, -0.35, -1, 0.1], [0.5, -0.9, -0.1, -1], [0.4, -0.6, -1, 0.45], [0.2, -0.95, -1, -0.5], [-0.1, -0.95, -1, -0.35], [0.2, -0.6, -0.8, 0.8], [0, -0.75, -1, 0.35], [-0.2, -0.45, -1, 0.45], [-0.5, -0.82, -1, 0.1], [-0.65, -0.55, -0.5, 1], [-0.68, -0.15, 0, 1], [0.3, -0.15, 0, 1], [-0.38, -0.15, 0, 1], [0.5, -0.15, 0, 1]],
    lunghi: (x, y) => x > 0.75 ? 0.45 : y > -0.28 ? 0.45 : y < -0.78 && x < 0.4 ? 1.9 : 1.1,
    segni: [[[0.74, -0.31], [0.88, -0.275], [1.03, -0.26]], [[0.5, -0.96], [0.5, -0.87], [0.49, -0.8]]],
    zanne: [[[0.86, -0.275], [0.925, -0.31], [0.92, -0.39]], [[0.95, -0.265], [0.98, -0.285], [0.98, -0.325]]], coda: [[-0.82, -0.66], [-0.92, -0.6], [-0.9, -0.46], [-0.93, -0.36]] },
  orso: { n: 8800, lun: 0.07, R: 0.27, occhio: [0.865, -0.795, 0.013], naso: [1.085, -0.675, 0.03],
    corpo: [[1.11, -0.65], [1.1, -0.71], [1.03, -0.735], [0.94, -0.765], [0.895, -0.85], [0.83, -0.94], [0.75, -0.975], [0.75, -0.975], [0.745, -1.04], [0.68, -1.075], [0.62, -1.03], [0.61, -0.97], [0.61, -0.97], [0.5, -0.965], [0.36, -1.03], [0.2, -1.075], [0.02, -1.05], [-0.18, -0.985],
      [-0.42, -0.975], [-0.66, -0.965], [-0.86, -0.88], [-0.98, -0.72], [-1.01, -0.52], [-0.97, -0.34], [-0.94, -0.2], [-0.97, -0.06], [-0.94, 0], [-0.94, 0], [-0.62, 0], [-0.6, -0.05], [-0.67, -0.11], [-0.67, -0.24], [-0.58, -0.36], [-0.42, -0.4], [-0.16, -0.36], [0.06, -0.37],
      [0.12, -0.32], [0.13, -0.18], [0.11, -0.05], [0.12, 0], [0.12, 0], [0.42, 0], [0.45, -0.045], [0.38, -0.11], [0.37, -0.28], [0.43, -0.42], [0.54, -0.51], [0.68, -0.54], [0.82, -0.54], [0.95, -0.545], [1.06, -0.565], [1.105, -0.605]],
    lontane: [[[-0.5, -0.45], [-0.52, -0.25], [-0.47, -0.08], [-0.48, 0], [-0.2, 0], [-0.18, -0.05], [-0.26, -0.11], [-0.28, -0.26], [-0.2, -0.42]], [[0.34, -0.45], [0.46, -0.3], [0.52, -0.12], [0.5, 0], [0.78, 0], [0.8, -0.045], [0.72, -0.11], [0.68, -0.28], [0.68, -0.5]]],
    volumi: [[0.26, -0.74, 0.2, 0.26, 0.12, 0.15], [-0.68, -0.64, 0.22, 0.24, 0.11], [-0.2, -0.66, 0.26, 0.2, 0.05], [0.8, -0.78, 0.14, 0.12, 0.08], [1.06, -0.655, 0.1, 0.05, 0.04], [0.87, -0.785, 0.06, 0.03, -0.035, 0.3], [0.76, -0.68, 0.1, 0.09, 0.05], [0.54, -0.76, 0.06, 0.2, -0.05, 0.3], [0.68, -1.02, 0.035, 0.03, -0.05], [0.27, -0.2, 0.08, 0.12, 0.04]],
    versi: [[1.1, -0.66, -1, 0], [0.9, -0.86, -1, -0.5], [0.85, -0.62, -1, 0.3], [0.68, -1.02, -0.4, -1], [0.5, -0.85, -1, 0.5], [0.55, -0.6, -0.6, 1], [0.2, -1, -1, 0.3], [0.25, -0.65, -0.4, 1], [-0.1, -0.9, -1, 0.3], [-0.2, -0.5, -0.8, 0.8], [-0.6, -0.9, -1, 0.4], [-0.75, -0.6, -0.4, 1], [-0.8, -0.15, 0.1, 1], [0.27, -0.2, 0, 1], [-0.35, -0.2, 0.1, 1], [0.6, -0.2, 0.1, 1]],
    lunghi: (x, y) => x > 0.95 ? 0.4 : y > -0.12 ? 0.5 : 1.3,
    segni: [[[0.88, -0.59], [0.99, -0.605], [1.09, -0.62]], ...[0, 1, 2, 3].map(i => [[0.37 + i * 0.022, -0.012], [0.4 + i * 0.022, -0.002]]), ...[0, 1, 2, 3].map(i => [[-0.68 + i * 0.022, -0.012], [-0.65 + i * 0.022, -0.002]])] },
  lepre: { n: 5600, lun: 0.062, R: 0.2, occhio: [0.3, -0.965, 0.024], naso: [0.45, -0.9, 0.014],
    corpo: [[0.46, -0.9], [0.43, -0.96], [0.36, -1.02], [0.27, -1.075], [0.2, -1.1], [0.2, -1.1], [0.215, -1.28], [0.17, -1.5], [0.09, -1.66], [0.09, -1.66], [0.05, -1.48], [0.05, -1.28], [0.095, -1.09], [0.095, -1.09], [0.04, -1.02], [-0.01, -0.9],
      [-0.1, -0.78], [-0.28, -0.69], [-0.45, -0.54], [-0.55, -0.34], [-0.56, -0.2], [-0.64, -0.22], [-0.68, -0.14], [-0.6, -0.07], [-0.52, -0.06], [-0.5, 0], [-0.5, 0], [0, 0], [0.04, -0.03], [-0.04, -0.075], [0.02, -0.17], [0.09, -0.26],
      [0.145, -0.2], [0.14, -0.06], [0.14, 0], [0.14, 0], [0.26, 0], [0.275, -0.03], [0.22, -0.07], [0.225, -0.24], [0.27, -0.42], [0.285, -0.58], [0.27, -0.72], [0.31, -0.8], [0.4, -0.845]],
    lontane: [[[0.1, -1.08], [0.02, -1.2], [-0.1, -1.36], [-0.14, -1.5], [-0.14, -1.5], [0, -1.42], [0.1, -1.28], [0.17, -1.1]], [[0.2, -0.3], [0.27, -0.12], [0.26, 0], [0.37, 0], [0.38, -0.03], [0.33, -0.07], [0.32, -0.25], [0.3, -0.4]]],
    volumi: [[-0.24, -0.34, 0.2, 0.22, 0.11], [0.12, -0.52, 0.12, 0.18, 0.06], [0.27, -0.93, 0.1, 0.09, 0.05], [0.3, -0.95, 0.04, 0.03, -0.02], [0.14, -1.36, 0.02, 0.18, -0.05, -0.1], [-0.02, -0.4, 0.04, 0.22, -0.05, -0.4], [0.36, -0.88, 0.06, 0.04, 0.03]],
    versi: [[0.42, -0.92, -1, 0], [0.25, -1.02, -1, -0.2], [0.3, -0.85, -1, 0.4], [0.13, -1.35, -0.1, -1], [0.05, -0.9, -0.6, 1], [0.22, -0.65, -0.2, 1], [-0.2, -0.65, -1, 0.5], [-0.1, -0.5, -0.8, 0.8], [-0.3, -0.35, -0.5, 1], [-0.5, -0.3, -0.2, 1], [-0.62, -0.15, -1, 0.2], [-0.25, -0.04, 1, 0.05], [0.2, -0.2, 0, 1], [0.3, -0.15, 0, 1]],
    lunghi: (x, y) => x > 0.3 && y < -0.8 ? 0.5 : y < -1.1 ? 0.8 : y > -0.08 ? 0.5 : 1.1,
    segni: [[[0.385, -0.862], [0.43, -0.872], [0.452, -0.888]], ...[-0.16, 0, 0.16].map(a => [[0.4, -0.885], [0.28, -0.84 + a * 0.4], [0.16, -0.8 + a]])] },
  corvo: { n: 3000, lun: 0.12, R: 0.17, occhio: [0.36, -0.885, 0.019], naso: [0, 0, 0], penne: true,
    corpo: [[0.74, -0.72], [0.74, -0.72], [0.66, -0.83], [0.54, -0.88], [0.44, -0.895], [0.36, -0.965], [0.24, -0.995], [0.11, -0.94], [0, -0.8], [-0.14, -0.62], [-0.34, -0.38], [-0.56, -0.12], [-0.74, 0.12], [-0.9, 0.34], [-0.9, 0.34], [-0.74, 0.33], [-0.5, 0.12],
      [-0.28, -0.03], [-0.06, -0.09], [0.14, -0.15], [0.28, -0.3], [0.37, -0.48], [0.38, -0.62], [0.42, -0.72], [0.5, -0.765], [0.64, -0.76]],
    lontane: [],
    volumi: [[0.28, -0.86, 0.13, 0.1, 0.05], [0.2, -0.5, 0.14, 0.2, 0.07, 0.4], [-0.16, -0.36, 0.1, 0.34, 0.06, 0.65], [0.6, -0.8, 0.1, 0.03, 0.03]],
    versi: [[0.6, -0.8, -1, -0.1], [0.3, -0.92, -1, 0.1], [0.1, -0.8, -0.8, 0.9], [0.32, -0.6, -0.3, 1], [0.2, -0.3, -0.8, 0.8], [0, -0.5, -0.8, 1], [-0.4, -0.15, -0.8, 1], [-0.7, 0.2, -0.75, 1]],
    lunghi: (x, y) => x > 0.42 ? 0.35 : x < -0.1 ? 1.7 : 0.8,
    segni: [[[0.44, -0.8], [0.58, -0.8], [0.72, -0.73]], [[0.05, -0.12], [0.06, 0.02], [0.16, 0.05]], [[0.16, -0.15], [0.17, 0.02], [0.28, 0.05]], [[0.02, -0.7], [-0.2, -0.34], [-0.62, 0.08]], [[0.14, -0.58], [-0.02, -0.28], [-0.5, 0.06]], [[0.22, -0.42], [0.04, -0.2], [-0.3, -0.02]]] },
};
// luce della scena: la luna, in alto a destra, e il chiarore d'oro del dio dal centro
// una bestia pronta su tela; m = da che parte guarda (la luna sta sempre in alto a destra), tinte: luna e oro.
// Si prepara a pezzi (vedi «aPezzi»): le zampe lontane una alla volta, poi del corpo il rilievo, il pelo, il disegno, i dettagli
const BESTIE_LAVORI = new Map();
function bestiaLavoro(nome, m, h) {
  const chiave = nome + m;
  if (!BESTIE_LAVORI.has(chiave)) BESTIE_LAVORI.set(chiave, bestiaPassi(nome, m, h));
  return BESTIE_LAVORI.get(chiave);
}
function bestiaTela(nome, m, h) { return finisci(bestiaLavoro(nome, m, h)); }
function bestiaPassi(nome, m, h) {
  const B = BESTIE[nome], px = nome === 'lepre' ? 380 : nome === 'corvo' ? 260 : 480, ox = 1.2 * px, oy = 1.78 * px;
  const luna = [0.55 * m, -0.8, 0.28], oro = [0.95, -0.15, 0.1];
  let c, g, poly, ril, peli;
  const opzioni = (n, forza, seme) => ({ n, lun: B.lun, versi: B.versi, luce: luna, taglio: oro, seme, forza, lunghi: B.lunghi, arruffa: B.penne ? 0.16 : 0.4 });
  const rilievo = (pts, R, volumi) => { poly = scuCurva(pts); ril = scuRilievo(poly, R, volumi, nome === 'corvo' ? 80 : 130); };
  const disegna = forza => {
    const forma = scuCammino(poly);
    g.fillStyle = hsl(h + 15, 45, 4); g.fill(forma); g.strokeStyle = hsl(h + 15, 45, 4); g.lineWidth = 0.012; g.stroke(forma);
    scuStampaPelo(g, peli, h, 34, B.penne ? 0.0075 : 0.0046, null, 62);
    scuOrlo(g, poly, [[luna[0], luna[1], h, 0.6 * forza], [1, 0, 34, 0.5 * forza]], 0.006);
  };
  const passi = [() => {
    c = document.createElement('canvas'); c.width = Math.ceil(2.5 * px); c.height = Math.ceil(2.25 * px);
    g = c.getContext('2d'); g.translate(ox, oy); g.scale(px, px); g.lineJoin = 'round';
    if (B.coda) { const p = new Path2D(), [a, b, d, e] = B.coda; p.moveTo(...a); p.bezierCurveTo(...b, ...d, ...e); g.strokeStyle = hsl(h, 50, 30); g.lineWidth = 0.022; g.stroke(p); g.strokeStyle = hsl(h, 60, 62); g.lineWidth = 0.006; g.stroke(p); }
  }];
  B.lontane.forEach((l, i) => passi.push(() => { rilievo(l, 0.07, []); peli = scuPelo(ril, opzioni(420, 0.42, 30 + i)); disegna(0.42); }));
  passi.push(() => rilievo(B.corpo, B.R, B.volumi), () => { peli = scuPelo(ril, opzioni(B.n, 1, 7)); }, () => disegna(1), () => {
    const segni = new Path2D(); for (const [a, b, d] of B.segni) { segni.moveTo(...a); d ? segni.quadraticCurveTo(...b, ...d) : segni.lineTo(...b); }
    g.lineCap = 'round'; g.strokeStyle = 'rgba(2,3,12,.85)'; g.lineWidth = B.penne ? 0.022 : 0.013; g.stroke(segni);
    if (B.penne) { g.strokeStyle = hsl(h, 70, 62, 0.55); g.lineWidth = 0.007; g.stroke(segni); }
    if (B.zanne) for (const [a, b, d] of B.zanne) { const p = new Path2D(); p.moveTo(...a); p.quadraticCurveTo(...b, ...d); g.strokeStyle = '#f6ecd2'; g.lineWidth = 0.02; g.stroke(p); }
    const [nx, ny, nr] = B.naso; if (nr) { g.fillStyle = '#03040c'; g.beginPath(); g.ellipse(nx, ny, nr, nr * 0.85, 0.3, 0, TAU); g.fill(); g.fillStyle = hsl(h, 50, 80, 0.8); g.beginPath(); g.ellipse(nx - nr * 0.1, ny - nr * 0.45, nr * 0.35, nr * 0.16, 0.2, 0, TAU); g.fill(); }
    const [ex, ey, er] = B.occhio;   // l'orbita scura e l'occhio d'ambra con la pupilla
    g.fillStyle = 'rgba(2,3,10,.92)'; g.beginPath(); g.ellipse(ex, ey, er * 1.7, er * 1.15, 0.35, 0, TAU); g.fill();
    g.fillStyle = hsl(36, 90, 46); g.beginPath(); g.ellipse(ex, ey, er, er * 0.72, 0.35, 0, TAU); g.fill();
    g.fillStyle = '#020208'; g.beginPath(); g.arc(ex, ey, er * 0.55, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + er * 0.3, ey - er * 0.3, er * 0.18, 0, TAU); g.fill();
    return { c, ox, oy, px, occhio: [ex, ey, er] };
  });
  return aPezzi(passi);
}
// una bestia: piedi in (x,y), scala k, m = 1 guarda a destra / -1 a sinistra; fz è il corpo (0-1), occhi gli occhi (0-1)
function bestia(g, nome, x, y, k, m, h, fz, occhi, s, tn) {
  const B = bestiaTela(nome, m, h), fiato = 1 + 0.009 * Math.sin(tn * 1.3 + x * 7), q = k / B.px;
  if (fz > 0.01) {
    g.save(); g.translate(x, y); g.scale(q * m, q * fiato); g.globalAlpha = clamp(fz, 0, 1); scuStampa(g, B.c, -B.ox, -B.oy, B.c.width, B.c.height);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(fz * (0.1 + s.bassi * 0.35 + s.colpo * 0.2), 0, 0.6); scuStampa(g, B.c, -B.ox, -B.oy, B.c.width, B.c.height);   // il pelo si accende con i bassi
    g.restore(); g.globalAlpha = 1;
  }
  if (occhi > 0.01) {
    const [ex, ey, er] = B.occhio, X = x + ex * k * m, Y = y + ey * k * fiato, bl = (tn * 0.23 + x * 3) % 1 < 0.03 ? 0.05 : 1;
    g.globalCompositeOperation = 'lighter';
    luce(g, X, Y, k * er * 2.6 * (1 + s.colpo * 0.5), 38, 0.5 * occhi * bl); luce(g, X, Y, k * er * 8, 32, 0.16 * occhi * bl);
    g.globalCompositeOperation = 'source-over';
  }
}
// i due orologi (vedi «orologio»): atti di oggi I 0-12, II 12-26, III 26-39, IV 39-54 (nuovo), V 54-67, VI 67-82 (nuovo), VII 82-96
const ORE_CERVO = [[0, 0], [12, 11], [26, 24], [39, 36], [54, 36], [67, 48], [82, 48], [96, 60]];

scena({
  id: 'cervo', nome: 'Il dio cervo', tema: 'Druidi',
  storia: [['Nebbia nel bosco', 12], ['Il cervo bianco', 14], ['Corna come rami', 13], ['La luna tra le corna', 15], ['Il dio cornuto', 13], ['Il signore degli animali', 15], ["La ruota dell'anno", 14]],
  foto: 88,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), tn = s.ts, ts = orologio(tn, ORE_CERVO), Y0 = 0.3;
    // i disegni pesanti si preparano a pezzi durante l'atto I: un passo ogni 0,18 s (circa 50 passi, finiti verso il secondo 10,5)
    if (!st.lavori) { st.lavori = [cervoLavoro, dioLavoro, bestiaLavoro('lupo', 1, 205), bestiaLavoro('cinghiale', 1, 16), bestiaLavoro('orso', -1, 24), bestiaLavoro('lepre', -1, 170), bestiaLavoro('corvo', 1, 255)]; st.prossimo = 1.5; }
    if (tn >= st.prossimo) { const L = st.lavori.find(l => l.esito === null); if (L) { unPasso(L); st.prossimo = tn + 0.18; } }
    if (!st.strati) {
      const r = caso(2525);
      st.strati = [0.25, 0.45, 0.7, 1.0].map((f, j) => ({ f, alberi: Array.from({ length: 16 - j * 2 }, () => [(r() * 2 - 1) * 2.4, 0.02 + r() * 0.05 * (j + 1), r()]) }));
      st.nebbia = Array.from({ length: 12 }, () => [r() * 2 - 1, r(), r()]);
      st.stelle = Array.from({ length: 90 }, () => [r(), r() * 0.7, r()]);
      st.fiori = []; st.polvere = []; st.ultimoPasso = [0, 0, 0, 0]; st.fiato = 0;
    }
    // il cervo: entra da sinistra, cammina, si ferma e alza la testa
    const S = 0.3, u = clamp((ts - 11.3) / 9.6, 0, 1), xc = -1.25 + 1.2 * (1 - (1 - u) * (1 - u)), amp = clamp((1 - u) * 5, 0, 1) * (ts > 11.3 ? 1 : 0);
    const fase = (xc + 1.25) / S / (0.45 / 0.6), testa = fra(ts, 19.5, 22) * (1 - fra(ts, 36, 38));
    // il dio: seduto al centro; la trasformazione
    const G = 0.55, via = fra(ts, 36.3, 39), dio = fra(ts, 38.5, 41.5), ruota = fra(ts, 48.2, 51);
    // la camera
    // atto IV, la luna tra le corna: «lun» porta la luna grande dietro le corna e allarga la camera su tutto il cervo;
    // atto VI, il signore degli animali: «ani» fa uscire gli animali dal bosco (poi restano fino alla fine)
    const lunA = avanti(s, 3), lun = liscio(lunA / 0.3) * (1 - fra(ts, 36.2, 39)), aniA = avanti(s, 5), ani = daAtto(s, 5, 2);
    const z = lerp(chiave(ts, [[0, 1.0], [11, 1.08], [20, 1.0], [24, 1.05], [28.5, 1.7], [36, 1.12], [38.5, 1.0], [48, 1.02], [53, 0.82], [60, 0.84]]), 0.93, lun) - 0.15 * ani * (1 - fra(ts, 48, 53));
    const fx = lerp(chiave(ts, [[0, -0.12], [11, 0.06], [16, -0.2], [21, -0.05], [24, 0.05], [28.5, 0.15], [36, 0.06], [38.5, 0], [60, 0]]), -0.02, lun);
    const fy = lerp(chiave(ts, [[0, 0], [24, -0.02], [28.5, -0.16], [36, -0.3], [38.5, -0.15], [48, -0.15], [53, 0], [60, 0]]), -0.17, lun);
    const Z = U * z, w = Math.max(1, U * 0.0022) / Z;
    // cielo e luna (in pixel)
    const notte = g.createLinearGradient(0, 0, 0, A);
    notte.addColorStop(0, misto([228, 55, 6], [270, 50, 8], ruota)); notte.addColorStop(1, misto([215, 40, 16], [290, 45, 14], ruota));
    g.fillStyle = notte; g.fillRect(0, 0, L, A);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, k] of st.stelle) luce(g, x * L, y * A, U * 0.0035 * (0.5 + k), 210, (0.3 + 0.4 * Math.sin(tn + k * 40)) * (0.4 + 0.6 * fra(ts, 30, 40)));
    // la luna: di solito piccola in alto a destra; nell'atto IV scende, grande, proprio dietro le corna del cervo
    const lx = lerp(L * 0.78 - fx * U * 0.1, L / 2 + (xc + 0.04 - fx) * Z, lun), ly = lerp(A * 0.2, A / 2 + (Y0 - 0.745 - fy) * Z, lun), lr = lerp(U * 0.06, 0.25 * Z, lun);
    luce(g, lx, ly, lerp(U * 0.35, lr * 2.7, lun) * (1 + s.bassi * 0.06 * lun), 210, 0.35 + 0.25 * lun);
    g.globalCompositeOperation = 'source-over';
    const lunaPiena = al => {
      const disco = g.createRadialGradient(lx - lr * 0.25, ly - lr * 0.3, 0, lx, ly, lr);
      disco.addColorStop(0, hsl(lerp(210, 52, lun), lerp(40, 70, lun), lerp(92, 96, lun))); disco.addColorStop(1, hsl(210, lerp(40, 55, lun), lerp(92, 74, lun)));
      g.globalAlpha = al; g.fillStyle = disco; g.beginPath(); g.arc(lx, ly, lr, 0, TAU); g.fill();
      if (lun > 0.01) {   // i mari della luna, quando è grande, e un orlo di luce
        g.fillStyle = hsl(222, 35, 55, 0.24 * lun);
        for (const [u, v, rr] of [[-0.32, -0.3, 0.27], [0.22, -0.16, 0.2], [0.02, 0.32, 0.3], [-0.42, 0.22, 0.15], [0.5, 0.3, 0.13], [0.3, -0.55, 0.12]]) { g.beginPath(); g.arc(lx + u * lr, ly + v * lr, rr * lr, 0, TAU); g.fill(); }
        g.strokeStyle = hsl(195, 100, 88, 0.6 * lun); g.lineWidth = Math.max(1, U * 0.002); g.beginPath(); g.arc(lx, ly, lr, 0, TAU); g.stroke();
      }
      g.globalAlpha = 1;
    };
    lunaPiena(1);
    // il bosco a strati, con la nebbia tra uno strato e l'altro (i più lontani si muovono meno)
    const strato = (j) => {
      const { f, alberi } = st.strati[j], sc = U * lerp(1, z, f), ox = L / 2 - fx * f * sc, oy = A / 2 - fy * f * sc, yg = Y0 - 0.12 * (1 - f);
      const p = new Path2D();
      for (const [x, y, k] of alberi) {
        const X = ox + x * sc, wt = (0.03 + k * 0.03) * sc * (0.5 + f), base = oy + (yg + y) * sc;
        if (X < -wt * 4 || X > L + wt * 4) continue;
        p.moveTo(X - wt, base); p.lineTo(X - wt * 0.7, -10); p.lineTo(X + wt * 0.7, -10); p.lineTo(X + wt, base); p.closePath();
        if (f > 0.6 && k > 0.3) { const by = base - (0.3 + k * 0.25) * sc, d = k > 0.65 ? 1 : -1; p.moveTo(X, by); p.quadraticCurveTo(X + d * wt * 2, by - wt * 1.5, X + d * wt * 3, by - wt * 5); p.quadraticCurveTo(X + d * wt * 1.2, by - wt * 1.2, X, by + wt * 1.4); p.closePath(); }
      }
      g.fillStyle = hsl(225, 30, lerp(22, 4, f) * (1 - 0.3 * ruota)); g.fill(p);
      const terra = oy + yg * sc;
      g.fillStyle = hsl(228, 30, lerp(16, 3, f)); g.fillRect(0, terra, L, A - terra + 5);
      g.globalCompositeOperation = 'lighter';
      for (let i = j * 3; i < j * 3 + 3; i++) {
        const [nx, ny, nk] = st.nebbia[i], X = ((nx + tn * 0.012 * (1 + nk) + 1.5) % 3 - 1.5) * L + L / 2;
        alone(g, X, terra - sc * (0.03 + ny * 0.12), L * (0.35 + nk * 0.3), sc * (0.06 + nk * 0.05), 215, (0.12 + 0.08 * (1 - fra(ts, 24, 34))) * (1 - 0.4 * ruota));
      }
      g.globalCompositeOperation = 'source-over';
    };
    for (let j = 0; j < 3; j++) strato(j);
    if (lun > 0.01) lunaPiena(0.82 * lun);   // atto IV: la luna è scesa nella radura, i tronchi lontani le restano dietro come ombre
    // raggi di luna tra i tronchi
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const a = 1.95 + i * 0.14 + Math.sin(tn * 0.13 + i) * 0.03, b = 0.018 + 0.012 * (i % 2), l = Math.max(L, A) * 1.6, p = new Path2D();
      p.moveTo(lx, ly); p.lineTo(lx + Math.cos(a - b) * l, ly + Math.sin(a - b) * l); p.lineTo(lx + Math.cos(a + b) * l, ly + Math.sin(a + b) * l); p.closePath();
      g.fillStyle = hsl(205, 70, 75, 0.035 * (0.6 + s.alti) * (1 - 0.5 * ruota)); g.fill(p);
    }
    // il gufo nel buio: due occhi d'ambra che sbattono le palpebre
    const gufo = (1 - fra(ts, 20, 24)) * ((tn % 4.3) < 0.15 ? 0.1 : 1);
    if (gufo > 0.01) for (const e of [-1, 1]) luce(g, L * 0.16 - fx * U * 0.3 + e * U * 0.012, A * 0.42, U * 0.012, 40, gufo * fra(ts, 2, 4));
    g.globalCompositeOperation = 'source-over';
    // atto IV: il gufo attraversa la luna ad ali larghe, in silenzio
    const gv = (lunA - 0.42) / 0.27;
    if (gv > 0 && gv < 1 && lun > 0.5) {
      const b = lr * 0.34, x = lx + (gv * 2 - 1) * lr * 2.6, y = ly - lr * 0.3 - Math.sin(gv * Math.PI) * lr * 0.25;
      gufoInVolo(g, x, y, b, 0.5 + 0.5 * Math.sin(tn * 2.4), s);
    }

    g.setTransform(Z, 0, 0, Z, L / 2 - fx * Z, A / 2 - fy * Z);
    // la ruota dell'anno, dietro il dio
    const cx = 0, cy = Y0 - 0.52 * G;
    if (ruota > 0) {
      const Rw = 0.4, rot = (ts - 48) * 0.12, ru = new Path2D(), raggi = new Path2D();
      ru.moveTo(cx + Rw, cy); ru.arc(cx, cy, Rw, 0, TAU * ruota); ru.moveTo(cx + Rw * 0.9, cy); ru.arc(cx, cy, Rw * 0.9, 0, TAU * ruota);
      const kr = fra(ts, 49.5, 51.5);
      for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8; raggi.moveTo(cx + Math.cos(a) * Rw * 0.25, cy + Math.sin(a) * Rw * 0.25); raggi.lineTo(cx + Math.cos(a) * Rw * lerp(0.25, 0.9, kr), cy + Math.sin(a) * Rw * lerp(0.25, 0.9, kr)); }
      // gli spicchi delle stagioni, tenui
      g.globalCompositeOperation = 'lighter';
      FESTE.forEach(([h], i) => { const a = rot + i * TAU / 8 - TAU / 16, sp = new Path2D(); sp.moveTo(cx, cy); sp.arc(cx, cy, Rw * 0.9, a, a + TAU / 8); sp.closePath(); g.fillStyle = hsl(h, 90, 50, 0.07 * kr * (1 + s.v[i * 5] * 0.8)); g.fill(sp); });
      g.globalCompositeOperation = 'source-over';
      neon(g, ru, hsl(45, 100, 62), w * 1.5, ruota * (0.8 + s.bassi * 0.5));
      neon(g, raggi, hsl(45, 100, 62), w, kr * (0.6 + s.medi * 0.5));
      // gli otto simboli
      FESTE.forEach(([h, f], i) => {
        const k = fra(ts, 50 + i * 0.4, 51 + i * 0.4);
        if (k <= 0) return;
        const a = rot + i * TAU / 8, x = cx + Math.cos(a) * Rw * 1.18, y = cy + Math.sin(a) * Rw * 1.18, rr = 0.062 * k * (1 + s.v[(i * 6) % 48] * 0.25);
        const md = new Path2D(); cerchio(md, x, y, rr);
        g.fillStyle = hsl(h, 60, 10, 0.9); g.fill(md);
        neon(g, md, hsl(h, 100, 60), w, k);
        const p = new Path2D(); g.save(); g.translate(x, y); g.scale(rr * 0.62, rr * 0.62); f(p);
        neon(g, p, hsl(h + 15, 100, 68), w / (rr * 0.62) * 1.1, k * (0.9 + s.colpo * 0.4), false); g.restore();
      });
    }
    // erba e felci sul bordo della radura
    const er = new Path2D();
    for (let i = 0; i < 90; i++) { const x = (hash(i + 900) * 2 - 1) * 1.6, h = 0.02 + hash(i + 950) * 0.04, b = Math.sin(tn * 0.8 + i) * 0.006; er.moveTo(x, Y0 + 0.012); er.quadraticCurveTo(x + b, Y0 - h * 0.5, x + b * 2 + (hash(i) - 0.5) * 0.02, Y0 - h); }
    for (const [x0, d] of [[-1.0, 1], [0.95, -1], [-0.62, -1], [0.7, 1]]) for (let j = 0; j < 4; j++) {
      const a = -Math.PI / 2 + d * (0.35 + j * 0.28) + Math.sin(tn * 0.6 + j) * 0.03, l = 0.12 - j * 0.015;
      er.moveTo(x0, Y0 + 0.01); er.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5, Y0 + Math.sin(a) * l * 0.7, x0 + Math.cos(a) * l, Y0 + Math.sin(a) * l * 0.55 + 0.02);
      for (let k = 1; k < 6; k++) { const u = k / 6, px = x0 + Math.cos(a) * l * u, py = Y0 + Math.sin(a) * l * u * 0.75; er.moveTo(px, py); er.lineTo(px + 0.012, py - 0.012); er.moveTo(px, py); er.lineTo(px - 0.006, py - 0.016); }
    }
    g.strokeStyle = hsl(230, 35, 7); g.lineWidth = w * 1.6; g.stroke(er);
    neon(g, er, hsl(160, 60, 45), w * 0.5, 0.25 + s.alti * 0.3, false);
    // funghi luminosi tra le radici: si accendono con gli acuti
    const fu = new Path2D(), cappelli = [];
    [[-0.78, 3], [-0.42, 2], [0.5, 3], [0.86, 2], [-1.1, 2]].forEach(([x0, n], j) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + i * 0.035 - n * 0.015, h = 0.03 + hash(j * 7 + i) * 0.035, r = 0.012 + hash(j * 3 + i) * 0.014, y = Y0 + 0.01;
        fu.moveTo(x, y); fu.lineTo(x, y - h); fu.moveTo(x - r, y - h); fu.quadraticCurveTo(x, y - h - r * 1.6, x + r, y - h); fu.closePath();
        cappelli.push([x, y - h - r * 0.4, r, j]);
      }
    });
    g.fillStyle = hsl(250, 40, 12); g.fill(fu);
    neon(g, fu, hsl(175, 100, 65), w * 0.7, 0.5 + s.alti * 0.8, false);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, r, j] of cappelli) {
      luce(g, x, y, r * 3 * (1 + s.alti + 0.3 * Math.sin(tn * 2 + j)), [175, 280, 140, 200, 300][j], 0.6);
      if (Math.random() < s.dt * (0.4 + s.alti * 2)) st.polvere.push({ x, y, vx: (Math.random() - 0.5) * 0.03, vy: -0.025 - Math.random() * 0.02, v: 1, h: [175, 280, 140, 200, 300][j], r: 0.006 });
    }
    g.globalAlpha = 0.16 * (1 - 0.5 * ruota); g.drawImage(bagliore(210), -0.9, Y0 - 0.03, 1.8, 0.16); g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    // atto IV: sotto la luna grande il prato fiorisce attorno al cervo, dai suoi zoccoli verso il bosco
    if (lunA > 0 && ts < 39.5) {
      const p = new Path2D();
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 56; j++) {
        const dx = (hash(j * 1.3 + 90) * 2 - 1) * 0.98, k = fra(lunA, 0.1 + Math.abs(dx) * 0.42, 0.22 + Math.abs(dx) * 0.42) * (1 - fra(ts, 36.6, 39.5));
        if (k <= 0) continue;
        const x = xc + 0.05 + dx, y = Y0 - 0.006 + hash(j + 95) * 0.03, r = 0.018 * k, e = tn * 0.3 + j;
        for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + e; p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(a - 0.4) * r * 1.4, y + Math.sin(a - 0.4) * r * 0.5, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.35); }
        luce(g, x, y, 0.028 * k * (1 + s.alti), [320, 50, 190, 280, 140][j % 5], 0.6 * k);
      }
      g.globalCompositeOperation = 'source-over';
      neon(g, p, hsl(140, 100, 70), w * 0.7, 0.8, false);
    }
    // il cervo bianco
    const rotT = -0.3 * testa - 0.04 * Math.sin(fase * TAU * 2) * amp;
    const T = (x, y, conTesta) => {
      if (conTesta) { const wgt = clamp((x - 0.35) / 0.3, 0, 1) * rotT, px = 0.42, py = -0.95, c = Math.cos(wgt), sn = Math.sin(wgt); const dx = x - px, dy = y - py; x = px + dx * c - dy * sn; y = py + dx * sn + dy * c; }
      return [xc + x * S, Y0 + y * S - 0.006 * Math.abs(Math.sin(fase * TAU * 2)) * amp];
    };
    if (ts > 11 && via < 1) {
      const cv = cervoBianco(g, T, s, w, fase % 1, amp, testa, 1 - via, tn, st.cervoTele = st.cervoTele || {});
      // impronte di luce: dove lo zoccolo si posa nasce un fiore
      cv.zoccoli.forEach(([pz, vicina, giu], i) => { if (giu && !st.ultimoPasso[i] && amp > 0.2) st.fiori.push({ x: pz[0], y: Y0 + (vicina ? 0.008 : -0.006), t: tn, h: 80 + Math.random() * 120 }); st.ultimoPasso[i] = giu; });
      // il fiato nella notte fredda
      if (tn - st.fiato > 2.2 && ts > 20) { st.fiato = tn; for (let k = 0; k < 6; k++) st.polvere.push({ x: cv.muso[0], y: cv.muso[1], vx: 0.03 + Math.random() * 0.04, vy: -0.01 - Math.random() * 0.02, v: 0.8, h: 200, r: 0.02 }); }
      // corna che crescono come rami di un albero
      const cr = fra(ts, 24.3, 33), fol = fra(ts, 30, 34), kc = S * chiave(ts, [[24, 1.0], [30, 1.15], [35, 1.45]]);
      if (cr > 0 && via <= 0) {
        const pt = corna(g, cv.corna[1][0], cv.corna[1][1], kc, -1, cr, fol, w, s, tn, 0.55 + 0.25 * lun, 40, -0.3, lun).concat(corna(g, cv.corna[0][0], cv.corna[0][1], kc, -1, cr, fol, w, s, tn, 1, 40, 0.1, lun));
        if (lunA > 0 && pt.length) {   // atto IV: sulle punte delle corna si aprono i fiori, e il polline scende
          const fi = new Path2D(), cuori = [];
          pt.forEach(([x, y], i) => {
            const k = fra(lunA, 0.2 + 0.42 * hash(i * 3.7), 0.34 + 0.42 * hash(i * 3.7)), r = 0.0165 * k * (1 + s.v[(i * 5) % 48] * 0.4);
            if (k <= 0) return;
            for (let j = 0; j < 5; j++) { const a = j * TAU / 5 + i + tn * 0.2; fi.moveTo(x, y); fi.quadraticCurveTo(x + Math.cos(a - 0.5) * r, y + Math.sin(a - 0.5) * r, x + Math.cos(a) * r, y + Math.sin(a) * r); fi.quadraticCurveTo(x + Math.cos(a + 0.5) * r, y + Math.sin(a + 0.5) * r, x, y); }
            cuori.push([x, y, r]);
          });
          g.fillStyle = hsl(330, 80, 86, 0.42); g.fill(fi);
          neon(g, fi, hsl(322, 100, 74), w * 0.45, 0.85, false);
          g.globalCompositeOperation = 'lighter';
          for (const [x, y, r] of cuori) { luce(g, x, y, r * 0.55, 50, 1); luce(g, x, y, r * 2.2, 320, 0.22); }
          g.globalCompositeOperation = 'source-over';
          if (lun > 0.5 && Math.random() < s.dt * 16) { const q = pt[Math.floor(Math.random() * pt.length)]; st.polvere.push({ x: q[0], y: q[1], vx: (Math.random() - 0.5) * 0.03, vy: 0.03 + Math.random() * 0.03, v: 1, h: 320, r: 0.008 }); }
        }
      }
      // si scioglie in polvere di luce
      if (via > 0 && via < 1 && Math.random() < 0.9) for (let k = 0; k < 4; k++) { const q = cv.P[Math.floor(Math.random() * cv.P.length)]; st.polvere.push({ x: q[0], y: q[1], vx: (cx - q[0]) * 0.4 + (Math.random() - 0.5) * 0.1, vy: (cy - q[1]) * 0.4 - 0.05, v: 1, h: 190 + Math.random() * 40, r: 0.012 }); }
    }
    // atto IV: gli spiriti di luce (fuochi fatui) girano tra le corna, davanti alla luna, ognuno con la sua scia
    if (lun > 0.01) {
      const vol = lun * fra(lunA, 0.08, 0.3);
      g.globalCompositeOperation = 'lighter';
      for (let j = 0; j < 18; j++) {
        const v = 0.35 + 0.5 * hash(j + 70), rx = 0.16 + 0.3 * hash(j * 2 + 71), ry = 0.1 + 0.22 * hash(j * 3 + 72);
        for (let n = 0; n < 5; n++) { const a = tn * v * (j % 2 ? 1 : -1) + j * 1.7 - n * 0.09 * (j % 2 ? 1 : -1); luce(g, xc + 0.04 + Math.cos(a) * rx, Y0 - 0.745 + Math.sin(a * 1.3 + j) * ry, 0.015 * (1 - n * 0.17) * (1 + s.alti), [50, 190, 320][j % 3], vol * (1 - n * 0.2)); }
      }
      g.globalCompositeOperation = 'source-over';
    }
    // i fiori di luce delle impronte
    if (st.fiori.length) {
      const p = new Path2D();
      g.globalCompositeOperation = 'lighter';
      st.fiori = st.fiori.filter(f => tn - f.t < 14 && tn >= f.t);
      for (const f of st.fiori) {
        const e = tn - f.t, k = liscio(e / 1.2) * (1 - liscio((e - 10) / 4)), r = 0.02 * k;
        for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + e * 0.3; p.moveTo(f.x, f.y); p.quadraticCurveTo(f.x + Math.cos(a - 0.4) * r * 1.4, f.y + Math.sin(a - 0.4) * r * 0.5, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * 0.35); }
        luce(g, f.x, f.y, 0.03 * k * (1 + s.alti), f.h, 0.6 * k);
      }
      g.globalCompositeOperation = 'source-over';
      neon(g, p, hsl(140, 100, 70), w * 0.7, 0.8, false);
    }
    // il dio cornuto seduto, con il torque d'oro e il serpente
    if (dio > 0) {
      const Pd = (a, b) => [cx + a * G, Y0 + b * G];
      g.globalCompositeOperation = 'lighter'; luce(g, cx, Y0 - 0.55 * G, G * 1.1 * (1 + s.bassi * 0.2), 50, 0.35 * dio); g.globalCompositeOperation = 'source-over';
      const alza = fra(ts, 41, 44.5), mano = Pd(0.45, lerp(-0.62, -0.9, alza)), m2 = Pd(-0.47, -0.7);
      // il corpo è inciso e già pronto su tela; le braccia si muovono, capelli e barba ondeggiano
      const D = dioTela(), fz = clamp(dio * 1.15, 0, 1), q = G / D.px;
      dioChiome(g, Pd, G, s, tn, w, fz, false);
      const stampa = (op, al) => { g.globalCompositeOperation = op; g.globalAlpha = al; scuStampa(g, D.c, cx - D.ox * q, Y0 - D.oy * q, D.c.width * q, D.c.height * q); };
      stampa('source-over', fz); stampa('lighter', fz * clamp(0.08 + s.bassi * 0.4, 0, 0.5)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      braccioInciso(g, Pd, [-0.25, -0.67], [-0.43, -0.5], [-0.47, -0.7], w, fz, 0.35);
      braccioInciso(g, Pd, [0.25, -0.67], [0.42, lerp(-0.48, -0.55, alza)], [0.45, lerp(-0.62, -0.9, alza)], w, fz, 1);
      const V = D.volto, qv = 0.083 * G / V.px, vy = Y0 - 0.9 * G;
      g.globalAlpha = fz; scuStampa(g, V.tela, cx - V.ox * qv, vy - V.oy * qv, V.tela.width * qv, V.tela.height * qv); g.globalAlpha = 1;
      dioChiome(g, Pd, G, s, tn, w, fz, true);
      // il torque al collo e la cintura, d'oro ritorto
      const col = new Path2D();
      for (let i = 0; i <= 40; i++) { const a = Math.PI * (0.08 + 0.84 * i / 40), x = Math.cos(a) * 0.092, y = -0.79 + Math.sin(a) * 0.055; col.moveTo(...Pd(x, y)); col.lineTo(...Pd(x + 0.009, y + 0.012)); }
      for (let i = 0; i <= 44; i++) { const u = i / 44 * 2 - 1, x = u * 0.165, y = -0.262 + 0.022 * (1 - u * u); col.moveTo(...Pd(x, y)); col.lineTo(...Pd(x + 0.006, y + 0.014)); }
      neon(g, col, hsl(42, 95, 60), w * 0.8, fz * 0.9, false);
      // il torque nella mano alzata
      const tq = new Path2D(), tr = G * 0.075; tq.arc(mano[0], mano[1] - tr, tr, Math.PI / 2 + 0.45, Math.PI / 2 - 0.45 + TAU); 
      neon(g, tq, hsl(45, 100, 60), w * 2, dio * (1 + s.colpo * 0.6));
      g.globalCompositeOperation = 'lighter';
      for (const e of [-1, 1]) luce(g, mano[0] + Math.cos(Math.PI / 2 + 0.45 * e) * tr, mano[1] - tr + Math.sin(Math.PI / 2 + 0.45 * e) * tr, G * 0.03, 45, dio);
      luce(g, mano[0], mano[1] - tr, G * 0.25 * alza * (1 + s.colpo), 45, 0.5 * alza);
      for (const e of [-1, 1]) { luce(g, ...Pd(e * 0.035, -0.898), G * 0.013 * (1 + s.colpo * 0.6), 48, dio * fra(ts, 41, 43)); luce(g, ...Pd(e * 0.035, -0.898), G * 0.045 * (1 + s.colpo), 44, 0.35 * dio * fra(ts, 41, 43)); }
      g.globalCompositeOperation = 'source-over';
      // il serpente con le corna d'ariete, nell'altra mano: il corpo pende e ondeggia, la testa guarda in alto
      const se = new Path2D(), sp = [];
      for (let i = 0; i <= 30; i++) { const v = i / 30; sp.push([m2[0] + Math.sin(v * 9 - tn * 2) * G * 0.05 * v, m2[1] + G * (0.02 + v * 0.58)]); }
      linea(se, sp);
      const hx = m2[0] + G * 0.01, hy = m2[1] - G * (0.06 + 0.01 * Math.sin(tn * 3)), te = new Path2D();
      se.moveTo(m2[0], m2[1]); se.quadraticCurveTo(m2[0] - G * 0.03, m2[1] - G * 0.03, hx, hy);
      te.ellipse(hx + G * 0.012, hy - G * 0.008, G * 0.028, G * 0.016, -0.4, 0, TAU);
      spirale(te, hx - G * 0.006, hy - G * 0.02, G * 0.003, G * 0.016, 1.3, 0, -1);
      neon(g, se, hsl(120, 100, 55), w * 2, dio * (0.8 + s.medi * 0.5));
      neon(g, te, hsl(100, 100, 60), w * 1.2, dio);
      g.globalCompositeOperation = 'lighter'; luce(g, hx + G * 0.02, hy - G * 0.012, G * 0.012 * (1 + s.alti), 0, dio); g.globalCompositeOperation = 'source-over';
    }
    // le corna passano dal cervo al dio: una vola sulla sua testa, l'altra si scioglie e rinasce specchiata
    if (via > 0) {
      const kc = S * 1.45, kd = G * 0.5, mm = liscio(clamp((ts - 37.3) / 2.6, 0, 1)), k = lerp(kc, kd, mm);
      const da = [T(0.86, -1.42, true), T(0.82, -1.43, true)], a1 = [cx + 0.045 * G, Y0 - 0.985 * G], a2 = [cx - 0.045 * G, Y0 - 0.985 * G];
      const r1 = [lerp(da[0][0], a1[0], mm), lerp(da[0][1], a1[1], mm)], r2 = [lerp(da[1][0], a2[0], mm), lerp(da[1][1], a2[1], mm)];
      const punte = corna(g, r2[0], r2[1], k, -1, 1, 1, w, s, tn, lerp(0.55, 1, mm), 40, lerp(-0.3, 0.32, mm));
      const vecchia = 1 - liscio(clamp((ts - 36.8) / 1.8, 0, 1));
      if (vecchia > 0) {
        const pv = corna(g, r1[0], r1[1], k, -1, 1, vecchia, w, s, tn, vecchia, 40, lerp(0.1, 0.32, mm));
        for (const [x, y] of pv) if (Math.random() < 0.08) st.polvere.push({ x, y, vx: (Math.random() - 0.5) * 0.08, vy: 0.04, v: 1, h: 110, r: 0.012 });
      }
      punte.push(...corna(g, r1[0], r1[1], k, 1, fra(ts, 38.3, 41.8), fra(ts, 40.5, 43.5), w, s, tn, 1, 40, 0.32));
      if (ruota > 0 && s.battito) for (const [x, y] of punte) if (Math.random() < 0.3) st.polvere.push({ x, y, vx: (Math.random() - 0.5) * 0.1, vy: -0.05, v: 1, h: 100, r: 0.01 });
    }
    // atto VI: il signore degli animali. Nel buio si accendono gli occhi, poi le bestie escono dalla nebbia e si
    // fermano attorno al dio: il lupo e il cinghiale da una parte, la lepre e l'orso dall'altra; il corvo gli vola sulla spalla.
    if (ani > 0.01) {
      // occhi che restano nel folto del bosco (i più alti sono gufi)
      g.globalCompositeOperation = 'lighter';
      [[-1.32, 0.17, 0.016, 45], [-1.12, -0.05, 0.012, 100], [1.22, 0.12, 0.014, 60], [1.45, -0.03, 0.012, 45], [-0.74, -0.33, 0.02, 40], [0.63, -0.36, 0.018, 40], [1.05, 0.21, 0.01, 110], [-1.55, 0.2, 0.012, 60]].forEach(([x, y, d, h], j) => {
        const k = fra(aniA, 0.02 + j * 0.035, 0.1 + j * 0.035) * ani * ((tn * 0.21 + j * 0.37) % 1 < 0.035 ? 0.08 : 1);
        if (k > 0) for (const e of [-1, 1]) { luce(g, x + e * d, y, d * 0.8 * (1 + s.colpo * 0.3), h, k); luce(g, x + e * d, y, d * 2.4, h, 0.25 * k); }
      });
      g.globalCompositeOperation = 'source-over';
      // i fili di luce che legano ogni bestia al dio, per terra
      const lega = fra(aniA, 0.62, 0.86) * ani, fili = new Path2D(), corse = [];
      const BRANCO = [['lupo', -0.52, 0.006, 0.19, 1, 205, 0.1], ['cinghiale', -0.75, 0.034, 0.145, 1, 16, 0.2], ['orso', 0.7, 0.004, 0.185, -1, 24, 0.38], ['lepre', 0.43, 0.026, 0.115, -1, 170, 0.3]];
      for (const [nome, x, dy, k, m, h, quando] of BRANCO) {
        const corpo = fra(aniA, quando + 0.1, quando + 0.32) * ani, x0 = x - m * 0.12 * (1 - liscio(corpo));
        if (lega > 0) {
          const xa = x + m * k * 0.5, xb = cx - m * 0.33 * G, n = Math.ceil(24 * lega);
          for (let i = 0; i <= n; i++) { const u = i / 24, px = lerp(xa, xb, u), py = Y0 + 0.02 + Math.sin(u * Math.PI) * 0.03 + Math.sin(u * 14 + tn * 2 + x * 5) * 0.004; i ? fili.lineTo(px, py) : fili.moveTo(px, py); }
          const u = (tn * 0.35 + x) % 1; if (u < lega) corse.push([lerp(xa, xb, u), Y0 + 0.02 + Math.sin(u * Math.PI) * 0.03, h]);
        }
        bestia(g, nome, x0, Y0 + dy, k, m, h, corpo, fra(aniA, quando, quando + 0.07) * ani, s, tn);
      }
      neon(g, fili, hsl(150, 100, 62), w * 0.8, lega * (0.45 + s.medi * 0.5), false);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y, h] of corse) luce(g, x, y, 0.022 * (1 + s.colpo * 0.5), h, lega);
      g.globalCompositeOperation = 'source-over';
      // il corvo: scende in volo dall'alto e si posa sulla spalla del dio
      const vola = (aniA - 0.44) / 0.2, posa = [cx - 0.23 * G, Y0 - 0.745 * G];
      if (vola > 0 && vola < 1) {
        const P0 = [-1.05, -0.62], P1 = [-0.35, -0.85], B2 = (u, i) => (1 - u) * (1 - u) * P0[i] + 2 * u * (1 - u) * P1[i] + u * u * (posa[i] - (i ? 0.035 : 0));
        const u = liscio(vola), x = B2(u, 0), y = B2(u, 1), dx = B2(u + 0.02, 0) - x, dy = B2(u + 0.02, 1) - y, l = Math.hypot(dx, dy) || 1;
        const fv = ani * clamp(vola * 5, 0, 1) * clamp((1 - vola) * 6, 0, 1);
        g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.scale(0.125, 0.125); scuCorvo(g, Math.sin(tn * 8), 258, w / 0.125, fv, s); g.restore();
      }
      if (vola > 0.85) bestia(g, 'corvo', posa[0], posa[1], 0.095, 1, 255, fra(vola, 0.85, 1.05) * ani, fra(vola, 0.95, 1.15) * ani, s, tn);
    }
    // polvere di luce, fiato, scintille
    g.globalCompositeOperation = 'lighter';
    for (let i = st.polvere.length - 1; i >= 0; i--) {
      const q = st.polvere[i]; q.x += q.vx * s.dt; q.y += q.vy * s.dt; q.v -= s.dt * 0.55;
      if (q.v <= 0 || st.polvere.length > 400) { st.polvere.splice(i, 1); continue; }
      luce(g, q.x, q.y, q.r * (q.h === 200 ? 2 - q.v : q.v), q.h, q.h === 200 ? 0.25 * q.v : q.v);
    }
    g.globalCompositeOperation = 'source-over';
    g.setTransform(1, 0, 0, 1, 0, 0);
    // lo strato di bosco più vicino passa davanti a tutto (solo all'inizio, poi la camera entra nella radura)
    if (ts < 21.5) { g.globalAlpha = 1 - fra(ts, 18.5, 21.5); strato(3); g.globalAlpha = 1; }
  },
});

})();
