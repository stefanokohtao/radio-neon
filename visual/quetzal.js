// Radio Neon · «Il quetzal» (17/12/2026): l'uccello sacro di Maya e Aztechi, al neon.
// La foresta delle nuvole, il quetzal che si posa, il volo sopra le chiome, il copricapo di piume dei re,
// il serpente piumato (Quetzalcóatl: «quetzal» + «serpente»), il rogo sulla riva e la stella del mattino
// (negli Annali di Cuauhtitlan Quetzalcóatl si dà fuoco sulla riva del mare: dalle ceneri volano uccelli preziosi
// e il suo cuore sale in cielo e diventa Venere, la stella del mattino). Attrezzi comuni in mesoamerica.js (window.MESO).
'use strict';
(() => {
const M = window.MESO;
const { morbido, curva } = M;

const BY = -0.03, SC = 0.12;   // dove si posa (centro del corpo) e quanto è grande il quetzal
// dove sta il quetzal: arriva da destra, si posa, riparte verso sinistra salendo sopra le chiome
function volo(ts) {
  let x, y;
  if (ts < 18.8) {
    const p = clamp((ts - 12.5) / 6.3, 0, 1), e = 1 - Math.pow(1 - p, 2.2);
    const P0 = [1.25, -0.45], C = [0.35, -0.55], P1 = [-0.12, BY];
    x = (1 - e) * (1 - e) * P0[0] + 2 * (1 - e) * e * C[0] + e * e * P1[0];
    y = (1 - e) * (1 - e) * P0[1] + 2 * (1 - e) * e * C[1] + e * e * P1[1];
  } else if (ts < 27.2) { x = -0.12; y = BY - 0.004 * Math.sin(ts * 1.6); }
  else { const d = ts - 27.2; x = -0.12 - d * 0.34; y = BY - d * 0.062 - liscio(d) * 0.03; }
  const posa = morbido(ts, 17.4, 18.9) * (1 - morbido(ts, 27, 28));
  const f = Math.sin(ts * 11.5) * (1 - posa) * (ts > 17 && ts < 19 ? 0.6 : 1);
  return { x, y, posa, f };
}
const CAM = [[0, 0.1, 0.02, 1], [13, 0.05, 0, 1.05], [18, -0.08, -0.02, 1.2], [20, -0.13, -0.02, 2.7], [25.5, -0.13, -0.02, 2.8], [27.5, -0.16, -0.05, 1.45]];
const CIELO_F = [[0, 222, 60, 5, 205, 50, 12, 192, 45, 20], [27, 216, 55, 9, 198, 50, 20, 184, 40, 30], [36, 225, 60, 12, 280, 45, 30, 20, 85, 50], [41, 228, 60, 14, 300, 50, 36, 32, 95, 60]];
const CIELO_C = [[56, 245, 60, 3, 255, 55, 8, 240, 50, 14], [70, 245, 60, 3, 255, 55, 8, 240, 50, 14], [80, 250, 60, 4, 265, 55, 10, 290, 50, 18],
  [92, 232, 60, 9, 282, 50, 22, 18, 90, 42], [100, 215, 60, 17, 300, 50, 36, 34, 100, 58]];

// ---------------- la foresta delle nuvole e il quetzal (0-41) ----------------
// il ramo dove si posa, le bromelie e gli avocado: non cambiano mai, si preparano una volta sola
const RAMO = (() => {
  const ry = BY + 0.34 * SC, ramo = new Path2D(), ramo2 = new Path2D(), foglie = new Path2D(), avocado = new Path2D();
  ramo.moveTo(-1.6, ry + 0.05); ramo.quadraticCurveTo(-0.6, ry - 0.01, -0.02, ry); ramo.lineTo(0.05, ry - 0.012);
  ramo2.moveTo(-1.6, ry + 0.075); ramo2.quadraticCurveTo(-0.6, ry + 0.02, -0.02, ry + 0.012);
  for (let i = 0; i < 14; i++) {
    const x = -1.2 + i * 0.075 + hash(i) * 0.03, y = ry + 0.05 * Math.pow((0.05 - x) / 1.65, 2) * 1.5 - 0.005;
    if (x > -0.25 && x < -0.0) continue;
    for (let j = 0; j < 5; j++) { const a = -Math.PI / 2 + (j - 2) * 0.45; foglie.moveTo(x, y); foglie.quadraticCurveTo(x + Math.cos(a) * 0.02, y + Math.sin(a) * 0.035, x + Math.cos(a) * 0.035, y + Math.sin(a) * 0.04); }
  }
  for (let i = 0; i < 3; i++) { const x = -0.5 + i * 0.16, y = ry + 0.035 + i * 0.004; avocado.moveTo(x + 0.012, y + 0.02); avocado.ellipse(x, y + 0.02, 0.012, 0.018, 0, 0, TAU); avocado.moveTo(x, y); avocado.lineTo(x, y + 0.004); }
  return { ry, ramo, ramo2, foglie, avocado };
})();
function foresta(g, L, A, U, s, ts, w0) {
  const b = volo(ts);
  let [cx, cy, z] = curva(CAM, ts);
  const segui = morbido(ts, 27.2, 29.5);
  cx = lerp(cx, b.x - 0.12, segui); cy = lerp(cy, b.y + 0.03, segui); z = lerp(z, lerp(1.35, 1.12, morbido(ts, 30, 41)), segui);
  const c = curva(CIELO_F, ts);
  M.cielo(g, L, A, c, A);
  M.stelle(g, L, A, A * 0.6, 0.6 * (1 - morbido(ts, 20, 34)), s, 21, 80);
  // il sole che sorge davanti al volo (a sinistra, lontanissimo)
  const alba = morbido(ts, 31, 41);
  if (alba > 0.01) { const k = U * Math.pow(z, 0.1); M.vista(g, L, A, k, cx * 0.1, cy * 0.1); M.sole(g, cx * 0.1 - 0.55, cy * 0.1 + 0.25 - 0.3 * alba, 0.09, s.t, s, w0 / k, alba, 34); }
  // raggi di luce tra la nebbia
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const x0 = L * (0.15 + i * 0.25) - cx * U * 0.3, gr = g.createLinearGradient(x0, 0, x0 + L * 0.2, A);
    gr.addColorStop(0, 'rgba(140,230,255,0)'); gr.addColorStop(0.5, `rgba(140,230,255,${0.05 * (1 - alba * 0.5) * (0.7 + s.medi * 0.5)})`); gr.addColorStop(1, 'rgba(140,230,255,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + L * 0.07, 0); g.lineTo(x0 + L * 0.35, A); g.lineTo(x0 + L * 0.2, A); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  M.selva(g, L, A, U, s, s.t, w0, { cx, cy, z, seme: 29, nebbia: 0.75, lucciole: 1 - morbido(ts, 16, 30), fronde: 1 - morbido(ts, 28, 33) });
  // il mare di nuvole sopra le chiome (quando si sale): due file di nuvole che salgono da sotto e coprono gli alberi
  const sopra = morbido(ts, 35, 40);
  if (sopra > 0.01) {
    const k = U * Math.pow(z, 0.8); M.vista(g, L, A, k, cx * 0.8, cy * 0.8);
    const fondo = cy * 0.8 + 0.5 / Math.pow(z, 0.8) * (A / U), y0 = lerp(fondo + 0.1, cy * 0.8 + 0.2, sopra), x0 = Math.floor(cx * 0.8 / 0.1) * 0.1;
    for (let fila = 0; fila < 2; fila++) {
      const p = new Path2D(), cime = new Path2D(), yf = y0 + fila * 0.07;
      for (let i = -16; i < 16; i++) {
        const x = x0 + i * 0.1 + fila * 0.05, q = hash(Math.round(x * 10) * 7 + fila * 3), r = 0.05 + 0.06 * q, yy = yf + 0.02 * (hash(Math.round(x * 10) + 5) - 0.5);
        p.moveTo(x + r, yy); p.arc(x, yy, r, 0, TAU);
        cime.moveTo(x - r * 0.9, yy - r * 0.45); cime.arc(x, yy, r, Math.PI + 0.45, TAU - 0.45);
      }
      p.rect(cx * 0.8 - 4, yf, 8, 3);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = hsl(275 - fila * 15, 35, 13 + fila * 3, sopra); g.fill(p);
      neon(g, cime, hsl(28 + fila * 12, 100, 62), w0 / k, sopra * (0.45 + s.medi * 0.4) * (1 - fila * 0.3), false);
    }
  }
  // il ramo dove si posa, con le bromelie e gli avocado selvatici (il cibo del quetzal)
  const k1 = U * z; M.vista(g, L, A, k1, cx, cy);
  const w = w0 / k1, { ry, ramo, ramo2, foglie, avocado } = RAMO;
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#030807'; g.lineWidth = 0.022; g.stroke(ramo);
  neon(g, ramo, hsl(150, 70, 40), w, 0.6, false); neon(g, ramo2, hsl(170, 70, 35), w * 0.7, 0.35, false);
  neon(g, foglie, hsl(110, 100, 50), w * 0.8, 0.55 + s.medi * 0.3, false);
  g.globalCompositeOperation = 'lighter';
  neon(g, avocado, hsl(95, 100, 50), w * 0.8, 0.6, false);   // i tre avocado in una passata sola (non si toccano)
  for (let i = 0; i < 3; i++) { const x = -0.5 + i * 0.16, y = ry + 0.035 + i * 0.004; luce(g, x, y + 0.02, 0.03, 90, 0.25 + s.bassi * 0.2); }
  g.globalCompositeOperation = 'source-over';
  // il quetzal (piedi sul ramo quando è posato)
  if (ts > 12.4) {
    const zoom = morbido(ts, 18.5, 20.5) * (1 - morbido(ts, 25.5, 27.5));
    if (b.posa > 0.5) {   // le zampe
      const zp = new Path2D(); zp.moveTo(b.x - 0.01, b.y + 0.22 * SC); zp.lineTo(b.x - 0.012, ry); zp.moveTo(b.x + 0.012, b.y + 0.22 * SC); zp.lineTo(b.x + 0.01, ry);
      neon(g, zp, hsl(40, 60, 50), w * 0.8, 0.6, false);
    }
    // girando la testa guarda a destra e a sinistra (cambia verso) mentre è posato
    const giro = ts > 20.5 && ts < 25.5 ? (Math.sin((ts - 20.5) * 1.2) > 0.4 ? 1 : -1) : -1;
    M.quetzal(g, b.x, b.y, SC, giro, s.t, b.posa, b.f, s, w * (1 - zoom * 0.3), 1);
  }
}

// ---------------- il copricapo di piume dei re (41-56) ----------------
// le piume del quetzal valevano più dell'oro: le portavano solo re e sacerdoti; l'uccello, spiumato, si rimetteva in libertà
const SFONDO = {};
const PC = [0, 0.36];   // il centro del copricapo
// la fascia d'oro e di turchese: dischi, mosaico e arco non cambiano, si preparano una volta sola
const FASCIA = (() => {
  const C = PC, dischi = new Path2D(), mosaico = new Path2D(), arco = new Path2D(), centri = [];
  for (let i = 0; i < 13; i++) { const a = Math.PI + 0.15 + i / 12 * (Math.PI - 0.3), x = C[0] + Math.cos(a) * 0.12, y = C[1] + Math.sin(a) * 0.12; dischi.moveTo(x + 0.018, y); dischi.arc(x, y, 0.018, 0, TAU); centri.push([x, y]); }
  for (let r = 0.055; r < 0.1; r += 0.015) for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI, x = C[0] + Math.cos(a) * r, y = C[1] + Math.sin(a) * r; mosaico.rect(x - 0.005, y - 0.005, 0.01, 0.01); }
  arco.arc(C[0], C[1], 0.14, Math.PI, TAU); arco.moveTo(C[0] + 0.045, C[1]); arco.arc(C[0], C[1], 0.045, 0, Math.PI, true);
  return { dischi, mosaico, arco, centri };
})();
const FILE = [[46, 0.62, 3.6, QC_ => M.QC], [32, 0.42, 1.8, () => M.QV], [22, 0.2, 0.6, () => [hsl(44, 100, 55), hsl(352, 100, 55), hsl(48, 100, 66)]]];
function piume(g, L, A, U, s, ts, w0) {
  const z = lerp(1.25, 0.98, morbido(ts, 41, 48)), cx = 0, cy = 0.08;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!SFONDO.sf || SFONDO.L !== L || SFONDO.A !== A) {   // la sfumatura di fondo si crea solo se cambia la tela
    const sf = g.createRadialGradient(L / 2, A * 0.75, 0, L / 2, A * 0.75, Math.max(L, A) * 0.8);
    sf.addColorStop(0, hsl(170, 60, 9)); sf.addColorStop(0.5, hsl(220, 60, 5)); sf.addColorStop(1, hsl(260, 60, 2));
    Object.assign(SFONDO, { sf, L, A });
  }
  g.fillStyle = SFONDO.sf; g.fillRect(0, 0, L, A);
  const k = U * z; M.vista(g, L, A, k, cx, cy);
  const w = w0 / k, C = PC, via = morbido(ts, 54.5, 57);   // alla fine le piume volano via
  g.globalCompositeOperation = 'lighter';
  // polvere d'oro
  for (let i = 0; i < 60; i++) { const x = (hash(i) - 0.5) * 2.2, y = 0.4 - ((s.t * 0.03 * (0.5 + hash(i + 9)) + hash(i * 3)) % 1) * 1.1; luce(g, x, y, 0.008 + 0.01 * hash(i * 7), 45, 0.4 * (0.5 + 0.5 * Math.sin(s.t * 2 + i))); }
  const onda = morbido(ts, 48, 51) * (0.8 + s.medi * 0.6);
  FILE.forEach(([n, len, ritardo, tinte], fila) => {
    const m = M.secchi();
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), a = Math.PI + 0.12 + u * (Math.PI - 0.24), dal = 41.6 + Math.abs(u - 0.5) * 2 * 3.2 + (2 - fila) * 0.6 * 0 + fila * 0.4;
      const cresce = morbido(ts, dal, dal + 1.4);
      if (cresce <= 0.01) continue;
      const sway = 0.03 * Math.sin(s.t * 1.4 + i * 0.4) + onda * 0.06 * Math.sin(s.t * 3 - u * 9) + (s.v[(i * 2) % 48] - 0.2) * 0.05;
      const r0 = 0.1 + fila * -0.02, x0 = C[0] + Math.cos(a) * r0, y0 = C[1] + Math.sin(a) * r0 - via * (0.4 + hash(i + fila * 50)) * (1 + hash(i)) * 1.2;
      const ax = a + sway + via * (hash(i * 3 + fila) - 0.5) * 2;
      M.penna(m, x0 + via * Math.cos(a) * 0.4, y0, ax, len * cresce * (1 + 0.05 * Math.sin(s.t * 2 + i)), (u - 0.5) * 0.25, len * (fila === 0 ? 0.09 : 0.1), tinte(), fila === 0 ? 16 : 10, 3, 0.5, fila === 0 ? 2 : 1);
      if (fila === 0 && cresce > 0.9) {   // l'«occhio» in punta alle penne lunghe
        const e = [x0 + via * Math.cos(a) * 0.4 + Math.cos(ax) * len * 0.92, y0 + Math.sin(ax) * len * 0.92];
        luce(g, e[0], e[1], 0.02, 190, (0.4 + s.alti * 0.4) * (1 - via));
      }
    }
    M.versa(g, m, w * (fila === 0 ? 0.75 : 0.9), (fila === 0 ? 0.9 : 1) * (1 - via) * (0.75 + s.bassi * 0.35));
  });
  // la fascia d'oro e di turchese
  const fascia = morbido(ts, 43, 45.5) * (1 - via);
  if (fascia > 0.01) {
    const { dischi, mosaico, arco, centri } = FASCIA;
    for (const [x, y] of centri) luce(g, x, y, 0.04, 45, 0.3 * fascia * (1 + s.colpo));
    neon(g, dischi, hsl(46, 100, 62), w, fascia, true);
    neon(g, mosaico, hsl(178, 100, 52), w * 0.6, fascia * 0.7, false);
    neon(g, arco, hsl(46, 100, 60), w * 1.2, fascia, false);
  }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- la riva: il serpente piumato, il rogo, la stella del mattino (56-100) ----------------
const ROGO = [0.46, 0.2];
// la costa lontana, la spiaggia e la legna del rogo non cambiano: si preparano una volta sola
const RIVA = (() => {
  // la costa lontana: verso il centro si abbassa piano fino all'orizzonte (prima finiva con un gradino a picco)
  const lont = new Path2D(); lont.moveTo(-1.8, 0.12);
  for (let i = 0; i <= 30; i++) { const x = -1.8 + i * 0.06, giu = liscio(-x / 0.22); lont.lineTo(x, 0.12 - (0.02 + 0.03 * rumore(i * 0.4, 3) * (x < -0.2 ? 1 : 0.3)) * giu); }
  lont.lineTo(0, 0.12); lont.closePath();
  const spiaggia = new Path2D(); spiaggia.moveTo(-0.05, 0.6); spiaggia.bezierCurveTo(0.15, 0.32, 0.3, 0.24, 0.55, 0.215); spiaggia.lineTo(1.8, 0.2); spiaggia.lineTo(1.8, 0.6); spiaggia.closePath();
  const bordo = new Path2D(); bordo.moveTo(-0.05, 0.6); bordo.bezierCurveTo(0.15, 0.32, 0.3, 0.24, 0.55, 0.215); bordo.lineTo(1.8, 0.2);
  const legna = new Path2D();
  for (let i = 0; i < 6; i++) { const a = -0.5 + i * 0.2; legna.moveTo(ROGO[0] - Math.cos(a) * 0.07, ROGO[1] + 0.01 - Math.sin(a) * 0.012); legna.lineTo(ROGO[0] + Math.cos(a) * 0.07, ROGO[1] - 0.01 + Math.sin(a) * 0.012); }
  return { lont, spiaggia, bordo, legna };
})();
function riva(g, L, A, U, s, ts, w0) {
  const z = 1, cx = 0, cy = 0, k = U * z, oriz = A / 2 + 0.12 * k;
  M.cielo(g, L, A, curva(CIELO_C, ts), oriz);
  M.stelle(g, L, A, oriz, 1 - morbido(ts, 88, 98), s, 57, 150);
  const fuoco = (0.03 + 0.2 * morbido(ts, 72.5, 78)) * (1 - morbido(ts, 85, 92) * 0.85);
  const accende = morbido(ts, 72, 74);
  M.acqua(g, L, A, oriz, s, s.t, { h: 225, luce: curva(CIELO_C, ts)[8], riflessi: accende > 0 ? [[L / 2 + ROGO[0] * k, 25, 0.6 * accende]] : [] });
  M.vista(g, L, A, k, cx, cy);
  const w = w0 / k;
  // la costa lontana e la spiaggia
  const { lont, spiaggia, bordo, legna } = RIVA;
  g.fillStyle = hsl(255, 40, 6); g.fill(lont); neon(g, lont, hsl(280, 80, 50), w, 0.25, false);
  g.fillStyle = hsl(30, 40, 5); g.fill(spiaggia);
  neon(g, bordo, hsl(40, 100, 55), w, 0.4 + s.bassi * 0.3, false);
  // le onde che arrivano sulla riva
  const onde = new Path2D();
  for (let i = 0; i < 4; i++) {
    const q = (s.t * 0.12 + i / 4) % 1, ox = -0.14 * (1 - q), oy = -0.05 * (1 - q);
    onde.moveTo(0.02 + ox + 0.1 * (1 - q), 0.5 + oy - 0.1 * (1 - q)); onde.bezierCurveTo(0.15 + ox, 0.32 + oy, 0.3 + ox, 0.24 + oy, 0.55 + ox * 0.3, 0.215 + oy * 0.6);
  }
  neon(g, onde, hsl(185, 100, 60), w * 0.7, 0.3 + s.medi * 0.2, false);
  // il serpente: entra da sinistra, ondeggia nel cielo, poi scende a spirale nel rogo e brucia dalla coda
  const entra = morbido(ts, 56, 61.5), scende = morbido(ts, 71, 76.5), brucia = morbido(ts, 76, 83.5);
  const forzaS = morbido(ts, 56, 58) * (1 - morbido(ts, 82.5, 84.5));
  if (forzaS > 0.01) {
    const P = u => {
      const fx = lerp(-1.05, 0.45, u) - (1 - entra) * 1.7 + 0.06 * Math.sin(ts * 0.35), fy = -0.15 + 0.1 * Math.sin(u * 6.5 - ts * 1.25) * (0.35 + 0.65 * u) - 0.05 * u + 0.03 * Math.sin(ts * 0.5);
      if (scende <= 0) return [fx, fy];
      const th = (1 - u) * 4.2 * Math.PI + ts * 0.9, r = (0.035 + (1 - u) * 0.2) * (1 - 0.3 * brucia);
      const sx = ROGO[0] + Math.cos(th) * r, sy = ROGO[1] - 0.1 - u * 0.06 + Math.sin(th) * r * 0.45;
      return [lerp(fx, sx, scende), lerp(fy, sy, scende)];
    };
    M.serpente(g, P, { r: 0.042, t: s.t, s, w, forza: forzaS, da: brucia * 0.995, bocca: 0.25 + 0.15 * Math.sin(ts * 0.8), h: 168 });
  }
  // tre quetzal che volano con il serpente
  const comp = morbido(ts, 59, 62) * (1 - morbido(ts, 70, 73));
  for (let i = 0; i < 3; i++) if (comp > 0.01) {
    const a = s.t * 0.4 + i * 2.1, x = -0.3 + i * 0.35 + 0.25 * Math.cos(a), y = -0.32 + 0.08 * Math.sin(a * 1.3);
    M.quetzal(g, x, y, 0.05, Math.sin(a) > 0 ? -1 : 1, s.t + i, 0, Math.sin(s.t * 12 + i * 2), s, w, comp * 0.9);
  }
  // il rogo, le scintille, gli uccelli preziosi che volano via dalle ceneri
  g.globalCompositeOperation = 'source-over';
  neon(g, legna, hsl(25, 90, 45), w, 0.5 * morbido(ts, 66, 70), false);
  M.fuoco(g, ROGO[0], ROGO[1], fuoco, s.t, s, w, morbido(ts, 71.5, 73));
  M.scintille(g, ROGO[0], ROGO[1] - fuoco * 0.5, ts, 74, 14, 140, 7, 0.012, 1, 0.12);
  M.uccelli(g, ROGO[0], ROGO[1] - fuoco * 0.6, ts, 77.5, 11, 34, 13, 0.022, w, 1 - morbido(ts, 96, 100) * 0.6);
  // il cuore sale e diventa la stella del mattino
  const sale = morbido(ts, 86.5, 95.5), cuore = morbido(ts, 85.5, 87.5);
  if (cuore > 0.01) {
    const x = lerp(ROGO[0], 0.22, sale), y = lerp(ROGO[1] - 0.06, -0.33, sale);
    g.globalCompositeOperation = 'lighter';
    luce(g, x, y, 0.06 * (1 - sale), 352, cuore * (1 - sale) * (0.9 + s.colpo * 0.5));
    M.stella(g, x, y, 0.008 + 0.01 * sale, s.t, s, w, cuore * (0.4 + 0.6 * sale), lerp(352, 195, sale));
  }
  // un quetzal vola incontro alla stella
  const ult = morbido(ts, 92, 94);
  if (ult > 0.01) { const d = ts - 92; M.quetzal(g, -1.2 + d * 0.16, -0.05 - d * 0.025, 0.07, 1, s.t, 0, Math.sin(s.t * 11), s, w, ult); }
  g.globalCompositeOperation = 'source-over';
}

scena({
  id: 'quetzal', nome: 'Il quetzal', tema: 'Mesoamerica',
  storia: [['La foresta delle nuvole', 13], ['Il quetzal', 14], ['Il volo', 14], ['Le piume dei re', 15], ['Il serpente piumato', 15], ['Il rogo sulla riva', 15], ['La stella del mattino', 14]],
  foto: 22,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w0 = Math.max(1, U * 0.0026);
    if (ts < 41.6) foresta(g, L, A, U, s, ts, w0);
    else if (ts < 56) piume(g, L, A, U, s, ts, w0);
    else riva(g, L, A, U, s, ts, w0);
    // passaggi: un lampo d'oro tra il volo e le piume, il buio tra le piume e la riva; all'inizio si esce dal buio
    M.velo(g, L, A, 'rgb(255,214,140)', Math.max(0, 1 - Math.abs(ts - 41.6) / 0.9));
    M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - 56) / 1.3), 1);
    M.velo(g, L, A, '#000', 1 - morbido(ts, 0, 2.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
