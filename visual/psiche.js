// Radio Neon · visual psichedelici (16/12/2026): Il bosco dei funghi, Il terzo occhio
// Ogni scena è un viaggio in 7 atti (storia, vedi motore.js): quasi tutto si disegna in funzione di s.ts,
// così la scena funziona anche se comincia a metà (anteprime e provini).
'use strict';
(() => {
// ---------------- attrezzi comuni ----------------
// filo di luce leggero: alone stretto e colore (per le tante linee fini costa meno di neon)
function psFilo(g, p, col, w, forza) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.28 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// una sola passata sottile: per le linee lunghissime o di contorno
function psTratto(g, p, col, w, forza) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.globalAlpha = Math.min(1, forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}
// rimbalzo morbido, per ciò che spunta (0 → 1, passando un po' oltre)
function psMolla(u) { const k = clamp(u, 0, 1) - 1; return Math.max(0.001, 1 + 2.7 * k * k * k + 1.7 * k * k); }
// nuvola di luce schiacciata (nebbia, aloni): da usare in modo 'lighter'
function psNube(g, x, y, rw, rh, h, a) { if (a <= 0.004 || rw <= 0 || rh <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(bagliore(h), x - rw, y - rh, rw * 2, rh * 2); g.globalAlpha = 1; }
// lente a due punte tra i cerchi r1 e r2, lungo l'angolo a, larga 2d
function psLente(p, r1, r2, a, d) {
  const m = (r1 + r2) / 2, c = Math.cos(a), sn = Math.sin(a), e = m * Math.tan(d) * 1.9;
  p.moveTo(c * r1, sn * r1); p.quadraticCurveTo(c * m - sn * e, sn * m + c * e, c * r2, sn * r2);
  p.quadraticCurveTo(c * m + sn * e, sn * m - c * e, c * r1, sn * r1);
}
// da una tinta all'altra per la strada più corta sulla ruota dei colori
function psVerso(h1, h2, k) { return h1 + ((((h2 - h1) % 360) + 540) % 360 - 180) * k; }
// traccia solo la parte u (0-1) di una spezzata chiusa e dice dov'è la punta
function psTraccia(p, pts, u) {
  const n = pts.length, lung = [];
  let tot = 0;
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); lung.push(d); tot += d; }
  let resto = clamp(u, 0, 1) * tot;
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    if (resto >= lung[i]) { p.lineTo(b[0], b[1]); resto -= lung[i]; continue; }
    const k = resto / lung[i], q = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    p.lineTo(q[0], q[1]);
    return q;
  }
  return pts[0];
}
// tele pronte: i disegni fitti che non cambiano si fanno una volta sola e poi si ristampano (una tela per chiave;
// si rifà quando cambia la «firma»). Tante linee lunghe a ogni fotogramma costano troppo.
const PS_TELE = new Map();
function psTela(chiave, firma, lw, lh, disegna) {
  let c = PS_TELE.get(chiave);
  if (!c) { c = document.createElement('canvas'); PS_TELE.set(chiave, c); }
  if (c._firma !== firma) {
    c.width = Math.max(1, Math.ceil(lw)); c.height = Math.max(1, Math.ceil(lh)); c._firma = firma;
    const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round';
    disegna(x, c.width, c.height);
  }
  return c;
}

// ================= IL BOSCO DEI FUNGHI =================
// x (parte della larghezza), a altezza, t forma (0 parasole, 1 campana, 2 a punta, 3 imbuto, 4 con il velo),
// h tinta, n quando spunta (secondi dopo l'inizio dell'atto III), p quanto pende
const FU_FUNGHI = [
  { x: 0.055, a: 0.17, t: 1, h: 185, n: 2.0, p: -0.10 }, { x: 0.125, a: 0.30, t: 0, h: 290, n: 0.4, p: 0.06 },
  { x: 0.205, a: 0.13, t: 2, h: 150, n: 4.0, p: -0.05 }, { x: 0.275, a: 0.23, t: 4, h: 45, n: 2.8, p: 0.04 },
  { x: 0.345, a: 0.34, t: 1, h: 200, n: 1.2, p: -0.07 }, { x: 0.425, a: 0.15, t: 3, h: 320, n: 5.0, p: 0.08 },
  { x: 0.575, a: 0.19, t: 2, h: 170, n: 3.4, p: -0.06 }, { x: 0.645, a: 0.36, t: 0, h: 265, n: 0.0, p: -0.04 },
  { x: 0.725, a: 0.14, t: 1, h: 130, n: 4.6, p: 0.10 }, { x: 0.795, a: 0.26, t: 3, h: 30, n: 2.2, p: 0.05 },
  { x: 0.870, a: 0.21, t: 4, h: 300, n: 5.6, p: -0.03 }, { x: 0.945, a: 0.31, t: 2, h: 190, n: 1.6, p: 0.07 },
];
const FU_LARGHI = [0.5, 0.24, 0.17, 0.36, 0.15];   // mezza larghezza del cappello, per forma
// i tronchi, in tre piani (0 lontano, 2 vicino); il centro resta libero per il grande fungo
const FU_TRONCHI = (() => {
  const r = caso(31), l = [];
  [[10, 0.02], [7, 0.038], [4, 0.075]].forEach(([n, larg], z) => {
    for (let i = 0; i < n; i++) {
      let x = (i + 0.2 + r() * 0.6) / n;
      if (z === 2) x = [0.02, 0.2, 0.81, 0.975][i];
      else if (z === 1 && Math.abs(x - 0.5) < 0.1) x += x < 0.5 ? -0.1 : 0.1;
      l.push({ z, x, w: larg * (0.75 + r() * 0.6), f: r() * TAU, piega: (r() - 0.5) * 0.05, rami: r() });
    }
  });
  return l;
})();
// una felce in misure unitarie (alta circa 1): fronde ad arco, con le foglioline
const FU_FELCI = [[5, 5], [9, 6], [14, 7]].map(([seme, nf]) => {
  const r = caso(seme), p = new Path2D();
  for (let f = 0; f < nf; f++) {
    const dir = (f / (nf - 1) - 0.5) * 2, lung = 0.75 + r() * 0.35, curva = dir * 0.95 + (r() - 0.5) * 0.3, n = 15, pts = [];
    let x = 0, y = 0, a = -Math.PI / 2 + dir * 0.4;
    p.moveTo(0, 0);
    for (let i = 1; i <= n; i++) { a += curva * 0.09; x += Math.cos(a) * lung / n; y += Math.sin(a) * lung / n; p.lineTo(x, y); pts.push([x, y, a]); }
    pts.forEach(([px, py, pa], i) => {
      if (i < 2) return;
      const l = 0.2 * Math.sin(Math.PI * Math.pow(i / n, 0.7)) * lung;
      for (const lato of [-1, 1]) {
        const b = pa + lato * 1.15;
        p.moveTo(px, py);
        p.quadraticCurveTo(px + Math.cos(b) * l * 0.6 + Math.cos(pa) * l * 0.2, py + Math.sin(b) * l * 0.6 + Math.sin(pa) * l * 0.2,
          px + Math.cos(b) * l + Math.cos(pa) * l * 0.4, py + Math.sin(b) * l + Math.sin(pa) * l * 0.4);
      }
    });
  }
  return p;
});
// la felce già disegnata (384×384, piede in 192,300, 165 punti per unità): di notte, all'alba, o scura in primo piano
function fuFelce(tipo, colore) {
  return psTela('felce' + tipo + colore, 1, 384, 384, x => {
    x.translate(192, 300); x.scale(165, 165);
    if (colore === 'buio') { x.strokeStyle = 'hsl(170,40%,3%)'; x.lineWidth = 5 / 165; x.stroke(FU_FELCI[tipo]); psTratto(x, FU_FELCI[tipo], hsl(165, 70, 22), 0.8 / 165, 0.4); }
    else psFilo(x, FU_FELCI[tipo], colore === 'alba' ? hsl(54, 95, 52) : hsl(152, 85, 46), 1.3 / 165, 1);
  });
}
// il micelio: filamenti che scendono e si ramificano (misure in parti di U, a partire dal piede di ogni fungo)
const FU_RADICI = FU_FUNGHI.map(f => f.x).concat([0.5, 0.31, 0.69, 0.0, 1.0]);
const FU_MICELIO = (() => {
  const r = caso(77), rami = [];
  let fine = 0;
  const cresci = (k, x, y, a, n, t0, liv) => {
    const pts = [[x, y]];
    rami.push({ k, pts, t0, liv, f: r() });
    for (let i = 0; i < n; i++) {
      a += (r() - 0.5) * 0.75;
      if (liv === 0) a = lerp(a, Math.PI / 2, 0.1);
      x += Math.cos(a) * 0.02; y += Math.sin(a) * 0.02;
      if (y < 0.012) { y = 0.012; a = -a; }
      pts.push([x, y]);
      if (liv < 3 && i > 1 && r() < 0.15) cresci(k, x, y, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), Math.round(n * (0.45 + r() * 0.3)), t0 + i + 1, liv + 1);
    }
    fine = Math.max(fine, t0 + n);
  };
  FU_RADICI.forEach((x, k) => cresci(k, 0, 0.004, Math.PI / 2 + (r() - 0.5) * 1.3, 20 + Math.floor(r() * 9), r() * 6, 0));
  return { rami, fine };
})();
// i filamenti cresciuti fino a G (con il terreno a quota 0): [grossi, fini] e le punte che stanno crescendo
function fuFilamenti(L, U, G) {
  const pm = [new Path2D(), new Path2D()], punte = [];
  for (const ra of FU_MICELIO.rami) {
    const n = Math.min(ra.pts.length - 1, G - ra.t0);
    if (n <= 0) continue;
    const x0 = FU_RADICI[ra.k] * L, p = pm[ra.liv < 2 ? 0 : 1], ni = Math.floor(n);
    p.moveTo(x0 + ra.pts[0][0] * U, ra.pts[0][1] * U);
    for (let i = 1; i <= ni; i++) p.lineTo(x0 + ra.pts[i][0] * U, ra.pts[i][1] * U);
    if (ni < ra.pts.length - 1) {
      const k = n - ni, x = x0 + lerp(ra.pts[ni][0], ra.pts[ni + 1][0], k) * U, y = lerp(ra.pts[ni][1], ra.pts[ni + 1][1], k) * U;
      p.lineTo(x, y); punte.push([x, y]);
    }
  }
  return { pm, punte };
}
let fuIntero = null;   // il micelio finito: i due tracciati (per gli impulsi) e la tela già disegnata
function fuMicelioIntero(L, U, w) {
  const firma = L + 'x' + U;
  if (!fuIntero || fuIntero.firma !== firma) fuIntero = { firma, pm: fuFilamenti(L, U, 1e9).pm };
  fuIntero.tela = psTela('micelio', firma, L, U * 0.74, x => { psFilo(x, fuIntero.pm[0], hsl(165, 100, 62), w * 0.75, 0.8); psFilo(x, fuIntero.pm[1], hsl(280, 100, 70), w * 0.5, 0.6); });
  return fuIntero;
}
// i tronchi di un piano: sagoma piena, lato in luce, venature della corteccia, rami. «amp» li fa ondeggiare
function fuTronchi(L, A, U, yT, z, ts, amp) {
  const pieno = new Path2D(), orlo = new Path2D(), corteccia = new Path2D(), rami = new Path2D(), N = 13;
  for (const t of FU_TRONCHI) {
    if (t.z !== z) continue;
    const x0 = t.x * L, ww = t.w * U, sx = [], dx = [], ys = [];
    for (let k = 0; k <= N; k++) {
      const y = lerp(-0.05 * A, yT + ww * 0.15, k / N), q = Math.max(0, (yT - y) / U);   // q: altezza dal suolo
      const c = x0 + U * (t.piega * q + (0.003 + amp * (0.6 + 0.4 * z)) * Math.sin(q * 5.5 - ts * 1.2 + t.f) * Math.min(1, q * 4 + 0.15));
      const m = ww * 0.5 * (1 - 0.12 * Math.min(1, q)) * (1 + 1.6 * Math.exp(-q * U / (ww * 1.1)));
      ys.push(y); sx.push(c - m); dx.push(c + m);
    }
    pieno.moveTo(sx[0], ys[0]); orlo.moveTo(sx[0], ys[0]);
    for (let k = 1; k <= N; k++) { pieno.lineTo(sx[k], ys[k]); orlo.lineTo(sx[k], ys[k]); }
    for (let k = N; k >= 0; k--) pieno.lineTo(dx[k], ys[k]);
    pieno.closePath();
    if (z) for (const fr of z > 1 ? [0.3, 0.6, 0.84] : [0.4, 0.75]) {
      corteccia.moveTo(lerp(sx[0], dx[0], fr), ys[0]);
      for (let k = 1; k < N; k++) corteccia.lineTo(lerp(sx[k], dx[k], fr + 0.07 * Math.sin(k * 1.9 + t.f * 3 + fr * 9)), ys[k]);
    }
    if (t.rami > 0.3) {
      const k0 = 2 + Math.floor(t.rami * 6), lato = t.rami > 0.65 ? 1 : -1, bx = lato > 0 ? dx[k0] : sx[k0], l = ww * (2.5 + t.rami * 3);
      rami.moveTo(bx, ys[k0]); rami.quadraticCurveTo(bx + lato * l * 0.6, ys[k0] - l * 0.1, bx + lato * l, ys[k0] - l * 0.8);
      rami.moveTo(bx + lato * l * 0.55, ys[k0] - l * 0.28); rami.quadraticCurveTo(bx + lato * l * 0.9, ys[k0] - l * 0.25, bx + lato * l * 1.25, ys[k0] - l * 0.5);
      rami.moveTo(bx + lato * l * 0.8, ys[k0] - l * 0.52); rami.quadraticCurveTo(bx + lato * l * 0.85, ys[k0] - l * 0.8, bx + lato * l * 0.7, ys[k0] - l * 1.05);
      rami.moveTo(bx + lato * l * 0.95, ys[k0] - l * 0.34); rami.lineTo(bx + lato * l * 1.12, ys[k0] - l * 0.2);
    }
  }
  return { pieno, orlo, corteccia, rami };
}
// un fungo con il piede in (0,0): gambo sottile, cappello con lamelle fini. u crescita, ap apertura del cappello
function fuFungo(g, U, f, u, ap, hue, forza, w) {
  const H = f.a * U * psMolla(u), tx = f.p * H, ty = -H, gw = Math.max(w * 0.8, f.a * U * 0.03 * (0.4 + 0.6 * u));
  const cw = f.a * U * FU_LARGHI[f.t] * lerp(0.22, 1, ap);
  g.globalCompositeOperation = 'lighter';
  const ga = new Path2D(), mx = -f.p * H * 0.25, my = -H * 0.5;
  ga.moveTo(-gw, 0); ga.quadraticCurveTo(mx - gw * 0.7, my, tx - gw * 0.5, ty); ga.lineTo(tx + gw * 0.5, ty); ga.quadraticCurveTo(mx + gw * 0.7, my, gw, 0);
  g.fillStyle = hsl(hue + 25, 70, 60, 0.16 * forza); g.fill(ga);
  psFilo(g, ga, hsl(hue + 25, 90, 72), w * 0.6, 0.7 * forza);
  g.save(); g.translate(tx, ty); g.rotate(f.p * 1.1);
  const c = new Path2D(), lam = new Path2D(), punti = [];
  if (f.t === 0) {   // parasole: cupola larga, lamelle viste da sotto, puntini
    const ch = cw * 0.5, ry = cw * 0.2;
    c.moveTo(-cw, 0); c.bezierCurveTo(-cw * 0.95, -ch * 1.3, cw * 0.95, -ch * 1.3, cw, 0); c.ellipse(0, 0, cw, ry, 0, 0, Math.PI); c.closePath();
    for (let i = 1; i < 22; i++) { const a = i / 22 * Math.PI; lam.moveTo(Math.cos(a) * cw * 0.07, ry * 0.12); lam.lineTo(Math.cos(a) * cw * 0.97, Math.sin(a) * ry * 0.97); }
    lam.moveTo(gw * 1.7, H * 0.22); lam.ellipse(0, H * 0.22, gw * 1.7, gw * 0.6, 0, 0, TAU);   // l'anello sul gambo
    for (let i = 0; i < 11; i++) { const px = (hash(i * 3.7 + f.x * 50) * 2 - 1) * 0.82; punti.push([px * cw, -ch * 0.95 * Math.sqrt(1 - px * px) * (0.3 + 0.62 * hash(i * 1.3 + 4)), cw * 0.06]); }
  } else if (f.t === 3) {   // imbuto: si apre verso l'alto, con le pieghe
    const ch = cw * 0.9, ry = cw * 0.24;
    c.moveTo(-cw * 0.12, 0); c.quadraticCurveTo(-cw * 0.3, -ch * 0.8, -cw, -ch); c.ellipse(0, -ch, cw, ry, 0, Math.PI, 0, true);
    c.quadraticCurveTo(cw * 0.3, -ch * 0.8, cw * 0.12, 0); c.closePath();
    lam.moveTo(cw, -ch); lam.ellipse(0, -ch, cw, ry, 0, 0, TAU);
    for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI, ex = Math.cos(a) * cw; lam.moveTo(ex * 0.1, 0); lam.quadraticCurveTo(ex * 0.28, -ch * 0.7, ex, -ch + Math.sin(a) * ry); }
    for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; punti.push([Math.cos(a) * cw, -ch + Math.sin(a) * ry, cw * 0.05]); }
  } else {   // campana, a punta, con il velo: striature fini dalla cima all'orlo
    const ch = cw * [0, 1.5, 2.3, 0, 1.3][f.t], ry = cw * 0.18, k = f.t === 2 ? [0.9, 0.35, 0.12, 0.72] : [0.95, 0.55, 0.4, 1];
    c.moveTo(-cw, 0); c.bezierCurveTo(-cw * k[0], -ch * k[1], -cw * k[2], -ch * k[3], 0, -ch);
    c.bezierCurveTo(cw * k[2], -ch * k[3], cw * k[0], -ch * k[1], cw, 0); c.ellipse(0, 0, cw, ry, 0, 0, Math.PI); c.closePath();
    for (let i = 1; i < 11; i++) { const a = i / 11 * Math.PI, ex = Math.cos(a) * cw; lam.moveTo(0, -ch); lam.quadraticCurveTo(ex * (f.t === 2 ? 0.75 : 0.98), -ch * (f.t === 2 ? 0.3 : 0.45), ex, Math.sin(a) * ry); }
    punti.push([0, -ch, cw * 0.14]);
    if (f.t === 4) {   // il velo: una gonna di pizzo sotto il cappello
      const lg = H * 0.5 * ap, sw = q => cw * (0.55 + 1.5 * Math.sin(q * Math.PI / 2));
      for (let i = 0; i <= 10; i++) {
        const fx = i / 10 * 2 - 1;
        for (let j = 0; j <= 6; j++) { const q = j / 6, px = fx * sw(q), py = ry * 0.5 + q * lg + Math.sqrt(1 - fx * fx) * sw(q) * 0.2; j ? lam.lineTo(px, py) : lam.moveTo(px, py); }
      }
      for (let j = 1; j <= 5; j++) { const q = j / 5; lam.moveTo(-sw(q), ry * 0.5 + q * lg); lam.ellipse(0, ry * 0.5 + q * lg, sw(q), sw(q) * 0.2, 0, Math.PI, 0, true); }
    }
  }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(4,2,14,${0.72 * Math.min(1, forza * 1.5)})`; g.fill(c);
  g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(hue, 95, 55, 0.22 * forza); g.fill(c);
  neon(g, c, hsl(hue, 100, 64), w, forza);
  psFilo(g, lam, hsl(hue + 35, 100, 76), w * 0.45, forza * 0.8 * ap);
  for (const [px, py, pr] of punti) luce(g, px, py, pr * 1.2, hue + 40, forza * 0.9 * ap);
  g.restore();
}
// il fungo cresciuto, su una tela: si ridisegna solo quando la tinta è cambiata di qualche grado.
// Quando i colori corrono (atti IV-V) le 12 tele andrebbero rifatte quasi insieme: se ne rifà al massimo una per
// fotogramma (le altre aspettano il loro turno con la tinta di un attimo prima, differenza invisibile), così niente scatti.
// Stessa misura: la tela si pulisce e si riusa invece di essere riallocata.
const FU_TELE = [];
let fuTurno = { t: NaN, fatte: 0 };
function fuFungoTela(i, f, U, hue, w, t) {
  const q = Math.round(hue / 6) * 6, firma = q + '|' + U, lw = Math.max(1, Math.ceil(f.a * U * 1.7 + 16 * w)), lh = Math.max(1, Math.ceil(f.a * U * 1.6 + 16 * w));
  let c = FU_TELE[i];
  if (c && c._firma === firma) return c;
  if (fuTurno.t !== t) fuTurno = { t, fatte: 0 };
  if (c && c._U === U && fuTurno.fatte >= 1) return c;   // solo la tinta è cambiata: aspetta il suo turno
  fuTurno.fatte++;
  if (!c) { c = document.createElement('canvas'); FU_TELE[i] = c; }
  let x;
  if (c.width === lw && c.height === lh) {
    x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, lw, lh);
  } else { c.width = lw; c.height = lh; x = c.getContext('2d'); }
  x.lineCap = 'round'; x.lineJoin = 'round'; c._firma = firma; c._U = U;
  x.translate(lw / 2, lh - 8 * w); fuFungo(x, U, f, 1, 1, q, 1, w);
  return c;
}
// il grande fungo: le lamelle viste da sotto come le costole di una cattedrale, anelli di luce che scendono
function fuGrande(g, L, U, yT, yc, ts, s, hue, sale, ap, forza, w) {
  const cx = L / 2, rx = lerp(U * 0.05, Math.max(L * 0.6, U * 0.95), ap), ry = rx * lerp(0.5, 0.4, ap), alt = yT - yc;
  const mezzo = q => U * (lerp(0.03, 0.055, Math.pow(q, 1.5)) + 0.03 * Math.exp(-(1 - q) * 9)) * (0.35 + 0.65 * sale);   // mezza larghezza del gambo
  const piega = q => U * 0.006 * Math.sin(q * 7 + ts * 0.7);
  // il gambo: scuro, con le fibre, e il collare
  const ga = new Path2D(), fib = new Path2D(), n = 14;
  for (let i = 0; i <= n; i++) { const q = i / n, x = cx - mezzo(q) + piega(q); i ? ga.lineTo(x, yc + alt * q) : ga.moveTo(x, yc + alt * q); }
  for (let i = n; i >= 0; i--) { const q = i / n; ga.lineTo(cx + mezzo(q) + piega(q), yc + alt * q); }
  ga.closePath();
  for (let k = 1; k < 6; k++) for (let i = 0; i <= n; i++) {
    const q = i / n, x = cx + mezzo(q) * (k / 3 - 1) * 0.92 + piega(q) + U * 0.003 * Math.sin(q * 23 + k * 2);
    i ? fib.lineTo(x, yc + alt * q) : fib.moveTo(x, yc + alt * q);
  }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = hsl(hue + 30, 45, 5, 0.9 * forza); g.fill(ga);
  g.globalCompositeOperation = 'lighter';
  const lg = g.createLinearGradient(0, yc, 0, yT); lg.addColorStop(0, hsl(hue + 20, 100, 60, 0.3 * forza)); lg.addColorStop(1, hsl(hue + 60, 100, 50, 0.04 * forza));
  g.fillStyle = lg; g.fill(ga);
  psTratto(g, fib, hsl(hue + 30, 90, 68), w * 0.6, forza * 0.45);
  psFilo(g, ga, hsl(hue + 15, 100, 66), w, forza * 0.9);
  const co = new Path2D(), yq = yc + alt * 0.3, mq = mezzo(0.3) * 1.9;   // il collare smerlato
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI, x = cx + Math.cos(a) * mq + piega(0.3), y = yq + Math.sin(a) * mq * 0.32 + Math.abs(Math.sin(a * 9)) * mq * 0.16; i ? co.lineTo(x, y) : co.moveTo(x, y); }
  co.moveTo(cx - mq + piega(0.3), yq); co.quadraticCurveTo(cx, yq - mq * 0.5, cx + mq + piega(0.3), yq);
  psFilo(g, co, hsl(hue + 60, 100, 70), w * 0.8, forza * 0.9);
  // il cappello da sotto: un velo di luce, le lamelle (lunghe e corte), l'orlo smerlato
  g.save(); g.translate(cx, yc);
  g.save(); g.scale(1, ry / rx);
  const velo = g.createRadialGradient(0, 0, rx * 0.05, 0, 0, rx);
  velo.addColorStop(0, hsl(hue + 40, 100, 70, 0.5 * forza)); velo.addColorStop(0.35, hsl(hue, 100, 50, 0.2 * forza)); velo.addColorStop(1, hsl(hue - 50, 100, 40, 0.1 * forza));
  g.fillStyle = velo; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill();
  g.restore();
  const lam = [new Path2D(), new Path2D(), new Path2D()], N = 80, su = -(yc + U * 0.02) / ry;   // sopra «su» la lamella è fuori dal riquadro
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5) / N * TAU, tipo = i % 2 === 0 ? 0 : i % 4 === 1 ? 1 : 2, q0 = [0.07, 0.42, 0.68][tipo], c = Math.cos(a), sn = Math.sin(a);
    if (sn * q0 < su && sn < su) continue;
    lam[tipo].moveTo(c * rx * q0, sn * ry * q0);
    lam[tipo].quadraticCurveTo(c * rx * (q0 + 1) * 0.5, sn * ry * (q0 + 1) * 0.5 + ry * 0.16 * (1 - q0), c * rx, sn * ry);   // la freccia della volta
  }
  psFilo(g, lam[0], hsl(hue, 100, 66), w * 0.9, forza * (0.6 + s.medi * 0.7));
  psTratto(g, lam[1], hsl(hue + 45, 100, 68), w * 0.9, forza * (0.5 + s.alti));
  psTratto(g, lam[2], hsl(hue - 45, 100, 70), w * 0.8, forza * 0.6);
  const orlo = new Path2D(), archi = new Path2D();
  for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU, k = 1 + 0.014 * Math.abs(Math.sin(a * 40)); i ? orlo.lineTo(Math.cos(a) * rx * k, Math.sin(a) * ry * k) : orlo.moveTo(rx * k, 0); }
  for (const [q, m] of [[0.3, 20], [0.52, 20], [0.76, 40]]) for (let i = 0; i <= 160; i++) {   // gli archi tra una costola e l'altra, come in una volta
    const a = i / 160 * TAU, k = q * (1 + 0.05 * Math.abs(Math.sin(a * m)));
    i ? archi.lineTo(Math.cos(a) * rx * k, Math.sin(a) * ry * k + ry * 0.12 * (1 - q)) : archi.moveTo(rx * k, ry * 0.12 * (1 - q));
  }
  psTratto(g, archi, hsl(hue + 70, 100, 72), w * 0.7, forza * 0.5 * ap);
  psFilo(g, orlo, hsl(hue + 25, 100, 68), w * 1.4, forza * (0.8 + s.bassi * 0.6));
  // gli anelli di luce: lungo le lamelle dal centro all'orlo, poi giù per il gambo
  for (let k = 0; k < 4; k++) {
    const q = (ts * 0.2 + k / 4) % 1, p = new Path2D();
    p.moveTo(rx * q, 0); p.ellipse(0, 0, rx * q, ry * q, 0, 0, TAU);
    psFilo(g, p, hsl(hue + 60 + k * 60 + ts * 30, 100, 66), w * (0.7 + q), forza * Math.sin(Math.PI * q) * (0.6 + s.colpo * 0.6));
  }
  g.restore();
  for (let k = 0; k < 5; k++) {
    const q = (ts * 0.27 + k / 5) % 1, p = new Path2D(), m = mezzo(q) * (1.5 + 2.2 * Math.pow(q, 6));
    p.moveTo(cx + m + piega(q), yc + alt * q); p.ellipse(cx + piega(q), yc + alt * q, m, m * 0.3, 0, 0, TAU);
    psFilo(g, p, hsl(hue + 100 + k * 50 + ts * 30, 100, 68), w, forza * Math.sin(Math.PI * q) * sale);
  }
  // la pioggia di spore sotto il cappello
  for (let i = 0; i < 70; i++) {
    const P = 4 + hash(i * 1.9) * 4, u = ((ts + hash(i * 3.1) * P) % P) / P, fx = hash(i * 7.7) * 2 - 1, x = cx + fx * rx * 0.96 + U * 0.02 * Math.sin(ts + i);
    const y0 = yc + Math.sqrt(1 - fx * fx) * ry * (hash(i * 5.3) * 2 - 1) * 0.9;
    luce(g, x, lerp(y0, yT, u * u), U * (0.004 + 0.006 * hash(i)), hue + 40 + hash(i * 2.3) * 120, forza * ap * Math.sin(Math.PI * u) * (0.5 + s.alti));
  }
  luce(g, cx, yc, U * 0.16 * (1 + s.bassi * 0.5 + s.colpo * 0.3) * ap, hue + 40, forza * 0.8);
  psNube(g, cx, yT, U * 0.5, U * 0.1, hue + 40, forza * 0.5 * sale);
}
scena({
  id: 'funghi', nome: 'Il bosco dei funghi', tema: 'Psichedelia',
  storia: [['Il sottobosco di notte', 14], ['Il micelio si accende', 14], ['Spuntano i funghi', 14], ['Le spore', 14], ['Il bosco respira', 15], ['Il grande fungo', 15], ["L'alba nel bosco", 14]],
  foto: 47.5,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), ts = s.ts, w = Math.max(1, U * 0.0026), T = (a, b) => tra(s, a, b);
    const sotto = T(14, 18.5) * (1 - T(26.5, 31));       // lo sguardo scende sotto terra
    const resp = T(55, 59.5) * (1 - T(70, 74));          // il bosco respira
    const sale = T(71, 78), grande = sale * (1 - T(87, 93)), alba = T(85.5, 93);
    const onda = resp + 0.22 * T(42, 50) * (1 - alba);
    // i colori cominciano a scorrere con le spore, corrono quando il bosco respira, all'alba si posano sull'oro
    const rot = 6 * clamp(ts - 42, 0, 14) + 13 * clamp(ts - 56, 0, 15) + 5 * clamp(ts - 71, 0, 15);
    const tinta = h => psVerso(h + rot, 36 + (h % 50) * 0.4, alba * 0.82);
    const suolo = lerp(0.81, 0.72, T(26.5, 31));
    const yT = A * (suolo - (suolo - 0.34) * sotto + 0.12 * grande);   // la linea del terreno
    const vita = 0.75 + 0.25 * Math.sin(ts * 1.3) + s.bassi * 0.5;
    // ---- il cielo tra i tronchi, con il chiarore della luna in basso ----
    const hC = 228 + rot, cielo = g.createLinearGradient(0, 0, 0, yT);   // all'alba: azzurro in alto, rosa a mezz'aria, oro in basso
    cielo.addColorStop(0, hsl(psVerso(hC + 25, 212, alba), 60, lerp(3 + 3 * resp, 17, alba)));
    cielo.addColorStop(0.55, hsl(psVerso(hC + 8, 335, alba), lerp(62, 50, alba), lerp(7 + 3 * resp, 27, alba)));
    cielo.addColorStop(1, hsl(psVerso(hC - 12, 36, alba), lerp(64, 92, alba), lerp(15 + s.bassi * 4 + 3 * resp, 48, alba)));
    sfondo(g, L, A, s, cielo, 0.5);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const tw = 0.5 + 0.5 * Math.sin(ts * (0.6 + hash(i * 1.7) * 2) + i);
      luce(g, hash(i * 3.1) * L, hash(i * 7.3) * yT * 0.8, U * (0.003 + 0.006 * hash(i * 1.3)) * (0.8 + s.alti * tw), 200 + hash(i * 5.9) * 80, (1 - alba) * (1 - 0.7 * grande) * (0.25 + 0.6 * tw));
    }
    // tutto respira insieme (atto V)
    g.save();
    if (resp > 0.01) {
      g.translate(L / 2, yT); g.scale(1 + 0.03 * resp * Math.sin(ts * 0.85), 1 + 0.045 * resp * Math.sin(ts * 0.85 + 1.2)); g.translate(-L / 2, -yT);
      for (let k = 0; k < 3; k++) {   // onde di colore nel cielo, una dentro l'altra
        const p = new Path2D();
        for (let j = k; j < 15; j += 3) for (let i = 0; i <= 36; i++) {
          const x = i / 36 * L, y = yT * (0.04 + j * 0.062) + U * 0.035 * Math.sin(i * 0.42 + ts * 0.9 + j * 0.55) + U * 0.02 * Math.sin(i * 0.17 - ts * 0.6 + j);
          i ? p.lineTo(x, y) : p.moveTo(x, y);
        }
        psFilo(g, p, hsl(tinta(k * 120), 100, 62), w * 0.8, resp * (0.35 + s.medi * 0.6));
      }
    }
    // ---- i tronchi lontani e la nebbia ----
    const nebbia = (n, seme, yy, forza) => {
      for (let i = 0; i < n; i++) {
        const k = i + seme * 100, u = (hash(k * 1.3) + ts * 0.006 * (0.5 + hash(k * 2.9))) % 1.3, x = (u - 0.15) * L;
        const bordi = clamp(u / 0.15, 0, 1) * clamp((1.3 - u) / 0.15, 0, 1);   // quando esce a destra e rientra a sinistra si spegne e si riaccende (prima saltava)
        psNube(g, x, yy - U * 0.06 * hash(k * 4.1) + U * 0.012 * Math.sin(ts * 0.4 + k), U * (0.32 + 0.3 * hash(k * 5.3)), U * (0.05 + 0.06 * hash(k * 6.7)), psVerso(tinta(205 + hash(k) * 40), 38, alba), forza * bordi * (0.07 + 0.06 * hash(k * 8.9)));
      }
    };
    const piano = (z, fill, lum) => {
      const tr = fuTronchi(L, A, U, yT, z, ts, 0.03 * onda), cOrlo = hsl(psVerso(tinta(210), 42, alba), 85, 62);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = fill; g.fill(tr.pieno);
      g.strokeStyle = fill; g.lineWidth = U * [0.003, 0.0045, 0.006][z]; g.stroke(tr.rami);
      if (z) psTratto(g, tr.corteccia, hsl(psVerso(tinta(240), 30, alba), 50, 30), w * 0.7, 0.3 + 0.1 * z + 0.4 * resp);
      if (z) psFilo(g, tr.orlo, cOrlo, w * 0.7, lum * (1 + alba * 1.6)); else psTratto(g, tr.orlo, cOrlo, w, lum * (1.2 + alba * 1.6));
      if (resp > 0.01 && z) {   // frange di colore: i contorni si ripetono di lato
        for (let e = 1; e <= 2; e++) for (const lato of [-1, 1]) {
          g.save(); g.translate(lato * e * U * 0.016 * (1 + 0.5 * Math.sin(ts * 0.8 + e)), 0);
          psTratto(g, tr.orlo, hsl(tinta(e * 115 + (lato > 0 ? 0 : 60)), 100, 60), w * 1.1, resp * 0.7 / e);
          g.restore();
        }
      }
      g.globalCompositeOperation = 'lighter';
    };
    piano(0, hsl(psVerso(hC, 30, alba), lerp(35, 50, alba), lerp(8, 20, alba)), 0.22);
    nebbia(7, 1, yT - U * 0.02, 1);
    const wLuna = (1 - T(40, 48)) * (1 - 0.6 * sotto);   // fasci di luna tra i tronchi, finché i colori non cominciano a scorrere
    if (wLuna > 0.01) for (let k = 0; k < 6; k++) {
      g.save(); g.translate(L * (0.06 + 0.18 * k + 0.02 * Math.sin(ts * 0.13 + k * 2)), yT * 0.42); g.rotate(0.3 + 0.05 * Math.sin(k * 2.3));
      psNube(g, 0, 0, U * (0.022 + 0.035 * hash(k * 3.1)), yT * 0.8, 215, wLuna * (0.1 + 0.05 * Math.sin(ts * 0.4 + k * 1.7)));
      g.restore();
    }
    // ---- l'alba: il sole basso e i raggi tra i tronchi ----
    if (alba > 0.01) {
      const sx = L * 0.63, sy = yT - U * (0.01 + 0.05 * alba), R = 2 * Math.max(L, A), pr = new Path2D();
      psNube(g, sx, sy, U * 0.8, U * 0.45, 40, 0.55 * alba); luce(g, sx, sy, U * 0.2 * (1 + s.bassi * 0.3), 45, alba);
      const rg = g.createRadialGradient(sx, sy, 0, sx, sy, Math.max(L, A) * 0.9);
      rg.addColorStop(0, hsl(46, 100, 78, 0.34 * alba)); rg.addColorStop(0.5, hsl(36, 100, 65, 0.12 * alba)); rg.addColorStop(1, hsl(28, 100, 60, 0));
      for (let k = 0; k < 14; k++) {
        const a = -Math.PI * (0.03 + 0.94 * (k + 0.6 * hash(k * 1.7)) / 14) + 0.03 * Math.sin(ts * 0.4 + k), d = (0.014 + 0.03 * hash(k * 3.3)) * (0.7 + 0.3 * Math.sin(ts * 0.7 + k * 2));
        pr.moveTo(sx, sy); pr.lineTo(sx + Math.cos(a - d) * R, sy + Math.sin(a - d) * R); pr.lineTo(sx + Math.cos(a + d) * R, sy + Math.sin(a + d) * R); pr.closePath();
      }
      g.fillStyle = rg; g.fill(pr);
    }
    piano(1, hsl(psVerso(hC + 10, 26, alba), 40, lerp(4.5, 9, alba)), 0.3);
    // ---- il grande fungo ----
    const fG = T(71, 74.5) * (1 - T(86, 91.5));
    if (fG > 0.01) fuGrande(g, L, U, yT, lerp(yT - U * 0.03, A * 0.2, liscio(sale)) - U * 0.12 * T(86, 91.5), ts, s, tinta(210), sale, T(73.5, 82), fG, w);
    nebbia(6, 2, yT + U * 0.01, 0.9);
    piano(2, hsl(psVerso(hC + 20, 22, alba), 45, lerp(2.2, 5, alba)), 0.4);
    // ---- il terreno in sezione: sassi, radici, micelio ----
    g.globalCompositeOperation = 'source-over';
    const terra = g.createLinearGradient(0, yT, 0, yT + U * 0.7);
    terra.addColorStop(0, hsl(tinta(275), 40, lerp(5.5, 8, alba))); terra.addColorStop(1, hsl(tinta(250), 45, 2));
    g.fillStyle = terra; g.fillRect(-L * 0.1, yT, L * 1.2, A - yT + U * 0.2);
    const sassi = new Path2D(), radici = new Path2D();
    for (let i = 0; i < 16; i++) {
      const x = hash(i * 2.3 + 1) * L, y = yT + U * (0.05 + 0.55 * hash(i * 4.1 + 2)), rr = U * (0.012 + 0.03 * hash(i * 6.7));
      sassi.moveTo(x + rr, y); sassi.ellipse(x, y, rr, rr * (0.5 + 0.3 * hash(i)), 0, 0, TAU);
    }
    for (let j = 0; j < 3; j++) for (let i = 0; i <= 30; i++) { const x = i / 30 * L, y = yT + U * (0.16 + j * 0.17) + U * 0.02 * Math.sin(i * 0.5 + j * 2) + U * 0.008 * Math.sin(i * 1.7 + j); i ? sassi.lineTo(x, y) : sassi.moveTo(x, y); }
    FU_TRONCHI.forEach((t, k) => {
      if (!t.z) return;
      for (let j = 0; j < 3; j++) {
        let x = t.x * L + (j - 1) * t.w * U * 0.5, y = yT, a = Math.PI / 2 + (j - 1) * 0.75;
        radici.moveTo(x, y);
        for (let i = 0; i < 12; i++) { a += (hash(k * 7 + j * 3 + i) - 0.5) * 0.75 + 0.22 * Math.sin(i * 0.9 + k + j * 2); x += Math.cos(a) * U * 0.016; y += Math.abs(Math.sin(a)) * U * 0.016; radici.lineTo(x, y); }
      }
    });
    g.strokeStyle = hsl(tinta(265), 30, 13); g.lineWidth = w; g.stroke(sassi);
    g.strokeStyle = hsl(tinta(22), 30, 9); g.lineWidth = w * 2.6; g.stroke(radici);
    psTratto(g, radici, hsl(tinta(28), 50, 36), w * 0.5, 0.22);
    g.globalCompositeOperation = 'lighter';
    const G = clamp((ts - 14.5) / 11, 0, 1) * FU_MICELIO.fine;
    if (G > 0) {
      const fM = (0.45 + 0.55 * vita) * (1 - 0.45 * alba), cresce = G < FU_MICELIO.fine;
      let pm;
      g.save(); g.translate(0, yT);
      if (cresce) {   // mentre cresce si disegna dal vivo, con le punte accese
        const fl = fuFilamenti(L, U, G); pm = fl.pm;
        psFilo(g, pm[0], hsl(165, 100, 62), w * 0.75, fM * 0.8); psFilo(g, pm[1], hsl(280, 100, 70), w * 0.5, fM * 0.6);
        for (const [x, y] of fl.punte) luce(g, x, y, U * 0.012, 200, 0.9);
      } else {
        const m = fuMicelioIntero(L, U, w); pm = m.pm;
        g.globalAlpha = Math.min(1, fM); g.drawImage(m.tela, 0, 0); g.globalAlpha = 1;
      }
      // gli impulsi: tratti di luce che corrono lungo i filamenti, come nei nervi
      g.setLineDash([U * 0.018, U * 0.15]); g.lineDashOffset = -ts * U * 0.11;
      g.strokeStyle = hsl(tinta(190), 60, 88); g.lineWidth = w * 0.9; g.globalAlpha = Math.min(1, (0.45 + s.colpo * 0.5) * fM);
      g.stroke(pm[0]); g.stroke(pm[1]);
      g.setLineDash([]); g.globalAlpha = 1;
      for (const ra of FU_MICELIO.rami) {
        if (ra.liv > 1) continue;
        const ni = Math.floor(Math.min(ra.pts.length - 1, G - ra.t0));
        if (ni < 4) continue;
        const x0 = FU_RADICI[ra.k] * L, q = (ts * (0.35 + ra.f * 0.4) + ra.f * 7) % 1, i = Math.floor(q * ni);
        luce(g, x0 + ra.pts[i][0] * U, ra.pts[i][1] * U, U * (0.012 + 0.012 * s.colpo), tinta(225 + ra.f * 80), Math.sin(Math.PI * q) * fM);
        if (ra.liv === 1) luce(g, x0 + ra.pts[0][0] * U, ra.pts[0][1] * U, U * 0.008, tinta(265), (0.3 + 0.5 * Math.sin(ts * 2 + ra.f * 20) ** 2) * fM);   // i nodi
      }
      g.restore();
      const nodo = T(22, 28) * (1 - T(28.5, 34));   // i nodi da cui spunteranno i funghi
      if (nodo > 0.01) FU_FUNGHI.forEach((f, i) => luce(g, f.x * L, yT, U * 0.03 * nodo * (1 + 0.4 * Math.sin(ts * 3 + i)), f.h, nodo));
    }
    // ---- sul terreno: erba, funghetti lontani, felci, i funghi ----
    const erba = new Path2D(), mini = new Path2D(), wF = T(29, 37);
    for (let i = 0; i < 110; i++) {
      const x = hash(i * 1.9 + 3) * L, l = U * (0.012 + 0.03 * hash(i * 3.3)), v = (hash(i * 5.1) - 0.5) * 0.8 + 0.25 * Math.sin(ts * 1.1 + i) * (0.4 + onda * 3);
      erba.moveTo(x, yT); erba.quadraticCurveTo(x + v * l * 0.3, yT - l * 0.6, x + v * l, yT - l);
    }
    erba.moveTo(0, yT); erba.lineTo(L, yT);
    psFilo(g, erba, hsl(psVerso(tinta(150), 55, alba), 80, 45), w * 0.6, 0.35 + 0.3 * wF + 0.4 * alba);
    for (let i = 0; i < 30; i++) {   // funghetti lontani, piccoli come lucciole ferme
      const u = clamp((ts - 31 - hash(i * 2.7) * 8) / 3, 0, 1);
      if (u <= 0) continue;
      const x = hash(i * 4.9 + 7) * L, y = yT - U * 0.004, hh = U * (0.012 + 0.022 * hash(i * 6.1)) * psMolla(u), cw = hh * 0.45;
      mini.moveTo(x, y); mini.lineTo(x, y - hh); mini.moveTo(x - cw, y - hh); mini.quadraticCurveTo(x, y - hh - cw * 1.6, x + cw, y - hh);
      luce(g, x, y - hh, cw * 2.2 * (1 + s.alti), tinta(160 + hash(i) * 160), 0.5 * u * (1 - 0.5 * alba));
    }
    psFilo(g, mini, hsl(tinta(170), 100, 70), w * 0.6, 0.8 * (1 - 0.4 * alba));
    for (let i = 0; i < 12; i++) {   // felci, in controluce; due grandi in primo piano agli angoli
      const primo = i >= 10, k = U * (primo ? 0.34 : 0.09 + 0.07 * hash(i * 3.7)) / 165, x = primo ? (i === 10 ? 0.02 : 0.985) * L : (hash(i * 2.1 + 5) * 0.96 + 0.02) * L;
      const fz = 0.2 + 0.22 * wF + 0.2 * resp;
      g.save(); g.translate(x, primo ? yT + A * 0.2 + sotto * A * 0.7 : yT + U * 0.006);
      g.rotate((primo ? (i === 10 ? 0.25 : -0.25) : 0) + (0.03 + 0.1 * onda) * Math.sin(ts * 0.7 + i * 1.9));
      if (primo) { g.globalCompositeOperation = 'source-over'; g.drawImage(fuFelce(i % 3, 'buio'), -192 * k, -300 * k, 384 * k, 384 * k); g.globalCompositeOperation = 'lighter'; }
      else { g.globalAlpha = Math.min(1, fz * (1 - alba)); g.drawImage(fuFelce(i % 3, 'notte'), -192 * k, -300 * k, 384 * k, 384 * k); }
      if (alba > 0.01) { g.globalAlpha = Math.min(1, alba * (primo ? 0.5 : 0.9)); g.drawImage(fuFelce(i % 3, 'alba'), -192 * k, -300 * k, 384 * k, 384 * k); }
      g.globalAlpha = 1; g.restore();
    }
    const teste = FU_FUNGHI.map((f, i) => {   // i funghi: la luce da sotto, poi gambo e cappello (dal vivo solo mentre crescono)
      const u = clamp((ts - 28.5 - f.n) / 5.5, 0, 1), x = f.x * L, yB = yT + U * 0.004;
      if (u <= 0.01) return [x, yB, 0];
      const osc = (0.035 + 0.1 * onda) * Math.sin(ts * 0.9 + f.x * 23) * (1 + s.bassi * 0.6), H = f.a * U * psMolla(u), ap = liscio((u - 0.3) / 0.7);
      const cw = f.a * U * FU_LARGHI[f.t] * lerp(0.22, 1, ap), gw = f.a * U * 0.03, hue = tinta(f.h), fz = (0.85 + 0.15 * Math.sin(ts * 1.7 + i * 2)) * (1 - 0.4 * alba);
      const tx = x + f.p * H * Math.cos(osc) + H * Math.sin(osc), ty = yB + f.p * H * Math.sin(osc) - H * Math.cos(osc);
      g.globalCompositeOperation = 'lighter';
      psNube(g, tx, ty + cw * 0.15, cw * 2 + gw * 2, cw * 1.4 + gw * 2, hue, 0.45 * fz * (0.3 + 0.7 * ap) * (0.7 + s.bassi));
      psNube(g, x, yB, cw * 1.8 + gw * 4, cw * 0.4 + gw * 1.2, hue, 0.5 * fz * u);
      g.save(); g.translate(x, yB); g.rotate(osc);
      if (u < 1) fuFungo(g, U, f, u, ap, hue, fz, w);
      else {
        const tela = fuFungoTela(i, f, U, hue, w, ts), z = 1 + s.colpo * 0.03;
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, fz * (1 + s.medi * 0.3));
        g.drawImage(tela, -tela.width / 2 * z, -(tela.height - 8 * w) * z, tela.width * z, tela.height * z);
        g.globalAlpha = 1;
      }
      g.restore();
      return [tx, ty, cw];
    });
    g.globalCompositeOperation = 'lighter';
    if (resp > 0.01) for (let k = 0; k < 3; k++) {   // aloni che si allargano attorno a ogni fungo
      const q = (ts * 0.26 + k / 3) % 1, p = new Path2D();
      FU_FUNGHI.forEach((f, i) => { const r = f.a * U * (0.3 + q * 1.5), [x, y] = teste[i]; p.moveTo(x - r, y); p.ellipse(x, y, r, r * 0.85, 0, Math.PI, TAU); });
      psFilo(g, p, hsl(tinta(k * 120 + q * 120), 100, 64), w * 0.8, resp * Math.sin(Math.PI * q) * (0.6 + s.colpo * 0.5));
    }
    // ---- le spore: salgono dai cappelli, seguono le correnti e si avvolgono nei vortici ----
    const wS = T(41.5, 45) * (1 - 0.45 * resp) * (1 - 0.6 * grande) * (1 - T(86, 92));
    if (wS > 0.01) {
      const vort = [0, 1, 2].map(k => [L * (0.2 + 0.3 * k) + U * 0.05 * Math.sin(ts * 0.3 + k * 2), yT - A * [0.44, 0.56, 0.42][k] + U * 0.03 * Math.cos(ts * 0.37 + k)]);
      const corr = new Path2D(), ve = Math.sin(ts * 0.15) * 0.2;
      vort.forEach(([x, y], k) => { const v = k % 2 ? 1 : -1; for (let i = 0; i < 4; i++) spirale(corr, x, y, U * 0.3, U * 0.012, 1.3, i * TAU / 4 + v * ts * 0.5, v); });
      FU_FUNGHI.forEach((f, i) => { const [x, y] = teste[i], [vx, vy] = vort[i % 3]; corr.moveTo(x, y); corr.bezierCurveTo(x + U * ve, y - U * 0.12, lerp(x, vx, 0.7), vy + U * 0.3, vx + U * 0.2 * Math.sign(x - vx || 1), vy + U * 0.1); });
      g.setLineDash([U * 0.02, U * 0.03]); g.lineDashOffset = -ts * U * 0.06;
      psTratto(g, corr, hsl(tinta(190), 100, 72), w, wS * (0.4 + s.medi * 0.6));
      g.setLineDash([]);
      for (let i = 0; i < 220; i++) {
        const P = 7 + hash(i * 1.3) * 5, eta = ((ts - 42 + hash(i * 2.9) * P) % P + P) % P / P, m = i % 12, k = i % 3, v = k % 2 ? 1 : -1;
        const x0 = teste[m][0] + U * 0.05 * Math.sin(eta * 6 + i) + ve * eta * U, y0 = teste[m][1] - eta * A * 0.7 * (0.6 + 0.8 * hash(i * 4.3));
        const b = liscio((eta - 0.22) / 0.3), an = hash(i * 5.7) * TAU + (eta * 5 + ts * 0.5) * v, rd = U * (0.03 + 0.26 * hash(i * 7.1)) * (1.15 - eta * 0.75);
        const x = lerp(x0, vort[k][0] + Math.cos(an) * rd, b), y = lerp(y0, vort[k][1] + Math.sin(an) * rd * 0.75, b);
        luce(g, x, y, U * (0.004 + 0.008 * hash(i * 8.3)) * (1 + s.alti), tinta(FU_FUNGHI[m].h) + eta * 140 * T(42, 50), wS * Math.pow(Math.sin(Math.PI * eta), 0.6) * (0.55 + 0.45 * hash(i)));
      }
    }
    // ---- lucciole, e la rugiada dell'alba ----
    const wL = 1 - 0.6 * T(30, 40) - 0.4 * alba;
    for (let i = 0; i < 34; i++) {
      const x = (hash(i * 1.7 + 2) + 0.04 * Math.sin(ts * 0.23 + i * 2)) * L, y = yT - A * (0.04 + 0.5 * hash(i * 3.9)) + U * 0.04 * Math.sin(ts * 0.5 + i * 1.3);
      luce(g, x, y, U * 0.013 * (1 + s.alti), 75 + hash(i) * 40, wL * Math.pow(Math.max(0, Math.sin(ts * (0.7 + hash(i * 6.1)) + i * 4)), 3));
    }
    if (alba > 0.01) {
      const stelle = new Path2D();
      for (let i = 0; i < 80; i++) {
        const m = i % 16, sopra = m < 12 && i < 36, x = sopra ? teste[m][0] + (hash(i * 2.1) - 0.5) * teste[m][2] * 1.6 : hash(i * 4.7 + 1) * L;
        const y = sopra ? teste[m][1] - teste[m][2] * 0.2 * hash(i * 3) : yT - U * 0.12 * Math.pow(hash(i * 6.3), 2), tw = Math.pow(0.5 + 0.5 * Math.sin(ts * (1.5 + hash(i * 1.1) * 3) + i * 2), 4), r = U * 0.012 * (0.5 + tw);
        luce(g, x, y, r, 45 + hash(i) * 150 * tw, alba * (0.35 + 0.65 * tw));
        if (tw > 0.6) { stelle.moveTo(x - r * 2, y); stelle.lineTo(x + r * 2, y); stelle.moveTo(x, y - r * 2); stelle.lineTo(x, y + r * 2); }
      }
      psFilo(g, stelle, hsl(48, 100, 85), w * 0.4, alba * 0.8);
      nebbia(6, 5, yT - U * 0.04, alba * 1.4);
    }
    g.restore();
    g.globalCompositeOperation = 'source-over';
  },
});

// ================= IL TERZO OCCHIO =================
const ocBez = (t, a, b, c, d) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
// l'iride già disegnata (ferma: è fitta di fibre): fondo, fibre a raggiera, collaretto, cripte, solchi, anello scuro
const OC_H = 175;   // la tinta dell'iride: verde acqua, ambra attorno alla pupilla
function ocIrideTela(Rpx) {
  const lato = Rpx > 280 ? 1024 : Rpx > 120 ? 640 : 320;
  return psTela('iride' + lato, 1, lato, lato, (x, W) => {
    const R = W * 0.47, h = OC_H, rP = R * 0.15, coll = R * 0.46, w = Math.max(1, W / 440), r = caso(404);
    x.translate(W / 2, W / 2);
    const gr = x.createRadialGradient(0, 0, rP, 0, 0, R);
    gr.addColorStop(0, hsl(h - 140, 90, 30)); gr.addColorStop(0.3, hsl(h - 75, 80, 20)); gr.addColorStop(0.62, hsl(h, 85, 19)); gr.addColorStop(1, hsl(h + 45, 80, 7));
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill();
    const pf = [new Path2D(), new Path2D(), new Path2D()];
    for (let i = 0; i < 240; i++) {   // le fibre: corte e ambrate attorno alla pupilla, lunghe e mosse fino al bordo
      const a = (i + r()) / 240 * TAU, q = i % 3, r0 = q ? coll * 0.95 : rP, r1 = q ? lerp(coll, R * 0.97, 0.7 + r() * 0.3) : coll * (1.02 + r() * 0.1), p = pf[q];
      p.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      for (let k = 1; k <= 3; k++) { const b = a + (r() - 0.5) * 0.06, rr = lerp(r0, r1, k / 3); p.lineTo(Math.cos(b) * rr, Math.sin(b) * rr); }
    }
    psFilo(x, pf[0], hsl(h - 135, 100, 62), w * 0.6, 0.8); psFilo(x, pf[1], hsl(h, 100, 58), w * 0.6, 0.65); psFilo(x, pf[2], hsl(h + 40, 90, 74), w * 0.5, 0.5);
    const cripte = new Path2D(), solchi = new Path2D(), col = new Path2D();
    for (let i = 0; i < 12; i++) psLente(cripte, coll * 1.08, lerp(coll, R, 0.32 + 0.28 * r()), (i + r() * 0.5) / 12 * TAU, 0.085);
    x.fillStyle = 'rgba(0,2,10,.6)'; x.fill(cripte); psFilo(x, cripte, hsl(h - 95, 90, 58), w * 0.6, 0.6);
    for (let i = 0; i < 10; i++) { const a = r() * TAU, rr = R * (0.76 + 0.14 * r()); solchi.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); solchi.arc(0, 0, rr, a, a + 0.5 + r() * 0.9); }
    psFilo(x, solchi, hsl(h + 30, 70, 72), w * 0.5, 0.3);
    for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU, rr = coll * (1 + (i % 2 ? 0.045 : -0.035) + 0.02 * Math.sin(i * 0.7)); i ? col.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : col.moveTo(rr, 0); }
    neon(x, col, hsl(h - 130, 100, 66), w * 0.8, 0.8);
    x.strokeStyle = 'rgba(0,0,10,.8)'; x.lineWidth = R * 0.075; x.beginPath(); x.arc(0, 0, R * 0.975, 0, TAU); x.stroke();
    const bordo = new Path2D(); cerchio(bordo, 0, 0, R * 1.012); psFilo(x, bordo, hsl(h + 60, 100, 66), w, 0.6);
  });
}
// i motivi dell'iride frattale: corone di lenti che raddoppiano e girano in versi opposti, e le spirali auree
function ocFrattale(g, R, rP, ts, s, h, forza, w, vis = Infinity) {
  const voce = [s.bassi, s.medi, s.medi, s.alti, s.alti], r0 = rP * 1.05, r9 = R * 0.965;
  for (let k = 0; k < 5; k++) {
    const n = 6 << k, r1 = lerp(r0, r9, k / 5), r2 = lerp(r0, r9, (k + 1) / 5) + (r9 - r0) * 0.04 * (1 + 3 * voce[k]), d = Math.PI / n * 0.92;
    if (r1 > vis + w * 3) continue;   // la corona è tutta fuori dallo schermo (le lenti non scendono sotto r1)
    const rot = (k % 2 ? -1 : 1) * ts * (0.3 - k * 0.04) + k, p = new Path2D(), p2 = new Path2D(), hh = h + k * 55 + ts * 12;
    for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; psLente(p, r1, r2, a, d); psLente(p2, r1, lerp(r1, r2, 0.55), a + Math.PI / n, d * 0.5); }
    g.fillStyle = hsl(hh, 100, 55, 0.13 * forza * (1 + s.colpo)); g.fill(p);
    psFilo(g, p, hsl(hh, 100, 64), w * (1 - k * 0.1), forza * (0.6 + voce[k] * 1.2));
    psTratto(g, p2, hsl(hh + 180, 100, 72), w * 0.6, forza * 0.7);
  }
  const sp = [new Path2D(), new Path2D()];
  [[13, 1], [21, -1]].forEach(([n, v], q) => { for (let i = 0; i < n; i++) spirale(sp[q], 0, 0, r0, r9, 0.4, i * TAU / n + v * ts * 0.22, v); });
  psTratto(g, sp[0], hsl(h + 150 + ts * 12, 100, 70), w * 0.6, forza * 0.5); psTratto(g, sp[1], hsl(h + 30 + ts * 12, 100, 70), w * 0.5, forza * 0.4);
  // il motivo esce dall'iride e si allarga sul bianco dell'occhio: corone sempre più grandi e più rade
  [[48, 1.04, 1.3], [24, 1.3, 1.72], [12, 1.72, 2.45]].forEach(([n, q1, q2], k) => {
    if (R * q1 > vis + w * 3) return;
    const p = new Path2D(), p2 = new Path2D(), rot = (k % 2 ? 1 : -1) * ts * (0.1 - k * 0.02), hh = h + 200 + k * 50 + ts * 12, fuori = forza * (0.5 - k * 0.12);
    for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; psLente(p, R * q1, R * q2 * (1 + 0.04 * voce[k + 1]), a, Math.PI / n * 0.9); psLente(p2, R * q1, R * lerp(q1, q2, 0.5), a + Math.PI / n, Math.PI / n * 0.45); }
    g.fillStyle = hsl(hh, 100, 55, 0.05 * fuori * (1 + s.colpo)); g.fill(p);
    psFilo(g, p, hsl(hh, 100, 66), w * 0.8, fuori * (0.7 + s.medi)); psTratto(g, p2, hsl(hh + 150, 100, 72), w * 0.6, fuori * 0.6);
  });
}
// un occhio attorno a (0,0): W mezza larghezza, ap apertura (0 chiuso, 1 aperto, oltre = sgranato).
// In o: forza, rp (pupilla, parte dell'iride), sx/sy (sguardo), fr (frattale 0-1), hf, ts, w, pelle (pieghe attorno)
function ocOcchio(g, W, ap, s, o) {
  const k = clamp(ap, 0, 1), R = W * 0.36, w = o.w, f = o.forza, h = OC_H;
  const l = { x0: -W, y0: W * 0.07, x1: W, y1: -W * 0.03, su: lerp(0.2, -0.66, ap) * W, giu: lerp(0.2, 0.44, ap) * W };
  const su = new Path2D(), giu = new Path2D();
  su.moveTo(l.x0, l.y0); su.bezierCurveTo(-W * 0.5, l.su, W * 0.45, l.su, l.x1, l.y1);
  giu.moveTo(l.x1, l.y1); giu.bezierCurveTo(W * 0.5, l.giu, -W * 0.4, l.giu, l.x0, l.y0);
  if (ap > 0.03) {
    const forma = new Path2D(su); forma.bezierCurveTo(W * 0.5, l.giu, -W * 0.4, l.giu, l.x0, l.y0); forma.closePath();
    g.save(); g.clip(forma);
    g.globalCompositeOperation = 'source-over';
    const rP = o.rp * R, vis = o.vis ?? Infinity, sotto = rP < vis + 2;   // sotto: la pupilla non copre tutto lo schermo
    if (sotto) {
    const sc = g.createRadialGradient(o.sx, o.sy, R * 0.9, o.sx, o.sy, W * 1.1);   // il bianco dell'occhio, in penombra
    sc.addColorStop(0, hsl(h + 50, 32, 24)); sc.addColorStop(0.12, hsl(h + 55, 34, 17)); sc.addColorStop(0.5, hsl(h + 70, 42, 8)); sc.addColorStop(1, hsl(h + 85, 50, 3));
    g.fillStyle = sc; g.fillRect(-W * 1.1, -W, W * 2.2, W * 2);
    const ve = new Path2D();   // le venuzze, dagli angoli verso l'iride, con i loro rametti
    for (let i = 0; i < 18; i++) {
      const lato = i % 2 ? 1 : -1;
      let x = lato * W * 0.98, y = W * 0.02, a = (lato > 0 ? Math.PI : 0) + (hash(i * 3.1) - 0.5) * 1.5;
      ve.moveTo(x, y);
      for (let j = 0; j < 7; j++) {
        a += (hash(i * 7 + j) - 0.5) * 0.7; x += Math.cos(a) * W * 0.065; y += Math.sin(a) * W * 0.065; ve.lineTo(x, y);
        if (j === 2 || j === 4) { const b = a + (hash(i + j * 5) > 0.5 ? 0.7 : -0.7); ve.lineTo(x + Math.cos(b) * W * 0.09, y + Math.sin(b) * W * 0.09); ve.moveTo(x, y); }
      }
    }
    psTratto(g, ve, hsl(340, 85, 58), w * 0.5, 0.42 * f);
    }
    g.translate(o.sx, o.sy);
    if (sotto) {
      const tela = ocIrideTela(R), q = R / (tela.width * 0.47);
      g.drawImage(tela, -tela.width * q / 2, -tela.width * q / 2, tela.width * q, tela.width * q);
      if (o.fr > 0.01) { g.globalCompositeOperation = 'lighter'; ocFrattale(g, R, rP, o.ts, s, o.hf, o.fr * f, w, vis); g.globalCompositeOperation = 'source-over'; }
    }
    g.fillStyle = '#01010a'; g.beginPath(); g.arc(0, 0, rP, 0, TAU); g.fill();
    g.globalCompositeOperation = 'lighter';
    const orlo = new Path2D();   // l'orletto della pupilla
    for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, rr = rP * (1 + 0.03 * Math.abs(Math.sin(i * 1.5)) + 0.012); i ? orlo.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : orlo.moveTo(rr, 0); }
    psFilo(g, orlo, hsl(h - 140 + (o.hf ? o.fr * 60 : 0), 100, 62), w * 0.8, f * (0.7 + s.bassi));
    const rif = (1 - o.fr * 0.5) * f;   // il riflesso: una finestra di luce e un puntino
    luce(g, -R * 0.32, -R * 0.36, R * 0.24, 200, 0.95 * rif); luce(g, R * 0.3, R * 0.34, R * 0.1, 200, 0.6 * rif);
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.globalAlpha = Math.min(1, 0.6 * rif); g.lineWidth = R * 0.05; g.beginPath(); g.arc(0, 0, R * 0.66, -2.5, -2.05); g.stroke(); g.globalAlpha = 1;
    g.translate(-o.sx, -o.sy);
    g.globalCompositeOperation = 'source-over';   // l'ombra della palpebra di sopra
    const om = g.createLinearGradient(0, l.su * 0.75, 0, l.su * 0.75 + W * 0.34); om.addColorStop(0, 'rgba(0,0,8,.85)'); om.addColorStop(1, 'rgba(0,0,8,0)');
    g.fillStyle = om; g.fillRect(-W * 1.1, -W, W * 2.2, Math.min(W * 2, l.su * 0.75 + W * 1.34));   // sotto l'ombra è trasparente
    g.restore();
  }
  g.globalCompositeOperation = 'lighter';
  const ciglia = new Path2D(), cigliaGiu = new Path2D(), pelle = [new Path2D(), new Path2D()];
  for (let i = 0; i < 52; i++) {   // le ciglia: fitte, a ciuffi; in giù a occhio chiuso, a ventaglio in su quando si apre
    const t = 0.05 + 0.92 * (i + 0.6 * (hash(i * 1.9) - 0.5)) / 51, x = ocBez(t, l.x0, -W * 0.5, W * 0.45, l.x1), y = ocBez(t, l.y0, l.su, l.su, l.y1);
    const sv = (t - 0.45) * 1.7 + (hash(i * 5.7) - 0.5) * 0.3, verso = sv >= 0 ? 1 : -1;
    const a = sv >= 0 ? lerp(Math.PI / 2 - sv * 0.6, -Math.PI / 2 + sv, k) : lerp(Math.PI / 2 - sv * 0.6, 1.5 * Math.PI + sv, k);
    const ll = W * 0.2 * (0.4 + 0.6 * Math.sin(Math.PI * Math.pow(t, 0.8))) * (0.6 + 0.4 * hash(i * 3.3)), a2 = a - verso * (0.75 * k + 0.25);
    const mx = x + Math.cos(a) * ll * 0.5, my = y + Math.sin(a) * ll * 0.5;
    ciglia.moveTo(x, y); ciglia.quadraticCurveTo(mx, my, mx + Math.cos(a2) * ll * 0.55, my + Math.sin(a2) * ll * 0.55);
  }
  if (k > 0.3) for (let i = 0; i < 34; i++) {
    const t = 0.1 + 0.8 * (i + 0.7 * (hash(i * 2.3) - 0.5)) / 33, x = ocBez(t, l.x1, W * 0.5, -W * 0.4, l.x0), y = ocBez(t, l.y1, l.giu, l.giu, l.y0);
    const a = Math.PI / 2 - (0.5 - t) * 1.5 + (hash(i * 4.1) - 0.5) * 0.4, ll = W * 0.055 * k * (0.5 + 0.5 * hash(i * 6.7)) * Math.sin(Math.PI * t);
    cigliaGiu.moveTo(x, y); cigliaGiu.quadraticCurveTo(x + Math.cos(a) * ll * 0.5, y + Math.sin(a) * ll * 0.5, x + Math.cos(a - (0.5 - t)) * ll, y + Math.sin(a - (0.5 - t)) * ll);
  }
  for (let j = 1; j <= o.pelle; j++) {   // le pieghe della pelle, come curve di livello attorno all'occhio
    const p = pelle[j > 2 ? 1 : 0], ys = lerp(-0.5 * W, l.su - 0.1 * W, k) - j * 0.14 * W, yg = lerp(0.46 * W, l.giu + 0.1 * W, k) + (j - 1) * 0.13 * W;
    p.moveTo(l.x0 - j * 0.06 * W, l.y0 - (j - 1) * 0.05 * W); p.bezierCurveTo(-W * 0.55, ys, W * 0.5, ys, l.x1 + j * 0.08 * W, l.y1 - (j - 1) * 0.04 * W);
    if (j < o.pelle - 1) { p.moveTo(l.x1 + j * 0.05 * W, l.y1 + j * 0.06 * W); p.bezierCurveTo(W * 0.5, yg, -W * 0.45, yg, l.x0 - j * 0.03 * W, l.y0 + j * 0.07 * W); }
  }
  psTratto(g, pelle[1], hsl(h + 95, 80, 60), w * 0.7, f * 0.3); psFilo(g, pelle[0], hsl(h + 105, 90, 62), w * 0.7, f * 0.45);
  psFilo(g, giu, hsl(h + 115, 100, 68), w, f * 0.75);
  neon(g, su, hsl(h + 115, 100, 68), w * 1.5, f);
  psFilo(g, ciglia, hsl(h + 135, 100, 74), w * 0.55, f * 0.8); psTratto(g, cigliaGiu, hsl(h + 125, 100, 74), w * 0.5, f * 0.6);
  luce(g, l.x0 + W * 0.045, l.y0 + W * 0.01, W * 0.05 * k, 330, f * 0.6);   // la caruncola
}
// atto I: quello che si vede a occhi chiusi. Macchie, un reticolo a nido d'ape che affiora a chiazze, onde, mosche volanti
function ocFosfeni(g, L, A, U, ts, s, h, forza, w) {
  if (forza <= 0.01) return;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = L * (0.5 + 0.45 * Math.sin(ts * 0.11 * (1 + hash(i)) + i * 2.3)), y = A * (0.5 + 0.42 * Math.cos(ts * 0.09 * (1 + hash(i * 3)) + i * 1.7));
    const r = U * (0.15 + 0.1 * hash(i * 5)) * (1 + 0.3 * Math.sin(ts * 0.5 + i) + s.bassi * 0.4);
    psNube(g, x, y, r * 1.3, r, h + i * 55 + ts * 4, forza * 0.2);
  }
  const d = U * 0.058, nx = Math.ceil(L / d) + 1, ny = Math.ceil(A / (d * 0.866)) + 1, campo = [], ret = [new Path2D(), new Path2D(), new Path2D()];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i + (j % 2) * 0.5) * d, y = j * d * 0.866;
    campo.push(clamp((rumore(x / U * 2.4 + ts * 0.1, y / U * 2.4 - ts * 0.07) - 0.5) * 3.6, 0, 1));
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = campo[j * nx + i];
    if (a < 0.06) continue;
    const x = (i + (j % 2) * 0.5) * d, y = j * d * 0.866, tw = 0.6 + 0.4 * Math.sin(ts * 2 + i * 1.3 + j * 2.1);
    luce(g, x, y, U * 0.008 * (0.5 + a) * (1 + s.alti), h - 60 + a * 70, forza * a * a * tw * 0.5);
    if (a < 0.15) continue;
    const i2 = i + (j % 2), lato = (b, dx, dy) => { if (b > 0.15) { const m = Math.min(a, b), p = ret[m > 0.7 ? 2 : m > 0.4 ? 1 : 0]; p.moveTo(x, y); p.lineTo(x + dx, y + dy); } };   // i lati verso destra e verso il basso: più forti dove il campo è pieno
    if (i + 1 < nx) lato(campo[j * nx + i + 1], d, 0);
    if (j + 1 < ny && i2 < nx) lato(campo[(j + 1) * nx + i2], d * 0.5, d * 0.866);
    if (j + 1 < ny && i2 - 1 >= 0) lato(campo[(j + 1) * nx + i2 - 1], -d * 0.5, d * 0.866);
  }
  psTratto(g, ret[0], hsl(h - 80, 90, 60), w * 0.5, forza * 0.08); psTratto(g, ret[1], hsl(h - 70, 90, 62), w * 0.5, forza * 0.2); psFilo(g, ret[2], hsl(h - 50, 100, 68), w * 0.5, forza * (0.22 + s.medi * 0.35));
  const onde = new Path2D(), mosche = new Path2D();
  for (let c = 0; c < 2; c++) {   // onde che si allargano da due punti che vagano
    const x = L * (0.5 + 0.3 * Math.sin(ts * 0.13 + c * 3)), y = A * (0.5 + 0.3 * Math.cos(ts * 0.17 + c * 2));
    for (let q = 0; q < 4; q++) cerchio(onde, x, y, U * 0.4 * ((ts * 0.09 + q / 4 + c * 0.13) % 1));
  }
  psTratto(g, onde, hsl(h - 40, 100, 66), w * 0.7, forza * 0.28);
  for (let m = 0; m < 4; m++) {   // le «mosche volanti»: catenelle trasparenti che scivolano
    const x0 = L * (((hash(m * 3.3) + ts * 0.012 * (m % 2 ? 1 : -1)) % 1 + 1) % 1), y0 = A * (0.2 + 0.6 * hash(m * 5.1)) + U * 0.05 * Math.sin(ts * 0.3 + m);
    for (let i = 0; i <= 14; i++) {
      const x = x0 + i * U * 0.012 + U * 0.01 * Math.sin(i * 0.9 + ts * 0.5 + m), y = y0 + U * 0.03 * Math.sin(i * 0.5 + ts * 0.4 + m * 2);
      i ? mosche.lineTo(x, y) : mosche.moveTo(x, y);
      if (i % 3 === 0) luce(g, x, y, U * 0.008, h + 150, forza * 0.35);
    }
  }
  psTratto(g, mosche, hsl(h + 150, 60, 75), w * 0.6, forza * 0.35);
}
// atto IV: il tunnel dentro la pupilla. Anelli a dodici lati che corrono incontro, pareti a scacchi, costole che si avvitano
function ocTunnel(g, U, cx, cy, ts, s, h, forza, w, L, A) {
  // gli anelli si allontanano in proporzione (ognuno 1,2 volte più lontano del precedente): il tunnel è uguale a ogni profondità
  const N = 26, LATI = 14, corsa = ts * 2.2 + s.fase * 1.3, fr = corsa % 1, base = Math.floor(corsa), R0 = U;
  const vx = cx + U * 0.13 * Math.sin(ts * 0.5), vy = cy + U * 0.09 * Math.cos(ts * 0.37), an = [];
  for (let i = 0; i < N; i++) {
    const z = 0.3 * Math.pow(1.2, i + 1 - fr), id = base + i, k = Math.min(1, 1.3 / (z + 0.3)), r = R0 / z, rot = id * 0.16 + ts * 0.2;
    const x0 = lerp(vx, cx, k), y0 = lerp(vy, cy, k), pts = [];
    for (let j = 0; j < LATI; j++) { const a = rot + j * TAU / LATI; pts.push([x0 + Math.cos(a) * r, y0 + Math.sin(a) * r]); }
    const fuori = r * Math.cos(Math.PI / LATI) - w * 7 > Math.hypot(Math.max(x0, L - x0), Math.max(y0, A - y0));   // l'anello gira tutto fuori dallo schermo
    an.push({ z, id, r, x0, y0, pts, fuori, al: clamp((N - i + fr - 1) / 5, 0, 1) * clamp((z - 0.32) * 1.8, 0, 1) });
  }
  g.globalCompositeOperation = 'lighter';
  psNube(g, vx, vy, U * 0.4, U * 0.4, h + 200, forza * 0.3);
  for (let i = N - 2; i >= 0; i--) {
    const a1 = an[i], a2 = an[i + 1], p = new Path2D(), al = 0.13 * a1.al * forza * (0.7 + s.bassi + s.colpo * 0.5);
    if (a2.fuori || al < 0.002) continue;   // la parete sta fuori dall'anello più piccolo, o è trasparente
    for (let j = a1.id % 2; j < LATI; j += 2) {
      const j2 = (j + 1) % LATI;
      p.moveTo(a1.pts[j][0], a1.pts[j][1]); p.lineTo(a1.pts[j2][0], a1.pts[j2][1]); p.lineTo(a2.pts[j2][0], a2.pts[j2][1]); p.lineTo(a2.pts[j][0], a2.pts[j][1]); p.closePath();
    }
    g.fillStyle = hsl(h + a1.id * 19, 100, 52, al); g.fill(p);
  }
  const costole = new Path2D(), scie = new Path2D();
  an.forEach(a => {
    if (a.fuori) return;
    const p = new Path2D();
    a.pts.forEach(([x, y], j) => j ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath();
    if (a.id % 3 === 0) cerchio(p, a.x0, a.y0, a.r * 0.93);
    if (a.r > U * 0.012) psFilo(g, p, hsl(h + a.id * 19 + 20, 100, 64), w * clamp(1.2 / Math.sqrt(a.z), 0.5, 2.2), forza * a.al * (0.6 + s.medi));
  });
  for (let j = 0; j < LATI; j++) an.forEach((a, i) => i ? costole.lineTo(a.pts[j][0], a.pts[j][1]) : costole.moveTo(a.pts[j][0], a.pts[j][1]));
  psFilo(g, costole, hsl(h + 180, 100, 70), w * 0.6, forza * 0.5);
  for (let i = 0; i < 40; i++) {
    const u = (ts * 0.55 + hash(i * 1.7)) % 1, a = hash(i * 3.9) * TAU, d = U * 1.1 * u * u + U * 0.03;
    scie.moveTo(vx + Math.cos(a) * d, vy + Math.sin(a) * d); scie.lineTo(vx + Math.cos(a) * d * 1.22, vy + Math.sin(a) * d * 1.22);
  }
  psTratto(g, scie, 'rgba(255,255,255,.9)', w * 0.8, forza * (0.4 + s.alti));
  luce(g, vx, vy, U * (0.07 + 0.04 * s.bassi + 0.07 * s.colpo), h + 40, forza);
}
// atto V: il caleidoscopio. Le forme nascono al centro e fioriscono verso i bordi, ripetute in n spicchi a specchio
function ocCaleido(g, U, ts, s, h, n, forza, w) {
  if (forza <= 0.01) return;
  const al = Math.PI / n, M = 10, Rm = U * 1.12;
  g.globalCompositeOperation = 'lighter';
  for (let j = 0; j < M; j++) {
    const u = (ts * 0.085 + j / M) % 1, r = Rm * Math.pow(u, 1.25), sz = Rm * (0.02 + 0.11 * u) * (1 + s.colpo * 0.12), tipo = j % 5;
    const th = al * (0.5 + 0.5 * Math.sin(ts * 0.33 + j * 2.1)), a = forza * liscio(u * 7) * (1 - liscio((u - 0.82) / 0.18)), linee = [], fini = [];
    if (a <= 0.01) continue;
    let chiusa = true;
    if (tipo === 0) {   // petalo lungo il raggio, con la nervatura e due barbe
      const l = [], lato = q => sz * 0.42 * Math.sin(Math.PI * q / 8) / Math.max(Math.abs(r - sz + 2 * sz * q / 8), sz * 0.3);
      for (let q = 0; q <= 8; q++) l.push([r - sz + 2 * sz * q / 8, th + lato(q)]);
      for (let q = 7; q >= 1; q--) l.push([r - sz + 2 * sz * q / 8, th - lato(q)]);
      linee.push(l);
      fini.push([[r - sz * 0.8, th], [r + sz * 0.8, th]], [[r - sz * 0.3, th], [r + sz * 0.25, th + lato(5) * 0.6]], [[r - sz * 0.3, th], [r + sz * 0.25, th - lato(5) * 0.6]]);
    } else if (tipo === 1 || tipo === 3) {   // cerchio, o rombo, con il suo gemello piccolo dentro
      const m = tipo === 1 ? 14 : 4, px = r * Math.cos(th), py = r * Math.sin(th), ro = sz * (tipo === 1 ? 0.42 : 0.62);
      for (const sc of [1, 0.5]) {
        const l = [];
        for (let q = 0; q < m; q++) { const b = q / m * TAU + (tipo === 3 ? th : 0), x = px + Math.cos(b) * ro * sc, y = py + Math.sin(b) * ro * sc * (tipo === 3 ? 0.6 : 1); l.push([Math.hypot(x, y), Math.atan2(y, x)]); }
        l.push(l[0]); (sc === 1 ? linee : fini).push(l);
      }
    } else if (tipo === 2) {   // corona a stella, doppia, con le punte unite al centro dello spicchio
      chiusa = false; linee.push([[r, 0], [r * 1.16, al * 0.5], [r, al]]);
      fini.push([[r * 0.9, 0], [r * 0.8, al * 0.5], [r * 0.9, al]], [[r * 0.8, al * 0.5], [r * 1.16, al * 0.5]]);
    } else {   // corona a onde, con l'eco
      chiusa = false; const l = [], l2 = [];
      for (let q = 0; q <= 8; q++) { l.push([r * (1 + 0.1 * Math.sin(q / 8 * TAU)), al * q / 8]); l2.push([r * (0.93 - 0.06 * Math.sin(q / 8 * TAU)), al * q / 8]); }
      linee.push(l); fini.push(l2);
    }
    const p = new Path2D(), p2 = new Path2D();
    for (let c = 0; c < n; c++) for (const m of [1, -1]) {
      for (const l of linee) { l.forEach(([rr, tt], i) => { const an = c * 2 * al + m * tt; i ? p.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : p.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); }); if (chiusa) p.closePath(); }
      for (const l of fini) l.forEach(([rr, tt], i) => { const an = c * 2 * al + m * tt; i ? p2.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : p2.moveTo(Math.cos(an) * rr, Math.sin(an) * rr); });
    }
    const hh = h + j * 36 + u * 100;
    if (chiusa) { g.fillStyle = hsl(hh, 100, 55, 0.12 * a * (1 + s.bassi)); g.fill(p); }
    psFilo(g, p, hsl(hh, 100, 64), w * (0.7 + 0.7 * u), a * (0.6 + s.energia));
    psTratto(g, p2, hsl(hh + 150, 100, 74), w * 0.6, a * 0.75);
  }
  for (let j = 0; j < 14; j++) {   // polvere di luce, negli stessi specchi
    const u = (ts * 0.11 + hash(j * 2.3)) % 1, r = Rm * u, th = al * hash(j * 5.1 + Math.floor(ts * 0.11 + hash(j * 2.3))), a = forza * Math.sin(Math.PI * u) * (0.5 + s.alti);
    for (let c = 0; c < n; c++) for (const m of [1, -1]) { const an = c * 2 * al + m * th; luce(g, Math.cos(an) * r, Math.sin(an) * r, U * (0.006 + 0.012 * u), h + j * 50, a); }
  }
  const fiore = new Path2D(), specchi = new Path2D();
  for (let c = 0; c < n; c++) {
    psLente(fiore, U * 0.012, U * (0.07 + 0.05 * s.bassi), c * 2 * al - ts * 0.3, al * 0.75);
    specchi.moveTo(Math.cos(c * 2 * al) * U * 0.1, Math.sin(c * 2 * al) * U * 0.1); specchi.lineTo(Math.cos(c * 2 * al) * Rm, Math.sin(c * 2 * al) * Rm);
  }
  psTratto(g, specchi, hsl(h + 200, 80, 60), w * 0.5, forza * 0.16);
  neon(g, fiore, hsl(h + 180, 100, 66), w, forza * (0.7 + s.colpo * 0.5));
  luce(g, 0, 0, U * 0.07 * (1 + s.bassi + s.colpo * 0.5), h + 40, forza);
}
// atto VI: la piuma di pavone già disegnata, barba per barba. Ogni filo cambia colore lungo la strada, come nelle piume vere:
// cuore indaco, anello turchese, bronzo, oro, verde. Tela 640×440: occhio in 330,220, 140 punti per unità, la punta verso destra
const OC_PIUMA = { W: 640, H: 440, x: 330, y: 220, S: 140 };
function ocPiumaTela() {
  return psTela('piuma', 2, OC_PIUMA.W, OC_PIUMA.H, x => {
    const S = OC_PIUMA.S, r = caso(77), gruppi = new Map();
    // quanto si è lontani dal cuore: 0 al centro, 1 sul bordo d'oro (la forma è una goccia, più stretta verso il gambo)
    const dist = (u, v) => Math.hypot((u - 0.1) / (u < 0.1 ? 1.12 : 0.98), v / (0.92 - 0.1 * clamp(-u, 0, 1)));
    const tinta = (e, j) => e < 0.47 ? [232 + 22 * j, 92, lerp(26, 46, j)] : e < 0.64 ? [lerp(206, 172, j), 88, lerp(30, 58, j)] : e < 0.9 ? [16 + 20 * j, 78, lerp(22, 52, j)] : e < 0.985 ? [46, 95, lerp(52, 72, j)] : e < 1.1 ? [104 + 26 * j, 70, lerp(30, 48, j)] : [150 + 22 * j, 78, lerp(24, 50, j)];
    const filo = (pt, n, j) => {   // un filo: si spezza dove cambia colore, e fuori dall'occhio sfuma
      let a = pt(0);
      for (let i = 1; i <= n; i++) {
        const b = pt(i / n), e = dist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), [h, sa, l] = tinta(e, j), al = e < 1.1 ? 0.95 : 0.8 * (1 - i / (n + 1)) + 0.08, k = [Math.round(h / 6) * 6, sa, Math.round(l / 5) * 5, Math.round(al * 6) / 6].join();
        if (!gruppi.has(k)) gruppi.set(k, new Path2D());
        const p = gruppi.get(k); p.moveTo(a[0] * S, a[1] * S); p.lineTo(b[0] * S, b[1] * S); a = b;
      }
    };
    x.translate(OC_PIUMA.x, OC_PIUMA.y); x.lineCap = 'round';
    // sotto, un fondo scuro che sfuma: così le piume si coprono l'una con l'altra
    x.save(); x.scale(1, 0.92); const f = x.createRadialGradient(0.08 * S, 0, 0.5 * S, 0.08 * S, 0, 1.42 * S); f.addColorStop(0, 'rgba(5,4,26,1)'); f.addColorStop(0.55, 'rgba(3,12,20,.96)'); f.addColorStop(1, 'rgba(2,10,16,0)'); x.fillStyle = f; x.beginPath(); x.arc(0.08 * S, 0, 1.42 * S, 0, TAU); x.fill(); x.restore();
    for (const l of [-1, 1]) for (let i = 0; i < 95; i++) {   // le barbe lunghe e sciolte del gambo
      const u = (i + r()) / 95, x0 = lerp(-2.3, -0.55, u), a = lerp(0.62, 1.15, u) + (r() - 0.5) * 0.12, n = lerp(0.65, 1.05, Math.sin(u * Math.PI * 0.8)) * (0.8 + 0.35 * r()), j = r(), c = 0.35 + 0.2 * r();
      filo(t => [x0 + Math.cos(a - c * t) * n * t * 1.15, l * Math.sin(a - c * t) * n * t], 7, j);
    }
    for (let i = 0; i < 400; i++) {   // le barbe dell'occhio: partono dal cuore e si aprono a raggiera
      const a = ((i + r() * 0.8) / 400 - 0.5) * TAU * 0.93, j = r(), n = (1.12 + 0.3 * r() * r()) * (1 - 0.12 * Math.abs(a) / Math.PI), b = (r() - 0.5) * 0.06 - 0.16 * Math.sin(a), r0 = 0.1 + 0.22 * r();
      filo(t => { const q = lerp(r0, n, t), w = a + b * t * t; return [0.1 + Math.cos(w) * q * (Math.cos(w) < 0 ? 1.12 : 0.98), Math.sin(w) * q * 0.92]; }, 13, j);
    }
    x.lineWidth = 1.25;
    for (const [k, p] of gruppi) { const [h, sa, l, al] = k.split(',').map(Number); x.strokeStyle = hsl(h, sa, l, al); x.stroke(p); }
    // il gambo, chiaro e sottile
    const ga = x.createLinearGradient(-2.3 * S, 0, -0.5 * S, 0); ga.addColorStop(0, hsl(60, 40, 80, 0)); ga.addColorStop(0.3, hsl(60, 45, 78, 0.8)); ga.addColorStop(1, hsl(45, 70, 60, 0.5)); x.strokeStyle = ga; x.lineWidth = 2.4; x.beginPath(); x.moveTo(-2.3 * S, 0); x.lineTo(-0.5 * S, 0); x.stroke();
    // un riflesso lucido di traverso, come seta
    x.globalCompositeOperation = 'lighter'; const lu = x.createRadialGradient(-0.2 * S, -0.5 * S, 0, -0.2 * S, -0.5 * S, 0.9 * S); lu.addColorStop(0, 'rgba(120,255,230,.16)'); lu.addColorStop(1, 'rgba(120,255,230,0)'); x.fillStyle = lu; x.beginPath(); x.arc(-0.2 * S, -0.5 * S, 0.9 * S, 0, TAU); x.fill();
  });
}
// la stessa piuma senza gambo, per quella al centro
function ocPiumaCorta() {
  const c = ocPiumaTela(), F = OC_PIUMA;
  return psTela('piumaCorta', 1, F.W, F.H, x => { x.drawImage(c, 0, 0); x.globalCompositeOperation = 'destination-in'; const m = x.createLinearGradient(F.x - 1.45 * F.S, 0, F.x - 0.85 * F.S, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); x.fillStyle = m; x.fillRect(0, 0, F.W, F.H); });
}
// il bulbo: bianco al centro, in ombra verso gli angoli, con le venuzze
function ocBulboTela() {
  return psTela('bulbo', 1, 256, 256, (x, W) => {
    const q = x.createRadialGradient(W * 0.5, W * 0.5, W * 0.1, W * 0.5, W * 0.5, W * 0.5), r = caso(31), v = new Path2D(); q.addColorStop(0, hsl(190, 35, 80)); q.addColorStop(0.45, hsl(205, 32, 58)); q.addColorStop(0.75, hsl(232, 45, 28)); q.addColorStop(1, hsl(250, 70, 10)); x.beginPath(); x.arc(W / 2, W / 2, W / 2, 0, TAU); x.clip(); x.fillStyle = q; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 46; i++) { let a = r() * TAU, rr = W * 0.49; v.moveTo(W / 2 + Math.cos(a) * rr, W / 2 + Math.sin(a) * rr); for (let j = 0; j < 5; j++) { rr -= W * 0.035 * (0.6 + r()); a += (r() - 0.5) * 0.16; v.lineTo(W / 2 + Math.cos(a) * rr, W / 2 + Math.sin(a) * rr); } }
    x.strokeStyle = hsl(310, 60, 52, 0.45); x.lineWidth = 1.1; x.stroke(v);
  });
}
const OC_ANELLI = [[8, 0.275, 0.1], [14, 0.46, 0.108], [20, 0.68, 0.122], [26, 0.93, 0.138], [30, 1.2, 0.16]];   // [quanti, raggio, misura]
function ocRuota(g, U, ts, s, forza, w, T, Ls, As) {
  const lunga = ocPiumaTela(), corta = ocPiumaCorta(), bulbo = ocBulboTela(), iride = ocIrideTela(130), rot = ts * 0.05, mx = U * 0.5 * Math.cos(ts * 0.7), my = U * 0.3 * Math.sin(ts * 1.1);   // la lucciola che tutti guardano
  const batti = 1 - 0.96 * (Math.exp(-Math.pow((ts - 80.3) / 0.17, 2)) + Math.exp(-Math.pow((ts - 83.4) / 0.17, 2))), chiude = 1 - T(84.4, 86), F = OC_PIUMA;
  const giri = OC_ANELLI.map(([n, rr, sz], q) => {
    const nasce = T(70.8 + q * 0.5, 73.8 + q * 0.5), ap = T(74.6 + q * 0.4, 77 + q * 0.4), d = rr * U * (0.45 + 0.55 * nasce), verso = q % 2 ? -1 : 1;
    return Array.from({ length: n }, (_, i) => { const a = rot * verso + (i + (q % 2) * 0.5) / n * TAU - Math.PI / 2; return [Math.cos(a) * d, Math.sin(a) * d, a + 0.05 * Math.sin(ts * 0.9 + i * 1.7 + q), sz, nasce, ap, i * 3 + q * 7]; });
  });
  giri.unshift([[0, 0, -Math.PI / 2, 0.15, T(70.5, 73), T(74, 76.5), 0]]);
  for (let q = giri.length - 1; q >= 0; q--) {   // dall'anello più lontano al centro: ogni fila copre quella dietro, come nella coda vera
    const piuma = q ? lunga : corta, bulbi = [], pupille = new Path2D(), copre = new Path2D(), bordi = new Path2D(), pieghe = new Path2D(), ciglia = new Path2D(), irid = [], lampi = [], vicino = 1 - q / giri.length * 0.5;
    if (giri[q][0][4] <= 0.01) continue;
    for (const [ex, ey, a, sz, nasce, ap0, b] of giri[q]) {
      const S = sz * U * psMolla(nasce) * (0.45 + 0.55 * nasce) * (1 + s.colpo * 0.03), ca = Math.cos(a), sa = Math.sin(a), k = S / F.S, ap = ap0 * batti * chiude, voce = s.v[b % 48], P = (lx, ly) => [ex + (lx * ca - ly * sa) * S, ey + (lx * sa + ly * ca) * S];
      if (Math.abs(ex) - S * 2.84 > Ls / 2 || Math.abs(ey) - S * 2.84 > As / 2) continue;   // piuma tutta fuori dallo schermo (2,84 = raggio della tela della piuma)
      g.save(); g.translate(ex, ey); g.rotate(a);
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, forza * nasce * 1.2); scuStampa(g, piuma, -F.x * k, -F.y * k, F.W * k, F.H * k);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(0.7, forza * nasce * vicino * (0.1 + voce * 0.75)); if (g.globalAlpha > 0.003) scuStampa(g, piuma, -F.x * k, -F.y * k, F.W * k, F.H * k);   // ogni piuma si accende con la sua banda
      g.restore();
      const c = 0.1, su = lerp(-0.2, 0.36, ap), giu = lerp(-0.2, -0.3, ap), A = P(c, -0.4), B = P(c, 0.4);
      const arco = (p, v, h) => { p.moveTo(...P(c, -h)); p.bezierCurveTo(...P(c + v, -h * 0.55), ...P(c + v, h * 0.55), ...P(c, h)); };   // una palpebra: un arco da un angolo all'altro dell'occhio
      const mand = p => { p.moveTo(A[0], A[1]); p.bezierCurveTo(...P(c + su, -0.22), ...P(c + su, 0.22), B[0], B[1]); p.bezierCurveTo(...P(c + giu, 0.22), ...P(c + giu, -0.22), A[0], A[1]); p.closePath(); };
      const el = P(c, 0); copre.moveTo(...P(c + 0.43, 0)); copre.ellipse(el[0], el[1], S * 0.43, S * 0.46, a, 0, TAU); mand(copre);
      arco(bordi, su, 0.4); arco(bordi, giu, 0.4);
      for (let i = 1; i < 6; i++) { arco(pieghe, su + i * 0.045, 0.41 - i * 0.006); if (giu - i * 0.045 > -0.5) arco(pieghe, giu - i * 0.045, 0.4 - i * 0.016); }
      for (let i = 0; i < 11; i++) { const v = (i / 10 - 0.5) * 0.7, m = 1 - (v / 0.42) ** 2, x0 = c + su * 0.75 * m; ciglia.moveTo(...P(x0, v)); ciglia.quadraticCurveTo(...P(x0 + 0.05 * (ap > 0.4 ? 1 : -1), v * 1.06), ...P(x0 + (ap > 0.4 ? 0.15 : -0.12), v * 1.28)); }
      if (ap > 0.08) {
        const [ox, oy] = P(c + 0.03 * ap, 0), dx = mx - ox, dy = my - oy, d = Math.hypot(dx, dy) + 1e-6, v = Math.min(1, d / (U * 0.12)), ri = S * 0.225, ix = ox + dx / d * S * 0.085 * v, iy = oy + dy / d * S * 0.085 * v, rp = ri * (0.34 + 0.14 * s.bassi);
        bulbi.push([ox, oy, S * 0.44, a]); irid.push([ix, iy, ri, a + ts * 0.1]); pupille.moveTo(ix + rp, iy); pupille.arc(ix, iy, rp, 0, TAU); lampi.push([ix - ri * 0.3, iy - ri * 0.36, ri * 0.14]);
      }
    }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = forza;
    for (const [x, y, r] of bulbi) scuStampa(g, bulbo, x - r, y - r, r * 2, r * 2);
    const ki = iride.width * 0.47;
    for (const [x, y, r, a] of irid) { const R = r * iride.width / ki; g.save(); g.translate(x, y); g.rotate(a); scuStampa(g, iride, -R / 2, -R / 2, R, R); g.globalCompositeOperation = 'lighter'; g.globalAlpha = forza * (0.45 + s.medi * 0.4); scuStampa(g, iride, -R / 2, -R / 2, R, R); g.restore(); }
    g.fillStyle = '#00000a'; g.fill(pupille);
    g.fillStyle = '#fff'; const pl = new Path2D(); for (const [x, y, r] of lampi) { pl.moveTo(x + r, y); pl.arc(x, y, r, 0, TAU); } g.fill(pl);
    g.fillStyle = hsl(246, 72, 13); g.fill(copre, 'evenodd');
    const sp = Math.max(w * 0.4, U * giri[q][0][3] * 0.006);
    g.strokeStyle = hsl(238, 75, 40); g.lineWidth = sp * 0.8; g.stroke(pieghe);
    g.strokeStyle = hsl(196, 90, 62); g.lineWidth = sp * 0.9; g.stroke(ciglia);
    g.globalAlpha = 1;
    psFilo(g, bordi, hsl(186, 95, 72), sp * 1.5, forza * (0.75 + s.alti * 0.8));
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
  luce(g, mx, my, U * 0.035 * (1 + s.colpo), 60, forza * T(75, 77) * chiude); luce(g, mx, my, U * 0.16 * (1 + s.colpo * 0.4), 50, 0.3 * forza * T(75, 77) * chiude);
}
// atto VII: l'occhio sereno nel triangolo di luce, con la gloria di raggi; poi la palpebra si richiude
function ocVisione(g, U, ts, s, forza, w, T) {
  const Rt = U * 0.42, yv = U * 0.05, chiude = T(95, 99.4), fr = forza * (1 - 0.7 * chiude), esce = T(88.5, 92), r0 = Rt * 1.1;
  g.globalCompositeOperation = 'lighter';
  psNube(g, 0, yv, U * 0.75, U * 0.6, 38, 0.3 * fr * (0.8 + s.bassi));
  const lunghi = new Path2D(), corti = new Path2D(), giri = new Path2D(), tri = new Path2D(), tri2 = new Path2D();
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * TAU + ts * 0.025, l = U * (i % 6 === 0 ? 0.5 : i % 2 ? 0.1 : 0.22) * esce * (0.75 + 0.5 * s.v[(i * 5) % 48] + 0.1 * Math.sin(ts * 1.2 + i)), p = i % 2 ? corti : lunghi;
    p.moveTo(Math.cos(a) * r0, yv + Math.sin(a) * r0); p.lineTo(Math.cos(a) * (r0 + l), yv + Math.sin(a) * (r0 + l));
  }
  for (let i = 0; i < 144; i++) {   // la raggiera fitta e corta, attaccata al cerchio
    const a = (i + 0.5) / 144 * TAU - ts * 0.04, l = U * 0.035 * esce * (0.6 + 0.8 * s.v[(i * 7) % 48]);
    giri.moveTo(Math.cos(a) * r0 * 0.99, yv + Math.sin(a) * r0 * 0.99); giri.lineTo(Math.cos(a) * (r0 * 0.99 + l), yv + Math.sin(a) * (r0 * 0.99 + l));
  }
  psFilo(g, lunghi, hsl(44, 100, 62), w, fr * (0.6 + s.medi)); psFilo(g, corti, hsl(28, 100, 66), w * 0.6, fr * 0.6);
  const v = [0, 1, 2].map(k => [Math.cos(-Math.PI / 2 + k * TAU / 3) * Rt, yv + Math.sin(-Math.PI / 2 + k * TAU / 3) * Rt]), trac = T(86.5, 90.5);
  const pu = psTraccia(tri, v, trac);
  psTraccia(tri2, v.map(([x, y]) => [x * 0.88, yv + (y - yv) * 0.88]), T(88, 91.5));
  for (const q of [1.045, 1.075]) { giri.moveTo(0, yv - r0 * q / 1.1); giri.arc(0, yv, r0 * q / 1.1, -Math.PI / 2, -Math.PI / 2 + TAU * T(87.5, 91.5)); }
  psFilo(g, giri, hsl(40, 100, 66), w * 0.6, fr * 0.6);
  neon(g, tri, hsl(46, 100, 62), w * 1.5, fr * (0.8 + s.bassi * 0.6)); psFilo(g, tri2, hsl(290, 100, 72), w * 0.7, fr * 0.7);
  if (trac > 0 && trac < 1) luce(g, pu[0], pu[1], U * 0.035, 50, forza);
  for (const [x, y] of v) luce(g, x, y, U * 0.03 * (1 + s.colpo), 50, fr * T(90, 91.5));
  g.save(); g.translate(0, yv + U * 0.06);
  ocOcchio(g, U * 0.19, T(87, 90.5) * (1 - chiude), s, { forza, rp: 0.3 + 0.04 * Math.sin(ts * 0.6) + 0.06 * s.bassi, sx: U * 0.006 * Math.sin(ts * 0.5), sy: 0, fr: 0, ts, w: w * 0.9, pelle: 0 });
  g.restore();
}
scena({
  id: 'occhio', nome: 'Il terzo occhio', tema: 'Psichedelia',
  storia: [['La palpebra chiusa', 13], ["L'occhio si apre", 14], ["L'iride frattale", 15], ['La pupilla è un tunnel', 14], ['Il caleidoscopio', 15], ['Mille occhi', 15], ['La visione', 14]],
  foto: 36,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, U * 0.0026), T = (a, b) => tra(s, a, b);
    scuPrepara(ts, [[2, ocPiumaTela], [3.5, ocPiumaCorta], [4.5, ocBulboTela]]);
    const hB = 262 + 25 * Math.sin(ts * 0.07) + 12 * clamp(ts - 42, 0, 30);   // il colore del fondo: viola, poi gira tutta la ruota
    const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
    fondo.addColorStop(0, hsl(hB, 70, 7 + s.bassi * 4)); fondo.addColorStop(1, '#02010c');
    sfondo(g, L, A, s, fondo, 0.4);
    // fino a 48,6 s la pupilla nera copre tutto e cancella ogni scia: dopo, il nero sfuma piano nello sfondo con la scia
    // (prima il tunnel diventava di colpo due volte e mezzo più luminoso e lasciava le scie)
    const buio = ts >= 48.6 ? 1 - T(48.6, 51) : 0;
    if (buio > 0.004) { g.globalAlpha = buio; g.fillStyle = '#01010a'; g.fillRect(0, 0, L, A); g.globalAlpha = 1; }
    // ---- i fosfeni (atto I, e di nuovo quando la palpebra si richiude) ----
    ocFosfeni(g, L, A, U, ts, s, hB + 40, (1 - 0.75 * T(13.5, 18)) * (1 - T(25, 29)) + 0.55 * T(96, 99.6), w);
    // ---- l'occhio: chiuso, poi si apre, l'iride diventa un frattale, e si entra nella pupilla ----
    let pup = null;   // il cerchio della pupilla sullo schermo (per il tunnel)
    if (ts < 48.6) {
      const Z = lerp(1, 2.4, T(27, 32.5)) * Math.exp(Math.log(6.5) * T(42.3, 48.3)), W = U * 0.46 * Z, R = W * 0.36;
      let ap = 0.28 * liscio((ts - 13.4) / 1.1) * (1 - liscio((ts - 15) / 0.6)) + liscio((ts - 15.9) / 3.2) * (1 + 0.3 * T(27, 31));   // un battito incerto, poi si apre
      ap *= 1 - 0.96 * Math.exp(-Math.pow((ts - 23.4) / 0.17, 2));
      const guarda = T(18.5, 20) * (1 - T(25.5, 28)), sx = W * 0.11 * guarda * Math.sin(ts * 0.9 + 1), sy = W * 0.035 * guarda * Math.sin(ts * 1.3);
      let rp = lerp(0.36 - 0.14 * T(16, 19) + 0.08 * T(20, 25), 0.3 + 0.22 * s.bassi + 0.07 * s.colpo + 0.04 * Math.sin(ts * 0.8), T(27, 30));
      rp = lerp(rp, 0.66, T(42.3, 46.5));
      const fE = T(0, 2.5), vis = Math.hypot(Math.max(cx + sx, L - cx - sx), Math.max(cy + sy, A - cy - sy));   // dal centro dell'iride all'angolo più lontano
      g.save(); g.translate(cx, cy);
      g.globalCompositeOperation = 'lighter';
      if (ts < 16) {   // sotto la palpebra chiusa l'occhio si muove (sogna), e alla fine filtra una luce calda
        const rem = Math.sin(ts * 1.3 + 2 * Math.sin(ts * 0.7)), q = (1 - T(13.4, 15.5)) * fE, bozza = new Path2D();
        psNube(g, W * 0.22 * rem, -W * 0.1, R * 1.5, R * 1.1, 285, 0.3 * q);
        bozza.arc(W * 0.22 * rem, W * 0.14, R * 1.05, Math.PI * 1.13, Math.PI * 1.87);
        psFilo(g, bozza, hsl(290, 90, 66), w * 0.7, 0.5 * q);
        psNube(g, 0, 0, W * 1.2, W * 0.7, 20, 0.3 * T(8.5, 13) * (1 - T(13.4, 16)));
      }
      ocOcchio(g, W, ap, s, { forza: fE, rp, sx, sy, fr: T(27.5, 32), hf: 280 + 9 * (ts - 27), ts, w: w * Math.sqrt(Math.min(Z, 3)), pelle: 7, vis });
      g.restore();
      pup = rp * R < vis + 2 ? [cx + sx, cy + sy, rp * R] : null;   // se la pupilla copre tutto lo schermo non serve ritagliare
    }
    // ---- il tunnel dentro la pupilla ----
    const fT = T(40.5, 44.5) * (1 - T(54.5, 57.5));
    if (fT > 0.01) {
      g.save();
      if (pup) { g.beginPath(); g.arc(pup[0], pup[1], pup[2], 0, TAU); g.clip(); }
      ocTunnel(g, U, cx, cy, ts, s, 200 + ts * 14, fT, w, L, A);
      g.restore();
    }
    // ---- il caleidoscopio: otto spicchi, poi dodici ----
    const fK = T(55, 58.5) * (1 - T(70, 73));
    if (fK > 0.01) {
      const m = T(62.5, 65), lampo = Math.exp(-Math.pow((ts - 56.4) / 1.1, 2));
      g.save(); g.translate(cx, cy); g.rotate(ts * 0.1);
      g.globalCompositeOperation = 'lighter';
      if (lampo > 0.02) luce(g, 0, 0, U * 0.9 * lampo, ts * 16 + 40, lampo * 0.8);
      ocCaleido(g, U, ts, s, ts * 16, 8, fK * (1 - m), w); ocCaleido(g, U, ts, s, ts * 16, 12, fK * m, w);
      g.restore();
    }
    // ---- la ruota degli occhi, come piume di pavone ----
    const fR = T(70.5, 73.5) * (1 - T(85.3, 87.8));
    if (fR > 0.01) {
      g.save(); g.translate(cx, cy);
      g.globalCompositeOperation = 'lighter';
      psNube(g, 0, 0, U * 0.9, U * 0.7, 215, 0.22 * fR * (0.8 + s.bassi));
      ocRuota(g, U, ts, s, fR, w, T, L, A);
      g.restore();
    }
    // ---- la visione ----
    const fV = T(86, 89);
    if (fV > 0.01) { g.save(); g.translate(cx, cy); ocVisione(g, U, ts, s, fV, w, T); g.restore(); }
    g.globalCompositeOperation = 'source-over';
  },
});
})();
