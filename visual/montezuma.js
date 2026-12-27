// Radio Neon · «Montezuma» (18/12/2026): Motecuhzoma Xocoyotzin, l'ultimo grande tlatoani di Tenochtitlan, al neon.
// Tenochtitlan sul lago al suo splendore (strade d'acqua, canoe, chinampas fiorite, il Templo Mayor); il tlatoani inciso a
// righe di luce, con il copricapo di piume di quetzal, nel palazzo con i giardini e l'aviario; i presagi (la cometa, il tempio
// di Huitzilopochtli che brucia da solo, l'uccello con lo specchio sulla testa in cui si vedono il cielo e poi gente che arriva);
// le navi dall'oriente nell'anno Ce Ácatl, «1 Canna» (il segno di Quetzalcóatl); l'incontro sulla strada rialzata
// (8 novembre 1519: doni, collane di fiori, la ruota d'oro del sole e quella d'argento della luna); la caduta raccontata per
// simboli (il sole che si oscura, la città che si spegne, le piume che cadono); ciò che resta: Città del Messico con le rovine
// del Templo Mayor, il copricapo di piume (oggi a Vienna, «attribuito» a lui) che sale e diventa il sole, l'aquila.
// Da dire con onestà: che gli Aztechi credessero Cortés il dio tornato è molto discusso; come morì Moctezuma non è certo.
// Attrezzi comuni in mesoamerica.js (window.MESO); il volto e il busto sono incisi con scultura.js e preparati una volta.
'use strict';
(() => {
const M = window.MESO;
const { morbido, curva } = M;
const w0 = U => Math.max(1, U * 0.0026);
const TZ = 40, F = 1.05;   // dove sta il Templo Mayor (profondità) e la «lente» della prospettiva

const quad = (p, a, b, c, d) => { if (!a || !b || !c || !d) return; p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); p.lineTo(c[0], c[1]); p.lineTo(d[0], d[1]); p.closePath(); };
const seg = (p, a, b) => { if (!a || !b) return; p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); };

// i fondi sfumati restano uguali finché la tela non cambia: si preparano una volta e si riusano
const FONDI = new Map();
function fondoRadiale(g, nome, L, A, cy, R, stops) {
  let f = FONDI.get(nome);
  if (!f || f.g !== g || f.L !== L || f.A !== A) {
    const gr = g.createRadialGradient(L / 2, cy, 0, L / 2, cy, R);
    for (const [o, c] of stops) gr.addColorStop(o, c);
    FONDI.set(nome, f = { g, L, A, gr });
  }
  return f.gr;
}

// ---------------- la città sul lago, in prospettiva ----------------
// le chinampas: orti galleggianti in file, separati da canali; in mezzo la strada rialzata che porta al tempio
const COLONNE = [];
for (let i = 0; i < 6; i++) { COLONNE.push([0.35 + i, 1.15 + i]); COLONNE.push([-1.15 - i, -0.35 - i]); }
const CHIN = (() => {
  const out = [];
  for (let j = 0; j < 27; j++) for (let ci = 0; ci < COLONNE.length; ci++) {
    const [X0, X1] = COLONNE[ci], Z0 = 1 + j * 1.4, n = j * 31 + ci * 7;
    out.push({ X0, X1, Xc: (X0 + X1) / 2, Z0, Z1: Z0 + 1.1, casa: hash(n) < 0.42, h: 0.14 + 0.12 * hash(n + 1), ht: 0.35 + 3.2 * Math.pow(hash(n + 2), 3), lw: 0.3 + 0.35 * hash(n + 3), o: hash(n + 4), i: out.length });
  }
  return out.sort((a, b) => b.Z0 - a.Z0);
})();
// il Templo Mayor visto di fronte: gradoni, doppia scalinata, i sacelli di Tlaloc (azzurro) e di Huitzilopochtli (rosso)
function templo(g, P, s, w, a, fuoco, incendio, rovina, tz) {
  const Q = (X, Y) => P(X, Y, tz), b0 = Q(0, 0); if (!b0) return;
  const k = Q(1, 0)[0] - b0[0];
  const pieno = new Path2D(), ter = new Path2D(), sca = new Path2D(), sac = new Path2D(), tl = new Path2D(), hu = new Path2D(), porte = new Path2D();
  const nT = rovina ? 3 : 4, hT = rovina ? 0.4 : 0.62;
  for (let i = 0; i < nT; i++) { const h0 = 2.6 - i * 0.45, h1 = h0 - 0.15, y0 = i * hT, y1 = y0 + hT; quad(pieno, Q(-h0, y0), Q(-h1, y1), Q(h1, y1), Q(h0, y0)); seg(ter, Q(-h1, y1), Q(h1, y1)); }
  const top = nT * hT;
  for (const sx of [-1, 1]) {
    seg(sca, Q(sx * 0.1, 0), Q(sx * 0.1, top)); seg(sca, Q(sx * 0.85, 0), Q(sx * 0.75, top));
    const ng = rovina ? 10 : 18;
    for (let i = 1; i < ng; i++) { const y = i / ng * top; seg(sca, Q(sx * 0.1, y), Q(sx * (0.85 - 0.1 * i / ng), y)); }
  }
  if (!rovina) {
    quad(sac, Q(-1.25, top), Q(-1.25, top + 0.85), Q(-0.2, top + 0.85), Q(-0.2, top)); quad(sac, Q(0.2, top), Q(0.2, top + 0.85), Q(1.25, top + 0.85), Q(1.25, top));
    quad(porte, Q(-0.9, top), Q(-0.9, top + 0.45), Q(-0.55, top + 0.45), Q(-0.55, top)); quad(porte, Q(0.55, top), Q(0.55, top + 0.45), Q(0.9, top + 0.45), Q(0.9, top));
    for (let i = 0; i < 4; i++) seg(tl, Q(-1.25, top + 0.55 + i * 0.08), Q(-0.2, top + 0.55 + i * 0.08));
    for (let i = 0; i < 5; i++) { const c = Q(0.33 + i * 0.2, top + 0.68); hu.moveTo(c[0] + 0.05 * k, c[1]); hu.arc(c[0], c[1], 0.05 * k, 0, TAU); }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = 'rgb(8,4,10)'; g.fill(pieno); g.fill(sac); g.fillStyle = '#000'; g.fill(porte); g.globalAlpha = 1;
  neon(g, pieno, hsl(42, 100, 58), w, a * (0.6 + s.bassi * 0.3), false);
  neon(g, ter, hsl(30, 100, 58), w * 0.7, a * 0.5, false);
  neon(g, sca, hsl(175, 100, 55), w * 0.5, a * 0.5, false);
  if (!rovina) {
    neon(g, sac, hsl(190, 100, 60), w * 0.8, a * 0.8, false);
    neon(g, tl, hsl(205, 100, 65), w * 0.6, a * 0.7, false);
    neon(g, hu, hsl(355, 100, 60), w * 0.6, a * 0.8, false);
    for (const sx of [-1, 1]) { const q = Q(sx * 1.45, top); if (fuoco > 0.01) M.fuoco(g, q[0], q[1], 0.32 * k * fuoco, s.t + sx, s, w * 0.8, fuoco * a); }
    if (incendio > 0.01) {   // il sacello di Huitzilopochtli che brucia da solo
      const q = Q(0.72, top + 0.1), h = 1.7 * k * incendio;
      g.globalCompositeOperation = 'lighter'; luce(g, q[0], q[1] - h * 0.4, h * 2.2, 18, 0.4 * incendio * a);
      M.fuoco(g, q[0], q[1], h, s.t, s, w * 1.1, incendio * a);
      M.fuoco(g, q[0] - 0.4 * k, q[1] + 0.05 * k, h * 0.6, s.t + 2, s, w * 0.9, incendio * a * 0.8);
      M.scintille(g, q[0], q[1] - h * 0.7, s.ts, 33.4, 8, 70, 41, 0.006, incendio * a, 0.08);
    }
  } else {   // le rovine scavate: il cuore della città antica in mezzo a quella nuova
    g.globalCompositeOperation = 'lighter'; luce(g, b0[0], b0[1] - 0.3 * k, 3.2 * k, 30, 0.25 * a * (1 + s.bassi * 0.4)); g.globalCompositeOperation = 'source-over';
  }
}
// o: { camX, camZ, hC altezza della camera, oy riga dell'orizzonte (0-1), cielo, stelle, luci(i), fuoco, incendio, zMin, moderno,
//      canoe, strada, zStrada, tz, rovina, cieloExtra(ow, w), riflessi }. Restituisce { P(X, Y, Z) → [x, y] nel mondo, ow, w }
function citta(g, L, A, U, s, o) {
  const { camX = 0, camZ = 0, hC = 0.6, oy = 0.42, cielo, stelle = 0, luci = () => 0.6, fuoco = 1, incendio = 0, zMin = 0, moderno = 0, canoe = 1, strada = 1, zStrada = -30, tz = TZ, rovina = 0, a = 1 } = o;
  const oriz = A * oy, ow = (oriz - A / 2) / U, w = w0(U) / U;
  const P = (X, Y, Z) => { const z = Z - camZ; if (z < 0.3) return null; return [(X - camX) / z * F, ow + (hC - Y) / z * F]; };
  M.cielo(g, L, A, cielo, oriz);
  M.stelle(g, L, A, oriz, stelle, s, 71, 140);
  M.vista(g, L, A, U, 0, 0);
  if (o.cieloExtra) { o.cieloExtra(ow, w); M.vista(g, L, A, U, 0, 0); }
  // i vulcani lontani: l'Iztaccíhuatl, la «donna addormentata», e il Popocatépetl che fuma
  { const v = new Path2D(), dx = -camX * 0.015;
    M.linea(v, [[-0.4 + dx, ow], [-0.12 + dx, ow - 0.045], [0.02 + dx, ow - 0.06], [0.1 + dx, ow - 0.072], [0.2 + dx, ow - 0.058], [0.3 + dx, ow - 0.042], [0.47 + dx, ow - 0.112], [0.53 + dx, ow - 0.114], [0.78 + dx, ow - 0.015], [0.9 + dx, ow]], true);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(8,6,18,.95)'; g.fill(v);
    neon(g, v, hsl(220, 60, 78), w, 0.3 * a, false);
    const fumo = new Path2D(); for (let i = 0; i < 3; i++) { const q = (s.t * 0.05 + i / 3) % 1; fumo.moveTo(0.5 + dx + q * 0.04, ow - 0.12 - q * 0.07); fumo.quadraticCurveTo(0.53 + dx + q * 0.1, ow - 0.15 - q * 0.09, 0.55 + dx + q * 0.16, ow - 0.13 - q * 0.13); }
    neon(g, fumo, hsl(260, 40, 70), w, 0.18 * a, false); }
  if (moderno > 0.5) {   // la città di oggi sta sul lago prosciugato: terra scura
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    const gt = g.createLinearGradient(0, oriz, 0, A); gt.addColorStop(0, hsl(cielo[6], 40, cielo[8] * 0.25)); gt.addColorStop(1, hsl(260, 50, 2));
    g.fillStyle = gt; g.fillRect(0, oriz, L, A - oriz);
  } else M.acqua(g, L, A, oriz, s, s.t, { h: 222, luce: cielo[8], riflessi: o.riflessi || [], a: 0.9 });
  M.vista(g, L, A, U, 0, 0);
  templo(g, P, s, w, a, fuoco, incendio, rovina, tz);
  // le chinampas: orli verdi, case bianche (o torri, nella città di oggi), orti fioriti, lampade
  const bande = [0, 1, 2].map(() => ({ orli: new Path2D(), case: new Path2D(), fiori: new Path2D() })), lampade = [];
  for (const c of CHIN) {
    if (c.Z0 < zMin) continue;
    if (Math.abs(c.Xc) < 3.3 && c.Z0 > tz - 4.2 && c.Z0 < tz + 3) continue;   // la piazza davanti al tempio
    const Z0 = Math.max(c.Z0, camZ + 0.35); if (c.Z1 <= Z0) continue;
    const z = Z0 - camZ, b = z < 5 ? 0 : z < 13 ? 1 : 2, B = bande[b];
    quad(B.orli, P(c.X0, 0, Z0), P(c.X1, 0, Z0), P(c.X1, 0, c.Z1), P(c.X0, 0, c.Z1));
    if (c.casa && Z0 === c.Z0) {
      const hh = lerp(c.h, c.ht, moderno), x0 = c.X0 + 0.12, x1 = x0 + c.lw, zf = c.Z0 + 0.2, zb = zf + 0.55;
      const a1 = P(x0, 0, zf), a2 = P(x0, hh, zf), a3 = P(x1, hh, zf), a4 = P(x1, 0, zf), t1 = P(x0, hh, zb), t2 = P(x1, hh, zb);
      if (a1 && a2 && a3 && a4) { B.case.moveTo(a1[0], a1[1]); B.case.lineTo(a2[0], a2[1]); B.case.lineTo(a3[0], a3[1]); B.case.lineTo(a4[0], a4[1]); seg(B.case, a2, t1); seg(B.case, t1, t2); seg(B.case, t2, a3); }
      if (b < 2) {
        const lu = luci(c.i); if (lu > 0.02) {
          if (moderno > 0.5) { for (let q = 0; q < 3; q++) { const p = P(lerp(x0, x1, 0.3 + 0.4 * hash(c.i + q)), hh * (0.2 + 0.25 * q), zf); if (p) lampade.push([p[0], p[1], 0.03 * F / z, 40 + 160 * (q % 2) * c.o, lu]); } }
          else { const p = P((x0 + x1) / 2, hh * 0.4, zf); if (p) lampade.push([p[0], p[1], 0.045 * F / z, 30 + c.o * 20, lu]); }
        }
      }
    } else if (b < 2 && moderno < 0.5) {
      for (let q = 0; q < 4; q++) {
        const X = lerp(c.X0, c.X1, (q + 0.5) / 4), Z = c.Z0 + 0.55, p0 = P(X, 0, Z), p1 = P(X, 0.1 + 0.04 * Math.sin(s.t * 1.5 + q + c.i), Z);
        seg(B.fiori, p0, p1);
        if (b === 0 && q % 2 === 0 && p1) lampade.push([p1[0], p1[1], 0.03 * F / z, q ? 330 : 45, 0.7 + 0.3 * s.alti]);
      }
    }
  }
  const strade = moderno > 0.5;
  bande.forEach((B, i) => {
    const f = [1, 0.75, 0.45][i] * a, lw = w * [1, 0.8, 0.6][i];
    neon(g, B.orli, strade ? hsl(32, 100, 55) : hsl(150, 100, 45), lw, f * (0.45 + s.medi * 0.3), false);
    neon(g, B.case, strade ? hsl(195, 100, 62) : hsl(185, 70, 75), lw, f * 0.6, false);
    neon(g, B.fiori, hsl(330, 100, 62), lw, f * 0.6, false);
  });
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, h, f] of lampade) luce(g, x, y, r, h, f * a * (0.7 + 0.3 * Math.sin(s.t * 2 + x * 40)));
  // la strada rialzata con le torce
  if (strada > 0.01) {
    const z0 = Math.max(camZ + 0.35, zStrada), z1 = tz - 2.9;
    if (z1 > z0) {
      const p = new Path2D(); seg(p, P(-0.28, 0, z0), P(-0.28, 0, z1)); seg(p, P(0.28, 0, z0), P(0.28, 0, z1));
      neon(g, p, hsl(40, 100, 58), w, 0.6 * strada * a, false);
      g.globalCompositeOperation = 'lighter';
      for (let Z = Math.ceil(z0 / 1.6) * 1.6; Z < Math.min(z1, camZ + 26); Z += 1.6) {
        const z = Z - camZ; for (const sx of [-1, 1]) { const q = P(sx * 0.3, 0.12, Z); if (q) luce(g, q[0], q[1], 0.06 * F / z, 32, strada * a * (0.6 + 0.3 * Math.sin(s.t * 5 + Z))); }
      }
    }
  }
  // le canoe con le lanterne (nella città di oggi: le luci delle auto)
  if (canoe > 0.01) {
    g.globalCompositeOperation = 'lighter';
    const pc = new Path2D();
    for (let i = 0; i < 12; i++) {
      const X = (i % 2 ? 1 : -1) * (1.25 + (i >> 1) % 5), v = (0.25 + 0.3 * hash(i)) * (i % 3 ? 1 : -1);
      const Z = 1 + (((hash(i + 7) * 36 + s.t * v) % 36) + 36) % 36, z = Z - camZ;
      if (z < 0.6 || Z < zMin) continue;
      if (!strade) { seg(pc, P(X, 0.01, Z), P(X, 0.01, Z + 0.45)); seg(pc, P(X, 0, Z + 0.2), P(X + 0.04, 0.22, Z + 0.25)); }
      const q = P(X, strade ? 0.03 : 0.16, Z); if (q) luce(g, q[0], q[1], 0.05 * F / z, strade ? (v > 0 ? 0 : 200) : 35, canoe * a * (0.7 + 0.3 * s.alti));
    }
    neon(g, pc, hsl(35, 100, 60), w * 0.8, canoe * a * 0.6, false);
  }
  g.globalCompositeOperation = 'source-over';
  return { P, ow, w };
}

// ---------------- il copricapo di piume ----------------
// centro alla base del ventaglio; R il raggio. apri: 1 = mezzo cerchio (com'è), 1.73 = cerchio intero (quando diventa il sole);
// nucleo: quanto si vedono le fasce interne (azzurro, rosa, oro)
const QV2 = [146, 152, 160, 170, 182].map((h, i) => hsl(h, 100, 32 + i * 8));
function penacho(g, s, t, R, lw, a, apri = 1, nucleo = 1) {
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  const m = M.secchi(), N = 46, spazio = (Math.PI + 0.5) * apri;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1), an = -Math.PI / 2 + (u - 0.5) * spazio + 0.035 * Math.sin(t * 1.4 + i * 0.5) + (s.v[i % 48] - 0.25) * 0.06;
    const r0 = R * 0.28, len = R * (0.64 + 0.12 * hash(i * 3.3)) * (1 + 0.05 * s.bassi);
    M.penna(m, Math.cos(an) * r0, Math.sin(an) * r0, an, len, 0.16 * Math.sin(i * 1.7), R * 0.045, i % 2 ? M.QC : QV2, 10, 3, 0.5);
  }
  M.versa(g, m, lw * 0.9, a * (0.75 + s.bassi * 0.3));
  // le punte d'oro all'estremità delle penne più lunghe
  luce(g, 0, -R * 0.55, R * 0.9, 150, a * (0.12 + s.bassi * 0.15));
  if (nucleo > 0.01) {
    const a0 = -Math.PI / 2 - spazio / 2, a1 = -Math.PI / 2 + spazio / 2, b = a * nucleo;
    const fondo = new Path2D(); fondo.moveTo(0, 0); fondo.arc(0, 0, R * 0.31, a0, a1); fondo.closePath();
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, b * 0.92); g.fillStyle = '#020808'; g.fill(fondo); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    const mb = M.secchi(), BL = [hsl(208, 100, 45), hsl(198, 100, 62)], RS = [hsl(335, 100, 52), hsl(348, 100, 70)];
    for (let i = 0; i < 34; i++) { const an = a0 + (i + 0.5) / 34 * (a1 - a0); M.penna(mb, Math.cos(an) * R * 0.17, Math.sin(an) * R * 0.17, an, R * 0.14, 0, R * 0.022, BL, 5, 3, 0.6); }
    for (let i = 0; i < 26; i++) { const an = a0 + (i + 0.5) / 26 * (a1 - a0); M.penna(mb, Math.cos(an) * R * 0.08, Math.sin(an) * R * 0.08, an, R * 0.09, 0, R * 0.018, RS, 4, 3, 0.6); }
    M.versa(g, mb, lw * 0.9, b * (0.85 + s.medi * 0.3));
    // le placchette d'oro e i due orli d'oro
    const oro = new Path2D();
    for (let i = 0; i < 22; i++) { const an = a0 + (i + 0.5) / 22 * (a1 - a0), x = Math.cos(an) * R * 0.3, y = Math.sin(an) * R * 0.3, r = R * 0.014; oro.moveTo(x + r, y); oro.arc(x, y, r, 0, TAU); }
    oro.moveTo(Math.cos(a0) * R * 0.33, Math.sin(a0) * R * 0.33); oro.arc(0, 0, R * 0.33, a0, a1);
    oro.moveTo(Math.cos(a0) * R * 0.16, Math.sin(a0) * R * 0.16); oro.arc(0, 0, R * 0.16, a0, a1);
    neon(g, oro, hsl(45, 100, 62), lw * 0.9, b * (0.8 + s.colpo * 0.4), false);
  }
  g.globalCompositeOperation = 'source-over';
}
// una piuma sola che cade: tinte che si spengono con «sat» (0-100) e «lu» (0-1)
function piuma(m, x, y, an, len, sat, lu) {
  const t = [148, 158, 170, 184].map((h, k) => hsl(h, sat, (32 + k * 9) * lu));
  M.penna(m, x, y, an, len, 0.3, len * 0.14, t, 9, 3, 0.5);
}

// ---------------- il tlatoani: busto e volto incisi, preparati una volta ----------------
// unità B: mezza larghezza del volto = 1, origine tra gli occhi (come scuVoltoAlto); il busto va da y = 1.1 a 6.2
const BLUCE = [-0.55, -0.7, 0.45], BTAGLIO = [0.95, -0.2, 0.12], BSTOFFA = [-0.5, -0.45, 0.75];
const spec = pts => pts.concat(pts.slice().reverse().map(([x, y]) => [-x, y]));
const CORPO = spec([[0.6, 1.15], [0.64, 1.75], [1.05, 2.08], [1.95, 2.26], [2.55, 2.55], [2.88, 3.15], [2.98, 4.2], [3.04, 6.15]]);
const CORPO_V = [[0.9, 3.4, 0.7, 0.45, 0.15], [-0.9, 3.4, 0.7, 0.45, 0.15], [0.9, 2.42, 0.6, 0.08, 0.06, 0.15], [-0.9, 2.42, 0.6, 0.08, 0.06, -0.15], [0.3, 1.8, 0.12, 0.4, 0.06, 0.3], [-0.3, 1.8, 0.12, 0.4, 0.06, -0.3], [0, 2.32, 0.15, 0.1, -0.08]];
const MANTO = [[-0.1, 3.0], [-0.5, 2.2], [-1.05, 2.1], [-1.95, 2.28], [-2.58, 2.56], [-2.92, 3.15], [-3.02, 4.2], [-3.08, 6.18], [-0.42, 6.18], [-0.25, 3.9]];
const MANTO_V = [[-1.0, 4.6, 0.13, 1.3, 0.13, 0.08], [-1.75, 4.5, 0.14, 1.4, 0.12, 0.03], [-2.45, 4.3, 0.12, 1.3, 0.1, -0.04], [-2.2, 2.75, 0.7, 0.35, 0.18], [-0.3, 3.1, 0.3, 0.25, 0.18], [-0.6, 5.2, 0.1, 0.9, 0.09, 0.12]];
let bustoFatto = null, voltoFatto = null;
function bustoTela() {
  if (bustoFatto) return bustoFatto;
  const px = 110, c = document.createElement('canvas'), ox = 3.25 * px, oy = -1.0 * px; c.width = Math.ceil(6.5 * px); c.height = Math.ceil(5.3 * px);
  const g = c.getContext('2d'); g.translate(ox, oy); g.scale(px, px);
  const pezzo = (pts, R, vol, righe, h, ht, stoffa, forza) => {
    const poly = scuCurva(pts, 5), ril = scuRilievo(poly, R, vol, 120), p = scuCammino(poly);
    g.fillStyle = stoffa ? 'rgb(2,10,12)' : 'rgb(10,6,4)'; g.fill(p);
    scuIncidi(g, { x0: ril.x0, x1: ril.x1, y0: ril.y0, y1: ril.y1, righe, colonne: 200, alza: stoffa ? 0.9 : 0.42, dentro: (x, y) => scuDentro(poly, x, y), alto: ril.alto, h, ht, w: 0.028, sat: 80,
      luceDi: (x, y) => [Math.pow(scuLuce(ril, x, y, stoffa ? BSTOFFA : BLUCE), stoffa ? 1.9 : 1.6) * forza, 0.95 * Math.pow(scuLuce(ril, x, y, BTAGLIO), 2.8) * forza] });
    scuOrlo(g, poly, [[BLUCE[0], BLUCE[1], h, 0.55 * forza], [1, -0.15, ht, 0.8 * forza]], 0.035);
  };
  pezzo(CORPO, 0.6, CORPO_V, 78, 30, 185, false, 1);
  pezzo(MANTO, 0.5, MANTO_V, 86, 182, 42, true, 0.95);
  pezzo(MANTO.map(([x, y]) => [-x, y]), 0.5, MANTO_V.map(([x, y, a, b, q, r = 0]) => [-x, y, a, b, q, -r]), 86, 182, 42, true, 0.95);
  // l'orlo del manto turchese: una greca di rombi d'oro lungo i bordi davanti
  const gr = new Path2D();
  for (const sg of [-1, 1]) for (let i = 0; i < 18; i++) {
    const u = i / 17, x = sg * (u < 0.3 ? lerp(0.1, 0.25, u / 0.3) : lerp(0.25, 0.42, (u - 0.3) / 0.7)) * 1.0 + sg * 0.12, y = u < 0.3 ? lerp(3.0, 3.9, u / 0.3) : lerp(3.9, 6.1, (u - 0.3) / 0.7), r = 0.07;
    gr.moveTo(x, y - r); gr.lineTo(x + r, y); gr.lineTo(x, y + r); gr.lineTo(x - r, y); gr.closePath();
  }
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = hsl(44, 100, 62, 0.85); g.lineWidth = 0.025; g.stroke(gr); g.globalCompositeOperation = 'source-over';
  return bustoFatto = { c, ox, oy, px };
}
function voltoTela() {
  return voltoFatto || (voltoFatto = scuVolto(150, { righe: 80, h: 30, ht: 185, luce: [-0.5, -0.62, 0.42], taglio: [0.95, -0.15, 0.12], eta: 0.45, chiuso: [0.32, 0.32], spessore: 1.05, fondo: 'rgb(10,6,4)' }));
}
// il tlatoani in (x, y) (tra gli occhi), B = mezza larghezza del volto nel mondo
function tlatoani(g, s, t, x, y, B, w, a) {
  if (a <= 0.01) return;
  const BT = bustoTela(), V = voltoTela();
  g.save(); g.transform(B, 0, 0, B, x, y);
  const lw = w / B;
  g.globalCompositeOperation = 'lighter';
  luce(g, 0, -1.6, 7 * (1 + 0.08 * s.bassi), 160, 0.2 * a); luce(g, 0, 1.5, 4.5, 35, 0.1 * a);
  g.save(); g.translate(0, -1.05); penacho(g, s, t, 4.4, lw, a); g.restore();
  // il busto inciso: una volta normale, una sommata che si accende con i bassi
  const q = 1 / BT.px, st = (op, al) => { g.globalCompositeOperation = op; g.globalAlpha = Math.min(1, al); scuStampa(g, BT.c, -BT.ox * q, -BT.oy * q, BT.c.width * q, BT.c.height * q); };
  st('source-over', a); st('lighter', a * (0.05 + s.bassi * 0.3)); g.globalAlpha = 1;
  // i capelli lunghi fino alle spalle, dietro al volto
  // i capelli: due bande scure dietro al volto, fino alle spalle, fatte di ciocche sottili
  const ca = new Path2D(), cm = new Path2D(), bordo = (sg, v, k) => { const y = lerp(-1.0, 1.95, v), x0 = 0.72, x1 = 1.18 + 0.22 * v; return [sg * lerp(x0, x1, k) + sg * 0.03 * Math.sin(t * 0.8 + v * 5 + k * 3) * v, y + 0.12 * k * v]; };
  for (const sg of [-1, 1]) {
    for (let i = 0; i <= 12; i++) { const q = bordo(sg, i / 12, 0); i ? cm.lineTo(q[0], q[1]) : cm.moveTo(q[0], q[1]); }
    for (let i = 12; i >= 0; i--) { const q = bordo(sg, i / 12, 1); cm.lineTo(q[0], q[1]); }
    cm.closePath();
    for (let j = 0; j < 9; j++) { const k = (j + 0.5) / 9; for (let i = 0; i <= 12; i++) { const q = bordo(sg, i / 12, k + 0.03 * Math.sin(i + j)); i ? ca.lineTo(q[0], q[1]) : ca.moveTo(q[0], q[1]); } }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.92; g.fillStyle = 'rgb(2,3,9)'; g.fill(cm); g.globalAlpha = 1;
  neon(g, ca, hsl(228, 70, 50), lw * 0.45, a * (0.35 + s.alti * 0.2), false);
  // il volto inciso
  const qv = 1 / V.px; g.globalAlpha = a; scuStampa(g, V.tela, -V.ox * qv, -V.oy * qv, V.tela.width * qv, V.tela.height * qv);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a * (0.04 + s.bassi * 0.25)); scuStampa(g, V.tela, -V.ox * qv, -V.oy * qv, V.tela.width * qv, V.tela.height * qv); g.globalAlpha = 1;
  // il diadema di turchese con la punta sulla fronte
  const di = new Path2D(); di.moveTo(-1.02, -0.74); di.quadraticCurveTo(0, -1.02, 1.02, -0.74); di.lineTo(0.98, -0.97); di.quadraticCurveTo(0.35, -1.12, 0.22, -1.12); di.lineTo(0, -1.55); di.lineTo(-0.22, -1.12); di.quadraticCurveTo(-0.35, -1.12, -0.98, -0.97); di.closePath();
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a * 0.95; g.fillStyle = '#01080a'; g.fill(di); g.globalAlpha = 1;
  const mo = new Path2D();   // il mosaico di turchese: tessere a trattini
  for (let i = 0; i < 26; i++) { const u = i / 25 * 2 - 1, yy = -0.86 - 0.14 * (1 - u * u); mo.moveTo(u * 0.95, yy - 0.05); mo.lineTo(u * 0.95 + 0.04, yy + 0.05); }
  for (let i = 0; i < 6; i++) { mo.moveTo(-0.15 + i * 0.06, -1.15 - i % 2 * 0.1); mo.lineTo(-0.13 + i * 0.06, -1.3 + i % 2 * 0.05); }
  neon(g, di, hsl(178, 100, 58), lw * 0.9, a * (0.75 + s.medi * 0.3), false);
  neon(g, mo, hsl(170, 100, 62), lw * 0.6, a * 0.6, false);
  // gli orecchini di giada, il nasale di turchese, il labret d'oro, la collana di giada con il pendente d'oro, il nodo del manto
  const gi = new Path2D(), or = new Path2D();
  for (const sg of [-1, 1]) { gi.moveTo(sg * 1.03 + 0.19, 0.2); gi.arc(sg * 1.03, 0.2, 0.19, 0, TAU); or.moveTo(sg * 1.03 + 0.08, 0.2); or.arc(sg * 1.03, 0.2, 0.08, 0, TAU); }
  or.moveTo(-0.1, 0.84); or.quadraticCurveTo(0, 0.9, 0.1, 0.84); or.moveTo(0.035, 1.2); or.arc(0, 1.2, 0.035, 0, TAU);
  for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, xx = u * 0.95, yy = 2.22 + 0.5 * (1 - u * u), r = 0.07; gi.moveTo(xx + r, yy); gi.arc(xx, yy, r, 0, TAU); }
  or.moveTo(0.14, 2.86); or.arc(0, 2.86, 0.14, 0, TAU); or.moveTo(0.06, 2.86); or.arc(0, 2.86, 0.06, 0, TAU);
  or.moveTo(-0.12, 3.08); or.bezierCurveTo(-0.45, 2.98, -0.4, 3.32, -0.08, 3.16); or.moveTo(0.12, 3.08); or.bezierCurveTo(0.45, 2.98, 0.4, 3.32, 0.08, 3.16);
  or.moveTo(-0.06, 3.18); or.quadraticCurveTo(-0.12, 3.5, -0.2, 3.75); or.moveTo(0.06, 3.18); or.quadraticCurveTo(0.12, 3.5, 0.2, 3.75);
  neon(g, gi, hsl(150, 100, 52), lw * 0.8, a * (0.75 + s.medi * 0.3), false);
  neon(g, or, hsl(45, 100, 62), lw * 0.8, a * (0.8 + s.colpo * 0.4), false);
  g.globalCompositeOperation = 'lighter'; luce(g, 0, 2.86, 0.35 * (1 + s.colpo * 0.6), 45, a * 0.7);
  g.restore(); g.globalCompositeOperation = 'source-over';
}

// ---------------- I · Tenochtitlan (0-14) ----------------
function atto1(g, L, A, U, s, ts) {
  const u = clamp(ts / 14, 0, 1), e = u * 0.55 + liscio(u) * 0.45;
  citta(g, L, A, U, s, { camX: 0.4 * Math.sin(ts * 0.21), camZ: lerp(-3, 22, e), hC: lerp(1.25, 0.55, liscio(u)), oy: 0.44,
    cielo: curva([[0, 240, 60, 8, 285, 55, 20, 25, 95, 50], [14, 244, 60, 5, 272, 55, 13, 12, 90, 36]], ts), stelle: 0.35 + 0.35 * u,
    luci: i => 0.25 + 0.75 * morbido(ts, 1 + hash(i * 1.7) * 9, 2 + hash(i * 1.7) * 9), fuoco: 0.6 + 0.4 * morbido(ts, 6, 10) });
}

// ---------------- II · il tlatoani, il palazzo, i giardini (14-29) ----------------
const CAM2 = [[14, 0.06, -0.43, 2.6], [17.5, 0.03, -0.36, 2.15], [22.5, 0, -0.06, 0.88], [29, 0.05, -0.04, 0.97]];
function atto2(g, L, A, U, s, ts) {
  const [cx, cy, z] = curva(CAM2, ts), k = U * z, w = w0(U) / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.fillStyle = fondoRadiale(g, 'palazzo', L, A, A * 0.35, Math.max(L, A) * 0.75, [[0, hsl(275, 60, 11)], [0.55, hsl(248, 60, 5)], [1, hsl(232, 60, 2)]]); g.fillRect(0, 0, L, A);
  M.stelle(g, L, A, A * 0.35, 0.5, s, 73, 60);
  // il porticato del palazzo, lontano
  { const kp = U * Math.pow(z, 0.35); M.vista(g, L, A, kp, cx * 0.35, cy * 0.35);
    const p = new Path2D(), ar = new Path2D(), wp = w0(U) / kp;
    for (let i = -9; i <= 9; i++) { const x = i * 0.2; p.rect(x - 0.012, -0.12, 0.024, 0.34); if (i < 9) { ar.moveTo(x + 0.012, -0.12); ar.quadraticCurveTo(x + 0.1, -0.2, x + 0.188, -0.12); } }
    ar.moveTo(-1.9, -0.2); ar.lineTo(1.9, -0.2); ar.moveTo(-1.9, -0.24); ar.lineTo(1.9, -0.24); ar.moveTo(-1.9, 0.22); ar.lineTo(1.9, 0.22);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,3,12,.9)'; g.fill(p);
    neon(g, p, hsl(265, 80, 55), wp, 0.35, false); neon(g, ar, hsl(180, 90, 50), wp * 0.8, 0.3 + s.medi * 0.2, false); }
  // i giardini: cespugli di fiori di luce e l'aviario (uccelli preziosi che si alzano)
  { const kg = U * Math.pow(z, 0.7); M.vista(g, L, A, kg, cx * 0.7, cy * 0.7);
    const wg = w0(U) / kg, fo = new Path2D();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const sg = i % 2 ? 1 : -1, x = sg * (0.42 + 0.9 * hash(i * 3)), y = 0.2 + 0.25 * hash(i * 5), r = 0.06 + 0.05 * hash(i);
      for (let j = 0; j < 5; j++) { const an = -Math.PI / 2 + (j - 2) * 0.45 + 0.05 * Math.sin(s.t + i), l = r * (0.8 + 0.4 * hash(i + j)); fo.moveTo(x, y + r * 0.6); fo.quadraticCurveTo(x + Math.cos(an) * l * 0.5, y + r * 0.6 + Math.sin(an) * l * 0.3, x + Math.cos(an) * l, y + Math.sin(an) * l * 0.8); }
      luce(g, x, y - r * 0.4, r * 0.35 * (1 + s.alti * 0.6), [330, 45, 15, 290][i % 4], 0.55 + 0.3 * Math.sin(s.t * 1.7 + i));
    }
    neon(g, fo, hsl(140, 100, 45), wg * 0.8, 0.45 + s.medi * 0.3, false);
    M.uccelli(g, 0, 0.3, ts, 21, 7, 24, 5, 0.03, wg, 0.8); }
  M.vista(g, L, A, k, cx, cy);
  tlatoani(g, s, s.t, 0, -0.1, 0.09, w, 1);
}

// ---------------- III · i presagi (29-43) ----------------
function cometa(g, s, ts, w) {
  const u = (ts - 29) / 14, x = lerp(0.85, -0.3, u), y = lerp(-0.42, -0.3, u), a = morbido(ts, 29.3, 31.5);
  if (a <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, 0.16 * (1 + s.bassi * 0.3), 195, 0.35 * a); luce(g, x, y, 0.035, 50, a);
  const coda = new Path2D(), fuoco = new Path2D();
  for (let i = 0; i < 9; i++) {
    const sp = (i - 4) * 0.035, l = 0.75 - Math.abs(i - 4) * 0.08, an = -0.22 + sp;
    const p = i % 2 ? fuoco : coda;
    p.moveTo(x, y); p.quadraticCurveTo(x + Math.cos(an) * l * 0.5, y + Math.sin(an) * l * 0.5 + 0.02 * Math.sin(s.t + i), x + Math.cos(an + sp) * l, y + Math.sin(an + sp) * l + 0.06 * (i / 8));
  }
  neon(g, coda, hsl(192, 100, 65), w * 0.9, a * (0.55 + s.alti * 0.4), false);
  neon(g, fuoco, hsl(32, 100, 60), w * 0.9, a * (0.5 + s.medi * 0.4), false);
  // le gocce di fuoco che cadono dalla coda
  for (let i = 0; i < 34; i++) {
    const v = hash(i * 3.1), q = (s.t * 0.25 + hash(i * 7)) % 1, px = x + Math.cos(-0.22) * v * 0.6, py = y + Math.sin(-0.22) * v * 0.6 + q * 0.12;
    luce(g, px, py, 0.008 * (1 - q * 0.5), 28 + 20 * hash(i), a * (1 - q) * 0.8);
  }
  g.globalCompositeOperation = 'source-over';
}
// la gru grigia con lo specchio sulla testa (dal Codice Fiorentino). Testa in (x, y), sc la grandezza; restituisce il centro dello specchio
function gru(g, x, y, sc, s, t, w, a) {
  g.save(); g.transform(sc, 0, 0, sc, x, y);
  const lw = w / sc, C = u => [-0.12 * u + 0.07 * Math.sin(u * 4.2), 0.06 + 1.25 * u], larg = u => 0.045 + 0.07 * u * u;
  const sag = new Path2D(), o1 = new Path2D(), o2 = new Path2D();
  for (let i = 0; i <= 24; i++) { const u = i / 24, [cx, cy] = C(u); i ? (sag.lineTo(cx + larg(u), cy), o1.lineTo(cx + larg(u), cy)) : (sag.moveTo(cx + larg(u), cy), o1.moveTo(cx + larg(u), cy)); }
  for (let i = 24; i >= 0; i--) { const u = i / 24, [cx, cy] = C(u); sag.lineTo(cx - larg(u), cy); i === 24 ? o2.moveTo(cx - larg(u), cy) : o2.lineTo(cx - larg(u), cy); }
  sag.closePath(); sag.moveTo(0.11, 0); sag.ellipse(0, -0.005, 0.11, 0.085, -0.1, 0, TAU);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#04060c'; g.fill(sag); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  const m = M.secchi(), T1 = [hsl(212, 25, 36), hsl(206, 35, 54), hsl(200, 45, 72)];
  for (let i = 0; i < 50; i++) { const u = 0.04 + i / 50 * 0.96, [cx, cy] = C(u), v = (hash(i * 5) - 0.5) * 1.6; M.penna(m, cx + v * larg(u) * 0.8, cy - 0.02, Math.PI / 2 + 0.5 + 0.2 * v + 0.05 * Math.sin(t * 1.5 + i), 0.07 + 0.06 * u, 0.2, 0.018, T1, 5, 3, 0.6); }
  for (let i = 0; i < 28; i++) { const an = Math.PI * 0.55 + i / 28 * Math.PI * 1.2, r = 0.08; M.penna(m, Math.cos(an) * r * 0.4, Math.sin(an) * r * 0.4, an + 0.3, 0.055, 0.3, 0.012, T1, 4, 3, 0.6); }
  M.versa(g, m, lw * 0.8, a * (0.8 + s.medi * 0.3));
  neon(g, o1, hsl(205, 60, 72), lw, a * 0.55, false); neon(g, o2, hsl(222, 60, 55), lw * 0.8, a * 0.35, false);
  const be = new Path2D(); be.moveTo(0.07, -0.035); be.quadraticCurveTo(0.3, -0.025, 0.62, 0.05); be.quadraticCurveTo(0.3, 0.025, 0.08, 0.035); be.closePath();
  const bl = new Path2D(); bl.moveTo(0.09, 0.004); bl.quadraticCurveTo(0.3, 0.012, 0.5, 0.038);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#080604'; g.fill(be); g.globalAlpha = 1;
  neon(g, be, hsl(44, 60, 70), lw, a * 0.8, false); neon(g, bl, hsl(44, 60, 60), lw * 0.6, a * 0.5, false);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#000'; g.beginPath(); g.arc(0.035, -0.02, 0.013, 0, TAU); g.fill(); g.globalAlpha = 1;
  const oc = new Path2D(); oc.arc(0.035, -0.02, 0.016, 0, TAU); neon(g, oc, hsl(30, 100, 58), lw * 0.6, a * 0.8, false);
  g.restore(); g.globalCompositeOperation = 'source-over';
}
// lo specchio d'ossidiana: dentro le stelle e la cometa, poi l'orizzonte del mare e le navi che arrivano
function specchio(g, x, y, r, s, ts, w, a) {
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = '#020208'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y, r * 1.8, 205, a * (0.15 + s.bassi * 0.15));
  for (let i = 0; i < 44; i++) { const rr = Math.sqrt(hash(i * 3 + 1)) * 0.9 * r, an = hash(i * 7) * TAU + ts * 0.03; luce(g, x + Math.cos(an) * rr, y + Math.sin(an) * rr, r * 0.03 * (0.6 + hash(i)), 200 + hash(i) * 60, a * (0.35 + 0.35 * Math.sin(s.t * 2 + i) + s.alti * 0.3)); }
  const cm = new Path2D(); cm.moveTo(x + r * 0.35, y - r * 0.4); cm.lineTo(x - r * 0.15, y - r * 0.3); cm.moveTo(x + r * 0.35, y - r * 0.4); cm.lineTo(x - r * 0.1, y - r * 0.42);
  neon(g, cm, hsl(192, 100, 65), w * 0.8, a * 0.6, false); luce(g, x + r * 0.35, y - r * 0.4, r * 0.06, 50, a);
  const v = morbido(ts, 40.3, 41.6) * a;
  if (v > 0.01) {
    const hy = y + r * 0.22, hw = Math.sqrt(r * r - (r * 0.22) ** 2), mare = new Path2D(), nv = new Path2D(), vl = new Path2D();
    mare.moveTo(x - hw * 0.98, hy); mare.lineTo(x + hw * 0.98, hy);
    for (let j = 1; j < 7; j++) { const yy = hy + j * r * 0.1, half = Math.sqrt(Math.max(0, r * r - (yy - y) ** 2)) * 0.85; for (let q = 0; q < 2; q++) { const c = x + (hash(j * 5 + q) - 0.5) * half, l = half * 0.3 * (0.5 + s.v[(j * 6 + q) % 48]); mare.moveTo(c - l, yy); mare.lineTo(c + l, yy); } }
    neon(g, mare, hsl(190, 100, 60), w * 0.8, v * 0.7, false);
    for (let i = 0; i < 3; i++) {
      const n = morbido(ts, 41 + i * 0.35, 41.8 + i * 0.35) * v; if (n <= 0.01) continue;
      const nx = x + (-0.45 + i * 0.4) * r, k = r * (0.09 + 0.03 * i) * n;
      nv.moveTo(nx - k, hy - k * 0.1); nv.quadraticCurveTo(nx, hy + k * 0.25, nx + k, hy - k * 0.15); nv.moveTo(nx, hy); nv.lineTo(nx, hy - k * 1.3);
      vl.moveTo(nx - k * 0.5, hy - k * 1.1); vl.lineTo(nx + k * 0.5, hy - k * 1.1); vl.lineTo(nx + k * 0.45, hy - k * 0.35); vl.lineTo(nx - k * 0.45, hy - k * 0.35); vl.closePath();
      luce(g, nx - k * 0.8, hy - k * 0.3, k * 0.5, 40, n);
    }
    neon(g, nv, hsl(40, 100, 60), w * 0.8, v, false); neon(g, vl, hsl(45, 60, 85), w * 0.7, v * 0.8, false);
  }
  const orlo = new Path2D(); orlo.arc(x, y, r, 0, TAU);
  const ri = new Path2D(); ri.arc(x, y, r * 0.86, Math.PI * 1.1, Math.PI * 1.45);
  neon(g, orlo, hsl(210, 40, 82), w * 1.3, a * (0.8 + s.colpo * 0.3), true);
  neon(g, ri, '#ffffff', w * 0.6, a * 0.3, false);
  g.globalCompositeOperation = 'source-over';
}
function atto3(g, L, A, U, s, ts) {
  const inc = morbido(ts, 33.3, 35.5) * (1 - 0.7 * morbido(ts, 39, 42)), camX = lerp(-1.4, 0.3, morbido(ts, 29, 38)), camZ = 10 + 3 * morbido(ts, 29, 39);
  citta(g, L, A, U, s, { camX, camZ, hC: 0.75, oy: 0.56, cielo: [236, 60, 3, 250, 55, 7, lerp(262, 18, inc), 55, 11 + 10 * inc], stelle: 1,
    luci: () => 0.3, fuoco: 0.35, incendio: inc, canoe: 0.4, riflessi: [[L / 2 + (0.72 - camX) / (TZ - camZ) * F * U, 25, 0.8 * inc]], cieloExtra: (ow, w) => cometa(g, s, ts, w) });
  const sale = morbido(ts, 36.8, 39), bz = morbido(ts, 39.6, 42.9);
  if (sale > 0.01) {
    M.velo(g, L, A, '#000', 0.3 * sale + 0.68 * bz);
    const sc = 0.85, bx = 0.42, by = 0.04 + 0.75 * (1 - sale) + 0.006 * Math.sin(s.t * 1.2);
    const mx = bx - 0.01 * sc, my = by - 0.17 * sc, zz = lerp(1, 9, bz * bz), fc = liscio(Math.min(1, bz * 1.6)), k = U * zz, w = w0(U) / k;
    M.vista(g, L, A, k, lerp(0, mx, fc), lerp(0, my, fc));
    gru(g, bx, by, sc, s, s.t, w, sale);
    specchio(g, mx, my, 0.13 * sc, s, ts, w, sale);
  }
}

// ---------------- IV · le navi dall'oriente, l'anno 1 Canna (43-57) ----------------
// una caracca: scafo con i castelli, tre alberi, vele quadre gonfie, la croce rossa; lunghezza 1, linea d'acqua a y = 0
function nave(g, x, y, sc, t, s, w, a) {
  if (a <= 0.01) return;
  g.save(); g.transform(sc, 0, 0, sc, x, y + 0.004 * Math.sin(t * 1.3 + x * 9)); g.rotate(0.025 * Math.sin(t * 0.9 + x * 5));
  const lw = w / sc, ven = 0.04 + 0.03 * s.bassi;
  const scafo = new Path2D(); scafo.moveTo(0.52, -0.14); scafo.lineTo(0.32, -0.12); scafo.lineTo(-0.25, -0.12); scafo.lineTo(-0.3, -0.2); scafo.lineTo(-0.52, -0.23); scafo.lineTo(-0.49, -0.08); scafo.quadraticCurveTo(-0.4, 0.04, -0.1, 0.05); scafo.quadraticCurveTo(0.32, 0.05, 0.52, -0.14); scafo.closePath();
  const cast = new Path2D(); cast.moveTo(0.3, -0.12); cast.lineTo(0.32, -0.19); cast.lineTo(0.49, -0.2); cast.moveTo(-0.48, -0.15); cast.lineTo(-0.28, -0.15); for (let i = 0; i < 6; i++) { cast.moveTo(-0.2 + i * 0.08, -0.07); cast.lineTo(-0.17 + i * 0.08, -0.07); }
  const alb = new Path2D(), vele = new Path2D(), croce = new Path2D(), sar = new Path2D();
  const AL = [[-0.3, 0.55, 0], [0.02, 0.78, 1], [0.3, 0.55, 1]];
  for (const [mx, mh, quadre] of AL) {
    const yb = mx < -0.2 ? -0.2 : -0.12, top = yb - mh;
    alb.moveTo(mx, yb); alb.lineTo(mx, top);
    sar.moveTo(mx, top); sar.lineTo(mx - 0.2, yb); sar.moveTo(mx, top); sar.lineTo(mx + 0.18, yb);
    if (quadre) {
      for (const [y0, y1, hw] of [[top + mh * 0.38, yb - mh * 0.08, mh * 0.32], [top + mh * 0.08, top + mh * 0.34, mh * 0.22]]) {
        vele.moveTo(mx - hw, y0); vele.lineTo(mx + hw, y0); vele.quadraticCurveTo(mx + hw + ven, (y0 + y1) / 2, mx + hw * 0.9, y1); vele.quadraticCurveTo(mx + ven * 0.5, y1 + 0.03, mx - hw * 0.9, y1); vele.quadraticCurveTo(mx - hw + ven, (y0 + y1) / 2, mx - hw, y0);
      }
      if (mx > 0 && mx < 0.1) { const cy = top + mh * 0.62; croce.moveTo(mx + ven * 0.4, cy - mh * 0.15); croce.lineTo(mx + ven * 0.4, cy + mh * 0.15); croce.moveTo(mx - mh * 0.11 + ven * 0.3, cy - 0.01); croce.lineTo(mx + mh * 0.11 + ven * 0.5, cy - 0.01); }
    } else { vele.moveTo(mx, top + 0.05); vele.lineTo(mx - 0.22, yb - 0.04); vele.quadraticCurveTo(mx - 0.05, yb - 0.08, mx, yb - 0.04); vele.closePath(); }
    const fl = Math.sin(t * 4 + mx * 10) * 0.012; croce.moveTo(mx, top); croce.lineTo(mx + 0.07, top + 0.012 + fl); croce.lineTo(mx, top + 0.03);
  }
  sar.moveTo(0.5, -0.16); sar.lineTo(0.72, -0.3); sar.lineTo(0.02, -0.12 - 0.78);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = 'rgb(10,6,6)'; g.fill(scafo); g.fillStyle = 'rgba(18,14,12,.85)'; g.fill(vele); g.globalAlpha = 1;
  neon(g, sar, hsl(35, 40, 60), lw * 0.5, a * 0.35, false);
  neon(g, alb, hsl(32, 80, 55), lw * 0.9, a * 0.7, false);
  neon(g, vele, hsl(42, 70, 82), lw * 0.9, a * (0.7 + s.medi * 0.3), false);
  neon(g, croce, hsl(355, 100, 58), lw * 1.1, a * (0.8 + s.colpo * 0.3), false);
  neon(g, scafo, hsl(36, 100, 58), lw, a * (0.75 + s.bassi * 0.3), false);
  neon(g, cast, hsl(45, 100, 62), lw * 0.7, a * 0.5, false);
  g.globalCompositeOperation = 'lighter'; luce(g, -0.5, -0.24, 0.05, 40, a * (0.7 + 0.3 * Math.sin(t * 3 + x)));
  g.restore(); g.globalCompositeOperation = 'source-over';
}
// Ce Ácatl, «1 Canna»: un punto (il numero uno) e la canna con le foglie
function ceAcatl(g, x, y, r, s, w, a) {
  if (a <= 0.01) return;
  const p = new Path2D(), d = new Path2D();
  p.moveTo(x + 0.1 * r, y + 0.85 * r); p.lineTo(x + 0.1 * r, y - 0.55 * r); p.moveTo(x + 0.3 * r, y + 0.85 * r); p.lineTo(x + 0.3 * r, y - 0.55 * r);
  for (let i = 0; i < 4; i++) { const yy = y + (0.6 - i * 0.35) * r; p.moveTo(x + 0.05 * r, yy); p.lineTo(x + 0.35 * r, yy); }
  for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + (i - 2) * 0.38; p.moveTo(x + 0.2 * r, y - 0.55 * r); p.quadraticCurveTo(x + 0.2 * r + Math.cos(an) * 0.3 * r, y - 0.55 * r + Math.sin(an) * 0.35 * r, x + 0.2 * r + Math.cos(an + 0.3) * 0.55 * r, y - 0.55 * r + Math.sin(an + 0.3) * 0.5 * r); }
  d.moveTo(x - 0.45 * r + 0.18 * r, y - 0.5 * r); d.arc(x - 0.45 * r, y - 0.5 * r, 0.18 * r, 0, TAU);
  g.globalCompositeOperation = 'lighter'; luce(g, x, y, r * 2.2, 40, a * 0.25 * (1 + s.colpo));
  neon(g, p, hsl(44, 100, 62), w * 1.1, a * (0.8 + s.colpo * 0.3), true);
  neon(g, d, hsl(178, 100, 62), w * 1.1, a, true);
  g.globalCompositeOperation = 'source-over';
}
const NAVI = [[-0.62, 0.8, 1.6, 0.75], [0.6, 0.75, 0.8, 0.85], [0.04, 1, 0, 1], [0.34, 0.85, 2.4, 0.55], [-0.3, 0.7, 3, 0.45]];
function atto4(g, L, A, U, s, ts) {
  const u = morbido(ts, 43, 57), ow = 0.06, oriz = A / 2 + ow * U, Lw = L / U / 2;
  const c = [lerp(238, 222, u), 60, lerp(7, 16, u), lerp(290, 305, u), 55, lerp(18, 32, u), lerp(20, 32, u), 100, lerp(40, 58, u)];
  M.cielo(g, L, A, c, oriz); M.stelle(g, L, A, oriz, 0.7 * (1 - u), s, 79, 100);
  M.vista(g, L, A, U, 0, 0); const w = w0(U) / U;
  const sx = 0.2, sy = lerp(ow + 0.04, ow - 0.12, u);
  M.sole(g, sx, sy, 0.07, s.t, s, w, morbido(ts, 43.5, 46.5), 32, 30);
  // il serpente piumato tra le nuvole dell'alba e il segno dell'anno
  const sp = morbido(ts, 49, 55.5);
  if (sp > 0.01) M.serpente(g, v => [lerp(Lw + 0.15, -0.12, v), -0.33 + 0.045 * Math.sin(v * 8 - ts * 0.8) + 0.05 * v], { r: 0.022, t: s.t, s, w, forza: 0.5 * morbido(ts, 49, 51), da: 0, a: Math.max(0.02, sp), h: 172, bocca: 0.2 });
  ceAcatl(g, -Lw + 0.28, -0.3, 0.1, s, w, morbido(ts, 46.5, 49));
  M.acqua(g, L, A, oriz, s, s.t, { h: 215, luce: c[8], riflessi: [[L / 2 + sx * U, 35, 0.7 * morbido(ts, 43.5, 47)]], a: 0.95 });
  M.vista(g, L, A, U, 0, 0);
  // le navi che si avvicinano
  const ord = NAVI.map(([x0, sz, del, fd]) => [x0, sz, del, fd * morbido(ts, 43 + del * 0.6, 56 + del * 0.3)]).sort((a, b) => a[3] - b[3]);
  for (const [x0, sz, del, d] of ord) nave(g, x0 * (0.7 + 0.5 * d), ow + 0.004 + d * d * 0.15 * sz, lerp(0.06, 0.28, d * d) * sz, s.t, s, w, morbido(ts, 43.2 + del * 0.5, 45.5 + del * 0.5));
  // la spiaggia di Chalchicueyecan, le palme, le torce dei messaggeri
  const du = new Path2D(); du.moveTo(-Lw - 0.05, 0.6); du.lineTo(-Lw - 0.05, 0.35); du.quadraticCurveTo(-0.45, 0.31, -0.05, 0.41); du.quadraticCurveTo(0.35, 0.47, Lw + 0.05, 0.43); du.lineTo(Lw + 0.05, 0.6); du.closePath();
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(5,3,10)'; g.fill(du);
  const orlo = new Path2D(); orlo.moveTo(-Lw - 0.05, 0.35); orlo.quadraticCurveTo(-0.45, 0.31, -0.05, 0.41); orlo.quadraticCurveTo(0.35, 0.47, Lw + 0.05, 0.43);
  neon(g, orlo, hsl(40, 100, 55), w, 0.45 + s.bassi * 0.2, false);
  const tr = new Path2D(), mp = M.secchi(), PV = [hsl(130, 100, 38), hsl(145, 100, 50), hsl(160, 100, 60)];
  for (const [px, h, pg] of [[-Lw + 0.12, 0.5, 0.08], [-Lw + 0.3, 0.38, -0.05], [Lw - 0.15, 0.44, -0.07]]) {
    const bx = px, by = 0.36, tx = px + pg, ty = by - h;
    tr.moveTo(bx, by); tr.quadraticCurveTo(px + pg * 0.2, by - h * 0.5, tx, ty);
    for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * 0.42 + 0.06 * Math.sin(s.t * 0.9 + i + px * 5) + s.bassi * 0.04; M.penna(mp, tx, ty, an, 0.16 + 0.03 * hash(i + px), 0.9 * (i < 4 ? -1 : 1) * 0.6, 0.035, PV, 10, 3, 0.9); }
  }
  neon(g, tr, hsl(32, 80, 45), w * 1.3, 0.6, false);
  g.globalCompositeOperation = 'lighter'; M.versa(g, mp, w * 0.8, 0.7 + s.medi * 0.3);
  for (let i = 0; i < 3; i++) M.fuoco(g, 0.12 + i * 0.16, 0.425 + i * 0.006, 0.028, s.t + i, s, w * 0.7, 0.9);
  g.globalCompositeOperation = 'source-over';
}

// ---------------- V · l'incontro sulla strada rialzata (57-72) ----------------
function incontro(g, L, A, U, s, ts) {
  const u = morbido(ts, 57, 63.5), camZ = lerp(-8, -3.5, u);
  const { P, w } = citta(g, L, A, U, s, { camX: 0, camZ, hC: lerp(1.5, 1.0, u), oy: 0.38, cielo: [228, 60, 12, 300, 45, 26, 34, 95, 52], stelle: 0.15, zMin: 13, luci: () => 0.5, fuoco: 0.8 });
  const mv = morbido(ts, 57.3, 62.6), zm = lerp(24, 9.6, mv), zs = lerp(-2.4, 8.4, mv);
  g.globalCompositeOperation = 'lighter';
  const pf = new Path2D(), pl = new Path2D(), ban = new Path2D();
  // i Mexica: torce, fiori e il baldacchino di piume verdi del tlatoani
  for (let r = 0; r < 6; r++) for (let c = -1; c <= 1; c++) {
    const Z = zm + r * 0.45, q = P(c * 0.14, 0.16, Z); if (!q) continue;
    luce(g, q[0], q[1], 0.035 * F / (Z - camZ), [40, 330, 45][(r + c + 3) % 3], 0.8 + 0.2 * Math.sin(s.t * 4 + r + c));
  }
  { const Z = zm + 1.0, b = P(0, 0.28, Z); if (b) { const kk = F / (Z - camZ);
    for (let i = 0; i < 13; i++) { const an = -Math.PI / 2 + (i - 6) * 0.2 + 0.04 * Math.sin(s.t * 2 + i); pf.moveTo(b[0], b[1]); pf.lineTo(b[0] + Math.cos(an) * 0.32 * kk, b[1] + Math.sin(an) * 0.3 * kk); }
    pf.moveTo(b[0] - 0.15 * kk, b[1]); pf.lineTo(b[0] - 0.15 * kk, b[1] + 0.28 * kk); pf.moveTo(b[0] + 0.15 * kk, b[1]); pf.lineTo(b[0] + 0.15 * kk, b[1] + 0.28 * kk);
    luce(g, b[0], b[1] + 0.1 * kk, 0.08 * kk, 150, 0.6 + s.bassi * 0.4); } }
  // gli Spagnoli: luci fredde, lance e uno stendardo
  for (let r = 0; r < 5; r++) for (let c = -1; c <= 1; c++) {
    const Z = zs - r * 0.45, X = c * 0.14, q = P(X, 0.12, Z); if (!q) continue;
    luce(g, q[0], q[1], 0.03 * F / (Z - camZ), 210, 0.7);
    seg(pl, P(X, 0.05, Z), P(X + 0.03, 0.5, Z));
  }
  { const Z = zs, a1 = P(0.03, 0.5, Z), a2 = P(0.03, 0.4, Z), a3 = P(0.2, 0.42, Z), a4 = P(0.2, 0.5, Z); quad(ban, a1, a2, a3, a4); }
  neon(g, pf, hsl(150, 100, 52), w * 1.1, 0.9, false);
  neon(g, pl, hsl(210, 40, 85), w * 0.8, 0.7, false);
  neon(g, ban, hsl(355, 100, 58), w, 0.8, false);
  const inc = M.finestra(ts, 62.3, 63.8, 1), q = P(0, 0.25, 9);
  if (inc > 0.01 && q) { g.globalCompositeOperation = 'lighter'; luce(g, q[0], q[1], 0.5, 45, inc * 0.8); }
  g.globalCompositeOperation = 'source-over';
}
// i doni: la ruota d'oro del sole e quella d'argento della luna (portate dai messaggeri), una ghirlanda di fiori e la collana di conchiglie rosse con i gamberi d'oro
function disco(g, x, y, r, rot, s, w, a, argento) {
  if (a <= 0.01) return;
  const h = argento ? 210 : 44, sat = argento ? 30 : 100;
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = argento ? 'rgb(6,8,14)' : 'rgb(14,8,2)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter'; luce(g, x, y, r * 2.2, h, a * (0.25 + s.bassi * 0.25));
  const an = new Path2D(), pu = new Path2D();
  for (const k of [1, 0.93, 0.72, 0.52, 0.27]) { an.moveTo(x + r * k, y); an.arc(x, y, r * k, 0, TAU); }
  for (let i = 0; i < 40; i++) { const t = rot + i / 40 * TAU, rr = r * 0.825, px = x + Math.cos(t) * rr, py = y + Math.sin(t) * rr, q = r * 0.022; pu.moveTo(px + q, py); pu.arc(px, py, q, 0, TAU); }
  if (!argento) for (let i = 0; i < 16; i++) { const t = rot * 1.5 + i / 16 * TAU, l = r * (i % 2 ? 0.46 : 0.5) * (1 + s.v[(i * 3) % 48] * 0.08); pu.moveTo(x + Math.cos(t - 0.12) * r * 0.29, y + Math.sin(t - 0.12) * r * 0.29); pu.lineTo(x + Math.cos(t) * l, y + Math.sin(t) * l); pu.lineTo(x + Math.cos(t + 0.12) * r * 0.29, y + Math.sin(t + 0.12) * r * 0.29); }
  else { pu.moveTo(x - r * 0.05, y - r * 0.2); pu.quadraticCurveTo(x + r * 0.2, y, x - r * 0.05, y + r * 0.2); pu.quadraticCurveTo(x + r * 0.08, y, x - r * 0.05, y - r * 0.2); }
  neon(g, an, hsl(h, sat, 62), w, a * (0.7 + s.bassi * 0.3), false);
  neon(g, pu, hsl(h + 6, sat, 70), w * 0.8, a * (0.7 + s.medi * 0.3), false);
  g.globalCompositeOperation = 'source-over';
}
function ghirlanda(g, cx, cy, W, s, w, a, t) {
  if (a <= 0.01) return;
  const C = v => [cx + (v - 0.5) * W, cy + W * 0.45 * Math.sin(v * Math.PI)], filo = new Path2D(), pe = [new Path2D(), new Path2D(), new Path2D()];
  for (let i = 0; i <= 30; i++) { const p = C(i / 30); i ? filo.lineTo(p[0], p[1]) : filo.moveTo(p[0], p[1]); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 13; i++) {
    const [x, y] = C(i / 12), r = W * 0.05 * (1 + 0.15 * s.v[(i * 4) % 48]), P = pe[i % 3];
    for (let j = 0; j < 5; j++) { const an = j / 5 * TAU + t * 0.3 + i; P.moveTo(x, y); P.quadraticCurveTo(x + Math.cos(an - 0.5) * r * 1.2, y + Math.sin(an - 0.5) * r * 1.2, x + Math.cos(an) * r, y + Math.sin(an) * r); P.quadraticCurveTo(x + Math.cos(an + 0.5) * r * 1.2, y + Math.sin(an + 0.5) * r * 1.2, x, y); }
    luce(g, x, y, r * 0.6, 50, a * 0.8);
  }
  neon(g, filo, hsl(130, 100, 45), w * 0.8, a * 0.6, false);
  [330, 45, 15].forEach((h, i) => neon(g, pe[i], hsl(h, 100, 62), w * 0.8, a * (0.8 + s.medi * 0.3), false));
  g.globalCompositeOperation = 'source-over';
}
function collana(g, cx, cy, W, s, w, a, t) {
  if (a <= 0.01) return;
  const C = v => [cx + (v - 0.5) * W, cy + W * 0.42 * Math.sin(v * Math.PI)], filo = new Path2D(), co = new Path2D(), ga = new Path2D();
  for (let i = 0; i <= 30; i++) { const p = C(i / 30); i ? filo.lineTo(p[0], p[1]) : filo.moveTo(p[0], p[1]); }
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {
    const [x, y] = C((i + 0.5) / 12), r = W * 0.035;
    spirale(co, x, y, r * 0.15, r, 2.2, i + t * 0.2, 1);
    const sw = 0.15 * Math.sin(t * 2 + i), l = W * 0.12;   // il gamberetto d'oro che pende
    ga.moveTo(x, y + r); ga.bezierCurveTo(x + l * 0.4 + sw * l, y + r + l * 0.3, x + l * 0.4 + sw * l, y + r + l * 0.8, x + sw * l * 0.5, y + r + l);
    for (let q = 1; q < 4; q++) { const yy = y + r + l * q / 4; ga.moveTo(x + l * 0.2 + sw * l * 0.6, yy); ga.lineTo(x + l * 0.05 + sw * l * 0.6, yy + l * 0.06); }
    luce(g, x, y + r + l, W * 0.02, 45, a * (0.6 + s.colpo * 0.6));
  }
  neon(g, filo, hsl(44, 100, 55), w * 0.7, a * 0.6, false);
  neon(g, co, hsl(355, 100, 58), w * 0.8, a * (0.8 + s.medi * 0.3), false);
  neon(g, ga, hsl(46, 100, 62), w * 0.8, a * (0.8 + s.alti * 0.3), false);
  g.globalCompositeOperation = 'source-over';
}
function doni(g, L, A, U, s, ts) {
  const u = morbido(ts, 63.5, 72), z = lerp(1.12, 1.0, u), k = U * z, w = w0(U) / k;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
  g.fillStyle = fondoRadiale(g, 'doni', L, A, A / 2, Math.max(L, A) * 0.7, [[0, hsl(25, 70, 9)], [0.5, hsl(320, 60, 4)], [1, hsl(250, 60, 2)]]); g.fillRect(0, 0, L, A);
  M.vista(g, L, A, k, 0, 0);
  disco(g, -0.34, -0.05, 0.25, s.t * 0.08, s, w, morbido(ts, 63.6, 65), false);
  disco(g, 0.36, -0.02, 0.19, -s.t * 0.06, s, w, morbido(ts, 64.2, 65.8), true);
  const m1 = morbido(ts, 64.8, 69.5), m2 = morbido(ts, 65.2, 69.8);
  ghirlanda(g, lerp(-1.25, 0.32, m1), lerp(-0.08, 0.02, m1), 0.42, s, w, morbido(ts, 64.6, 65.8), s.t);
  collana(g, lerp(1.25, -0.3, m2), lerp(-0.06, 0.06, m2), 0.4, s, w, morbido(ts, 65, 66.2), s.t);
  // i petali che piovono
  const pv = morbido(ts, 66.5, 68.5) * (1 - morbido(ts, 71.2, 72));
  if (pv > 0.01) { g.globalCompositeOperation = 'lighter'; const Lw = L / k / 2;
    for (let i = 0; i < 60; i++) { const q = (ts * 0.08 * (0.6 + hash(i)) + hash(i * 3)) % 1, x = (hash(i * 7) * 2 - 1) * Lw + 0.04 * Math.sin(ts * 1.3 + i), y = -0.6 + q * 1.2; luce(g, x, y, 0.012 * (0.6 + hash(i)), i % 3 ? 335 : 45, pv * (0.5 + 0.5 * Math.sin(ts * 3 + i))); }
    g.globalCompositeOperation = 'source-over'; }
}
function atto5(g, L, A, U, s, ts) {
  if (ts < 63.5) incontro(g, L, A, U, s, ts); else doni(g, L, A, U, s, ts);
  M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - 63.5) / 0.7));
}

// ---------------- VI · la caduta (72-85): il sole che si oscura, la città che si spegne, le piume che cadono ----------------
function eclissi(g, s, ts, w, cop) {
  const sx = 0.06, sy = -0.3, r = 0.07;
  M.sole(g, sx, sy, r, s.t, s, w, 1 - 0.75 * cop, lerp(40, 20, cop), 32);
  const mx = lerp(-0.26, sx, cop), my = lerp(-0.4, sy, cop);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#030208'; g.beginPath(); g.arc(mx, my, r * 1.03, 0, TAU); g.fill();
  const tot = morbido(cop, 0.85, 1);
  if (tot > 0.01) {
    g.globalCompositeOperation = 'lighter';
    luce(g, sx, sy, r * 3.5 * (1 + s.bassi * 0.3), 200, 0.35 * tot);
    const co = new Path2D(); co.arc(sx, sy, r * 1.05, 0, TAU);
    for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + ts * 0.02, l = r * (1.3 + 0.6 * hash(i) + 0.3 * s.v[(i * 2) % 48]); co.moveTo(sx + Math.cos(an) * r * 1.08, sy + Math.sin(an) * r * 1.08); co.lineTo(sx + Math.cos(an) * l, sy + Math.sin(an) * l); }
    neon(g, co, hsl(205, 60, 85), w * 0.8, tot * (0.7 + s.colpo * 0.3), false);
    g.globalCompositeOperation = 'source-over';
  }
}
function atto6(g, L, A, U, s, ts) {
  const cop = morbido(ts, 72.5, 78);
  const cielo = curva([[72, 232, 60, 10, 300, 50, 24, 28, 95, 48], [78, 240, 50, 4, 270, 40, 8, 300, 40, 14], [84, 245, 40, 2, 255, 30, 4, 250, 30, 6]], ts);
  const { w } = citta(g, L, A, U, s, { camX: 0.2, camZ: 4 + 2 * morbido(ts, 72, 85), hC: 0.85, oy: 0.52, cielo, stelle: 0.4 * morbido(ts, 77, 80),
    luci: i => 0.85 * (1 - morbido(ts, 74.5 + hash(i * 2.3) * 7, 75.5 + hash(i * 2.3) * 7)), fuoco: 1 - morbido(ts, 76.5, 80), canoe: 1 - morbido(ts, 75, 79), strada: 1 - morbido(ts, 76, 81),
    cieloExtra: (ow, ww) => eclissi(g, s, ts, ww, cop) });
  const Lw = L / U / 2;
  // la pioggia
  const pg = morbido(ts, 75.5, 78);
  if (pg > 0.01) { const p = new Path2D(); for (let i = 0; i < 90; i++) { const q = (ts * (1.1 + hash(i) * 0.6) + hash(i * 5)) % 1, x = (hash(i * 3) * 2 - 1) * Lw + q * 0.06, y = -0.6 + q * 1.25; p.moveTo(x, y); p.lineTo(x + 0.012, y + 0.06); } neon(g, p, hsl(210, 50, 70), w * 0.6, pg * 0.35, false); }
  // le piume di quetzal che cadono e perdono il colore
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const t0 = 73 + hash(i * 3) * 6, e = ts - t0; if (e < 0) continue;
    const y = -0.62 + e * (0.06 + 0.035 * hash(i)), x = (hash(i * 11) * 2 - 1) * Lw * 0.9 + 0.05 * Math.sin(e * 1.4 + i); if (y > 0.65) continue;
    const m = M.secchi(), sat = lerp(100, 6, morbido(ts, t0 + 1.5, t0 + 6.5)), lu = lerp(1, 0.55, morbido(ts, t0 + 2, t0 + 7));
    piuma(m, x, y, Math.PI / 2 + 0.6 * Math.sin(e * 1.2 + i), 0.12 + 0.08 * hash(i * 7), sat, lu);
    M.versa(g, m, w * 0.8, 0.85 * morbido(ts, t0, t0 + 0.8));
  }
  g.globalCompositeOperation = 'source-over';
  M.velo(g, L, A, '#000', 0.92 * morbido(ts, 80.5, 85));
  // l'ultima piuma, che resta accesa
  ultimaPiuma(g, s, ts, w, tra(s, 78.5, 85), morbido(ts, 78.5, 80));
}
function ultimaPiuma(g, s, ts, w, u, a) {
  if (a <= 0.01) return;
  const x = 0.05 * Math.sin(ts * 0.9) * (1 - u), y = lerp(-0.62, 0.02, u), m = M.secchi();
  g.globalCompositeOperation = 'lighter';
  luce(g, x, y + 0.08, 0.14 * (1 + s.bassi * 0.4), 160, a * 0.35);
  piuma(m, x, y, Math.PI / 2 + 0.35 * Math.sin(ts * 1.1) * (1 - u), 0.18, 100, 1.05);
  M.versa(g, m, w * 0.9, a);
  g.globalCompositeOperation = 'source-over';
}

// ---------------- VII · ciò che resta (85-100) ----------------
function aquilaVolo(g, x, y, sc, t, s, w, a) {
  if (a <= 0.01) return;
  g.save(); g.transform(sc, 0, 0, sc, x, y);
  const lw = w / sc, m = M.secchi(), fl = Math.sin(t * 2.2) * 0.1, AQ = [24, 30, 38, 46].map((h, i) => hsl(h, 95, 36 + i * 10));
  g.globalCompositeOperation = 'lighter';
  for (const sg of [-1, 1]) {
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, bx = sg * (0.08 + 0.85 * u), by = -0.04 - 0.06 * Math.sin(u * Math.PI) + fl * u * u;
      const an = Math.PI / 2 - sg * (u > 0.7 ? (u - 0.7) * 3.4 : 0) + 0.1 * sg;
      M.penna(m, bx, by, an, lerp(0.26, 0.4, u) * (u > 0.75 ? 1.12 : 1), 0.1 * sg, 0.05, AQ, 8, 3, 0.5);
      if (i % 2 === 0) M.penna(m, bx, by - 0.01, an - 0.1 * sg, 0.13, 0.05 * sg, 0.03, [AQ[2], AQ[3], 'hsl(48,100%,80%)'], 4, 3, 0.6);
    }
  }
  for (let i = 0; i < 7; i++) M.penna(m, 0, 0.2, Math.PI / 2 + (i - 3) * 0.11, 0.3, 0, 0.04, AQ, 7, 3, 0.5);
  M.versa(g, m, lw * 0.8, a * (0.8 + s.bassi * 0.3));
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.fillStyle = 'rgb(14,7,2)'; g.beginPath(); g.ellipse(0, 0.05, 0.085, 0.2, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -0.17, 0.05, 0.06, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
  const pe = new Path2D(); for (let r = 0; r < 7; r++) for (let q = -1; q <= 1; q++) { const yy = -0.08 + r * 0.04, xx = q * 0.04 * Math.sin(Math.PI * (0.15 + r / 7 * 0.8)); pe.moveTo(xx - 0.02, yy); pe.quadraticCurveTo(xx, yy + 0.03, xx + 0.02, yy); }
  pe.moveTo(-0.012, -0.21); pe.lineTo(0, -0.245); pe.lineTo(0.012, -0.21);
  neon(g, pe, hsl(42, 100, 64), lw * 0.8, a, false);
  g.restore(); g.globalCompositeOperation = 'source-over';
}
function atto7(g, L, A, U, s, ts) {
  const ap = morbido(ts, 88.5, 94);
  const cielo = curva([[85, 240, 60, 3, 255, 50, 6, 250, 40, 10], [92, 236, 60, 6, 285, 50, 16, 15, 90, 34], [100, 222, 60, 15, 300, 50, 33, 36, 100, 58]], ts);
  citta(g, L, A, U, s, { camX: 0.1, camZ: lerp(2, 7, morbido(ts, 88, 100)), hC: 1.5, oy: 0.6, cielo, stelle: 0.5 * (1 - ap), moderno: 1, tz: 15, rovina: 1, fuoco: 0,
    luci: i => morbido(ts, 89 + hash(i * 1.3) * 4, 90 + hash(i * 1.3) * 4), strada: ap });
  M.velo(g, L, A, '#000', 1 - 0.97 * ap);
  M.vista(g, L, A, U, 0, 0); const w = w0(U) / U;
  // il copricapo nella sua teca (oggi a Vienna), poi sale e diventa il sole
  const sale = morbido(ts, 89.5, 94.5), R = lerp(0.42, 0.22, sale), cx = 0, cy = lerp(0.15, -0.27, sale), sole = morbido(ts, 91.5, 95.5);
  const vetro = (1 - morbido(ts, 88.8, 90.8)) * morbido(ts, 85.3, 87);
  if (vetro > 0.01) {
    const v = new Path2D(), r = new Path2D(); v.rect(cx - 0.6, cy - 0.5, 1.2, 0.68);
    for (let i = 0; i < 3; i++) { const x0 = cx - 0.45 + i * 0.35; r.moveTo(x0, cy - 0.48); r.lineTo(x0 + 0.18, cy - 0.2); }
    neon(g, v, hsl(200, 40, 85), w * 0.6, vetro * 0.5, false); neon(g, r, '#ffffff', w * 0.5, vetro * 0.12, false);
  }
  if (sole > 0.01) M.sole(g, cx, cy, 0.065, s.t, s, w, sole, 40, 30);
  g.save(); g.translate(cx, cy); penacho(g, s, s.t, R, w, morbido(ts, 85.2, 87.5) * lerp(1, 0.7, sole), lerp(1, 1.73, morbido(ts, 91, 95)), 1 - sole); g.restore();
  // l'ultima piuma vola al suo posto nel copricapo
  const vola = tra(s, 85, 87.2);
  if (vola < 1) { const m = M.secchi(), x = lerp(0, cx + 0.02, vola), y = lerp(0.02, cy - R * 0.8, vola) - Math.sin(vola * Math.PI) * 0.08; g.globalCompositeOperation = 'lighter'; luce(g, x, y + 0.08, 0.14 * (1 + s.bassi * 0.4), 160, 0.35 * (1 - vola)); piuma(m, x, y, lerp(Math.PI / 2, -Math.PI / 2, liscio(vola)), 0.18, 100, 1.05); M.versa(g, m, w * 0.9, 1 - vola * vola); g.globalCompositeOperation = 'source-over'; }
  // l'aquila che vola davanti al sole che risorge
  const av = tra(s, 94.3, 100);
  if (ts > 94.3) aquilaVolo(g, lerp(-1.1, 1.0, av), lerp(-0.08, -0.36, av) + 0.02 * Math.sin(ts * 1.1), 0.11, s.t, s, w, morbido(ts, 94.3, 95.5));
}

scena({
  id: 'montezuma', nome: 'Montezuma', tema: 'Mesoamerica',
  storia: [['Tenochtitlan', 14], ['Il tlatoani', 15], ['I presagi', 14], ["Le navi dall'oriente", 14], ["L'incontro", 15], ['La caduta', 13], ['Ciò che resta', 15]],
  foto: 24,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts;
    scuPrepara(ts, [[3, bustoTela], [5.5, voltoTela]]);
    if (ts < 14) atto1(g, L, A, U, s, ts);
    else if (ts < 29) atto2(g, L, A, U, s, ts);
    else if (ts < 43) atto3(g, L, A, U, s, ts);
    else if (ts < 57) atto4(g, L, A, U, s, ts);
    else if (ts < 72) atto5(g, L, A, U, s, ts);
    else if (ts < 85) atto6(g, L, A, U, s, ts);
    else atto7(g, L, A, U, s, ts);
    for (const b of [14, 29, 43, 57, 72]) M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - b) / 1.1));
    M.velo(g, L, A, '#000', 1 - morbido(ts, 0, 2.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
