// Radio Neon · «Gli Aztechi» (17/12/2026): le leggende dei Mexica, al neon.
// La partenza da Aztlán, l'isola degli aironi, guidati dal colibrì (Huitzilopochtli, «colibrì del sud»), con le orme come
// nei codici; l'aquila sul nopal che divora il serpente, il segno dove fondare la città; Tenochtitlan che sorge sul lago
// (strade sull'acqua, chinampas, il Templo Mayor con i sacelli di Tlaloc e di Huitzilopochtli); il Quinto Sole a Teotihuacan
// (Nanahuatzin si getta nel fuoco e diventa il Sole, Tecciztecatl la Luna; un coniglio lanciato sulla Luna ne spegne la luce);
// la Pietra del Sole; la notte del Fuoco Nuovo (ogni 52 anni si spegnevano tutti i fuochi e, quando le Pleiadi passavano in
// cima al cielo, si accendeva il fuoco nuovo sul monte); l'alba di un nuovo ciclo. Attrezzi comuni in mesoamerica.js.
'use strict';
(() => {
const M = window.MESO;
const { morbido, curva } = M;
const OR = 0.1;   // l'orizzonte del lago (mondo)

// ---------------- figure ----------------
// l'aquila come nello stemma: ali aperte verso l'alto, testa di profilo verso sinistra, il serpente nel becco.
// (x, y) il centro del corpo, sc la grandezza (corpo = 1), f le ali (1 alzate, -1 abbassate)
const AQ = [24, 30, 36, 44].map((h, i) => hsl(h, 95, 36 + i * 9));
function aquila(g, x, y, sc, t, f, s, w, a, serp = 1) {
  if (a <= 0.01) return;
  g.save(); g.transform(sc, 0, 0, sc, x, y);
  const lw = w / sc, A0 = lerp(3.95, 3.2, (1 - f) / 2), m = M.secchi(), mc = M.secchi();
  g.globalCompositeOperation = 'lighter';
  for (const sg of [-1, 1]) {
    const sh = [sg * 0.12, -0.28], armA = sg < 0 ? A0 : Math.PI - A0;
    for (let i = 0; i <= 13; i++) {
      const u = i / 13, d = 0.05 + 0.5 * u, bx = sh[0] + Math.cos(armA) * d, by = sh[1] + Math.sin(armA) * d - Math.sin(u * Math.PI) * 0.04;
      const fa0 = A0 + lerp(-1.2, 0.1, u), fa = sg < 0 ? fa0 : Math.PI - fa0;
      M.penna(m, bx, by, fa, lerp(0.4, 0.88, u) * (1 + 0.04 * s.bassi), 0.12 * -sg, 0.075, AQ, 10, 3, 0.5);
    }
    for (let i = 0; i < 12; i++) {   // le copritrici: penne corte lungo il braccio
      const u = i / 11, d = 0.05 + 0.42 * u, bx = sh[0] + Math.cos(armA) * d, by = sh[1] + Math.sin(armA) * d - 0.02;
      const fa0 = A0 - 0.9, fa = sg < 0 ? fa0 : Math.PI - fa0;
      M.penna(mc, bx, by, fa, 0.16, 0.1 * -sg, 0.04, [AQ[2], AQ[3], 'hsl(48,100%,78%)'], 5, 3, 0.6);
    }
  }
  M.versa(g, m, lw * 0.8, a * (0.8 + s.bassi * 0.3));
  // la coda a ventaglio
  const mt = M.secchi();
  for (let i = 0; i < 9; i++) M.penna(mt, 0, 0.28, lerp(1.2, 1.94, i / 8), 0.42, 0, 0.06, AQ, 8, 3, 0.5);
  M.versa(g, mt, lw * 0.8, a * 0.85);
  // il corpo: sagoma scura, poi le piume del petto a scaglie
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(14,7,2,${0.92 * a})`; g.beginPath(); g.ellipse(0, -0.05, 0.19, 0.38, 0, 0, TAU); g.fill();
  g.beginPath(); g.arc(-0.04, -0.5, 0.11, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter';
  const mb = M.secchi();
  for (let r = 0; r < 11; r++) for (let q = -3; q <= 3; q++) {
    const yy = -0.36 + r * 0.065, half = 0.17 * Math.sin(Math.PI * (0.1 + r / 11 * 0.85)), xx = q / 3 * half + (r % 2 ? 0.02 : -0.02);
    if (Math.abs(xx) > half) continue;
    const P = M.sec(mb, AQ[Math.min(3, 1 + ((hash(r * 9 + q) * 3) | 0))]);
    P.moveTo(xx - 0.025, yy); P.quadraticCurveTo(xx, yy + 0.045, xx + 0.025, yy);
  }
  for (let i = 0; i < 26; i++) { const an = i / 26 * TAU, rr = 0.1 * (0.6 + 0.4 * hash(i)); const P = M.sec(mb, 'hsl(45,90%,80%)'); P.moveTo(-0.04 + Math.cos(an) * rr * 0.3, -0.5 + Math.sin(an) * rr * 0.3); P.lineTo(-0.04 + Math.cos(an) * rr, -0.5 + Math.sin(an) * rr); }
  M.versa(g, mb, lw * 0.85, a);
  // zampe con gli artigli
  const z = new Path2D();
  for (const sg of [-1, 1]) {
    z.moveTo(sg * 0.07, 0.25); z.lineTo(sg * 0.085, 0.47);
    for (let c = -1; c <= 1; c++) { z.moveTo(sg * 0.085, 0.47); z.quadraticCurveTo(sg * 0.085 + c * 0.05, 0.49, sg * 0.085 + c * 0.06, 0.53); }
  }
  neon(g, z, hsl(48, 100, 60), lw, a * 0.8, false);
  // becco adunco e occhio
  const be = new Path2D(); be.moveTo(-0.12, -0.55); be.quadraticCurveTo(-0.22, -0.57, -0.27, -0.5); be.quadraticCurveTo(-0.27, -0.46, -0.245, -0.45); be.quadraticCurveTo(-0.2, -0.49, -0.13, -0.48);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(30,20,0,${a})`; g.fill(be);
  neon(g, be, hsl(50, 100, 62), lw, a, true);
  const oc = new Path2D(); oc.arc(-0.085, -0.53, 0.022, 0, TAU); neon(g, oc, hsl(40, 100, 60), lw * 0.8, a, false);
  g.globalCompositeOperation = 'lighter'; luce(g, -0.085, -0.53, 0.035, 30, a * (0.6 + s.colpo * 0.6));
  // il serpente che pende dal becco e si torce
  if (serp > 0.01) {
    const pts = [];
    for (let i = 0; i <= 28; i++) { const u = i / 28; pts.push([-0.25 + 0.09 * Math.sin(u * 7 - t * 3.2) * u - u * 0.08, -0.46 + u * 0.75 - Math.max(0, u - 0.85) * 1.6]); }
    const sp = M.linea(new Path2D(), pts), sq = new Path2D();
    for (let i = 2; i < 28; i += 2) { const [px, py] = pts[i]; sq.moveTo(px - 0.012, py); sq.lineTo(px + 0.012, py + 0.008); }
    g.globalCompositeOperation = 'source-over'; g.strokeStyle = `rgba(0,8,2,${a})`; g.lineWidth = 0.045; g.stroke(sp);
    neon(g, sp, hsl(110, 100, 50), lw * 2.2, a * serp, false);
    neon(g, sq, hsl(52, 100, 60), lw * 0.8, a * serp * 0.8, false);
    const tp = pts[28], ts2 = new Path2D(); ts2.moveTo(tp[0], tp[1]); ts2.lineTo(tp[0] + 0.03, tp[1] - 0.03); ts2.lineTo(tp[0] + 0.06, tp[1] - 0.02);
    neon(g, ts2, hsl(355, 100, 60), lw, a * serp, false);
  }
  g.restore(); g.globalCompositeOperation = 'source-over';
}
// il colibrì: corpo a goccia, becco lungo, ali che vibrano (un velo di linee)
function colibri(g, x, y, sc, dir, t, w, a) {
  g.save(); g.transform(sc * dir, 0, 0, sc, x, y);
  const lw = w / sc, m = M.secchi();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const an = -1.9 + 0.9 * Math.sin(t * 60 + i * 0.7) * 0.6 + i * 0.05; M.sec(m, hsl(175, 100, 70)).moveTo(-0.05, -0.1); M.sec(m, hsl(175, 100, 70)).lineTo(-0.05 + Math.cos(an) * 0.85, -0.1 + Math.sin(an) * 0.85); }
  M.versa(g, m, lw * 0.6, a * 0.35);
  const c = M.secchi();
  for (let i = 0; i < 40; i++) { const u = i / 40, v = hash(i * 3) - 0.5, px = 0.3 - u * 0.7, py = v * 0.22 * Math.sin(Math.PI * (0.1 + u * 0.9)); const col = px > 0.05 && v > 0 ? hsl(350, 100, 58) : hsl(150 + 40 * hash(i), 100, 52); M.sec(c, col).moveTo(px, py); M.sec(c, col).lineTo(px - 0.1, py + v * 0.04); }
  for (let i = 0; i < 6; i++) M.penna(c, -0.38, 0, Math.PI + (i - 2.5) * 0.12, 0.32, 0, 0.04, [hsl(200, 100, 55), hsl(180, 100, 62)], 5, 3, 0.5);
  M.versa(g, c, lw * 0.8, a);
  const b = new Path2D(); b.moveTo(0.32, -0.02); b.lineTo(0.95, 0.03);
  neon(g, b, 'hsl(45,40%,85%)', lw, a, false);
  luce(g, 0.25, -0.04, 0.04, 180, a);
  g.restore(); g.globalCompositeOperation = 'source-over';
}
// l'airone bianco (Aztlán è «il luogo degli aironi»)
function airone(g, x, y, sc, t, w, a, ph) {
  const p = new Path2D(), lw = w;
  const sx = x, sy = y - 0.5 * sc, collo = Math.sin(t * 0.8 + ph) * 0.03 * sc;
  p.moveTo(x - 0.03 * sc, y); p.lineTo(sx - 0.02 * sc, sy + 0.18 * sc); p.moveTo(x + 0.03 * sc, y); p.lineTo(sx + 0.01 * sc, sy + 0.18 * sc);
  p.moveTo(sx - 0.2 * sc, sy + 0.05 * sc); p.quadraticCurveTo(sx, sy + 0.25 * sc, sx + 0.12 * sc, sy + 0.02 * sc); p.quadraticCurveTo(sx - 0.02 * sc, sy - 0.08 * sc, sx - 0.2 * sc, sy + 0.05 * sc);
  p.moveTo(sx + 0.1 * sc, sy); p.bezierCurveTo(sx + 0.22 * sc + collo, sy - 0.1 * sc, sx + 0.02 * sc, sy - 0.22 * sc, sx + 0.12 * sc + collo, sy - 0.36 * sc);
  p.lineTo(sx + 0.32 * sc + collo, sy - 0.33 * sc);
  p.moveTo(sx + 0.1 * sc + collo, sy - 0.37 * sc); p.quadraticCurveTo(sx - 0.02 * sc + collo, sy - 0.39 * sc, sx - 0.08 * sc + collo, sy - 0.3 * sc);
  for (let i = 0; i < 5; i++) { p.moveTo(sx - 0.05 * sc + i * 0.03 * sc, sy + 0.1 * sc); p.quadraticCurveTo(sx - 0.15 * sc, sy + 0.2 * sc, sx - 0.25 * sc - i * 0.01 * sc, sy + 0.14 * sc); }
  neon(g, p, 'hsl(195,60%,88%)', lw, a, false);
}
// un'orma come nei codici: pianta del piede e cinque dita
function orma(p, x, y, an, sc, sx) {
  const c = Math.cos(an), s = Math.sin(an), P = (u, v) => [x + (u * c - v * s) * sc, y + (u * s + v * c) * sc];
  for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU, q = P(Math.cos(a) * (Math.cos(a) > 0 ? 0.55 : 0.45), Math.sin(a) * 0.28 + sx * 0.04 * Math.cos(a)); i ? p.lineTo(...q) : p.moveTo(...q); }
  for (let i = 0; i < 5; i++) { const q = P(0.7 + 0.05 * Math.cos(i), sx * (-0.2 + i * 0.1)); p.moveTo(q[0] + 0.07 * sc, q[1]); p.arc(q[0], q[1], 0.07 * sc * (i === (sx > 0 ? 0 : 4) ? 1.4 : 1), 0, TAU); }
}

// ---------------- il lago, la città, il nopal ----------------
const CITTA = (() => {
  const r = caso(91), ed = [];
  for (let i = 0; i < 16; i++) { let x = (r() - 0.5) * 2.4; if (Math.abs(x + 0.12) < 0.2) x += 0.4 * Math.sign(x + 0.12 || 1); ed.push({ x, y: OR + 0.005 + r() * 0.04, s: 0.04 + r() * 0.05, tipo: 'piramide', o: r() }); }
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 2.8; ed.push({ x, y: OR + 0.004 + r() * 0.07, s: 0.02 + r() * 0.03, tipo: 'casa', o: r() }); }
  ed.sort((a, b) => a.y - b.y);
  return ed;
})();
// il Templo Mayor: quattro gradoni, due scalinate, i sacelli di Tlaloc (azzurro) e di Huitzilopochtli (rosso)
function templo(g, x, y, sc, w, a, s, fuoco = 0) {
  const pieno = new Path2D(), ter = new Path2D(), sca = new Path2D();
  for (let i = 0; i < 4; i++) { const h0 = (0.14 - i * 0.022) * sc, h1 = h0 - 0.008 * sc, y0 = y - i * 0.032 * sc, y1 = y0 - 0.032 * sc; pieno.moveTo(x - h0, y0); pieno.lineTo(x - h1, y1); pieno.lineTo(x + h1, y1); pieno.lineTo(x + h0, y0); pieno.closePath(); ter.moveTo(x - h1, y1); ter.lineTo(x + h1, y1); }
  for (const sx of [-1, 1]) { for (let i = 0; i < 12; i++) { const yy = y - i * 0.128 * sc / 12; sca.moveTo(x + sx * 0.012 * sc, yy); sca.lineTo(x + sx * 0.05 * sc, yy); } }
  const top = y - 0.128 * sc, sac = new Path2D(), tl = new Path2D(), hu = new Path2D();
  sac.rect(x - 0.05 * sc, top - 0.04 * sc, 0.036 * sc, 0.04 * sc); sac.rect(x + 0.014 * sc, top - 0.04 * sc, 0.036 * sc, 0.04 * sc);
  for (let i = 0; i < 4; i++) { tl.moveTo(x - 0.05 * sc, top - (0.034 - i * 0.007) * sc); tl.lineTo(x - 0.014 * sc, top - (0.034 - i * 0.007) * sc); }
  for (let i = 0; i < 4; i++) { hu.moveTo(x + 0.02 * sc + i * 0.009 * sc + 0.003 * sc, top - 0.033 * sc); hu.arc(x + 0.02 * sc + i * 0.009 * sc, top - 0.033 * sc, 0.003 * sc, 0, TAU); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(8,4,10,${a})`; g.fill(pieno); g.fill(sac);
  neon(g, pieno, hsl(42, 100, 58), w, a * (0.6 + s.bassi * 0.3), false);
  neon(g, ter, hsl(30, 100, 58), w * 0.7, a * 0.5, false);
  neon(g, sca, hsl(175, 100, 55), w * 0.5, a * 0.5, false);
  neon(g, sac, hsl(190, 100, 60), w * 0.8, a * 0.8, false);
  neon(g, tl, hsl(200, 100, 65), w * 0.6, a * 0.7, false);
  neon(g, hu, hsl(355, 100, 60), w * 0.6, a * 0.8, false);
  if (fuoco > 0.01) M.fuoco(g, x, top - 0.045 * sc, 0.05 * sc * fuoco, s.t, s, w * 0.8, fuoco);
}
// i tracciati fissi del lago (vulcani, strade sull'acqua, chinampas), preparati una volta sola
const VULCANI = (() => { const v = new Path2D(); v.moveTo(0.2, OR); v.lineTo(0.55, OR - 0.11); v.lineTo(0.6, OR - 0.115); v.lineTo(0.95, OR - 0.02); v.lineTo(1.05, OR - 0.065); v.lineTo(1.15, OR - 0.075); v.lineTo(1.3, OR - 0.06); v.lineTo(1.45, OR - 0.07); v.lineTo(1.7, OR); v.closePath(); return v; })();
const STRADE = (() => { const strade = new Path2D();
  strade.moveTo(-0.2, OR + 0.035); strade.lineTo(-2.2, OR + 0.07); strade.moveTo(-0.2, OR + 0.042); strade.lineTo(-2.2, OR + 0.085);
  strade.moveTo(-0.16, OR + 0.04); strade.lineTo(-0.6, 0.75); strade.moveTo(-0.1, OR + 0.04); strade.lineTo(-0.44, 0.75);
  strade.moveTo(-0.05, OR + 0.03); strade.lineTo(1.5, OR + 0.012); strade.moveTo(-0.05, OR + 0.036); strade.lineTo(1.5, OR + 0.02);
  return strade; })();
const [CHIN, ORTI] = (() => { const chin = new Path2D(), orti = new Path2D();
  for (let i = 0; i < 30; i++) { const x = -1.3 + i * 0.085 + (i % 3) * 0.01, y = OR + 0.055 + (i % 4) * 0.018, l = 0.06, h = 0.008 + (i % 4) * 0.003; if (Math.abs(x + 0.12) < 0.25) continue; chin.rect(x, y, l, h); for (let q = 0; q < 4; q++) { orti.moveTo(x + 0.01 + q * 0.014, y); orti.lineTo(x + 0.012 + q * 0.014, y - 0.006); } }
  return [chin, orti]; })();
// il lago con la città. o: { cresci(i) 0-1, luci(i) 0-1, templo 0-1, fuocoT, vulcani, notte }
function lago(g, L, A, U, s, ts, o) {
  const { cx = 0, cy = 0, z = 1, cielo, stelle = 0, cresci = () => 1, luci = () => 0.5, tm = 1, fuocoT = 0 } = o;
  const k = U * z, oriz = A / 2 + (OR - cy) * k;
  M.cielo(g, L, A, cielo, oriz);
  M.stelle(g, L, A, oriz, stelle, s, 61, 160);
  if (o.cieloExtra) o.cieloExtra(k);
  // i vulcani lontani: il Popocatépetl che fuma e l'Iztaccíhuatl, la «donna addormentata»
  { const kv = U * Math.pow(z, 0.3); M.vista(g, L, A, kv, cx * 0.3, cy * 0.3);
    const v = VULCANI;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(8,6,18,.95)'; g.fill(v);
    neon(g, v, hsl(210, 60, 80), w0(U) / kv, 0.35, false);
    const fumo = new Path2D(); for (let i = 0; i < 3; i++) { const q = (s.t * 0.05 + i / 3) % 1; fumo.moveTo(0.575 + q * 0.05, OR - 0.12 - q * 0.08); fumo.quadraticCurveTo(0.6 + q * 0.12, OR - 0.15 - q * 0.1, 0.62 + q * 0.18, OR - 0.13 - q * 0.14); }
    neon(g, fumo, hsl(260, 40, 70), w0(U) / kv, 0.2, false); }
  // l'acqua con i riflessi delle luci
  const rifl = [];
  if (fuocoT > 0.01) rifl.push([L / 2 + (-0.12 - cx) * k, 30, 0.7 * fuocoT]);
  M.acqua(g, L, A, oriz, s, s.t, { h: 215, luce: cielo[8], riflessi: rifl, a: 0.9 });
  M.vista(g, L, A, k, cx, cy);
  const w = w0(U) / k;
  // le strade sull'acqua e le chinampas (gli orti galleggianti)
  const cres0 = cresci(-1);
  neon(g, STRADE, hsl(40, 100, 55), w, 0.55 * cres0, false);
  neon(g, CHIN, hsl(150, 100, 45), w * 0.7, 0.4 * cres0, false); neon(g, ORTI, hsl(110, 100, 55), w * 0.6, 0.45 * cres0, false);
  // gli edifici che sorgono
  CITTA.forEach((e, i) => {
    const q = cresci(i); if (q <= 0.01) return;
    const p = new Path2D(), hgt = e.s * (e.tipo === 'piramide' ? 0.9 : 0.5) * q;
    if (e.tipo === 'piramide') { for (let j = 0; j < 3; j++) { const h0 = e.s * (0.6 - j * 0.15), y0 = e.y - j * hgt / 3; p.moveTo(e.x - h0, y0); p.lineTo(e.x - h0 + 0.006, y0 - hgt / 3); p.lineTo(e.x + h0 - 0.006, y0 - hgt / 3); p.lineTo(e.x + h0, y0); } p.rect(e.x - e.s * 0.12, e.y - hgt - e.s * 0.15 * q, e.s * 0.24, e.s * 0.15 * q); }
    else p.rect(e.x - e.s * 0.5, e.y - hgt, e.s, hgt);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,3,12,.96)'; g.fill(p);
    neon(g, p, e.tipo === 'piramide' ? hsl(40 + e.o * 20, 100, 58) : hsl(185 + e.o * 30, 100, 55), w * 0.7, 0.55 * q, false);
    const lu = luci(i) * q;
    if (lu > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, e.x + (e.o - 0.5) * e.s * 0.4, e.y - hgt * 0.5, 0.012 + e.s * 0.15, 28 + e.o * 20, lu * (0.6 + 0.4 * Math.sin(s.t * 3 + i))); g.globalCompositeOperation = 'source-over'; }
  });
  if (tm > 0.01) templo(g, -0.12, OR + 0.04, 1.6 * tm, w, Math.min(1, tm * 1.5), s, fuocoT);
  // le canoe con le lanterne
  const can = cresci(-2);
  if (can > 0.01) {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const y = OR + 0.09 + hash(i) * 0.25, d = (y - OR) * 3, x = ((hash(i + 4) * 3 + s.t * 0.02 * (i % 2 ? 1 : -1) * (0.5 + hash(i + 9))) % 3 + 3) % 3 - 1.5;
      const c = new Path2D(); c.moveTo(x - 0.04 * d, y); c.quadraticCurveTo(x, y + 0.012 * d, x + 0.04 * d, y); c.moveTo(x, y); c.lineTo(x + 0.01 * d, y - 0.03 * d);
      neon(g, c, hsl(35, 100, 60), w * 0.8, can * 0.6, false);
      luce(g, x + 0.01 * d, y - 0.032 * d, 0.02 * d, 35, can * (0.6 + s.alti * 0.4) * luci(100 + i));
    }
    g.globalCompositeOperation = 'source-over';
  }
}
const w0 = U => Math.max(1, U * 0.0026);
// il nopal sulla roccia: pale che spuntano una dopo l'altra, con le spine e i fichi rossi
const PALE = [[0, 0, 0, -1, 0.3], [-0.055, -0.1, -0.5, 0, 0.9], [0.06, -0.1, 0.45, 0, 1.3], [-0.1, -0.2, -0.3, 1, 1.8], [0.0, -0.21, 0.05, 1, 2.1], [0.11, -0.2, 0.35, 2, 2.4], [-0.05, -0.3, -0.15, 4, 2.9], [0.06, -0.3, 0.2, 4, 3.2]];
const NOP = [0.3, 0.36];
function nopal(g, s, ts, t0, w, a) {
  const roccia = new Path2D(); roccia.moveTo(NOP[0] - 0.22, NOP[1] + 0.05); roccia.quadraticCurveTo(NOP[0] - 0.15, NOP[1] - 0.05, NOP[0] - 0.03, NOP[1] - 0.04); roccia.quadraticCurveTo(NOP[0] + 0.1, NOP[1] - 0.07, NOP[0] + 0.22, NOP[1] + 0.05); roccia.closePath();
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(10,6,12,${a})`; g.fill(roccia);
  neon(g, roccia, hsl(280, 60, 60), w, a * 0.6, false);
  // il segno della pietra (tetl) inciso nella roccia
  const tetl = new Path2D(); for (let i = 0; i < 3; i++) { tetl.moveTo(NOP[0] - 0.08 + i * 0.06 + 0.012, NOP[1]); tetl.arc(NOP[0] - 0.08 + i * 0.06, NOP[1], 0.012, 0, TAU); }
  neon(g, tetl, hsl(300, 80, 60), w * 0.6, a * 0.4, false);
  g.globalCompositeOperation = 'lighter';
  for (const [dx, dy, an, , dt] of PALE) {
    const q = morbido(ts, t0 + dt, t0 + dt + 0.9) * a; if (q <= 0.01) continue;
    const x = NOP[0] + dx * 0.85, y = NOP[1] - 0.06 + dy * 0.85, rx = 0.039 * q, ry = 0.056 * q, p = new Path2D();
    p.ellipse(x, y, rx, ry, an, 0, TAU);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(2,14,6,${0.9 * q})`; g.fill(p);
    neon(g, p, hsl(120, 100, 48), w, q * (0.7 + s.medi * 0.3), false);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) { const aa = i * 1.7 + an, r = 0.5 + 0.3 * hash(i + dx * 100); luce(g, x + Math.cos(aa) * rx * r, y + Math.sin(aa) * ry * r, 0.006, 90, q * 0.7); }
    for (let i = 0; i < 2; i++) { const aa = -Math.PI / 2 + an + (i ? 0.5 : -0.5), fx = x + Math.cos(aa) * rx * 0.95, fy = y + Math.sin(aa) * ry * 0.95; luce(g, fx, fy - 0.008, 0.02, 350, q * (0.5 + s.bassi * 0.4)); }
  }
  g.globalCompositeOperation = 'source-over';
}
const CIELO_L = [[13, 248, 60, 4, 290, 55, 12, 15, 85, 32], [20, 238, 60, 9, 315, 55, 26, 32, 100, 55], [30, 230, 60, 13, 325, 55, 32, 40, 100, 60],
  [40, 250, 60, 7, 300, 60, 20, 12, 95, 42], [42, 252, 60, 5, 290, 60, 14, 5, 85, 32],
  [71, 250, 60, 2, 255, 55, 5, 245, 50, 9], [86, 250, 60, 2, 255, 55, 5, 245, 50, 9], [93, 240, 60, 6, 285, 55, 18, 20, 90, 38], [100, 220, 60, 16, 310, 55, 34, 40, 100, 58]];

// ---------------- I · da Aztlán (0-13) ----------------
// i tracciati fissi di Aztlán (terraferma, erba, isola, capanne), preparati una volta sola
const AZ = (() => {
  const terra = new Path2D(); terra.moveTo(-2, 0.27); for (let i = 0; i <= 50; i++) terra.lineTo(-2 + i * 0.09, 0.25 + 0.02 * Math.sin(i * 1.3) + 0.012 * Math.sin(i * 3.1)); terra.lineTo(3, 1); terra.lineTo(-2, 1); terra.closePath();
  const erba = new Path2D(); for (let i = 0; i < 60; i++) { const x = -1.6 + i * 0.07 + hash(i) * 0.03, y = 0.25 + 0.02 * Math.sin((x + 2) / 0.09 * 1.3); erba.moveTo(x, y + 0.01); erba.lineTo(x - 0.01, y - 0.02); erba.moveTo(x, y + 0.01); erba.lineTo(x + 0.012, y - 0.015); }
  const isola = new Path2D(); isola.moveTo(-1.1, OR + 0.07); isola.quadraticCurveTo(-0.75, OR - 0.02, -0.35, OR + 0.07); isola.closePath();
  const capanne = new Path2D();
  for (let i = 0; i < 4; i++) { const x = -0.95 + i * 0.13, y = OR + 0.035 - Math.sin((i + 0.5) / 4 * Math.PI) * 0.03; capanne.moveTo(x - 0.03, y); capanne.lineTo(x - 0.03, y - 0.03); capanne.lineTo(x, y - 0.06); capanne.lineTo(x + 0.03, y - 0.03); capanne.lineTo(x + 0.03, y); }
  return { terra, erba, isola, capanne };
})();
const CAMMINO = u => [lerp(-0.45, 1.4, u), 0.36 - 0.05 * u + 0.04 * Math.sin(u * 9)];
function aztlan(g, L, A, U, s, ts, w0v) {
  const cx = lerp(-0.25, 0.65, morbido(ts, 4, 13)), k = U * 1.1, oriz = A / 2 + OR * k;
  M.cielo(g, L, A, [245, 60, 4, 260, 55, 10, 230, 50, 20], oriz);
  M.stelle(g, L, A, oriz, 1, s, 63, 150);
  M.acqua(g, L, A, oriz, s, s.t, { h: 210, luce: 18 });
  M.vista(g, L, A, k, cx, 0);
  const w = w0v / k;
  // la terraferma in primo piano, dove comincia il cammino
  const { terra, erba, isola } = AZ;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(10,5,6,.98)'; g.fill(terra);
  neon(g, terra, hsl(30, 100, 50), w, 0.45 + s.bassi * 0.2, false);
  neon(g, erba, hsl(80, 100, 45), w * 0.6, 0.35, false);
  // l'isola di Aztlán con le capanne di canne e gli aironi
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(4,8,8,.95)'; g.fill(isola); neon(g, isola, hsl(160, 100, 50), w, 0.6, false);
  const capanne = AZ.capanne, canne = new Path2D();
  for (let i = 0; i < 40; i++) { const x = -1.1 + i * 0.02, y = OR + 0.06 + 0.012 * Math.sin(i); canne.moveTo(x, y); canne.lineTo(x + 0.008 * Math.sin(s.t + i), y - 0.04 - 0.03 * hash(i)); }
  neon(g, capanne, hsl(42, 100, 58), w, 0.6, false); neon(g, canne, hsl(130, 100, 50), w * 0.6, 0.5 + s.medi * 0.3, false);
  for (let i = 0; i < 3; i++) airone(g, -0.6 + i * 0.09, OR + 0.06, 0.13, s.t, w, 0.8, i * 2);
  // gli aironi in volo sopra il lago
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) { const x = -0.8 + ((s.t * 0.04 + i * 0.3) % 1.6), y = -0.2 - 0.05 * i, fl = Math.sin(s.t * 3 + i), p = new Path2D(); p.moveTo(x - 0.04, y - 0.025 * fl); p.quadraticCurveTo(x - 0.015, y - 0.01, x, y); p.quadraticCurveTo(x + 0.015, y - 0.01, x + 0.04, y - 0.025 * fl); p.moveTo(x, y); p.lineTo(x + 0.03, y - 0.006); neon(g, p, 'hsl(195,60%,88%)', w * 0.8, 0.6, false); }
  // le orme del cammino, guidate dal colibrì
  const fino = morbido(ts, 3.5, 12.8), orme = new Path2D();
  const N = 34;
  for (let i = 0; i < N; i++) {
    const u = i / N; if (u > fino) break;
    const [x, y] = CAMMINO(u), [x2, y2] = CAMMINO(u + 0.01), an = Math.atan2(y2 - y, x2 - x), sx = i % 2 ? 1 : -1;
    orma(orme, x - Math.sin(an) * 0.015 * sx, y + Math.cos(an) * 0.015 * sx, an, 0.04, sx);
  }
  neon(g, orme, hsl(44, 100, 60), w * 0.8, 0.8 + s.colpo * 0.3, false);
  const [hx, hy] = CAMMINO(Math.min(1, fino + 0.03));
  if (ts > 3) colibri(g, hx + 0.03, hy - 0.12 + 0.012 * Math.sin(s.t * 3), 0.11, 1, s.t, w, morbido(ts, 3, 4.5));
  M.scintille(g, hx - 0.03, hy - 0.12, ts, 3.5, 9.5, 90, 21, 0.01, 0.8, 0.03);
}

// ---------------- II-III · l'aquila sul nopal e Tenochtitlan (13-42) ----------------
function fondazione(g, L, A, U, s, ts, w0v) {
  const zoom = morbido(ts, 27, 34.5);
  const cx = lerp(NOP[0], 0.0, zoom), cy = lerp(-0.02, 0.04, zoom), z = lerp(1.45, 0.95, zoom);
  const ordine = i => i < 0 ? morbido(ts, 27.5, 30) : (CITTA[i].x + 1.4) / 2.8;
  lago(g, L, A, U, s, ts, { cx, cy, z, cielo: curva(CIELO_L, ts), stelle: 0.3 * (1 - morbido(ts, 13, 20)) + morbido(ts, 38, 42) * 0.6,
    cresci: i => i < 0 ? morbido(ts, 27.5, 31) : morbido(ts, 28.5 + ordine(i) * 6 + hash(i) * 1.5, 29.5 + ordine(i) * 6 + hash(i) * 1.5),
    luci: i => morbido(ts, 36 + hash(i * 3) * 4, 37 + hash(i * 3) * 4), tm: morbido(ts, 30, 34), fuocoT: morbido(ts, 37, 39) });
  const k = U * z; M.vista(g, L, A, k, cx, cy);
  const w = w0v / k;
  nopal(g, s, ts, 13.3, w, 1);
  // l'aquila arriva e si posa sulla pala più alta
  const arr = morbido(ts, 16.5, 20.3), dove = [lerp(-0.9, NOP[0], arr), lerp(-0.45, NOP[1] - 0.44, arr) - Math.sin(arr * Math.PI) * 0.1];
  // le ali passano piano dal battito alla posa (prima a 20,3 s scattavano di colpo)
  const posa = morbido(ts, 19.7, 20.6), f = lerp(Math.sin(ts * 7), lerp(0.85, 0.5, morbido(ts, 22, 26)) + 0.1 * Math.sin(s.t * 1.3) + s.colpo * 0.15, posa);
  if (ts > 16.4) aquila(g, dove[0], dove[1], lerp(0.12, 0.17, arr), s.t, f, s, w, morbido(ts, 16.4, 17.5), morbido(ts, 18, 20));
  if (ts > 20 && ts < 24) { g.globalCompositeOperation = 'lighter'; luce(g, NOP[0], NOP[1] - 0.45, 0.4, 45, M.finestra(ts, 20.3, 23.5, 1.5) * 0.4); g.globalCompositeOperation = 'source-over'; }
}

// ---------------- IV · il Quinto Sole a Teotihuacan (42-57) ----------------
const PIR_TEO = new Map();   // tracciati e sfumatura di ogni piramide, preparati una volta sola
function piramideTeo(g, x, y, hw, h, n, w, a, s) {
  const chiave = `${x},${y},${hw},${h},${n}`;
  let P = PIR_TEO.get(chiave);
  if (!P) {
    const p = new Path2D(), ter = new Path2D();
    for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, h0 = hw * (1 - u0 * 0.62), h1 = hw * (1 - u1 * 0.62) + 0.012, y0 = y - h * u0, y1 = y - h * u1; p.moveTo(x - h0, y0); p.lineTo(x - h1, y1); p.lineTo(x + h1, y1); p.lineTo(x + h0, y0); p.closePath(); ter.moveTo(x - h1, y1); ter.lineTo(x + h1, y1); }
    const sc = new Path2D(); sc.moveTo(x - hw * 0.08, y); sc.lineTo(x - hw * 0.05, y - h); sc.moveTo(x + hw * 0.08, y); sc.lineTo(x + hw * 0.05, y - h);
    const gr = g.createLinearGradient(x - hw, 0, x + hw, 0); gr.addColorStop(0, 'rgba(30,10,8,.97)'); gr.addColorStop(1, 'rgba(10,4,12,.97)');
    PIR_TEO.set(chiave, P = { p, ter, sc, gr });
  }
  const { p, ter, sc, gr } = P;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = gr; g.fill(p);
  neon(g, p, hsl(25, 100, 55), w, a * (0.5 + s.bassi * 0.3), false); neon(g, ter, hsl(38, 100, 60), w * 0.7, a * 0.5, false); neon(g, sc, hsl(180, 100, 55), w * 0.7, a * 0.5, false);
}
const TEO = (() => {   // la Via dei Morti, il suolo e la sua riga, preparati una volta sola
  const via = new Path2D(); via.moveTo(-0.08, 0.6); via.lineTo(0.12, 0.15); via.moveTo(0.2, 0.6); via.lineTo(0.2, 0.15);
  const suolo = new Path2D(); suolo.rect(-3, 0.15, 6, 2);
  const linea = new Path2D(); linea.moveTo(-3, 0.15); linea.lineTo(3, 0.15);
  return { via, suolo, linea };
})();
function quintoSole(g, L, A, U, s, ts, w0v) {
  const z = lerp(1.15, 1, morbido(ts, 42, 47)), k = U * z, oriz = A / 2 + 0.15 * k, alba = morbido(ts, 50.5, 55);
  M.cielo(g, L, A, [lerp(250, 235, alba), 60, lerp(2, 9, alba), lerp(260, 300, alba), 55, lerp(5, 22, alba), lerp(250, 20, alba), lerp(50, 90, alba), lerp(9, 40, alba)], oriz);
  M.stelle(g, L, A, oriz, 1 - alba * 0.7, s, 67, 150);
  M.vista(g, L, A, k, 0, 0);
  const w = w0v / k;
  // il sole nuovo che sorge a destra, la luna a sinistra (il coniglio la spegne)
  const sorge = morbido(ts, 50.5, 54.5), luna = morbido(ts, 51.5, 55), coniglio = morbido(ts, 54.3, 55.3);
  M.sole(g, 0.68, lerp(0.2, -0.2, sorge), 0.08, s.t, s, w, sorge, lerp(10, 40, sorge), 36);
  if (luna > 0.01) {
    const lx = -0.72, ly = lerp(0.2, -0.22, luna), sp = 1 - 0.55 * coniglio;
    g.globalCompositeOperation = 'lighter'; luce(g, lx, ly, 0.5 * sp, 205, 0.5 * luna * sp); g.globalCompositeOperation = 'source-over';
    g.fillStyle = `hsla(205,40%,${lerp(92, 72, coniglio)}%,${luna})`; g.beginPath(); g.arc(lx, ly, 0.075, 0, TAU); g.fill();
    if (coniglio > 0.01) {   // il coniglio sulla Luna, di profilo, accovacciato
      const c = new Path2D();
      c.ellipse(lx + 0.005, ly + 0.018, 0.03, 0.022, -0.2, 0, TAU);
      c.moveTo(lx - 0.025 + 0.014, ly - 0.012); c.ellipse(lx - 0.025, ly - 0.012, 0.014, 0.012, 0, 0, TAU);
      c.moveTo(lx - 0.022, ly - 0.022); c.quadraticCurveTo(lx - 0.01, ly - 0.06, lx + 0.008, ly - 0.058); c.quadraticCurveTo(lx - 0.008, ly - 0.04, lx - 0.016, ly - 0.022);
      g.fillStyle = `hsla(220,30%,45%,${coniglio * 0.7})`; g.fill(c);
      neon(g, c, hsl(215, 60, 40), w * 0.6, coniglio * 0.6, false);
    }
  }
  g.globalCompositeOperation = 'lighter'; luce(g, 0.06, 0.25, 0.9, 25, 0.25 + s.bassi * 0.2); g.globalCompositeOperation = 'source-over';
  piramideTeo(g, -0.48, 0.15, 0.42, 0.3, 5, w, 1, s);
  piramideTeo(g, 0.38, 0.13, 0.2, 0.17, 4, w, 0.8, s);
  // la Via dei Morti
  const { via, suolo, linea } = TEO;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,3,6,.98)'; g.fill(suolo);
  neon(g, via, hsl(42, 100, 55), w, 0.5, false);
  neon(g, linea, hsl(30, 100, 50), w, 0.5, false);
  // il fuoco divino e gli dèi (luci in cerchio)
  const F = [0.06, 0.31], salto1 = morbido(ts, 47.5, 48.5), salto2 = morbido(ts, 49, 50);
  const fiamma = 0.12 + 0.1 * morbido(ts, 42.5, 45) + 0.25 * (M.finestra(ts, 48.3, 49.2, 0.8) + M.finestra(ts, 49.8, 50.7, 0.8)) - 0.08 * morbido(ts, 52, 56);
  M.fuoco(g, F[0], F[1], fiamma, s.t, s, w, 1);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const an = i / 9 * TAU + 0.3, sx = F[0] + Math.cos(an) * 0.34, sy = F[1] + Math.sin(an) * 0.07 + 0.03;
    let x = sx, y = sy, a = 1 - morbido(ts, 54.8, 56.5) * 0.8;
    if (i === 0) { const prova = Math.abs(Math.sin(Math.max(0, ts - 44) * Math.PI / 0.75)) * (ts < 47 ? 0.55 : 0); x = lerp(sx, F[0], prova); y = lerp(sy, F[1], prova); }   // Tecciztecatl ci prova quattro volte e si ritrae
    if (i === 0 && salto2 > 0) { x = lerp(sx, F[0], salto2); y = lerp(sy, F[1], salto2) - Math.sin(salto2 * Math.PI) * 0.15; a *= 1 - morbido(ts, 49.7, 50); }
    if (i === 4 && salto1 > 0) { x = lerp(sx, F[0], salto1); y = lerp(sy, F[1], salto1) - Math.sin(salto1 * Math.PI) * 0.2; a *= 1 - morbido(ts, 48.2, 48.5); }   // Nanahuatzin, il piccolo, salta per primo
    const h = i === 0 ? 205 : i === 4 ? 42 : 170 + i * 15, r = i === 4 ? 0.016 : 0.022;
    luce(g, x, y, r * 2.4, h, a * (0.6 + s.medi * 0.4));
    luce(g, x, y, r, h, a);
  }
  // il coniglio lanciato verso la Luna
  const lancio = morbido(ts, 53.6, 54.4);
  if (lancio > 0 && lancio < 1) luce(g, lerp(F[0] + 0.2, -0.72, lancio), lerp(F[1], -0.22, lancio) - Math.sin(lancio * Math.PI) * 0.25, 0.02, 205, 1);
  g.globalCompositeOperation = 'source-over';
}

// ---------------- V · la Pietra del Sole (57-71) ----------------
// i 20 segni dei giorni come glifi semplici (ornamentali, non copiati segno per segno)
function glifo(p, P, i) {
  const c = (u, v, r, n = 12) => { for (let j = 0; j <= n; j++) { const a = j / n * TAU, q = P(u + Math.cos(a) * r, v + Math.sin(a) * r); j ? p.lineTo(...q) : p.moveTo(...q); } };
  const l = (a, b, c2, d) => { p.moveTo(...P(a, b)); p.lineTo(...P(c2, d)); };
  switch (i % 10) {
    case 0: for (let j = 0; j <= 20; j++) { const a = j / 20 * 4 * Math.PI, r = 0.7 * (1 - j / 22), q = P(Math.cos(a) * r, Math.sin(a) * r); j ? p.lineTo(...q) : p.moveTo(...q); } break;   // vento
    case 1: c(0, 0, 0.7); c(0, 0, 0.25); break;                                                 // occhio
    case 2: for (let k = -1; k <= 1; k++) { for (let j = 0; j <= 12; j++) { const u = -0.8 + j / 12 * 1.6, q = P(u, k * 0.45 + 0.15 * Math.sin(u * 6)); j ? p.lineTo(...q) : p.moveTo(...q); } } break;   // acqua
    case 3: for (let k = 0; k < 4; k++) c(Math.cos(k * Math.PI / 2) * 0.4, Math.sin(k * Math.PI / 2) * 0.4, 0.28, 8); c(0, 0, 0.18, 8); break;   // fiore
    case 4: l(-0.7, -0.7, 0.7, 0.7); l(-0.7, 0.7, 0.7, -0.7); c(0, 0, 0.25, 8); break;           // movimento
    case 5: l(-0.7, 0.7, -0.7, -0.1); l(-0.7, -0.1, 0, -0.7); l(0, -0.7, 0.7, -0.1); l(0.7, -0.1, 0.7, 0.7); l(-0.25, 0.7, -0.25, 0.2); l(0.25, 0.2, 0.25, 0.7); l(-0.25, 0.2, 0.25, 0.2); break;   // casa
    case 6: for (let k = -2; k <= 2; k++) l(k * 0.3, 0.8, k * 0.3 + 0.1, -0.8); break;           // canna
    case 7: { p.moveTo(...P(0, -0.85)); p.quadraticCurveTo(...P(0.7, 0), ...P(0, 0.85)); p.quadraticCurveTo(...P(-0.7, 0), ...P(0, -0.85)); l(-0.25, 0, 0.25, 0); break; }   // selce
    case 8: for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) c(a * 0.45, b * 0.45, 0.1, 6); break;   // pioggia
    default: for (let j = 0; j <= 16; j++) { const u = j / 16, q = P(-0.7 + u * 1.4, 0.5 * Math.sin(u * TAU)); j ? p.lineTo(...q) : p.moveTo(...q); } c(0.75, 0, 0.12, 6);   // serpente
  }
}
// l'anello dei venti giorni e quello dei quadretti, a rotazione zero (si disegnano ruotati): preparati una volta sola
const GIORNI = (() => { const p = new Path2D();
  for (let i = 0; i < 20; i++) { const an = -Math.PI / 2 + i / 20 * TAU, rc = 0.2, b = 0.017, c = Math.cos(an), sn = Math.sin(an);
    const P = (u, v) => [c * (rc - v * b) - sn * u * b, sn * (rc - v * b) + c * u * b];
    glifo(p, P, i); p.moveTo(c * 0.172, sn * 0.172); p.lineTo(c * 0.228, sn * 0.228); }
  return p; })();
const QUADRETTI = (() => { const p = new Path2D();
  for (let i = 0; i < 40; i++) { const an = i / 40 * TAU, c = Math.cos(an), sn = Math.sin(an), rc = 0.25;
    for (const [u, v] of [[0, 0], [-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) { const x = c * (rc + v * 0.012) - sn * u * 0.012, y = sn * (rc + v * 0.012) + c * u * 0.012; p.moveTo(x + 0.0025, y); p.arc(x, y, 0.0025, 0, TAU); } }
  return p; })();
const ANELLI = new Map();
let fondoPietra = null;   // lo sfondo sfumato, rifatto solo se cambia la tela
function pietraSole(g, L, A, U, s, ts, w0v) {
  const z = lerp(2.4, 1, morbido(ts, 57, 62.5)) * lerp(1, 0.9, morbido(ts, 68, 71)), k = U * z;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!fondoPietra || fondoPietra.L !== L || fondoPietra.A !== A || fondoPietra.g !== g) {
    const sf = g.createRadialGradient(L / 2, A / 2, 0, L / 2, A / 2, Math.max(L, A) * 0.7);
    sf.addColorStop(0, hsl(20, 70, 8)); sf.addColorStop(0.5, hsl(300, 60, 4)); sf.addColorStop(1, hsl(250, 60, 2));
    fondoPietra = { L, A, g, sf };
  }
  g.fillStyle = fondoPietra.sf; g.fillRect(0, 0, L, A);
  M.vista(g, L, A, k, 0, 0);
  const w = w0v / k, ap = i => morbido(ts, 57.3 + i * 0.75, 58.6 + i * 0.75), T = s.t, pul = 1 + s.colpo * 0.06;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(14,8,10,.9)'; g.beginPath(); g.arc(0, 0, 0.47, 0, TAU); g.fill();
  g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, 0.9, 30, 0.2 + s.bassi * 0.2);
  const anello = (r, h, a, wl = 1) => { let p = ANELLI.get(r); if (!p) { p = new Path2D(); p.arc(0, 0, r, 0, TAU); ANELLI.set(r, p); } neon(g, p, hsl(h, 100, 58), w * wl, a, false); };
  // il volto al centro: lingua a coltello d'ossidiana, orecchini, la fascia sulla fronte
  { const a = ap(0), v = new Path2D(), x = new Path2D();
    v.moveTo(-0.045, -0.04); v.lineTo(-0.012, -0.03); v.moveTo(0.045, -0.04); v.lineTo(0.012, -0.03);
    v.moveTo(-0.04, -0.015); v.quadraticCurveTo(-0.025, -0.03, -0.01, -0.015); v.quadraticCurveTo(-0.025, -0.005, -0.04, -0.015);
    v.moveTo(0.04, -0.015); v.quadraticCurveTo(0.025, -0.03, 0.01, -0.015); v.quadraticCurveTo(0.025, -0.005, 0.04, -0.015);
    v.moveTo(-0.006, -0.01); v.lineTo(-0.01, 0.015); v.lineTo(0.01, 0.015); v.lineTo(0.006, -0.01);
    v.moveTo(-0.022, 0.025); v.lineTo(0.022, 0.025);
    x.moveTo(-0.012, 0.025); x.lineTo(0, 0.07 + 0.008 * s.bassi); x.lineTo(0.012, 0.025); for (let i = 1; i < 4; i++) { x.moveTo(-0.012 + i * 0.003, 0.025 + i * 0.011); x.lineTo(0.012 - i * 0.003, 0.025 + i * 0.011); }
    for (const sg of [-1, 1]) { v.moveTo(sg * 0.06 + 0.012, 0.0); v.arc(sg * 0.06, 0, 0.012, 0, TAU); v.moveTo(sg * 0.06, 0.012); v.lineTo(sg * 0.06, 0.035); }
    v.moveTo(-0.055, -0.055); v.quadraticCurveTo(0, -0.075, 0.055, -0.055); v.moveTo(0.008, -0.075); v.arc(0, -0.075, 0.008, 0, TAU);
    neon(g, v, hsl(44, 100, 62), w * 0.9, a, false); neon(g, x, hsl(175, 100, 60), w * 0.9, a * (0.8 + s.colpo * 0.5), true);
    luce(g, -0.025, -0.016, 0.012, 50, a * (0.5 + s.colpo)); luce(g, 0.025, -0.016, 0.012, 50, a * (0.5 + s.colpo));
    anello(0.085, 44, a * 0.8); }
  // Nahui Ollin: i quattro riquadri delle ere passate, agli angoli, e le mani con gli artigli ai lati
  { const a = ap(1), p = new Path2D(), r1 = T * 0.04;
    for (let q = 0; q < 4; q++) { const an = Math.PI / 4 + q * Math.PI / 2 + r1, cx = Math.cos(an) * 0.13, cy = Math.sin(an) * 0.13, c = Math.cos(an), sn = Math.sin(an), P = (u, v) => [cx + (u * c - v * sn) * 0.035, cy + (u * sn + v * c) * 0.035];
      M.linea(p, [P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], true); glifo(p, (u, v) => P(u * 0.75, v * 0.75), [0, 2, 9, 3][q]); }
    for (const sg of [-1, 1]) { const x0 = sg * 0.12; p.moveTo(x0, -0.025); p.lineTo(x0 + sg * 0.03, 0); p.lineTo(x0, 0.025); for (let i = -1; i <= 1; i++) { p.moveTo(x0 + sg * 0.03, i * 0.012); p.quadraticCurveTo(x0 + sg * 0.045, i * 0.014, x0 + sg * 0.04, i * 0.02 + 0.008); } }
    neon(g, p, hsl(178, 100, 55), w * 0.8, a * (0.7 + s.medi * 0.3), false);
    anello(0.17, 44, a * 0.8); }
  // l'anello dei venti giorni
  { const a = ap(2);
    g.save(); g.rotate(-T * 0.05); neon(g, GIORNI, hsl(44, 100, 60), w * 0.7, a * (0.65 + s.alti * 0.4), false); g.restore();
    anello(0.232, 355, a * 0.7); }
  // i quadretti con i cinque punti
  { const a = ap(3);
    g.save(); g.rotate(T * 0.07); neon(g, QUADRETTI, hsl(178, 100, 60), w * 0.6, a * 0.8, false); g.restore();
    anello(0.268, 44, a * 0.7); }
  // i raggi del sole: otto grandi e otto piccoli
  { const a = ap(4), p = new Path2D(), r4 = -T * 0.03;
    for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + r4, big = i % 2 === 0, l = (big ? 0.36 : 0.32) * (1 + (big ? s.v[(i * 3) % 48] * 0.08 : 0)), sp = big ? 0.06 : 0.04;
      p.moveTo(Math.cos(an - sp) * 0.27, Math.sin(an - sp) * 0.27); p.lineTo(Math.cos(an) * l, Math.sin(an) * l); p.lineTo(Math.cos(an + sp) * 0.27, Math.sin(an + sp) * 0.27);
      if (big) { p.moveTo(Math.cos(an - sp * 0.5) * 0.28, Math.sin(an - sp * 0.5) * 0.28); p.lineTo(Math.cos(an) * (l - 0.03), Math.sin(an) * (l - 0.03)); p.lineTo(Math.cos(an + sp * 0.5) * 0.28, Math.sin(an + sp * 0.5) * 0.28); } }
    neon(g, p, hsl(40, 100, 60), w, a * (0.75 + s.bassi * 0.4) * pul, false);
    anello(0.375, 30, a * 0.8, 1.2); }
  // i due serpenti di fuoco (Xiuhcoatl) che abbracciano la pietra: code in alto, teste che si guardano in basso
  { const a = ap(5), p = new Path2D(), fiamme = new Path2D();
    for (const sg of [-1, 1]) {
      for (let d = -82; d <= 70; d += 7) {
        const an0 = (sg > 0 ? d : 180 - d) * Math.PI / 180, an1 = (sg > 0 ? d + 6 : 180 - d - 6) * Math.PI / 180;
        const q = (r, an) => [Math.cos(an) * r, Math.sin(an) * r];
        M.linea(p, [q(0.39, an0), q(0.455, an0), q(0.455, an1), q(0.39, an1)], true);
        const am = (an0 + an1) / 2, fl = 0.475 + 0.012 * Math.sin(T * 4 + d) + s.v[(d + 90) % 48] * 0.012;
        fiamme.moveTo(...q(0.455, an0)); fiamme.lineTo(...q(fl, am)); fiamme.lineTo(...q(0.455, an1));
      }
      // la testa: fauci aperte verso l'altra
      const an = (sg > 0 ? 78 : 102) * Math.PI / 180, hx = Math.cos(an) * 0.42, hy = Math.sin(an) * 0.42, d = -sg;
      p.moveTo(hx, hy - 0.035); p.lineTo(hx + d * 0.06, hy - 0.04); p.lineTo(hx + d * 0.075, hy - 0.01); p.lineTo(hx + d * 0.03, hy - 0.005); p.lineTo(hx + d * 0.07, hy + 0.02); p.lineTo(hx + d * 0.065, hy + 0.04); p.lineTo(hx, hy + 0.035);
      p.moveTo(hx + d * 0.03 + 0.007, hy - 0.022); p.arc(hx + d * 0.03, hy - 0.022, 0.007, 0, TAU);
    }
    // la data in alto: 13 Canna
    p.rect(-0.03, -0.47, 0.06, 0.05); glifo(p, (u, v) => [u * 0.015, -0.445 + v * 0.015], 6);
    neon(g, p, hsl(175, 100, 55), w * 0.8, a * (0.7 + s.medi * 0.3), false);
    neon(g, fiamme, hsl(20, 100, 58), w * 0.8, a * (0.7 + s.alti * 0.5), false); }
  g.globalCompositeOperation = 'source-over';
}

// ---------------- VI-VII · il Fuoco Nuovo e l'alba (71-100) ----------------
const MONTE = [[0.42, OR + 0.01], [0.55, OR - 0.04], [0.68, OR - 0.1], [0.78, OR - 0.135], [0.86, OR - 0.12], [1.0, OR - 0.05], [1.2, OR + 0.01]];
const VETTA = [0.79, OR - 0.145];
// il sentiero delle torce: dalla riva su per il monte
const SALITA = u => { const pts = [[0.4, OR + 0.05], [0.55, OR - 0.025], [0.62, OR - 0.06], [0.72, OR - 0.09], [0.7, OR - 0.11], [VETTA[0], VETTA[1]]], f = clamp(u, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; };
// la corsa delle torce dalla vetta al Templo Mayor, lungo la strada sull'acqua
const DISCESA = u => { const pts = [VETTA, [0.55, OR - 0.025], [0.35, OR + 0.025], [-0.05, OR + 0.032], [-0.12, OR - 0.17]], f = clamp(u, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), q = f - i; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; };
function fuocoNuovo(g, L, A, U, s, ts, w0v) {
  const z = 1.05, cx = 0.1, cy = 0.0, k = U * z;
  const nuovo = morbido(ts, 80.5, 81.3), alba = morbido(ts, 92, 100);
  const dist = i => i >= 100 ? 0.5 : Math.abs(CITTA[i].x + 0.12) / 1.4;
  lago(g, L, A, U, s, ts, { cx, cy, z, cielo: curva(CIELO_L, ts), stelle: 1 - morbido(ts, 92, 99) * 0.8,
    cresci: () => 1, luci: i => morbido(ts, 91.5 + dist(i) * 4, 92.5 + dist(i) * 4), tm: 1, fuocoT: morbido(ts, 90.5, 91.5),
    cieloExtra: kk => {   // le Pleiadi che salgono verso il punto più alto del cielo
      M.vista(g, L, A, kk, cx, cy);
      const u = morbido(ts, 71, 80.5), px = lerp(-0.75, 0.05, u), py = lerp(-0.05, -0.43, u) - Math.sin(u * Math.PI) * 0.05;
      g.globalCompositeOperation = 'lighter';
      const P7 = [[0, 0], [0.025, -0.012], [0.05, 0.004], [0.035, 0.02], [0.012, 0.024], [-0.018, 0.012], [0.06, -0.02]];
      for (const [dx, dy] of P7) luce(g, px + dx, py + dy, 0.012 * (1 + s.alti * 0.5 + M.finestra(ts, 80, 81.5, 1)), 205, 0.9 * (1 - alba));
      g.globalCompositeOperation = 'source-over';
    } });
  M.vista(g, L, A, k, cx, cy);
  const w = w0v / k;
  // il monte della Stella (Huixachtlan) con il tempietto in cima
  const monte = M.linea(new Path2D(), MONTE, true);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,4,10,.98)'; g.fill(monte);
  neon(g, monte, hsl(280, 90, 55), w, 0.5 + s.bassi * 0.2, false);
  const tp = new Path2D(); tp.rect(VETTA[0] - 0.025, VETTA[1] - 0.025, 0.05, 0.025); neon(g, tp, hsl(42, 100, 58), w, 0.6, false);
  // la processione delle torce che sale
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 16; j++) {
    const u = clamp((ts - 72) / 8 - j * 0.035, 0, 1); if (ts < 72 || u <= 0 || ts > 86.5) continue;
    const [x, y] = SALITA(u); luce(g, x, y - 0.006, 0.012, 30, (0.7 + 0.3 * Math.sin(s.t * 9 + j)) * lerp(1, 0.4, clamp((u - 0.97) / 0.03, 0, 1)) * (1 - morbido(ts, 85.5, 86.5)));
  }
  // il fuoco nuovo sulla vetta, poi le torce che corrono a portarlo in città
  M.fuoco(g, VETTA[0], VETTA[1] - 0.025, 0.08 * nuovo * (1 + 0.4 * M.finestra(ts, 80.5, 82, 1)), s.t, s, w, nuovo);
  if (nuovo > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, VETTA[0], VETTA[1] - 0.05, 0.6, 25, M.finestra(ts, 80.4, 82.5, 1.2) * 0.8); }
  M.scintille(g, VETTA[0], VETTA[1] - 0.06, ts, 80.6, 6, 70, 33, 0.008, 1, 0.05);
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 10; j++) {
    const u = clamp((ts - 86) / 4.5 - j * 0.04, 0, 1); if (ts < 86 || u >= 1) continue;
    const [x, y] = DISCESA(u); luce(g, x, y - 0.006, 0.014, 32, 0.9 * (1 - morbido(u, 0.93, 1)));
  }
  // l'alba di un nuovo ciclo: il sole sorge dietro i vulcani con il «legame degli anni», 52 luci in cerchio
  const sole = morbido(ts, 94, 99.5);
  if (sole > 0.01) {
    const sx = 0.28, sy = lerp(OR - 0.01, -0.22, sole);
    M.sole(g, sx, sy, 0.065, s.t, s, w, sole, 38, 30);
    g.globalCompositeOperation = 'lighter';
    const n = Math.floor(morbido(ts, 94.5, 99) * 52);
    for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + i / 52 * TAU; luce(g, sx + Math.cos(an) * 0.15, sy + Math.sin(an) * 0.15, 0.008, i % 13 === 0 ? 355 : 45, 0.9); }
  }
  // il nopal resta lì davanti, al buio
  nopal(g, s, 100, 0, w, 0.35);
  g.globalCompositeOperation = 'source-over';
}

scena({
  id: 'aztechi', nome: 'Gli Aztechi', tema: 'Mesoamerica',
  storia: [['Da Aztlán', 13], ["L'aquila sul nopal", 14], ['Tenochtitlan', 15], ['Il Quinto Sole', 15], ['La Pietra del Sole', 14], ['La notte del Fuoco Nuovo', 15], ["L'alba", 14]],
  foto: 24,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w0v = w0(U);
    if (ts < 13) aztlan(g, L, A, U, s, ts, w0v);
    else if (ts < 42) fondazione(g, L, A, U, s, ts, w0v);
    else if (ts < 57) quintoSole(g, L, A, U, s, ts, w0v);
    else if (ts < 71) pietraSole(g, L, A, U, s, ts, w0v);
    else fuocoNuovo(g, L, A, U, s, ts, w0v);
    for (const b of [13, 42, 57, 71]) M.velo(g, L, A, '#000', Math.max(0, 1 - Math.abs(ts - b) / 1.1));
    M.velo(g, L, A, 'rgb(255,190,110)', M.finestra(ts, 48.3, 48.7, 0.5) * 0.35);
    M.velo(g, L, A, '#000', 1 - morbido(ts, 0, 2.5));
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
});
})();
