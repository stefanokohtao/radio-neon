// Radio Neon · «La macchina di Antikitera» (19/12/2026, tema «Enigmi e invenzioni»), al neon.
// Il calcolatore astronomico greco del relitto di Antikitera: la nave che affonda con il carico (anfore, bronzi),
// i pescatori di spugne di Simi che nel 1900-1901 scendono con lo scafandro, il blocco di bronzo corroso che
// seccandosi si spacca (1902) e mostra una ruota dentata, i raggi X e la tomografia che rivelano ingranaggi e scritte,
// il meccanismo ricostruito che gira (Sole, Luna con la sferetta delle fasi, pianeti), il quadrante di dietro con le
// spirali di Metone e del Saros, e le ruote che diventano le orbite del cielo.
// Gli ingranaggi sono SOLO linee di luce (niente ottone, legno o bulloni): ruote preparate una volta su tela e fatte
// girare con drawImage. Le figure (palombari, testa di bronzo, blocco corroso) sono scolpite con scultura.js.
// Le misure sono «del mondo» (window.MESO: 1 = il lato corto della tela a ingrandimento 1, origine al centro).
'use strict';
(() => {
const M = window.MESO, mb = M.morbido, curva = M.curva;
const SUP = -1.25, FONDO = 0.3, LS = 1.9, PASSO = 0.028;   // superficie, fondale; il blocco ai raggi X è grande LS; il passo dei denti

// ---------------- piccoli attrezzi ----------------
const tela = (l, a) => { const c = document.createElement('canvas'); c.width = Math.max(2, Math.ceil(l)); c.height = Math.max(2, Math.ceil(a)); return c; };
const linea = (p, pts, chiudi) => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); if (chiudi) p.closePath(); return p; };
const picco = (t, c, f) => Math.max(0, 1 - Math.abs(t - c) / f);
const modulo = (a, b) => ((a % b) + b) % b;
const vista = (g, L, A, k, cx, cy, sx = 1) => g.setTransform(k * sx, 0, 0, k, L / 2 - cx * k * sx, A / 2 - cy * k);
// stampa una tela pronta {tela, ox, oy, px} nel mondo: in (x, y), «k» unità del mondo per unità della tela
function stampa(g, o, x, y, k, rot = 0, spec = 1, a = 1) {
  if (a <= 0.004) return;
  const m = g.getTransform();
  g.translate(x, y); if (rot) g.rotate(rot); if (spec !== 1) g.scale(spec, 1);
  g.globalAlpha = Math.min(1, a);
  const q = k / o.px;
  scuStampa(g, o.tela, -o.ox * q, -o.oy * q, o.tela.width * q, o.tela.height * q);
  g.globalAlpha = 1; g.setTransform(m);
}
// i disegni pesanti si preparano una volta sola (per ogni grandezza della tela)
const P = { Q: 0 };
function pronti(U) { const Q = clamp(Math.round(U / 100) * 100, 300, 1100); if (P.Q !== Q) { for (const k of Object.keys(P)) delete P[k]; P.Q = Q; } return P; }
const R = (k, f) => P[k] || (P[k] = f(P.Q));
// le copie ridotte che scuStampa usa quando una tela va disegnata piccola: meglio farle prima, non nel mezzo della scena
function scalda(o) { let t = o.tela; while (t.width > 60) { if (!t._meta) { const c = tela(t.width / 2, t.height / 2), z = c.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(t, 0, 0, c.width, c.height); t._meta = c; } t = t._meta; } return o; }

// ---------------- le ruote dentate (denti a triangolo, come quelle vere) ----------------
// [denti, padre, angolo dell'ingranata (null = sullo stesso asse del padre), raggi, tinta, strato]
const RUOTE = (() => {
  const def = [[94, -1, 0, 4, 44, 1], [32, 0, -0.35, 0, 188, 1], [54, 1, null, 3, 300, 0], [27, 2, -1.6, 0, 188, 1], [45, 0, 2.5, 3, 325, 1], [22, 4, 3.0, 0, 188, 1],
    [25, 0, 0.9, 0, 52, 1], [45, 6, null, 3, 170, 0], [27, 7, 0.1, 0, 300, 1], [30, 0, -2.3, 0, 188, 1], [16, 9, null, 0, 44, 2]];
  const out = [];
  for (const [n, pa, a, raggi, h, strato] of def) {
    const r = n * PASSO / TAU, o = { n, r, pa, a, raggi, h, strato, x: 0, y: 0 };
    if (pa >= 0) { const p = out[pa]; if (a === null) { o.x = p.x; o.y = p.y; } else { o.x = p.x + Math.cos(a) * (p.r + r); o.y = p.y + Math.sin(a) * (p.r + r); } }
    out.push(o);
  }
  return out;
})();
// gli angoli di tutte le ruote dall'angolo della grande ruota a quattro raggi: i denti di una cadono nei vuoti dell'altra
function angoli(th0) {
  const th = [];
  RUOTE.forEach((o, i) => {
    if (o.pa < 0) th[i] = th0;
    else if (o.a === null) th[i] = th[o.pa] + 0.3;
    else { const p = RUOTE[o.pa]; th[i] = o.a + Math.PI + (p.n / o.n) * (o.a - th[o.pa]) + Math.PI / o.n; }
  });
  return th;
}
// quanto ha girato la grande ruota: ferma fino a 55,5 s, poi parte piano
function giri(ts) { const e = ts - 55.5; return e > 0 ? 0.24 * e * e / (e + 2) : 0; }
function ruotaPath(o) {
  const p = new Path2D(), n = o.n, r = o.r, h = PASSO * 0.42;
  for (let i = 0; i <= 2 * n; i++) { const a = i * Math.PI / n, q = i % 2 ? r + h : r - h; i ? p.lineTo(Math.cos(a) * q, Math.sin(a) * q) : p.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  p.closePath();
  const ri = r - PASSO * 1.3, mozzo = Math.max(0.02, r * 0.15);
  if (o.raggi) {
    cerchio(p, 0, 0, ri);
    const lw = Math.max(0.011, r * 0.065);
    for (let k = 0; k < o.raggi; k++) {
      const a = k * TAU / o.raggi + 0.4, c = Math.cos(a), s = Math.sin(a), nx = -s * lw, ny = c * lw;
      p.moveTo(c * mozzo * 1.5 + nx, s * mozzo * 1.5 + ny); p.lineTo(c * ri + nx, s * ri + ny);
      p.moveTo(c * mozzo * 1.5 - nx, s * mozzo * 1.5 - ny); p.lineTo(c * ri - nx, s * ri - ny);
    }
    cerchio(p, 0, 0, mozzo * 1.5);
  } else cerchio(p, 0, 0, r * 0.6);
  cerchio(p, 0, 0, mozzo);
  const q = mozzo * 0.45; p.rect(-q, -q, 2 * q, 2 * q);   // il foro quadrato dell'asse
  return p;
}
function prepRuota(o, Q) {
  const px = Q * 1.4, S = (o.r + PASSO + 0.035) * 2 * px, c = tela(S, S), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, S / 2, S / 2);
  // un velo scuro nella corona e nel mozzo: le ruote davanti coprono quelle dietro
  const f = new Path2D(), n = o.n, r = o.r, h = PASSO * 0.42;
  for (let i = 0; i <= 2 * n; i++) { const a = i * Math.PI / n, q = i % 2 ? r + h : r - h; i ? f.lineTo(Math.cos(a) * q, Math.sin(a) * q) : f.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  f.closePath();
  if (o.raggi) cerchio(f, 0, 0, r - PASSO * 1.3);
  x.fillStyle = hsl(o.h, 60, 5, 0.85); x.fill(f, 'evenodd');
  const pf = new Path2D(); cerchio(pf, 0, 0, Math.max(0.02, r * 0.15) * 1.5); x.fill(pf);
  neon(x, ruotaPath(o), hsl(o.h, 100, 60), 1.15 / Q, 1, true);
  return { tela: c, ox: S / 2, oy: S / 2, px };
}
// ogni ruota ha la sua tela, preparata da sola (tutte insieme in un fotogramma davano uno scatto)
const ruota = i => R('ruota' + i, Q => prepRuota(RUOTE[i], Q));
const ruote = () => R('ruote', () => RUOTE.map((_, i) => ruota(i)));

// ---------------- l'anfora, la nave ----------------
const ANFORA = (() => {
  const d = [[0.07, -0.5], [0.06, -0.43], [0.07, -0.3], [0.22, -0.2], [0.26, -0.04], [0.21, 0.16], [0.12, 0.33], [0.05, 0.44], [0.025, 0.52]];
  return { corpo: scuCurva([...d, ...d.slice().reverse().map(([x, y]) => [-x, y])], 3), anse: [[[0.06, -0.43], [0.16, -0.45], [0.19, -0.35], [0.19, -0.23]], [[-0.06, -0.43], [-0.16, -0.45], [-0.19, -0.35], [-0.19, -0.23]]] };
})();
function anfora(p, x, y, sc, rot) {
  const c = Math.cos(rot) * sc, s = Math.sin(rot) * sc, T = ([u, v]) => [x + u * c - v * s, y + u * s + v * c];
  linea(p, ANFORA.corpo.map(T), true);
  for (const a of ANFORA.anse) linea(p, a.map(T));
  const r1 = [[-0.23, -0.15], [0.23, -0.15]].map(T); p.moveTo(...r1[0]); p.lineTo(...r1[1]);
}
// il carico sul fondo: 18 anfore sparse e 10 cadute dalla nave
const CARICO = (() => { const r = caso(41), o = []; for (let i = 0; i < 7; i++) { const x = -1.3 + i * 0.42 + r() * 0.04; o.push([x, FONDO - 0.012 + r() * 0.02, 0.09 + r() * 0.03, (r() < 0.75 ? 1.35 + r() * 0.4 : 0.2 * (r() - 0.5)) * (r() < 0.5 ? 1 : -1)]); } return o; })();
const CADUTE = (() => { const r = caso(77), o = []; for (let i = 0; i < 10; i++) o.push({ dx: -0.3 + i * 0.065, t0: 3.2 + i * 0.42 + r() * 0.3, fx: -0.98 + i * 0.205 + r() * 0.03, rot: (1.3 + r() * 0.5) * (r() < 0.5 ? 1 : -1), sc: 0.095 + r() * 0.025 }); return o; })();
const sheer = x => -0.02 - 0.07 * (x / 0.5) ** 2;
const chiglia = x => 0.16 * Math.pow(Math.max(0, 1 - (x / 0.5) ** 2), 0.55);
// la nave da carico: T porta le coordinate della nave nel mondo. Ritorna i tratti separati per colore
function nave(T, albero = true) {
  const sc = new Path2D(), assi = new Path2D(), coste = new Path2D(), al = new Path2D(), vela = new Path2D(), N = 16;
  const su = [], giu = [];
  for (let i = 0; i <= N; i++) { const x = -0.5 + i / N; su.push(T(x, sheer(x))); giu.push(T(x, chiglia(x))); }
  linea(sc, [...su, ...giu.reverse()], true);
  linea(sc, [T(-0.5, sheer(-0.5)), T(-0.57, -0.2), T(-0.6, -0.31), T(-0.56, -0.37), T(-0.52, -0.33)]);   // la poppa ricurva
  linea(sc, [T(0.5, sheer(0.5)), T(0.56, -0.17), T(0.58, -0.2)]);
  for (const k of [0.33, 0.66]) { const l = []; for (let i = 0; i <= N; i++) { const x = -0.48 + i / N * 0.96; l.push(T(x, lerp(sheer(x), chiglia(x), k))); } linea(assi, l); }
  for (let x = -0.42; x <= 0.43; x += 0.07) linea(coste, [T(x, sheer(x)), T(x * 1.02, lerp(sheer(x), chiglia(x), 0.5) + 0.01), T(x, chiglia(x))]);
  if (albero) {
    linea(al, [T(0, -0.05), T(0, -0.64)]); linea(al, [T(-0.33, -0.57), T(0, -0.6), T(0.33, -0.58)]);
    linea(al, [T(0, -0.63), T(-0.5, sheer(-0.5))]); linea(al, [T(0, -0.63), T(0.5, sheer(0.5))]);
    const v = []; for (let i = 0; i <= 10; i++) { const u = i / 10; v.push(T(lerp(0.31, -0.31, u), -0.2 + 0.07 * Math.sin(u * Math.PI))); }
    linea(vela, [T(-0.31, -0.57), T(0.31, -0.59), ...v], true);
    for (let i = 1; i < 6; i++) { const x = -0.31 + i * 0.104; linea(vela, [T(x, -0.58), T(x, -0.15 - 0.07 * Math.sin((i / 6) * Math.PI))]); }
  }
  return { sc, assi, coste, al, vela };
}
const TN = (x0, y0, sc, rot) => { const c = Math.cos(rot) * sc, s = Math.sin(rot) * sc; return (u, v) => [x0 + u * c - v * s, y0 + u * s + v * c]; };
// dove sta la nave che affonda
function rotta(ts) {
  const f = mb(ts, 2.4, 8.3);
  const onda = SUP + 0.02 * Math.sin(ts * 2.2);
  return { x: 0.02 + 0.12 * f, y: lerp(onda - 0.02, FONDO - 0.07, Math.pow(f, 1.25)), rot: 0.07 * Math.sin(ts * 1.7) * (1 - f) + 0.3 * mb(ts, 2.6, 6) - 0.08 * mb(ts, 6, 8.3), sc: 0.9, f };
}
const quotaSabbia = x => FONDO + 0.012 * Math.sin(x * 6.5) + 0.035 * (rumore(x * 1.7 + 10, 2) - 0.5);
const SABBIA = (() => {
  const p = new Path2D(), r = new Path2D(); p.moveTo(-4, 3);
  for (let i = 0; i <= 200; i++) { const x = -4 + i * 0.04; p.lineTo(x, quotaSabbia(x)); }
  p.lineTo(4, 3); p.closePath();
  for (let j = 1; j < 6; j++) for (let i = 0; i < 26; i++) { const x0 = -3.2 + i * 0.25 + hash(i + j * 9) * 0.1, l = 0.08 + hash(i * 3 + j) * 0.12; r.moveTo(x0, quotaSabbia(x0) + j * j * 0.012); for (let k = 1; k <= 6; k++) { const x = x0 + l * k / 6; r.lineTo(x, quotaSabbia(x) + j * j * 0.012 + 0.006 * Math.sin(k * 1.4 + i)); } }
  const scoglio = new Path2D(); linea(scoglio, [[-2.6, FONDO + 0.05], [-1.6, FONDO], [-1.35, -0.05], [-1.42, -0.35], [-1.25, -0.62], [-1.38, -0.95], [-1.3, -1.35], [-2.6, -1.4]], true);
  linea(scoglio, [[1.25, FONDO + 0.02], [1.32, 0.12], [1.5, 0.02], [1.62, 0.1], [1.8, -0.1], [2.6, -0.1], [2.6, FONDO + 0.1]], true);
  const orlo = new Path2D(); for (let i = 0; i <= 200; i++) { const x = -4 + i * 0.04; i ? orlo.lineTo(x, quotaSabbia(x)) : orlo.moveTo(x, quotaSabbia(x)); }
  return { p, r, scoglio, orlo };
})();

// ---------------- le figure scolpite ----------------
// incisione «da banconota» di una figura con il suo rilievo (alta «alto» unità, «righe» righe)
function incidi(x, poly, ril, alto, righe, h, ht, w, l1, l2, alza) {
  scuIncidi(x, { x0: ril.x0, x1: ril.x1, y0: ril.y0, y1: ril.y1, righe, colonne: 140, alza, dentro: (a, b) => scuDentro(poly, a, b), alto: ril.alto,
    luceDi: (a, b) => [0.12 + 0.88 * Math.pow(scuLuce(ril, a, b, l1), 1.4), 0.9 * Math.pow(scuLuce(ril, a, b, l2), 2.6)], h, ht, w });
}
// il palombaro con lo scafandro (di fianco, verso destra; alto 1, origine a metà)
const PAL_CORPO = scuCurva([[0.09, -0.3], [0.14, -0.25], [0.15, -0.17], [0.22, -0.1], [0.29, -0.02], [0.33, 0.03], [0.34, 0.07], [0.3, 0.08], [0.25, 0.02], [0.17, -0.05], [0.14, -0.02], [0.13, 0.08], [0.12, 0.18], [0.14, 0.3], [0.12, 0.42], [0.18, 0.45], [0.19, 0.5], [0.19, 0.5], [0.03, 0.5], [0.03, 0.5], [0.04, 0.42], [0.03, 0.32], [0.0, 0.28], [-0.03, 0.34], [-0.05, 0.43], [0.0, 0.46], [0.0, 0.51], [0.0, 0.51], [-0.13, 0.51], [-0.13, 0.51], [-0.11, 0.42], [-0.1, 0.3], [-0.1, 0.18], [-0.11, 0.05], [-0.12, -0.1], [-0.1, -0.22], [-0.06, -0.3]], 4);
const PAL_ELMO = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [0.03 + Math.cos(a) * 0.105, -0.39 + Math.sin(a) * 0.1]; });
function prepPalombaro(Q) {
  const px = Q * 0.6, ox = 0.3 * px, oy = 0.62 * px, c = tela(0.72 * px, 1.24 * px), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, ox, oy);
  const rc = scuRilievo(PAL_CORPO, 0.06, [[0.02, -0.1, 0.1, 0.15, 0.035], [0.24, -0.03, 0.09, 0.03, 0.02, 0.75], [0.11, 0.47, 0.07, 0.03, 0.02], [-0.06, 0.48, 0.07, 0.03, 0.02], [0.06, 0.2, 0.06, 0.12, 0.025], [-0.06, 0.22, 0.05, 0.12, 0.02]], 110);
  const re = scuRilievo(PAL_ELMO, 0.1, [[0.07, -0.43, 0.05, 0.05, 0.02]], 70);
  const pc = scuCammino(PAL_CORPO), pe = scuCammino(PAL_ELMO);
  x.fillStyle = '#020a14'; x.fill(pc); x.fill(pe);
  const l1 = [-0.3, -0.85, 0.45], l2 = [0.9, 0.25, 0.15];
  incidi(x, PAL_CORPO, rc, 0, 96, 205, 186, 0.0072, l1, l2, 0.6);
  // la cintura di piombo e le scarpe pesanti
  const cin = new Path2D(); cin.moveTo(-0.16, 0.06); cin.quadraticCurveTo(0, 0.09, 0.16, 0.07); cin.moveTo(0.02, 0.45); cin.lineTo(0.21, 0.46); cin.moveTo(-0.16, 0.46); cin.lineTo(0.0, 0.47);
  neon(x, cin, hsl(185, 100, 58), 0.006, 0.6, false);
  x.fillStyle = '#04080c'; x.fill(pe);
  incidi(x, PAL_ELMO, re, 0.3, 34, 38, 20, 0.009, l1, l2, 0.3);
  // l'oblò davanti (visto di taglio), quello di lato con la grata, la gorgiera di rame sulle spalle
  const ob = new Path2D(), vt = new Path2D(), gr = new Path2D();
  ob.ellipse(0.122, -0.39, 0.02, 0.042, 0, 0, TAU); vt.ellipse(0.122, -0.39, 0.012, 0.032, 0, 0, TAU);
  cerchio(ob, 0.0, -0.375, 0.032); cerchio(vt, 0.0, -0.375, 0.024);
  for (const d of [-0.012, 0, 0.012]) { gr.moveTo(d, -0.399); gr.lineTo(d, -0.351); }
  gr.moveTo(-0.11, -0.24); gr.quadraticCurveTo(0.02, -0.33, 0.15, -0.22);
  x.fillStyle = '#01060c'; x.fill(vt);
  neon(x, ob, hsl(42, 100, 62), 0.005, 0.85, true); neon(x, gr, hsl(40, 100, 60), 0.004, 0.7, false);
  scuOrlo(x, PAL_CORPO, [[0.9, 0.3, 190, 0.9], [-0.5, -0.9, 205, 0.5]], 0.005);
  scuOrlo(x, PAL_ELMO, [[0.9, 0.3, 30, 0.9], [-0.5, -0.9, 48, 0.6]], 0.005);
  return { tela: c, ox, oy, px };
}
// la testa del «filosofo» di bronzo, con barba e capelli (unità del volto: mezza larghezza 1)
const BARBA = scuCurva([[-0.98, 0.35], [-0.95, 0.9], [-0.7, 1.5], [-0.35, 1.95], [0, 2.2], [0.35, 1.95], [0.7, 1.5], [0.95, 0.9], [0.98, 0.35], [0.75, 0.8], [0.45, 1.06], [0.2, 1.14], [0, 1.16], [-0.2, 1.14], [-0.45, 1.06], [-0.75, 0.8]], 4);
const BAFFI = scuCurva([[-0.5, 1.0], [-0.3, 0.84], [0, 0.8], [0.3, 0.84], [0.5, 1.0], [0.25, 0.93], [0, 0.9], [-0.25, 0.93]], 3);
const CHIOMA = scuCurva([[-1.05, -0.15], [-1.25, -0.8], [-0.95, -1.45], [-0.35, -1.75], [0.3, -1.72], [0.95, -1.45], [1.25, -0.8], [1.05, -0.15], [0.92, -0.72], [0.5, -1.0], [0, -1.08], [-0.5, -1.0], [-0.92, -0.72]], 4);
function prepTesta(Q) {
  const px = Q * 0.16, V = scuVolto(px, { righe: 84, h: 166, ht: 40, eta: 0.85, chiuso: [0.3, 0.3] });
  const ox = 1.7 * px, oy = 1.95 * px, c = tela(3.4 * px, 4.3 * px), x = c.getContext('2d');
  x.drawImage(V.tela, ox - V.ox, oy - V.oy);
  x.setTransform(px, 0, 0, px, ox, oy);
  const l1 = [-0.62, -0.62, 0.42], l2 = [0.95, -0.1, 0.12];
  for (const [poly, n, lun, arr, versi, seme] of [
    [CHIOMA, 1300, 0.17, 2.4, [[0, -1.4, 0.2, -1], [-1.1, -0.6, -1, -0.2], [1.1, -0.6, 1, -0.2], [0, -1.0, 0.3, -1]], 3],
    [BARBA, 1500, 0.15, 1.1, [[0, 1.6, 0.1, 1], [-0.8, 1.0, -0.3, 1], [0.8, 1.0, 0.3, 1]], 4],
    [BAFFI, 260, 0.09, 0.4, [[-0.3, 0.9, -1, 0.4], [0.3, 0.9, 1, 0.4]], 5]]) {
    const ril = scuRilievo(poly, 0.3, [], 80);
    x.fillStyle = 'rgba(1,6,8,.88)'; x.fill(scuCammino(poly));
    scuStampaPelo(x, scuPelo(ril, { n, lun, versi, luce: l1, taglio: l2, seme, arruffa: arr }), 166, 40, 0.022);
  }
  return { tela: c, ox, oy, px };
}
// il blocco di bronzo corroso (unità: largo 1), con la crepa dove si spaccherà
const BLOCCO = scuCurva(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * TAU, c = Math.cos(a), s = Math.sin(a), rr = 1 + 0.09 * (hash(i * 3.1 + 2) - 0.5) * 2; return [0.5 * Math.sign(c) * Math.pow(Math.abs(c), 0.55) * rr, 0.38 * Math.sign(s) * Math.pow(Math.abs(s), 0.55) * rr]; }), 3);
const CREPA = [[0.06, -0.44], [0.03, -0.3], [0.07, -0.2], [0.0, -0.08], [0.04, 0.04], [-0.03, 0.15], [0.02, 0.27], [-0.02, 0.44]];
const CREPINE = [[[0.07, -0.2], [0.17, -0.24], [0.24, -0.18]], [[0.0, -0.08], [-0.12, -0.12], [-0.2, -0.06], [-0.3, -0.1]], [[0.04, 0.04], [0.15, 0.1], [0.2, 0.2]], [[-0.03, 0.15], [-0.14, 0.2], [-0.22, 0.17]], [[0.03, -0.3], [-0.08, -0.33]]];
function prepBlocco(Q) {
  const px = Q * 1.1, ox = 0.62 * px, oy = 0.5 * px, c = tela(1.24 * px, 1.0 * px), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, ox, oy);
  const r = caso(13), vol = []; for (let i = 0; i < 30; i++) vol.push([(r() - 0.5) * 0.9, (r() - 0.5) * 0.65, 0.03 + r() * 0.07, 0.03 + r() * 0.06, (r() - 0.4) * 0.05, r() * 3]);
  const ril = scuRilievo(BLOCCO, 0.12, vol, 130);
  x.fillStyle = '#03100d'; x.fill(scuCammino(BLOCCO));
  const l1 = [-0.6, -0.6, 0.5], l2 = [0.9, 0.2, 0.15];
  incidi(x, BLOCCO, ril, 0, 120, 168, 30, 0.0048, l1, l2, 0.5);
  scuStampaPelo(x, scuPelo(ril, { n: 2600, lun: 0.014, versi: [[0, 0, 1, 0.3], [0.3, 0.2, 0.2, 1]], luce: l1, taglio: l2, seme: 17, arruffa: 3, forza: 0.9 }), 172, 28, 0.0032);
  // sulla faccia corrosa si indovina la grande ruota (come sul frammento A)
  x.save(); x.clip(scuCammino(BLOCCO)); x.translate(-0.06, 0.02); const s = 1 / LS; x.scale(s, s); x.rotate(0.3);
  neon(x, ruotaPath(RUOTE[0]), hsl(42, 90, 55), 0.004 * LS, 0.35, false); x.restore();
  scuOrlo(x, BLOCCO, [[0.9, 0.2, 30, 1], [-0.6, -0.8, 170, 0.8]], 0.005);
  const o = { tela: c, ox, oy, px };
  // le due metà, per quando si spacca
  const meta = lato => { const m = tela(c.width, c.height), y = m.getContext('2d'); y.setTransform(px, 0, 0, px, ox, oy); const p = new Path2D(); linea(p, [...CREPA, [lato * 0.7, 0.5], [lato * 0.7, -0.5]], true); y.clip(p); y.setTransform(1, 0, 0, 1, 0, 0); y.drawImage(c, 0, 0); return { tela: m, ox, oy, px }; };
  o.sx = meta(-1); o.dx = meta(1);
  return o;
}
// ai raggi X: il blocco (grande LS) con dentro le ruote ferme e, a parte, le scritte greche
const XB = [-1.05, -0.8, 2.1, 1.6];
const BORDO_X = linea(new Path2D(), BLOCCO.map(([u, v]) => [u * LS, v * LS * 1.05]), true);
function prepRaggiR(Q) {
  const px = Q * 0.75, c = tela(XB[2] * px, XB[3] * px), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, -XB[0] * px, -XB[1] * px);
  const bordo = BORDO_X;
  x.fillStyle = 'rgba(30,80,170,.16)'; x.fill(bordo);
  x.save(); x.clip(bordo);
  const r = caso(5); x.fillStyle = 'rgba(150,200,255,.18)';
  for (let i = 0; i < 2600; i++) { const q = 0.004 + r() * 0.012; x.fillRect(-1 + r() * 2, -0.75 + r() * 1.5, q, q); }
  const th = angoli(0);
  RUOTE.forEach((o, i) => { x.save(); x.translate(o.x, o.y); x.rotate(th[i]); const p = ruotaPath(o); x.strokeStyle = 'rgba(120,190,255,.25)'; x.lineWidth = 7 / px; x.stroke(p); x.strokeStyle = 'rgba(215,240,255,.95)'; x.lineWidth = 1.4 / px; x.stroke(p); x.restore(); });
  x.restore();
  x.strokeStyle = 'rgba(140,200,255,.5)'; x.lineWidth = 1.5 / px; x.stroke(bordo);
  return { tela: c, ox: -XB[0] * px, oy: -XB[1] * px, px };
}
// le scritte (nomi greci dei pianeti, del Sole e della Luna), in righe minuscole: una tela a parte, preparata dopo
function prepRaggiS(Q) {
  const px = Q * 0.75, bordo = BORDO_X, s = tela(XB[2] * px, XB[3] * px), y = s.getContext('2d'), righe = ['ΣΤΙΛΒΩΝ · ΦΩΣΦΟΡΟΣ · ΠΥΡΟΕΙΣ · ΦΑΕΘΩΝ', 'ΦΑΙΝΩΝ · ΗΛΙΟΣ · ΣΕΛΗΝΗ · ΚΟΣΜΟΣ', 'ΚΡΙΟΣ · ΤΑΥΡΟΣ · ΔΙΔΥΜΟΙ · ΚΑΡΚΙΝΟΣ · ΛΕΩΝ', 'ΠΑΡΘΕΝΟΣ · ΧΗΛΑΙ · ΣΚΟΡΠΙΟΣ · ΤΟΞΟΤΗΣ'];
  y.save(); y.setTransform(px, 0, 0, px, -XB[0] * px, -XB[1] * px); y.clip(bordo); y.setTransform(1, 0, 0, 1, 0, 0);
  const fpx = 0.036 * px; y.font = `600 ${fpx}px Georgia, "Times New Roman", serif`; y.textAlign = 'center'; y.textBaseline = 'middle';
  y.shadowColor = 'rgba(120,200,255,.9)'; y.shadowBlur = fpx * 0.5; y.fillStyle = 'rgba(225,245,255,.92)';
  [-0.6, -0.52, 0.53, 0.61].forEach((v, i) => y.fillText(righe[i], (0 - XB[0]) * px, (v - XB[1]) * px));
  y.restore();
  return { tela: s, ox: -XB[0] * px, oy: -XB[1] * px, px };
}
const raggi = () => R('raggi', () => ({ r: R('raggiR', prepRaggiR), s: R('raggiS', prepRaggiS) }));
// testo lungo un arco (sulla tela già pronta, in pixel)
function testoArco(x, txt, cx, cy, r, a0, fpx, col) {
  x.font = `600 ${fpx}px Georgia, "Times New Roman", serif`; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle';
  const lw = [...txt].map(ch => x.measureText(ch).width + fpx * 0.14), tot = lw.reduce((a, b) => a + b, 0);
  let a = a0 - tot / r / 2;
  [...txt].forEach((ch, i) => { const aa = a + lw[i] / r / 2; x.save(); x.translate(cx + Math.cos(aa) * r, cy + Math.sin(aa) * r); x.rotate(aa + Math.PI / 2); x.fillText(ch, 0, 0); x.restore(); a += lw[i] / r; });
}
const ZODIACO = ['ΚΡΙΟΣ', 'ΤΑΥΡΟΣ', 'ΔΙΔΥΜΟΙ', 'ΚΑΡΚΙΝΟΣ', 'ΛΕΩΝ', 'ΠΑΡΘΕΝΟΣ', 'ΧΗΛΑΙ', 'ΣΚΟΡΠΙΟΣ', 'ΤΟΞΟΤΗΣ', 'ΑΙΓΟΚΕΡΩΣ', 'ΥΔΡΟΧΟΟΣ', 'ΙΧΘΥΕΣ'];
const MESI = ['ΘΩΘ', 'ΦΑΩΦΙ', 'ΑΘΥΡ', 'ΧΟΙΑΚ', 'ΤΥΒΙ', 'ΜΕΧΙΡ', 'ΦΑΜΕΝΩΘ', 'ΦΑΡΜΟΥΘΙ', 'ΠΑΧΩΝ', 'ΠΑΥΝΙ', 'ΕΠΙΦΙ', 'ΜΕΣΟΡΗ'];
// il quadrante davanti: lo zodiaco (360 tacche) e il calendario egizio (365 giorni)
function prepDavanti(Q) {
  const px = Q * 0.9, S = 1.44 * px, c = tela(S, S), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, S / 2, S / 2);
  const z = new Path2D(), e = new Path2D(), tz = new Path2D(), te = new Path2D();
  cerchio(z, 0, 0, 0.47); cerchio(z, 0, 0, 0.56); cerchio(e, 0, 0, 0.58); cerchio(e, 0, 0, 0.67);
  for (let i = 0; i < 360; i++) { const a = i / 360 * TAU, l = i % 30 === 0 ? 0.47 : i % 5 === 0 ? 0.535 : 0.545; tz.moveTo(Math.cos(a) * l, Math.sin(a) * l); tz.lineTo(Math.cos(a) * 0.56, Math.sin(a) * 0.56); }
  for (let i = 0; i < 365; i++) { const a = i / 365 * TAU, l = i % 30 === 0 && i < 360 ? 0.58 : 0.655; te.moveTo(Math.cos(a) * l, Math.sin(a) * l); te.lineTo(Math.cos(a) * 0.67, Math.sin(a) * 0.67); }
  neon(x, z, hsl(44, 100, 60), 1.4 / px, 0.9, true); neon(x, tz, hsl(44, 100, 62), 1 / px, 0.7, false);
  neon(x, e, hsl(186, 100, 58), 1.4 / px, 0.9, true); neon(x, te, hsl(186, 100, 62), 1 / px, 0.7, false);
  return { tela: c, ox: S / 2, oy: S / 2, px };
}
function scriviDavanti(o) {   // le scritte, in un altro fotogramma
  const x = o.tela.getContext('2d'), S = o.tela.width, px = o.px;
  x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = px * 0.008;
  x.shadowColor = hsl(44, 100, 55); ZODIACO.forEach((n, i) => testoArco(x, n, S / 2, S / 2, 0.505 * px, (i + 0.5) / 12 * TAU, 0.026 * px, hsl(46, 100, 78)));
  x.shadowColor = hsl(186, 100, 55); MESI.forEach((n, i) => testoArco(x, n, S / 2, S / 2, 0.62 * px, (i * 30 + 15) / 365 * TAU, 0.026 * px, hsl(186, 100, 82)));
  return scalda(o);
}
const davanti = () => R('davanti', () => scriviDavanti(R('davAnelli', prepDavanti)));
// il quadrante di dietro: la spirale di Metone (235 mesi in 5 giri) e quella del Saros (223 mesi in 4 giri, con i segni delle eclissi)
const METONE = { cx: 0, cy: -0.37, r0: 0.12, r1: 0.33, giri: 5, celle: 235, h: 44 }, SAROS = { cx: 0, cy: 0.41, r0: 0.1, r1: 0.3, giri: 4, celle: 223, h: 190 };
const GLIFI = (() => { const o = []; for (let m = 2; m < 223; m++) if ((m % 6 === 0 || (m % 6 === 5 && hash(m * 1.3) < 0.35)) && hash(m * 2.7) < 0.8) o.push([m, hash(m * 5.1) < 0.6 ? 'Σ' : 'Η']); return o; })();
const GLIFO = new Set(GLIFI.map(x => x[0]));
const spPunto = (sp, u, dr = 0) => { const a = -Math.PI / 2 + u * sp.giri * TAU, r = lerp(sp.r0, sp.r1, u) + dr; return [sp.cx + Math.cos(a) * r, sp.cy + Math.sin(a) * r]; };
function prepDietro(Q) {
  const px = Q * 0.9, W = 1.5 * px, H = 1.6 * px, c = tela(W, H), x = c.getContext('2d');
  x.setTransform(px, 0, 0, px, W / 2, H / 2);
  const cornice = new Path2D(); cornice.roundRect(-0.6, -0.76, 1.2, 1.52, 0.03);
  neon(x, cornice, hsl(265, 90, 55), 1.2 / px, 0.6, false);
  for (const sp of [METONE, SAROS]) {
    const bw = (sp.r1 - sp.r0) / sp.giri * 0.45, p = new Path2D(), t = new Path2D(), N = sp.giri * 90;
    for (const d of [-bw, bw]) { for (let i = 0; i <= N; i++) { const q = spPunto(sp, i / N, d); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); } }
    for (let m = 0; m <= sp.celle; m++) { const a = spPunto(sp, m / sp.celle, -bw), b = spPunto(sp, m / sp.celle, bw); t.moveTo(a[0], a[1]); t.lineTo(b[0], b[1]); }
    neon(x, p, hsl(sp.h, 100, 60), 1.3 / px, 0.95, true); neon(x, t, hsl(sp.h, 100, 66), 0.8 / px, 0.6, false);
    const sub = new Path2D(); cerchio(sub, sp.cx, sp.cy, 0.075); const n = sp === METONE ? 4 : 3;
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * TAU; sub.moveTo(sp.cx, sp.cy); sub.lineTo(sp.cx + Math.cos(a) * 0.075, sp.cy + Math.sin(a) * 0.075); }
    neon(x, sub, hsl(sp.h + 40, 100, 62), 1 / px, 0.8, false);
  }
  const gl = new Path2D(); for (const [m] of GLIFI) { const [gx, gy] = spPunto(SAROS, (m + 0.5) / SAROS.celle), q = 0.011; gl.moveTo(gx, gy - q); gl.lineTo(gx + q * 0.7, gy); gl.lineTo(gx, gy + q); gl.lineTo(gx - q * 0.7, gy); gl.closePath(); }
  neon(x, gl, hsl(320, 100, 65), 0.8 / px, 0.8, false);
  return { tela: c, ox: W / 2, oy: H / 2, px };
}
function scriviDietro(o) {   // le scritte, in un altro fotogramma
  const x = o.tela.getContext('2d'), W = o.tela.width, H = o.tela.height, px = o.px;
  x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = px * 0.006;
  x.shadowColor = hsl(80, 100, 55); ['ΙΣΘΜΙΑ', 'ΟΛΥΜΠΙΑ', 'ΝΕΜΕΑ', 'ΠΥΘΙΑ'].forEach((n, i) => testoArco(x, n, W / 2 + METONE.cx * px, H / 2 + METONE.cy * px, 0.056 * px, -Math.PI / 2 + (i + 0.5) / 4 * TAU, 0.014 * px, hsl(84, 100, 80)));
  x.shadowColor = hsl(230, 100, 60); ['', 'Η', 'ΙϚ'].forEach((n, i) => n && testoArco(x, n, W / 2 + SAROS.cx * px, H / 2 + SAROS.cy * px, 0.045 * px, -Math.PI / 2 + (i + 0.5) / 3 * TAU, 0.02 * px, hsl(230, 100, 85)));
  x.shadowColor = hsl(320, 100, 60); x.font = `600 ${0.012 * px}px Georgia, serif`; x.fillStyle = hsl(320, 100, 88); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const [m, l] of GLIFI) { const [gx, gy] = spPunto(SAROS, (m + 0.5) / SAROS.celle); x.fillText(l, W / 2 + gx * px, H / 2 + gy * px); }
  return scalda(o);
}
const quadDietro = () => R('dietro', () => scriviDietro(R('dieAnelli', prepDietro)));
const STELLE = (() => { const r = caso(91); return Array.from({ length: 170 }, () => [0.15 + Math.sqrt(r()) * 1.7, r() * TAU, r(), [200, 45, 320, 190][Math.floor(r() * 4)]]); })();
// [ruota da cui nasce, raggio dell'orbita, tinta, velocità, grandezza]: Luna, Mercurio, Venere, Sole, Marte, Giove, Saturno
const ORBITE = [[10, 0.13, 205, 1.25, 0.6], [5, 0.22, 190, 0.85, 0.55], [3, 0.31, 52, 0.6, 0.75], [0, 0.43, 42, 0.36, 1.3], [8, 0.56, 6, 0.24, 0.65], [4, 0.69, 30, 0.13, 0.9], [7, 0.81, 275, 0.08, 0.8]];

// ---------------- I-III: il mare ----------------
function mare(g, L, A, U, s, ts, w0, cam, fondo = false) {
  const [cx, cy, z] = cam, k = U * z, w = w0 / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const yS = A / 2 + (SUP - cy) * k, prof = (FONDO + 0.4 - SUP) * k;
  const gr = g.createLinearGradient(0, yS, 0, yS + prof);
  gr.addColorStop(0, hsl(196, 85, 19)); gr.addColorStop(0.45, hsl(214, 80, 9)); gr.addColorStop(1, hsl(236, 70, 3.5));
  const tempesta = 1 - mb(ts, 5, 8), ond = 0.012 + 0.02 * tempesta, onda = x => SUP + ond * Math.sin(x * 9 + s.t * 3) + ond * 0.5 * Math.sin(x * 23 - s.t * 5);
  const acqua = new Path2D(); acqua.moveTo(0, A + 2);
  for (let i = 0; i <= 60; i++) { const X = i / 60 * L; acqua.lineTo(X, Math.max(-2, A / 2 + (onda(cx + (X - L / 2) / k) - cy) * k)); }
  acqua.lineTo(L, A + 2); acqua.closePath();
  if (yS > -ond * 2 * k) { const gc = g.createLinearGradient(0, 0, 0, yS); gc.addColorStop(0, hsl(250, 45, 4)); gc.addColorStop(1, hsl(225, 45, 11 + 10 * s.colpo * tempesta)); g.fillStyle = gc; g.fillRect(0, 0, L, Math.min(A, yS + ond * 2 * k)); }
  g.fillStyle = gr; g.fill(acqua);
  if (yS > 0) {   // sopra l'acqua: il cielo della tempesta e la pioggia
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = hsl(200, 80, 70, 0.22 * tempesta); g.lineWidth = Math.max(1, w0 * 0.5); g.beginPath();
    for (let i = 0; i < 60; i++) { const x = modulo(hash(i) * L * 1.2 + ts * L * 0.1, L * 1.2), y = modulo(hash(i * 3) * yS + ts * A * 1.4 * (0.8 + hash(i * 7) * 0.4), yS + 20) - 20; g.moveTo(x, y); g.lineTo(x - U * 0.012, y + U * 0.045); }
    g.stroke();
    if (s.colpo > 0.5 && tempesta > 0.05) {   // il fulmine, sul battito
      const sem = Math.floor(s.ultimo * 3), f = new Path2D(); let x = L * (0.2 + 0.6 * hash(sem)), y = 0; f.moveTo(x, y);
      while (y < yS - 4) { y += yS * (0.1 + 0.08 * hash(sem + y)); x += (hash(sem * 7 + y) - 0.5) * U * 0.09; f.lineTo(x, Math.min(y, yS)); }
      g.setTransform(1, 0, 0, 1, 0, 0); neon(g, f, hsl(210, 100, 80), w0 * 1.3, (s.colpo - 0.5) * 2 * tempesta, true);
    }
    g.globalCompositeOperation = 'source-over';
  }
  // i raggi di luce che scendono dalla superficie
  g.globalCompositeOperation = 'lighter';
  const rag = 0.07 * (0.6 + 0.6 * s.medi) * (1 - 0.5 * tempesta);
  for (let i = 0; i < 5; i++) {
    const x0 = L * (i / 4) + Math.sin(s.t * 0.2 + i * 2) * L * 0.05 - cx * k * 0.3, y0 = Math.max(0, yS), gr2 = g.createLinearGradient(0, y0, 0, y0 + k * 1.3);
    gr2.addColorStop(0, `rgba(120,220,255,${rag})`); gr2.addColorStop(1, 'rgba(120,220,255,0)');
    g.fillStyle = gr2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + L * 0.06, y0); g.lineTo(x0 + L * 0.22, y0 + k * 1.3); g.lineTo(x0 + L * 0.08, y0 + k * 1.3); g.fill();
  }
  // la neve marina: puntini che salgono e scendono piano, con la parallasse
  for (let i = 0; i < 70; i++) {
    const pz = 0.35 + hash(i * 3), x = modulo(hash(i) * L * 1.3 - cx * k * 0.6 * pz + Math.sin(s.t * 0.3 + i) * U * 0.01, L * 1.3) - L * 0.15;
    const y = modulo(hash(i * 5) * A * 1.3 - cy * k * 0.6 * pz - s.t * U * 0.008 * (0.5 + hash(i)), A * 1.3) - A * 0.15;
    if (y > yS) luce(g, x, y, U * 0.005 * pz, 190 + 30 * hash(i * 9), 0.25 + 0.4 * s.alti * pz);
  }
  g.globalCompositeOperation = 'source-over';
  vista(g, L, A, k, cx, cy);
  // la superficie del mare, con le onde
  if (yS > -20 && yS < A + 20) {
    const p = new Path2D(), p2 = new Path2D(), x0 = cx - L / k / 2 - 0.1, x1 = cx + L / k / 2 + 0.1;
    for (let i = 0; i <= 80; i++) { const x = lerp(x0, x1, i / 80), y = onda(x); i ? p.lineTo(x, y) : p.moveTo(x, y); i ? p2.lineTo(x, y + 0.03) : p2.moveTo(x, y + 0.03); }
    neon(g, p, hsl(186, 100, 62), w * 1.2, 0.7 + s.bassi * 0.3, true); neon(g, p2, hsl(205, 100, 55), w * 0.8, 0.3, false);
  }
  // il fondale: scogli, sabbia, increspature
  if (cy > -0.7) {
    g.fillStyle = hsl(250, 45, 5); g.fill(SABBIA.scoglio); neon(g, SABBIA.scoglio, hsl(268, 90, 55), w, 0.35 + s.medi * 0.2, false);
    if (!fondo) {   // sul fondo la sabbia la ridisegna fondoSabbia sopra il relitto: qui sarebbe coperta tutta
      g.fillStyle = hsl(225, 50, 4.5); g.fill(SABBIA.p);
      neon(g, SABBIA.r, hsl(200, 90, 50), w * 0.7, 0.25 + s.bassi * 0.15, false);
    }
  }
  return { k, w };
}
function fondoSabbia(g, w, s) {   // l'orlo della sabbia, disegnato sopra ciò che vi è sepolto
  g.fillStyle = hsl(225, 50, 4.5); g.fill(SABBIA.p);
  neon(g, SABBIA.orlo, hsl(40, 100, 58), w, 0.45 + s.bassi * 0.3, false);
  neon(g, SABBIA.r, hsl(200, 90, 50), w * 0.7, 0.25 + s.bassi * 0.15, false);
}
function disegnaNave(g, N, w, s, al, rovina) {
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.85 * al; g.fillStyle = hsl(240, 50, 4); g.fill(N.sc); g.globalAlpha = 1;
  const h = lerp(30, 175, rovina);
  neon(g, N.sc, hsl(h, 100, 58), w * 1.1, al * (0.8 + s.bassi * 0.3), true);
  neon(g, N.coste, hsl(h + 10, 100, 55), w * 0.8, al * 0.55, false);
  neon(g, N.assi, hsl(h - 10, 100, 50), w * 0.7, al * 0.5 * (1 - rovina * 0.85), false);
  neon(g, N.al, hsl(40, 90, 60), w * 0.8, al * 0.7 * (1 - rovina), false);
}
// I-II: la nave che affonda, il relitto; i pescatori di spugne
const CAM1 = [[9.5, -0.62, 0.06, 1.3], [14, 0.32, 0.06, 1.3], [16.5, 0.12, -0.5, 0.62], [19.5, 0.12, -0.45, 0.66], [23.5, 0.02, 0.02, 1.15], [28, -0.15, 0.2, 2.0]];
const D1 = ts => ({ x: lerp(-0.02, -0.115, mb(ts, 23, 26.5)), y: lerp(SUP + 0.12, FONDO - 0.165, mb(ts, 15.3, 22.6)), bend: mb(ts, 23.5, 26.5) });
const D2 = ts => ({ x: 0.36, y: lerp(SUP + 0.12, FONDO - 0.165, mb(ts, 16.6, 23.8)), bend: mb(ts, 24.5, 27) });
function relitto(g, L, A, U, s, ts, w0) {
  const nv = rotta(ts);
  let cam;
  if (ts < 9) { const f = mb(ts, 2.4, 8.6); cam = [lerp(0, nv.x * 0.7, f), lerp(-1.47, Math.min(0.06, nv.y + 0.08), Math.pow(f, 1.1)), lerp(0.98, 1.1, f)]; }
  else cam = curva(CAM1, ts);
  const fondo = ts >= 8.8;
  const { k, w } = mare(g, L, A, U, s, ts, w0, cam, fondo);
  // le anfore: cadono dalla nave; poi, secoli dopo, il carico sparso
  const an = new Path2D();
  if (!fondo) {
    const T = TN(nv.x, nv.y, nv.sc, nv.rot);
    for (const c of CADUTE) {
      const e = mb(ts, c.t0, c.t0 + 4.2);
      const da = T(c.dx, 0.04), x = lerp(da[0], c.fx, e) + 0.04 * Math.sin(ts * 1.5 + c.t0) * e * (1 - e), y = lerp(da[1], quotaSabbia(c.fx) - 0.01, e < 1 ? e * e * (3 - 2 * e) : 1);
      anfora(an, x, y, c.sc, nv.rot + c.rot * e + 0.6 * Math.sin(ts + c.t0) * e * (1 - e));
    }
  } else {
    for (const [x, y, sc, rot] of CARICO) anfora(an, x, y, sc, rot);
    for (const c of CADUTE) anfora(an, c.fx, quotaSabbia(c.fx) - 0.01, c.sc, c.rot);
  }
  // la nave (o ciò che ne resta, mezza sepolta)
  const fin = rotta(9), N = nave(fondo ? TN(fin.x, fin.y + 0.06, fin.sc, fin.rot - 0.12) : TN(nv.x, nv.y, nv.sc, nv.rot), !fondo);
  disegnaNave(g, N, w, s, 1, fondo ? 1 : mb(ts, 5, 8.5) * 0.4);
  if (!fondo && nv.f < 0.6) neon(g, N.vela, hsl(322, 100, 60), w * 0.9, (1 - nv.f / 0.6) * (0.7 + s.medi * 0.4), false);
  if (fondo) { const al = new Path2D(); linea(al, [[fin.x - 0.05, FONDO - 0.01], [fin.x + 0.55, FONDO + 0.01]]); neon(g, al, hsl(175, 90, 50), w * 0.8, 0.5, false); }
  neon(g, an, hsl(fondo ? 22 : 30, 100, 58), w * 0.9, 0.8 + s.bassi * 0.3, false);
  // la testa di bronzo del «filosofo», coricata sul fianco
  if (fondo) stampa(g, R('testa', prepTesta), 0.55, FONDO - 0.035, 0.036, -1.32, 1, 1);
  // il blocco corroso, quasi sepolto
  if (fondo) stampa(g, R('blocco', prepBlocco), -0.21, FONDO - 0.018, 0.14, 0.12, 1, 1);
  if (fondo) fondoSabbia(g, w, s);
  // pesci: un branco di lucine
  g.globalCompositeOperation = 'lighter';
  if (fondo) for (let i = 0; i < 22; i++) { const u = (s.t * 0.05 + hash(i) * 0.3) % 1, x = lerp(-1.6, 1.6, u) + 0.05 * Math.sin(i * 2.1), y = -0.2 + 0.08 * Math.sin(u * 9 + i) + 0.04 * hash(i * 3); luce(g, x, y, 0.012, 185 + 40 * hash(i * 5), 0.5 + s.alti * 0.5); }
  const blb = fondo ? mb(ts, 23.5, 25) * (0.25 + 0.5 * s.bassi + 0.4 * s.colpo) : 0;
  if (blb > 0.01) luce(g, -0.21, FONDO - 0.03, 0.08, 44, blb);
  g.globalCompositeOperation = 'source-over';
  // la barca dei pescatori di spugne e i due palombari
  const pes = mb(ts, 14, 16);
  if (pes > 0.01) {
    const bx = 0.2, by = SUP + 0.012 * Math.sin(s.t * 1.3), Nb = nave(TN(bx, by - 0.02, 0.34, 0.03 * Math.sin(s.t * 1.1)));
    disegnaNave(g, Nb, w, s, pes, 0); neon(g, Nb.al, hsl(40, 100, 60), w * 0.8, pes * 0.6, false);
    const pal = R('palombaro', prepPalombaro);
    [[D1(ts), -1, 0], [D2(ts), 1, 1.3]].forEach(([d, dir, rit]) => {
      if (ts < 15 + rit) return;
      const sway = 0.06 * Math.sin(s.t * 0.9 + rit) * (1 - d.bend), rot = dir * (0.32 * d.bend) + sway, sc = 0.31;
      const ex = d.x + dir * (0.03 - 0.12 * sc * Math.sin(rot) * 0), ey = d.y - 0.42 * sc;
      // il tubo dell'aria e la sagola, fino alla barca
      const tubo = new Path2D(); tubo.moveTo(ex - dir * 0.02, ey - 0.02); tubo.quadraticCurveTo(lerp(ex, bx, 0.5) + 0.12 * Math.sin(s.t * 0.4 + rit), lerp(ey, by, 0.5), bx + dir * 0.05, by);
      neon(g, tubo, hsl(55, 100, 60), w * 0.7, 0.5, false);
      stampa(g, pal, d.x, d.y, sc, rot, dir, mb(ts, 15 + rit, 16 + rit));
      // le bolle che salgono dall'elmo
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) { const q = (s.t * 0.35 + i / 12 + rit) % 1, yy = ey - 0.03 - q * 0.75; if (yy > SUP) luce(g, ex - dir * 0.03 + 0.02 * Math.sin(q * 14 + i), yy, 0.008 + 0.01 * q, 190, (1 - q) * (0.5 + s.alti * 0.5)); }
      g.globalCompositeOperation = 'source-over';
    });
  }
  M.velo(g, L, A, 'rgb(180,210,255)', 0.18 * s.colpo * (1 - mb(ts, 4, 7)));
}

// ---------------- III: il blocco di bronzo ----------------
function blocco(g, L, A, U, s, ts, w0) {
  const sale = 1 - mb(ts, 32, 32.6), z = lerp(1, 3.4, mb(ts, 39.8, 42)), k = U * z * 0.95, w = w0 / k;
  const B = R('blocco', prepBlocco);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  if (sale > 0) {   // tirato su, verso la luce
    const sch = mb(ts, 28, 32), gr = g.createLinearGradient(0, 0, 0, A);
    gr.addColorStop(0, hsl(195, 85, lerp(8, 30, sch))); gr.addColorStop(1, hsl(230, 75, lerp(3, 10, sch)));
    g.fillStyle = gr; g.fillRect(0, 0, L, A);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 70; i++) { const y = modulo(hash(i * 5) * A * 1.2 + (ts - 28) * A * (0.25 + 0.3 * hash(i)) * (1 + sch * 2), A * 1.2) - A * 0.1, x = hash(i) * L; luce(g, x, y, U * 0.004 * (0.5 + hash(i * 3)), 195, 0.3 + s.alti * 0.4); }
    luce(g, L / 2, -A * 0.1, U * (0.5 + sch), 195, 0.3 + sch * 0.5);
    g.globalCompositeOperation = 'source-over';
  } else {   // nel museo, al buio: un tavolo e una lampada
    const gr = g.createRadialGradient(L / 2, A * 0.45, 0, L / 2, A * 0.45, Math.max(L, A) * 0.7);
    gr.addColorStop(0, hsl(275, 55, 9)); gr.addColorStop(1, hsl(250, 60, 2)); g.fillStyle = gr; g.fillRect(0, 0, L, A);
  }
  vista(g, L, A, k, 0, 0.02);
  if (sale <= 0) {
    const t = new Path2D(); t.moveTo(-2, 0.33); t.lineTo(2, 0.33);
    for (let i = -8; i <= 8; i++) { t.moveTo(i * 0.08, 0.33); t.lineTo(i * 0.4, 1.2); }
    neon(g, t, hsl(275, 100, 60), w, 0.35 + s.bassi * 0.2, false);
    g.globalCompositeOperation = 'lighter';
    const fa = g.createLinearGradient(0, -1, 0, 0.33); fa.addColorStop(0, 'rgba(255,220,160,0)'); fa.addColorStop(1, `rgba(255,220,160,${0.07 + s.medi * 0.04})`);
    g.fillStyle = fa; g.beginPath(); g.moveTo(-0.06, -1); g.lineTo(0.06, -1); g.lineTo(0.62, 0.33); g.lineTo(-0.62, 0.33); g.fill();
    g.globalCompositeOperation = 'source-over';
  } else {   // la cima che lo tiene
    const c = new Path2D(); c.moveTo(-0.3, -0.25); c.lineTo(0, -1.2); c.lineTo(0.3, -0.25); c.moveTo(-0.46, 0.05); c.quadraticCurveTo(0, -0.06, 0.46, 0.05);
    neon(g, c, hsl(55, 90, 58), w * 0.8, 0.6, false);
  }
  const W = 0.9, sway = sale > 0 ? 0.04 * Math.sin(s.t * 0.8) : 0;
  const apre = mb(ts, 37.4, 40.5), crepa = mb(ts, 33.6, 37.4);
  if (apre <= 0) stampa(g, B, 0, 0, W, sway, 1, 1);
  else {
    // dentro: la ruota che nessuno aveva visto
    g.globalCompositeOperation = 'lighter';
    luce(g, 0, 0, 0.5 * apre, 42, apre * (0.5 + s.bassi * 0.5 + s.colpo * 0.3));
    g.globalCompositeOperation = 'source-over';
    stampa(g, ruote()[0], 0.02, 0, 0.42, ts * 0.05, 1, apre);
    const d = 0.13 * liscio(apre), r = 0.07 * apre;
    stampa(g, B.sx, -d, 0.01 * apre, W, -r, 1, 1); stampa(g, B.dx, d, -0.01 * apre, W, r, 1, 1);
  }
  // le crepe: corrono sul blocco che si secca
  if (crepa > 0 && apre < 1) {
    const p = new Path2D(), n = CREPA.length - 1, fin = crepa * n, T = ([u, v]) => [u * W, v * W];
    p.moveTo(...T(CREPA[0])); for (let i = 1; i <= n; i++) { if (i > fin + 1) break; const a = CREPA[i - 1], b = CREPA[i], f = clamp(fin - (i - 1), 0, 1); p.lineTo(...T([lerp(a[0], b[0], f), lerp(a[1], b[1], f)])); }
    CREPINE.forEach((c, j) => { const f = mb(crepa, 0.3 + j * 0.12, 0.6 + j * 0.12); if (f <= 0) return; p.moveTo(...T(c[0])); for (let i = 1; i < c.length; i++) { const q = clamp(f * (c.length - 1) - (i - 1), 0, 1); if (q <= 0) break; p.lineTo(...T([lerp(c[i - 1][0], c[i][0], q), lerp(c[i - 1][1], c[i][1], q)])); } });
    neon(g, p, hsl(42, 100, 62), w * 1.2, (1 - apre) * (0.7 + s.bassi * 0.5 + s.colpo * 0.4), true);
  }
  // polvere che cade quando si apre
  if (apre > 0) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const q = (ts - 37.4) * 0.25 + hash(i) * 0.5; if (q < 0) continue; luce(g, (hash(i * 3) - 0.5) * 0.12, q * 0.4 - 0.2, 0.01, 40, Math.max(0, 1 - q) * 0.8); } g.globalCompositeOperation = 'source-over'; }
}

// ---------------- IV: ai raggi X ----------------
const GRIGLIA = (() => { const p = new Path2D(); for (let i = -12; i <= 12; i++) { p.moveTo(i * 0.1, -0.9); p.lineTo(i * 0.1, 0.9); } for (let j = -8; j <= 8; j++) { p.moveTo(-1.3, j * 0.1); p.lineTo(1.3, j * 0.1); } return p; })();
function raggiX(g, L, A, U, s, ts, w0) {
  const z = lerp(0.6, 0.66, mb(ts, 42, 56)), k = U * z, w = w0 / k, X = raggi();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const vivo = mb(ts, 52, 56);
  const gr = g.createRadialGradient(L / 2, A / 2, 0, L / 2, A / 2, Math.max(L, A) * 0.7);
  gr.addColorStop(0, hsl(lerp(218, 260, vivo), 80, lerp(13, 7, vivo))); gr.addColorStop(1, hsl(lerp(230, 255, vivo), 80, 2.5)); g.fillStyle = gr; g.fillRect(0, 0, L, A);
  vista(g, L, A, k, 0, 0);
  // la griglia della tomografia
  neon(g, GRIGLIA, hsl(210, 100, 60), w * 0.5, 0.16 * (1 - vivo * 0.7) * (1 - mb(ts, 54.5, 56)), false);   // si spegne prima del cambio (niente salto a 56 s)
  g.globalCompositeOperation = 'lighter';
  stampa(g, R('blocco', prepBlocco), 0, 0, LS, 0, 1, 0.22 * (1 - vivo));
  // prima passata (giù): le ruote; seconda (su): le scritte
  const y1 = lerp(XB[1], XB[1] + XB[3], mb(ts, 42.6, 47.2)), y2 = lerp(XB[1] + XB[3], XB[1], mb(ts, 47.8, 51.6));
  const vedi = (o, ya, yb, a) => { if (yb - ya <= 0.001 || a <= 0) return; g.globalAlpha = a; const q = 1 / o.px, sy = (ya - XB[1]) * o.px, sh = (yb - ya) * o.px; g.drawImage(o.tela, 0, sy, o.tela.width, sh, XB[0], ya, o.tela.width * q, sh * q); g.globalAlpha = 1; };
  vedi(X.r, XB[1], y1, (0.85 + 0.3 * s.medi) * (1 - vivo * 0.85) * (1 - mb(ts, 54.5, 56)));
  vedi(X.s, y2, XB[1] + XB[3], (0.8 + 0.3 * s.alti) * (1 - mb(ts, 53, 55.5)));
  g.globalCompositeOperation = 'source-over';
  // il fascio che scorre
  for (const [y, a] of [[y1, peso(s, 3, 0.4) * (ts < 47.4 ? 1 : 0)], [y2, (ts > 47.6 && ts < 51.8) ? 1 : 0]]) {
    if (a <= 0) continue;
    const b = new Path2D(); b.moveTo(-1.4, y); b.lineTo(1.4, y);
    neon(g, b, hsl(195, 100, 70), w * 1.5, a * (0.8 + s.medi * 0.4), true);
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) luce(g, -1.2 + i * 0.3 + 0.05 * Math.sin(s.t * 3 + i), y, 0.05, 200, 0.35 * a); g.globalCompositeOperation = 'source-over';
  }
  // le ruote si accendono, ognuna del suo colore, e cominciano a girare
  if (vivo > 0) meccanismo(g, s, ts, w, vivo, 0);
}
// le ruote del meccanismo (in coordinate del mondo); al: presenza; fioco: quanto si spengono dietro un quadrante
function meccanismo(g, s, ts, w, al, fioco) {
  const th = angoli(giri(ts) + 0.015 * s.colpo), RT = ruote();
  for (const strato of [0, 1, 2]) RUOTE.forEach((o, i) => { if (o.strato === strato) stampa(g, RT[i], o.x, o.y, 1, th[i], 1, al * (strato === 0 ? 0.6 : 1) * (1 - fioco)); });
  // scintille dove i denti si toccano
  g.globalCompositeOperation = 'lighter';
  RUOTE.forEach(o => { if (o.pa < 0 || o.a === null) return; const p = RUOTE[o.pa], cx = p.x + Math.cos(o.a) * p.r, cy = p.y + Math.sin(o.a) * p.r; luce(g, cx, cy, 0.03 + 0.03 * s.colpo, 45, al * (1 - fioco) * (0.25 + 0.5 * s.bassi + 0.5 * s.colpo)); });
  g.globalCompositeOperation = 'source-over';
}

// ---------------- V-VI: il meccanismo, davanti e dietro ----------------
const CAM5 = [[56, 0, 0, 0.66], [58.3, 0.33, -0.18, 2.5], [61, 0.25, -0.1, 2.2], [64.5, 0, 0, 1.0], [71, 0, 0, 1.06], [74, 0, -0.37, 2.0], [78.5, 0, -0.37, 2.0], [80.6, 0, 0.41, 2.0], [84, 0, 0.41, 1.85], [86, 0, 0, 0.9]];
function quadranti(g, L, A, U, s, ts, w0) {
  const [cx, cy, z] = curva(CAM5, ts), k = U * z, w = w0 / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(L / 2, A / 2, 0, L / 2, A / 2, Math.max(L, A) * 0.75);
  gr.addColorStop(0, hsl(258, 60, 8 + 3 * s.bassi)); gr.addColorStop(1, hsl(245, 70, 2)); g.fillStyle = gr; g.fillRect(0, 0, L, A);
  M.stelle(g, L, A, A, 0.5 * mb(ts, 56, 58), s, 61, 90);   // le stelle entrano piano (prima comparivano di colpo)
  const gira = mb(ts, 71, 73.6), sx = Math.max(0.02, Math.abs(Math.cos(gira * Math.PI))), dietro = gira >= 0.5;
  vista(g, L, A, k, cx, cy, sx);
  const th0 = giri(ts);
  // la cornice della scatola
  const sc = new Path2D(); sc.roundRect(-0.98, -0.8, 1.96, 1.6, 0.04); neon(g, sc, hsl(265, 90, 55), w, 0.35 * mb(ts, 60, 64), false);
  const dav = mb(ts, 63.2, 66.5) * (dietro ? 0 : 1), die = dietro ? 1 : 0;
  meccanismo(g, s, ts, w, 1, dietro ? 0.72 : dav * 0.62);
  if (!dietro && dav > 0) {
    g.globalCompositeOperation = 'lighter';
    stampa(g, davanti(), 0, 0, 1, 0, 1, dav * (0.8 + 0.3 * s.medi));
    // le lancette: il Sole, la Luna con la sferetta delle fasi, i cinque pianeti
    const aS = -Math.PI / 2 + th0 * 0.45, aM = 1 + th0 * 2.3, lan = new Path2D(), pia = [[0.15, 190, 1.9], [0.2, 52, 0.75], [0.25, 6, 0.24], [0.29, 30, 0.07], [0.33, 275, 0.03]];
    lan.moveTo(0, 0); lan.lineTo(Math.cos(aS) * 0.57, Math.sin(aS) * 0.57);
    neon(g, lan, hsl(44, 100, 62), w * 1.4, dav, true);
    const lm = new Path2D(); lm.moveTo(0, 0); lm.lineTo(Math.cos(aM) * 0.42, Math.sin(aM) * 0.42); neon(g, lm, hsl(205, 60, 80), w * 1.1, dav, true);
    pia.forEach(([r, h, v], i) => { const a = 0.7 * i + th0 * v + 0.4, p = new Path2D(); p.moveTo(0, 0); p.lineTo(Math.cos(a) * (r + 0.02), Math.sin(a) * (r + 0.02)); neon(g, p, hsl(h, 100, 62), w * 0.7, dav * 0.7, false); luce(g, Math.cos(a) * r, Math.sin(a) * r, 0.022 + 0.01 * s.colpo, h, dav * (0.7 + 0.4 * s.alti)); });
    const sx0 = Math.cos(aS) * 0.46, sy0 = Math.sin(aS) * 0.46, sol = new Path2D(); cerchio(sol, sx0, sy0, 0.032);
    luce(g, sx0, sy0, 0.13 * (1 + 0.3 * s.colpo), 42, dav * (0.6 + 0.4 * s.bassi)); neon(g, sol, hsl(46, 100, 66), w, dav, true);
    // la sferetta: metà chiara e metà scura, mostra la fase (quanto la Luna è lontana dal Sole)
    const mx = Math.cos(aM) * 0.37, my = Math.sin(aM) * 0.37, r = 0.034, fz = aM - aS, cf = Math.cos(fz);
    g.globalCompositeOperation = 'source-over';
    g.save(); g.translate(mx, my); g.rotate(aS + Math.PI);
    g.globalAlpha = dav; g.fillStyle = hsl(230, 40, 7); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.fillStyle = hsl(205, 50, 86); g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2); g.ellipse(0, 0, r * Math.abs(cf), r, 0, Math.PI / 2, -Math.PI / 2, cf > 0); g.fill();
    g.globalAlpha = 1; g.restore();
    g.globalCompositeOperation = 'lighter'; luce(g, mx, my, 0.08, 205, dav * 0.35); g.globalCompositeOperation = 'source-over';
    const mo = new Path2D(); cerchio(mo, mx, my, r); neon(g, mo, hsl(205, 80, 75), w * 0.8, dav, false);
    g.globalCompositeOperation = 'source-over';
  }
  if (die) {
    g.globalCompositeOperation = 'lighter';
    const D = quadDietro(), al = 0.85 + 0.25 * s.medi;
    stampa(g, D, 0, 0, 1, 0, 1, al);
    // le lancette che seguono le spirali: una pallina corre di cella in cella
    for (const [sp, v, ph] of [[METONE, 0.05, 0.12], [SAROS, 0.045, 0.31]]) {
      const u = modulo(th0 * v + ph, 1), [px, py] = spPunto(sp, u), a = -Math.PI / 2 + u * sp.giri * TAU, lan = new Path2D();
      lan.moveTo(sp.cx, sp.cy); lan.lineTo(sp.cx + Math.cos(a) * (sp.r1 + 0.04), sp.cy + Math.sin(a) * (sp.r1 + 0.04));
      neon(g, lan, hsl(sp.h, 100, 68), w * 1.2, 1, true);
      const cel = Math.floor(u * sp.celle), [qx, qy] = spPunto(sp, (cel + 0.5) / sp.celle);
      luce(g, px, py, 0.035, sp.h, 0.9); luce(g, qx, qy, 0.05, sp.h, 0.4 + 0.4 * s.colpo);
      if (sp === SAROS && GLIFO.has(cel)) {   // un'eclissi: un disco scuro passa davanti alla luce
        const f = u * sp.celle - cel; luce(g, qx, qy, 0.12, 42, 0.9 * Math.sin(f * Math.PI));
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(2,0,10,.92)'; g.beginPath(); g.arc(qx + (f - 0.5) * 0.05, qy, 0.016, 0, TAU); g.fill(); g.globalCompositeOperation = 'lighter';
      }
      const sub = new Path2D(), as = -Math.PI / 2 + th0 * v * (sp === METONE ? 1.25 : 1.33) * TAU; sub.moveTo(sp.cx, sp.cy); sub.lineTo(sp.cx + Math.cos(as) * 0.07, sp.cy + Math.sin(as) * 0.07);
      neon(g, sub, hsl(sp.h + 40, 100, 66), w, 0.9, false);
    }
    // i segni delle eclissi respirano con il battito
    for (const [m] of GLIFI) { const [gx, gy] = spPunto(SAROS, (m + 0.5) / SAROS.celle); luce(g, gx, gy, 0.018, 320, 0.15 + 0.5 * s.colpo); }
    g.globalCompositeOperation = 'source-over';
  }
}

// ---------------- VII: le ruote diventano orbite ----------------
function cielo(g, L, A, U, s, ts, w0) {
  const z = lerp(0.9, 0.55, mb(ts, 86, 93)), k = U * z, w = w0 / k, rot = (ts - 86) * 0.045;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  const gr = g.createRadialGradient(L / 2, A / 2, 0, L / 2, A / 2, Math.max(L, A) * 0.75);
  gr.addColorStop(0, hsl(250, 60, 7 + 3 * s.bassi)); gr.addColorStop(1, hsl(240, 70, 1.5)); g.fillStyle = gr; g.fillRect(0, 0, L, A);
  vista(g, L, A, k, 0, 0);
  g.globalCompositeOperation = 'lighter';
  for (const [r, a, q, h] of STELLE) { const aa = a + rot * (0.6 + 0.4 / (r + 0.3)); luce(g, Math.cos(aa) * r, Math.sin(aa) * r * 0.92, 0.006 + 0.01 * q, h, (0.3 + 0.5 * q) * (0.6 + 0.4 * Math.sin(s.t * (1 + q) + a * 9)) + s.alti * 0.4); }
  // lo zodiaco diventa la fascia del cielo
  stampa(g, davanti(), 0, 0, lerp(1, 1.42, mb(ts, 86.5, 94)), rot * 0.5, 1, 0.45 + 0.25 * s.medi);
  g.globalCompositeOperation = 'source-over';
  const th = angoli(giri(ts)), RT = ruote(), orb = new Path2D();
  ORBITE.forEach(([gi, ro, h, v, gq], i) => {
    const o = RUOTE[gi], m = mb(ts, 86.8 + i * 0.7, 92 + i * 0.7), x = lerp(o.x, 0, m), y = lerp(o.y, 0, m), r = lerp(o.r, ro, m);
    stampa(g, RT[gi], x, y, r / o.r, th[gi], 1, (1 - m) * 0.9);
    const p = new Path2D(); cerchio(p, x, y, r);
    neon(g, p, hsl(h, 100, 62), w * (0.9 + 0.3 * s.bassi), m * (0.55 + 0.3 * s.medi), false);
    // il pianeta corre sulla sua orbita, con la scia
    if (m > 0.05) {
      g.globalCompositeOperation = 'lighter';
      const a0 = i * 1.7 + (ts - 86) * v * 0.9 + 0.08 * s.colpo;
      for (let j = 7; j >= 0; j--) { const a = a0 - j * 0.045 * (0.4 + v); luce(g, x + Math.cos(a) * r, y + Math.sin(a) * r, (0.022 + 0.012 * s.colpo) * gq * (1 - j / 9), h, m * (j ? 0.25 * (1 - j / 8) : 1)); }
      if (i === 3) luce(g, x + Math.cos(a0) * r, y + Math.sin(a0) * r, 0.12 * (1 + 0.3 * s.bassi), 42, m * 0.6);
      g.globalCompositeOperation = 'source-over';
    }
  });
  // la Terra al centro
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, 0, 0.06 * (1 + 0.4 * s.bassi), 200, 0.9); luce(g, 0, 0, 0.025, 160, 1);
  const tr = new Path2D(); cerchio(tr, 0, 0, 0.028); neon(g, tr, hsl(195, 100, 66), w, 0.8, true);
  g.globalCompositeOperation = 'source-over';
}

// i disegni pesanti, uno per volta, un po' prima che servano (le ruote una ogni 0,6 s, le scritte un secondo dopo i loro anelli)
const PREPARA = [[0, () => scalda(R('testa', prepTesta))], [1.2, () => scalda(R('blocco', prepBlocco))], [3.6, () => scalda(R('palombaro', prepPalombaro))],
  [7, () => { const B = R('blocco', prepBlocco); scalda(B.sx); scalda(B.dx); }],
  ...RUOTE.map((_, i) => [9.5 + i * 0.6, () => scalda(ruota(i))]),
  [18, () => R('raggiR', prepRaggiR)], [19, () => R('raggiS', prepRaggiS)], [30, () => R('davAnelli', prepDavanti)], [31, davanti],
  [44, () => R('dieAnelli', prepDietro)], [45, quadDietro]];
scena({
  id: 'anticitera', nome: 'La macchina di Antikitera', tema: 'Enigmi e invenzioni',
  storia: [['Il naufragio', 14], ['I pescatori di spugne', 14], ['Il blocco di bronzo', 14], ['Ai raggi X', 14], ['Il meccanismo', 15], ['Metone e Saros', 15], ['Le ruote del cielo', 14]],
  foto: 66,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w0 = Math.max(1, U * 0.0026);
    pronti(U);
    scuPrepara(ts, PREPARA);
    if (ts < 28) relitto(g, L, A, U, s, ts, w0);
    else if (ts < 42) blocco(g, L, A, U, s, ts, w0);
    else if (ts < 56) raggiX(g, L, A, U, s, ts, w0);
    else if (ts < 86) quadranti(g, L, A, U, s, ts, w0);
    else cielo(g, L, A, U, s, ts, w0);
    // i passaggi: dal buio; i secoli sul fondo; fuori dall'acqua; il lampo dei raggi X; il cielo
    M.velo(g, L, A, '#000', 1 - mb(ts, 0, 1.8));
    M.velo(g, L, A, '#000', picco(ts, 8.8, 1.2));
    M.velo(g, L, A, 'rgb(230,245,255)', picco(ts, 32.3, 0.7));
    M.velo(g, L, A, 'rgb(150,200,255)', picco(ts, 42, 0.8));
    M.velo(g, L, A, '#000', picco(ts, 28, 0.6) * 0.8);
    M.velo(g, L, A, '#000', picco(ts, 86, 1.2));
    M.velo(g, L, A, '#000', mb(ts, 98.5, 100) * 0.5);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
