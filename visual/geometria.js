// Radio Neon · visual di geometria sacra: Fiore della Vita, Sri Yantra, Portale, Mandala
// Dal 13/12/2026 ogni scena è un viaggio in atti (storia, vedi motore.js): quasi tutto si disegna in funzione di s.ts,
// così la scena funziona anche se comincia a metà (anteprime e provini).
// Dal 16/12/2026 le storie sono più lunghe: sette atti, due nuovi per scena. Gli atti di prima sono rimasti scritti con i
// loro secondi «di prima» (vedi geoTempo): gli atti nuovi contano i secondi dal proprio inizio.
'use strict';

// ---------------- attrezzi della geometria sacra ----------------
// stelle lontane che brillano piano (sempre le stesse per lo stesso «seme»)
function geoStelle(g, L, A, s, n, forza, h = 220, seme = 1) {
  if (forza <= 0.01) return;
  const U = Math.min(L, A);
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const k = i + seme * 1000, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(k * 1.7) * 2.5) + k);
    luce(g, hash(k * 3.1) * L, hash(k * 7.3) * A, U * (0.003 + 0.007 * hash(k * 1.3)) * (0.8 + s.alti * tw),
      h + hash(k * 5.9) * 90, forza * (0.2 + 0.6 * tw));
  }
  g.globalCompositeOperation = 'source-over';
}
// traccia solo la parte u (0-1) di una spezzata (chiusa o no) e dice dov'è la punta
function geoTraccia(p, pts, u, chiusa = true) {
  const n = pts.length, m = chiusa ? n : n - 1, lung = [];
  let tot = 0;
  for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); lung.push(d); tot += d; }
  let resto = clamp(u, 0, 1) * tot, punta = pts[0];
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    if (resto >= lung[i]) { p.lineTo(b[0], b[1]); resto -= lung[i]; punta = b; continue; }
    const k = resto / lung[i];
    punta = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; p.lineTo(punta[0], punta[1]);
    break;
  }
  return punta;
}
// arco di cerchio tracciato per la parte u (0-1) partendo dall'angolo a0; dice dov'è la punta
function geoArco(p, x, y, r, a0, u, verso = 1) {
  const a1 = a0 + verso * clamp(u, 0, 1) * TAU;
  p.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r);
  p.arc(x, y, r, a0, a1, verso < 0);
  return [x + Math.cos(a1) * r, y + Math.sin(a1) * r];
}
// angolo di qualcosa che comincia a girare piano e in T secondi arriva a «w» radianti al secondo
function geoGiro(u, w, T) { return u <= 0 ? 0 : u < T ? w * u * u / (2 * T) : w * (u - T / 2); }
// rimbalzo morbido, per ciò che sboccia (0 → 1, passando un po' oltre)
function geoMolla(u) { const k = clamp(u, 0, 1) - 1; return Math.max(0.001, 1 + 2.7 * k * k * k + 1.7 * k * k); }
// petalo a punta, dal cerchio r1 al cerchio r2, centrato sull'angolo a, largo 2d
function geoPetalo(p, r1, r2, a, d) {
  const pol = (r, t) => [Math.cos(t) * r, Math.sin(t) * r];
  const [x1, y1] = pol(r1, a - d), [xt, yt] = pol(r2, a), [x2, y2] = pol(r1, a + d);
  const [c1x, c1y] = pol(r1 + (r2 - r1) * 0.85, a - d * 0.8), [c2x, c2y] = pol(r1 + (r2 - r1) * 0.85, a + d * 0.8);
  p.moveTo(x1, y1); p.quadraticCurveTo(c1x, c1y, xt, yt); p.quadraticCurveTo(c2x, c2y, x2, y2);
}

// filo di luce leggero (alone stretto e colore, senza l'alone largo): per le tante linee lunghe, costa meno di neon
function geoFilo(g, p, col, w, forza) {
  if (forza <= 0.01) return;
  const op = g.globalCompositeOperation;
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
  g.globalAlpha = Math.min(1, 0.28 * forza); g.lineWidth = w * 3; g.stroke(p);
  g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
  g.globalAlpha = 1; g.globalCompositeOperation = op;
}

// Il tempo «di prima»: vecchi[i] è il secondo della storia vecchia all'inizio dell'atto i (più la fine in fondo).
// Negli atti di prima scorre (un po' più piano, se l'atto è stato allungato); negli atti nuovi sta fermo.
function geoTempo(s, vecchi) {
  const i = s.atto, k = (s.ts - s.inizi[i]) / s.durate[i], ultimo = i === s.inizi.length - 1;
  return vecchi[i] + (vecchi[i + 1] - vecchi[i]) * (ultimo ? Math.max(0, k) : clamp(k, 0, 1));
}
// i secondi già passati dentro l'atto i (0 prima, la sua durata dopo): per ciò che deve continuare a girare negli atti nuovi
function geoDentro(s, i) { return clamp(s.ts - s.inizi[i], 0, s.durate[i]); }

// ---------------- i cinque solidi platonici (raggio 1) ----------------
// Orientati come il cubo nascosto nel Cubo di Metatron: visto lungo la diagonale è l'esagono con il centro.
const GEO_SOLIDI = (() => {
  const f = (1 + Math.sqrt(5)) / 2, h = 1 / f, q = Math.sqrt(3) / 4;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const iso = [[0, 0, 1], [0, 0, -1]], re = Math.sqrt(8) / 3;   // due vertici al centro (davanti e dietro), sei sull'esagono
  for (let j = 0; j < 6; j++) iso.push([re * Math.cos(j * TAU / 6), re * Math.sin(j * TAU / 6), j % 2 ? -1 / 3 : 1 / 3]);
  // dove vanno gli assi del cubo «dritto» (vertici (±1,±1,±1)/√3): somma dei quattro vertici di ogni faccia
  const asse = idx => [0, 1, 2].map(c => idx.reduce((a, i) => a + iso[i][c], 0) * q);
  const X = asse([0, 2, 3, 4]), Y = asse([0, 2, 6, 7]), Z = asse([0, 4, 5, 6]);
  const gira = v => [0, 1, 2].map(c => v[0] * X[c] + v[1] * Y[c] + v[2] * Z[c]);
  const crudi = { tetra: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], cubo: [], otta: [], icosa: [], dodeca: [] };
  for (let i = 0; i < 3; i++) for (const a of [-1, 1]) { const v = [0, 0, 0]; v[i] = a; crudi.otta.push(v); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    for (const c of [-1, 1]) { crudi.cubo.push([a, b, c]); crudi.dodeca.push([a, b, c]); }
    crudi.icosa.push([0, a, b * f], [a, b * f, 0], [a * f, 0, b]);
    crudi.dodeca.push([0, a * h, b * f], [a * h, b * f, 0], [a * f, 0, b * h]);
  }
  const out = {};
  for (const k in crudi) {   // spigoli = coppie di vertici alla distanza più corta
    const n = Math.hypot(...crudi[k][0]), v = crudi[k].map(p => gira(p.map(x => x / n)));
    let m = Infinity;
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) m = Math.min(m, dist(v[i], v[j]));
    const e = [];
    for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) if (dist(v[i], v[j]) < m * 1.01) e.push([i, j]);
    out[k] = { v, e };
  }
  out.tetra2 = { v: out.tetra.v.map(p => p.map(x => -x)), e: out.tetra.e };   // il tetraedro rovesciato: insieme fanno la merkaba
  return out;
})();
// ruota un punto 3D: «a» attorno all'asse verticale, «b» attorno all'orizzontale, «c» nel piano dello schermo
function geoRuota(v, a, b, c) {
  let [x, y, z] = v, k = Math.cos(a), n = Math.sin(a);
  [x, z] = [x * k + z * n, z * k - x * n];
  k = Math.cos(b); n = Math.sin(b); [y, z] = [y * k - z * n, y * n + z * k];
  k = Math.cos(c); n = Math.sin(c); [x, y] = [x * k - y * n, x * n + y * k];
  return [x, y, z];
}
// un solido in fil di ferro dentro p; d = distanza dell'occhio (in raggi) per la prospettiva. Torna i vertici sullo schermo.
function geoSolido(p, S, x0, y0, R, a, b, c, d = 6) {
  const q = S.v.map(v => { const [x, y, z] = geoRuota(v, a, b, c), k = d / (d - z); return [x0 + x * R * k, y0 + y * R * k, z]; });
  for (const [i, j] of S.e) { p.moveTo(q[i][0], q[i][1]); p.lineTo(q[j][0], q[j][1]); }
  return q;
}
// i segni alchemici degli elementi: 0 fuoco, 1 terra, 2 aria, 3 acqua, 4 etere
function geoElemento(p, k, x, y, d) {
  if (k === 4) { cerchio(p, x, y, d); cerchio(p, x, y, d * 0.22); return; }
  const su = k === 0 || k === 2;
  poligono(p, x, y, d, 3, su ? -Math.PI / 2 : Math.PI / 2);
  if (k === 1 || k === 2) { const yy = y + (su ? d * 0.1 : -d * 0.1); p.moveTo(x - d * 0.75, yy); p.lineTo(x + d * 0.75, yy); }
}
const GEO_ELEMENTI = [['tetra', 12], ['cubo', 120], ['otta', 52], ['icosa', 205], ['dodeca', 285]];   // [solido, colore]

// ---------------- Fiore della Vita: dalla prima luce ai solidi platonici, e ritorno ----------------
const GEO_ANELLO = Array.from({ length: 6 }, (_, j) => [Math.cos(j * TAU / 6), Math.sin(j * TAU / 6)]);
const GEO_FIORE12 = [];   // i 12 cerchi esterni del Fiore, nell'ordine in cui sbocciano (tipo 0 a √3, tipo 1 a 2)
for (let j = 0; j < 6; j++) {
  const b = j * TAU / 6 + TAU / 12;
  GEO_FIORE12.push([Math.sqrt(3) * Math.cos(b), Math.sqrt(3) * Math.sin(b), 0], [2 * GEO_ANELLO[j][0], 2 * GEO_ANELLO[j][1], 1]);
}
const GEO_FRUTTO = [[0, 0]].concat(GEO_ANELLO.map(([x, y]) => [2 * x, 2 * y]), GEO_ANELLO.map(([x, y]) => [4 * x, 4 * y]));
const GEO_LINEE = (() => {   // le 78 linee del Cubo di Metatron, dalle più corte alle più lunghe
  const l = [];
  for (let i = 0; i < 13; i++) for (let j = i + 1; j < 13; j++) {
    const [a, b] = GEO_FRUTTO[i], [c, d] = GEO_FRUTTO[j];
    l.push([i, j, Math.hypot(c - a, d - b) + Math.atan2(b + d, a + c + 1e-9) * 0.01]);
  }
  return l.sort((x, y) => x[2] - y[2]);
})();
// i 6 petali dentro il cerchio di centro (x,y): lenti tra i cerchi vicini
function geoRosetta(p, x, y, r) {
  for (let k = 0; k < 6; k++) {
    const a = k * TAU / 6, a1 = a + TAU / 6, a2 = a - TAU / 6;
    p.moveTo(x, y);
    p.arc(x + Math.cos(a1) * r, y + Math.sin(a1) * r, r, a + 4 * Math.PI / 3, a + 5 * Math.PI / 3);
    p.arc(x + Math.cos(a2) * r, y + Math.sin(a2) * r, r, a + Math.PI / 3, a + 2 * Math.PI / 3);
    p.closePath();
  }
}
// l'Albero della Vita sta sui centri dei cerchi del Fiore: [x, y (in giù), colore] in raggi, da Kether (in alto) a Malkuth
const GEO_Q3 = Math.sqrt(3) / 2, GEO_FI = (1 + Math.sqrt(5)) / 2;
const GEO_SEFIROT = [[0, -2, 52], [GEO_Q3, -1.5, 205], [-GEO_Q3, -1.5, 275], [GEO_Q3, -0.5, 222], [-GEO_Q3, -0.5, 2],
  [0, 0, 48], [GEO_Q3, 0.5, 135], [-GEO_Q3, 0.5, 26], [0, 1, 285], [0, 2, 95]];
const GEO_SENTIERI = [[0, 1], [0, 2], [0, 5], [1, 2], [1, 3], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5], [3, 6], [4, 5], [4, 7], [5, 6], [5, 7], [5, 8],
  [6, 7], [6, 8], [6, 9], [7, 8], [7, 9], [8, 9]];
const GEO_LAMPO = (() => {   // a che punto del lampo (0-1) sta ogni sefirah: il lampo le tocca tutte, in ordine
  const d = [0];
  for (let i = 1; i < 10; i++) d.push(d[i - 1] + Math.hypot(GEO_SEFIROT[i][0] - GEO_SEFIROT[i - 1][0], GEO_SEFIROT[i][1] - GEO_SEFIROT[i - 1][1]));
  return d.map(x => x / d[9]);
})();
const FIORE_VECCHI = [0, 10, 23, 23, 35, 49, 49, 58];   // vedi geoTempo: gli atti III e VI sono nuovi
scena({
  id: 'fiore', nome: 'Fiore della Vita', tema: 'Geometria sacra',
  storia: [['La prima luce', 12], ['Dal Seme al Fiore', 15], ["L'Albero della Vita", 15], ['Il Cubo di Metatron', 14], ['I cinque solidi', 16],
    ['La sezione aurea', 16], ['Ritorno al seme', 11]],
  foto: 38.5,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, tv = s.ts, dt = Math.min(s.dt, 0.1), w = Math.max(1, U * 0.0028);
    // ts è il tempo «di prima» (fermo nei due atti nuovi), tv quello vero; eA ed eG i secondi dentro l'Albero e la sezione aurea
    const ts = geoTempo(s, FIORE_VECCHI), eA = tv - s.inizi[2], dA = s.durate[2], eG = tv - s.inizi[5], dG = s.durate[5];
    const T = (a, b) => liscio((ts - a) / (b - a)), NA = (a, b) => liscio((eA - a) / (b - a)), NG = (a, b) => liscio((eG - a) / (b - a));
    const wA = NA(0, 2.5) * (1 - NA(dA - 0.6, dA + 1.6)), velA = 1 - 0.62 * wA;   // l'Albero c'è; il Fiore gli fa da sfondo
    const wP = NG(0, 3);   // i cinque solidi vanno sulle punte del pentagono (e ci restano fino al ritorno)
    // il colore del viaggio: oro, viola, indaco, ciano, magenta, oro, oro
    let h = 42;
    [-70, -118, -165, -60, 36, 42].forEach((x, i) => { h = lerp(h, x, daAtto(s, i + 1, 3)); });
    h += 18 * Math.sin(s.fase * 0.13);
    const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
    fondo.addColorStop(0, hsl(h - 10, 70, 7 + s.bassi * 4)); fondo.addColorStop(1, '#020110');
    sfondo(g, L, A, s, fondo, 0.3);
    geoStelle(g, L, A, s, 40, 0.5, h + 180, 3);
    if (st.giro === undefined) { st.giro = 0; st.onde = []; }
    st.giro += dt * (0.02 + 0.11 * T(15, 20) * (1 - T(48, 51))) * (0.6 + s.energia) * (1 - wA);
    // per l'Albero il Fiore si ferma dritto, con una fila di centri in verticale (ogni 60 gradi ce n'è una)
    if (eA > 0 && eA < dA + 1.6) {
      if (st.dritto === undefined) st.dritto = Math.round((st.giro - TAU / 12) / (TAU / 6)) * TAU / 6 + TAU / 12;
      st.giro += (st.dritto - st.giro) * (1 - Math.exp(-dt * 2.2));
    } else st.dritto = undefined;
    const giro = st.giro;
    // la «camera»: vicinissima alla prima luce, poi si allontana a ogni figura nuova (e torna vicina per l'Albero)
    let r = lerp(0.21, 0.15, T(8, 11));
    r = lerp(r, 0.105, T(16, 20)); r = lerp(r, 0.075, T(24, 28)); r = lerp(r, 0.122, wA);
    r *= U * (1 + s.bassi * 0.06 + s.colpo * 0.03);
    const camX = -r / 2 * T(5.5, 7.5) * (1 - T(9.5, 11.5));   // la vesica sta al centro dello schermo
    const wFiore = 1 - T(25, 28);   // Seme e Fiore lasciano il posto al Frutto della Vita

    g.save(); g.translate(cx, cy); g.rotate(giro); g.translate(camX, 0);
    g.globalCompositeOperation = 'lighter';
    // atto I: scintille che si raccolgono nel punto
    if (ts < 3) for (let i = 0; i < 24; i++) {
      const u = T(0.1 + hash(i) * 0.8, 2.3 + hash(i + 9) * 0.5), a = hash(i * 3.3) * TAU + u * 2.2, d = U * 0.6 * Math.pow(1 - u, 1.4);
      if (u > 0 && u < 1) luce(g, Math.cos(a) * d, Math.sin(a) * d, U * 0.012, h + hash(i) * 60, Math.sin(Math.PI * u));
    }
    // il compasso: il primo cerchio, il secondo con il centro sul primo (vesica), poi gli altri cinque del Seme
    const seme = new Path2D(), braccio = new Path2D(), punte = [];
    if (ts > 2.2 && ts < 3.05) { const k = T(2.2, 3); braccio.moveTo(0, 0); braccio.lineTo(r * k, 0); punte.push([r * k, 0]); }
    for (let i = 0; i < 7; i++) {
      const [x, y] = i ? GEO_ANELLO[i - 1] : [0, 0];
      const t0 = i === 0 ? 3 : i === 1 ? 5.5 : 10 + (i - 2) * 1.25, t1 = i === 0 ? 5.5 : i === 1 ? 8 : t0 + 1.4;
      const u = clamp((ts - t0) / (t1 - t0), 0, 1);
      if (u <= 0) continue;
      const pu = geoArco(seme, x * r, y * r, r, i ? Math.atan2(y, x) + Math.PI : 0, liscio(u));
      if (u < 1) { braccio.moveTo(x * r, y * r); braccio.lineTo(pu[0], pu[1]); punte.push(pu); }
    }
    neon(g, seme, hsl(h, 100, 62), w, (0.6 + s.bassi * 0.9) * wFiore * velA);
    if (punte.length) neon(g, braccio, hsl(h + 40, 60, 80), w * 0.5, 0.8, false);   // il braccio c'è solo mentre il compasso traccia
    // la vesica piscis: la lente tra i primi due cerchi, con i due triangoli che nascono da lei
    const wV = T(7.6, 9.2) * (1 - T(14, 17));
    if (wV > 0.01) {
      const ve = new Path2D(), sq = r * Math.sqrt(3) / 2;
      ve.moveTo(r / 2, -sq); ve.arc(0, 0, r, -Math.PI / 3, Math.PI / 3); ve.arc(r, 0, r, 2 * Math.PI / 3, 4 * Math.PI / 3); ve.closePath();
      g.fillStyle = hsl(h + 25, 100, 60, 0.16 * wV * (1 + s.colpo)); g.fill(ve);
      const tri = new Path2D(), k = T(8.2, 9.8);
      geoTraccia(tri, [[0, 0], [r, 0], [r / 2, sq]], k); geoTraccia(tri, [[0, 0], [r, 0], [r / 2, -sq]], k);
      tri.moveTo(r / 2, -sq); tri.lineTo(r / 2, -sq + 2 * sq * k);
      neon(g, tri, hsl(h + 60, 100, 70), w * 0.6, wV * 0.8, false);
      luce(g, r / 2, 0, r * 0.45 * (1 + s.bassi * 0.5), h + 25, 0.45 * wV);
    }
    // il Seme acceso: i petali di ogni cerchio si illuminano a onda
    const wR = T(16.4, 18.2) * wFiore * velA;
    if (wR > 0.01) for (let i = 0; i < 7; i++) {
      const [x, y] = i ? GEO_ANELLO[i - 1] : [0, 0], ro = new Path2D();
      geoRosetta(ro, x * r, y * r, r);
      g.fillStyle = hsl(h + 30 + i * 12, 100, 60, wR * (0.05 + 0.08 * (0.5 + 0.5 * Math.sin(tv * 2.5 - i * 0.9)) + 0.1 * s.colpo));
      g.fill(ro);
    }
    // il Fiore: i 12 cerchi esterni sbocciano, poi la doppia cinta
    const fiore = new Path2D();
    for (let i = 0; i < 12; i++) {
      const u = clamp((ts - 18 - i * 0.28) / 1.1, 0, 1);
      if (u > 0) cerchio(fiore, GEO_FIORE12[i][0] * r, GEO_FIORE12[i][1] * r, r * geoMolla(u));
    }
    neon(g, fiore, hsl(h + 28, 100, 62), w, (0.45 + s.medi * 1.1) * wFiore * velA);
    const ub = clamp((ts - 20.5) / 2.5, 0, 1);
    if (ub > 0 && wFiore > 0.01) {
      const bo = new Path2D();
      for (const k of [3, 3.12]) {
        const p1 = geoArco(bo, 0, 0, r * k, -Math.PI / 2, liscio(ub) / 2, 1), p2 = geoArco(bo, 0, 0, r * k, -Math.PI / 2, liscio(ub) / 2, -1);
        if (ub < 1 && k === 3) punte.push(p1, p2);
      }
      neon(g, bo, hsl(h - 40, 100, 60), w, (0.6 + s.colpo) * wFiore * velA);
    }
    const wS = T(21, 23) * wFiore * velA;   // scintille sui centri
    if (wS > 0.01) for (let i = 0; i < 19; i++) {
      const [x, y] = i === 0 ? [0, 0] : i < 7 ? GEO_ANELLO[i - 1] : GEO_FIORE12[i - 7], tw = 0.5 + 0.5 * Math.sin(s.t * 3 + i * 1.7);
      luce(g, x * r, y * r, U * 0.012 * (1 + s.alti * 2) * (0.6 + tw * 0.6), h + 60, (0.5 + tw * 0.4) * wS);
    }
    // il Frutto della Vita: restano 7 cerchi, altri 6 scivolano fuori; poi le 78 linee del Cubo di Metatron
    const wF = T(25, 28) * (1 - T(38, 41));
    if (wF > 0.01) {
      const fr = new Path2D(), sl = lerp(2, 4, T(26, 28.3)) / 4;
      GEO_FRUTTO.forEach(([x, y], i) => cerchio(fr, x * r * (i > 6 ? sl : 1), y * r * (i > 6 ? sl : 1), r));
      neon(g, fr, hsl(h + 150, 90, 60), w * 0.9, (0.5 + s.alti * 0.8) * wF);
    }
    const wM = T(28.4, 29) * lerp(1, 0.4, T(32.5, 34.5)) * (1 - T(38, 41));
    if (wM > 0.01) {
      const pm = new Path2D();
      GEO_LINEE.forEach(([i, j], n) => {
        const u = clamp((ts - 28.5 - n / 78 * 3) / 0.6, 0, 1);
        if (u <= 0) return;
        const [a, b] = GEO_FRUTTO[i], [c, d] = GEO_FRUTTO[j], x = (a + (c - a) * u) * r, y = (b + (d - b) * u) * r;
        pm.moveTo(a * r, b * r); pm.lineTo(x, y);
        if (u < 1 && n % 2 === 0) punte.push([x, y]);
      });
      geoFilo(g, pm, hsl(h + 60, 100, 66), w * 0.6, (0.5 + s.medi) * wM);
      for (const [x, y] of GEO_FRUTTO) luce(g, x * r, y * r, U * 0.014 * (1 + s.colpo), h + 90, 0.7 * wM);
    }
    for (const [x, y] of punte) luce(g, x, y, U * 0.028 * (1 + s.alti), h + 40, 1);
    // onde esagonali a ogni battito
    if (s.battito && ts > 18 && ts < 49) st.onde.push({ r: r * 3.2, a: velA, h: h + 180, rot: s.fase });
    const fuori = Math.hypot(L, A) / 2 + w * 4;   // un esagono più largo dello schermo (anche il suo alone) non si vede più
    for (let i = st.onde.length - 1; i >= 0; i--) {
      const o = st.onde[i]; o.r += dt * U * 0.45; o.a -= dt * 0.7;
      if (o.a <= 0 || o.r * GEO_Q3 > fuori) { st.onde.splice(i, 1); continue; }
      const p = new Path2D(); poligono(p, 0, 0, o.r, 6, o.rot); neon(g, p, hsl(o.h, 100, 60), w, o.a);
    }
    // il punto (bindu) e la luce del centro
    const wC = T(10, 12) * (1 - T(49, 52)) * (1 - 0.8 * wA) * (1 - 0.92 * wP);
    luce(g, 0, 0, U * 0.07 * (1 + s.bassi + s.colpo) * wC, h + 20, 0.9 * wC);
    luce(g, 0, 0, U * (0.015 + 0.055 * T(0, 2.5)) * (1 - 0.6 * wA) * (1 - 0.5 * wP * (1 - T(49, 52))) * (1 + s.bassi * 0.6 + s.colpo * 0.5), h + 30, 1);
    g.restore();

    // ---- l'Albero della Vita: le dieci sefirot sui centri dei cerchi del Fiore, il lampo che scende, i 22 sentieri ----
    if (wA > 0.01) {
      g.save(); g.translate(cx, cy); g.rotate(giro - st.dritto); g.globalCompositeOperation = 'lighter';
      const P = GEO_SEFIROT.map(([x, y]) => [x * r, y * r]), tl = 1.6, dl = 5.2, pt = [];   // il lampo parte a tl e dura dl secondi
      const pil = new Path2D(), kp = NA(8.5, 11);   // i tre pilastri: rigore, equilibrio, misericordia
      if (kp > 0) for (const x of [-GEO_Q3, 0, GEO_Q3]) { pil.moveTo(x * r, -2.75 * r * kp); pil.lineTo(x * r, 2.75 * r * kp); }
      geoFilo(g, pil, hsl(h + 150, 70, 70), w * 0.6, wA * 0.6);
      const se = new Path2D();   // i sentieri si tracciano uno dopo l'altro, dall'alto
      GEO_SENTIERI.forEach(([a, b], n) => {
        const u = liscio((eA - 6.2 - n * 0.2) / 1.1);
        if (u <= 0) return;
        const x = lerp(P[a][0], P[b][0], u), y = lerp(P[a][1], P[b][1], u);
        se.moveTo(P[a][0], P[a][1]); se.lineTo(x, y);
        if (u < 1) pt.push([x, y]);
      });
      neon(g, se, hsl(44, 100, 62), w * 0.9, wA * (0.55 + s.medi * 0.8));
      const kf = NA(10.5, 12);   // poi la luce scorre lungo i sentieri e risale verso Kether
      if (kf > 0.01) {
        g.setLineDash([r * 0.1, r * 0.3]); g.lineDashOffset = -tv * r * 0.5;
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = w * 0.9; g.globalAlpha = (0.4 + s.colpo * 0.5) * kf * wA; g.stroke(se);
        g.setLineDash([]); g.globalAlpha = 1;
        GEO_SENTIERI.forEach(([a, b], n) => {
          const u = (tv * 0.45 + n * 0.37) % 1;
          luce(g, lerp(P[b][0], P[a][0], u), lerp(P[b][1], P[a][1], u), U * 0.013 * (1 + s.alti), 50, Math.sin(Math.PI * u) * kf * wA);
        });
      }
      const kd = NA(9, 11);   // Daat, la sefirah nascosta: solo un cerchio tratteggiato
      if (kd > 0.01) {
        const da = new Path2D(); cerchio(da, 0, -r, r * 0.26);
        g.setLineDash([r * 0.05, r * 0.07]); neon(g, da, hsl(h + 150, 60, 75), w * 0.6, wA * kd * 0.7, false); g.setLineDash([]);
      }
      const la = new Path2D(), kl = clamp((eA - tl) / dl, 0, 1);   // il lampo: da Kether a Malkuth, a zig-zag
      if (kl > 0) {
        const pu = geoTraccia(la, P, kl, false);
        if (kl < 1) pt.push(pu, pu);
        neon(g, la, hsl(52, 100, 78), w * 1.2, wA * lerp(1, 0.22, NA(7, 9.5)));
      }
      GEO_SEFIROT.forEach(([, , hh], i) => {   // ogni sefirah si accende quando il lampo la tocca
        const eo = eA - tl - dl * GEO_LAMPO[i], ai = clamp(eo / 0.6, 0, 1);
        if (ai <= 0) return;
        const [x, y] = P[i], rs = r * 0.3 * geoMolla(ai) * (1 + 0.2 * s.v[(i * 5 + 3) % 48]), c = new Path2D(), d = new Path2D(), ro = tv * 0.35 * (i % 2 ? 1 : -1);
        cerchio(d, x, y, rs); cerchio(c, x, y, rs); cerchio(c, x, y, rs * 0.62);
        poligono(c, x, y, rs * 0.62, 3, ro); poligono(c, x, y, rs * 0.62, 3, ro + Math.PI);
        g.fillStyle = hsl(hh, 100, 50, 0.22 * wA * ai); g.fill(d);
        neon(g, c, hsl(hh, 100, 62), w * 0.75, wA * ai * (0.7 + s.bassi * 0.6));
        luce(g, x, y, rs * (0.8 + s.colpo * 0.9), hh, wA * ai * (0.3 + s.colpo * 0.4));
        if (eo < 1.3) { const o = new Path2D(); cerchio(o, x, y, rs * (1 + eo * 2.2)); neon(g, o, hsl(hh, 100, 70), w * 0.7, wA * (1 - eo / 1.3), false); }
      });
      for (const [x, y] of pt) luce(g, x, y, U * 0.03 * (1 + s.alti), 50, wA);
      g.restore();
    }

    // ---- in 3D: il cubo esce dal piano, dentro e attorno nascono gli altri quattro solidi, poi girano in giostra ----
    if (ts > 31.4 && ts < 54.5) {
      g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter';
      const Rc = r * 4 / (Math.sqrt(8) / 3);   // il cubo che ha per contorno l'esagono di Metatron
      const u = ts + geoDentro(s, 5) - 32.5, a = geoGiro(u, 0.55, 2.5), b = geoGiro(u, 0.33, 2.5), d = lerp(400, 5, T(32.5, 35));
      const v5 = T(49, 53.5), giu = Math.pow(1 - v5, 1.5);   // il ritorno: tutto si avvolge verso il centro
      // nella sezione aurea la giostra rallenta e diventa un pentagono visto di fronte
      const xg = clamp(eG, 0, 3) / 3, thG = eG <= 0 ? 0 : 0.16 * Math.min(eG, dG) + 0.72 * (xg - xg * xg * xg + xg * xg * xg * xg / 2);
      const th0 = geoGiro(ts - 40, 0.4, 3) + thG + 7 * v5 * v5, Rp = U * 0.36;
      const RX = lerp(Math.min(L * 0.34, U * 0.66), Rp, wP) * giu, RY = lerp(U * lerp(0.13, 0.2, T(43, 48)), Rp, wP) * giu;
      const alfa = [T(35, 36.8), T(31.5, 33), T(36.5, 38), T(38, 39.5), T(37.5, 39)], nido = [1, 1, 1 / Math.sqrt(3), 1.12, 1];
      const giostra = GEO_ELEMENTI.map(([nome, hh], k) => {
        const pk = T(39.5 + k * 0.45, 41.8 + k * 0.45), th = th0 + k * TAU / 5 + Math.PI / 2, z = Math.sin(th) * pk * (1 - wP);
        const Rs = U * lerp(0.1, 0.07, wP) * (1 + 0.22 * z) * (1 - v5);
        return { nome, hh, k, pk, z, x: Math.cos(th) * RX * pk, y: (Math.sin(th) * RY - U * 0.02 * (1 - wP)) * pk,
          R: lerp(Rc * nido[k], Rs, pk) * (1 + s.bassi * 0.06), al: alfa[k] * (1 - T(53, 54)) };
      }).sort((p, q) => p.z - q.z);
      for (const o of giostra) {
        if (o.al < 0.01 || o.R < 1) continue;
        const ak = a * (1 + 0.3 * o.k * o.pk) + o.k * o.pk, bk = b * (1 - 0.1 * o.k * o.pk), lum = (0.6 + 0.2 * (o.z + 1)) * o.al;
        const col = hsl(lerp(h + 60, o.hh, T(38, 42)), 100, 62), p = new Path2D();
        const q = geoSolido(p, GEO_SOLIDI[o.nome], o.x, o.y, o.R, ak, bk, giro, d);
        neon(g, p, col, w * (0.8 + 0.2 * o.pk), lum * (0.7 + s.medi * 0.8));
        for (const [x, y] of q) luce(g, x, y, U * 0.009 * (1 + s.colpo * 2), o.hh, lum * (0.35 + s.colpo * 0.6));
        if (o.k === 0) {   // la merkaba: il secondo tetraedro, che poi si scioglie
          const a2 = T(35, 36.8) * (1 - T(39.5, 41)) * (1 - T(53, 54));
          if (a2 > 0.01) { const p2 = new Path2D(); geoSolido(p2, GEO_SOLIDI.tetra2, o.x, o.y, o.R, ak, bk, giro, d); neon(g, p2, hsl(h + 200, 100, 62), w, a2 * 0.9); }
        }
        const ge = clamp((o.pk - 0.6) / 0.4, 0, 1) * (1 - v5) * (1 - wP);
        if (ge > 0.01) { const el = new Path2D(); geoElemento(el, o.k, o.x, o.y + o.R * 1.5, o.R * 0.22); neon(g, el, hsl(o.hh, 100, 66), w * 0.7, ge * lum); }
      }
      // ---- la sezione aurea: il pentagono e la stella tra i cinque solidi, stelle sempre più piccole (ognuna 1/φ² della
      // precedente), le spirali che passano per tutte le loro punte, i semi del girasole a 137,5° l'uno dall'altro ----
      const wG = NG(0.8, 2.5) * (1 - T(52.6, 54));
      if (wG > 0.01) {
        g.save(); g.rotate(th0 + Math.PI / 2);
        const Rg = Rp * giu, kS = NG(10.5, 14.5), linee = wG * (1 - 0.5 * kS), pt = [], giroStella = [0, 2, 4, 1, 3];
        const ver = (R, rot) => Array.from({ length: 5 }, (_, k) => [Math.cos(rot + k * TAU / 5) * R, Math.sin(rot + k * TAU / 5) * R]);
        const v0 = ver(Rg, 0), oro = new Path2D(), stella = new Path2D(), dentro = [new Path2D(), new Path2D()];
        const ko = NG(1.2, 4), ks = NG(3.2, 6.5);
        if (ko > 0) { const pu = geoTraccia(oro, v0, ko); if (ko < 1) pt.push(pu); }
        if (ks > 0) { const pu = geoTraccia(stella, giroStella.map(k => v0[k]), ks); if (ks < 1) pt.push(pu); }
        for (let j = 1; j <= 4; j++) {   // dentro la stella c'è un pentagono capovolto, e dentro di lui un'altra stella…
          const kj = NG(5.2 + j * 0.9, 6.6 + j * 0.9);
          if (kj <= 0) continue;
          const vj = ver(Rg / Math.pow(GEO_FI, 2 * j) * geoMolla(kj), j * TAU / 10);
          geoTraccia(dentro[j % 2], vj, 1); geoTraccia(dentro[j % 2], giroStella.map(k => vj[k]), 1);
        }
        neon(g, oro, hsl(46, 100, 62), w, linee * (0.7 + s.bassi * 0.6));
        neon(g, stella, hsl(38, 100, 64), w * 0.9, linee * (0.65 + s.medi * 0.8));
        neon(g, dentro[1], hsl(24, 100, 64), w * 0.8, linee * 0.8, false);
        neon(g, dentro[0], hsl(55, 100, 66), w * 0.8, linee * 0.8, false);
        if (s.colpo > 0.05) { const on = new Path2D(); poligono(on, 0, 0, Rg * (1.03 + 0.3 * (1 - s.colpo)), 5); neon(g, on, hsl(46, 100, 65), w, s.colpo * 0.6 * wG, false); }
        // i cerchi che tengono ogni stella (ognuno 1/φ² del precedente) e le luci sui punti dove le linee si tagliano in parti auree
        const cer = new Path2D(), kc = NG(6, 9.5);
        if (kc > 0) {
          for (let j = 0; j <= 4; j++) geoArco(cer, 0, 0, Rg / Math.pow(GEO_FI, 2 * j), -Math.PI / 2 + j * TAU / 10, kc);
          geoFilo(g, cer, hsl(h + 170, 80, 66), w * 0.6, linee * 0.55);
          for (let j = 1; j <= 3; j++) for (let k = 0; k < 5; k++) {
            const a = j * TAU / 10 + k * TAU / 5, ro = Rg / Math.pow(GEO_FI, 2 * j);
            luce(g, Math.cos(a) * ro, Math.sin(a) * ro, U * 0.016 * giu * (1 + s.v[(j * 7 + k * 3) % 48] * 2), 50 - j * 12, wG * kc * (0.5 + s.colpo * 0.5));
          }
        }
        // dieci spirali (cinque per verso) dal centro alle punte: a ogni decimo di giro il raggio cresce di φ²
        const cresce = 2 * Math.log(GEO_FI) / (TAU / 10), spire = [new Path2D(), new Path2D()];
        for (let f = 0; f < 2; f++) {
          const kf = NG(8.2 + f * 1.8, 11 + f * 1.8);
          if (kf <= 0) continue;
          for (let k = 0; k < 5; k++) for (let i = 0; i <= 32; i++) {
            const ro = Rg * Math.pow(GEO_FI, -10 * (1 - i / 32 * kf)), an = k * TAU / 5 + (f ? -1 : 1) * Math.log(Rg / ro) / cresce;
            const x = Math.cos(an) * ro, y = Math.sin(an) * ro;
            i ? spire[f].lineTo(x, y) : spire[f].moveTo(x, y);
            if (i === 32 && kf < 1) pt.push([x, y]);
          }
        }
        geoFilo(g, spire[0], hsl(50, 100, 68), w * 0.8, linee * (0.7 + s.alti));
        geoFilo(g, spire[1], hsl(188, 100, 64), w * 0.8, linee * (0.7 + s.alti));
        if (kS > 0) for (let n = 1; n <= 377; n++) {   // il girasole: 377 semi, dal centro verso fuori
          const un = n / 377, ap = clamp((kS * 1.15 - un) / 0.15, 0, 1);
          if (ap <= 0) break;
          const an = n * 2.39996323, ro = Rg * 0.95 * Math.sqrt(un);
          luce(g, Math.cos(an) * ro, Math.sin(an) * ro, U * (0.005 + 0.006 * un) * giu * geoMolla(ap) * (1 + s.v[n % 48] * 1.2), 52 - 28 * un,
            wG * ap * (0.45 + 0.55 * Math.sin(tv * 2.4 - un * 10 + (n % 21) * 0.3)));
        }
        for (const [x, y] of pt) luce(g, x, y, U * 0.028 * (1 + s.alti), 48, wG);
        g.restore();
      }
      g.restore();
    }
    if (ts > 49) {   // il vortice: 24 cerchi che passano dal centro (il toro), scintille a spirale, il lampo
      g.save(); g.translate(cx, cy); g.globalCompositeOperation = 'lighter';
      const wT = T(49.3, 50.5) * (1 - T(53, 54.2));
      if (wT > 0.01) {
        const rt = U * 0.2 * T(49, 51) * (1 - 0.9 * T(51.5, 54.2)), rot = Math.pow(ts - 49, 2) * 0.22;
        const tor = [new Path2D(), new Path2D(), new Path2D()];
        for (let i = 0; i < 18; i++) { const a = rot + i * TAU / 18; cerchio(tor[i % 3], Math.cos(a) * rt, Math.sin(a) * rt, rt); }
        tor.forEach((p, i) => neon(g, p, hsl(h + i * 120, 100, 62), w * 0.7, wT * (0.5 + s.energia), false));
      }
      for (let i = 0; i < 40; i++) {
        const u = T(49 + hash(i) * 2.5, 53.2 + hash(i + 3) * 0.6);
        if (u <= 0 || u >= 1) continue;
        const a = hash(i * 7) * TAU + u * 5, d = U * (0.45 + 0.3 * hash(i * 2)) * Math.pow(1 - u, 1.3);
        luce(g, Math.cos(a) * d, Math.sin(a) * d, U * 0.012, h + hash(i) * 120, Math.sin(Math.PI * u));
      }
      const fl = Math.exp(-Math.pow((ts - 54) / 0.3, 2));
      if (fl > 0.01) luce(g, 0, 0, U * 0.75 * fl, h + 20, fl);
      for (let q = 0; q < 3; q++) {
        const tq = ts - 54 - q * 0.25;
        if (tq > 0 && tq < 2.2) { const p = new Path2D(); poligono(p, 0, 0, tq * U * 0.45, 6, giro + q * 0.3); neon(g, p, hsl(h + q * 40, 100, 62), w, 1 - tq / 2.2); }
      }
      g.restore();
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// ---------------- Sri Yantra: dal bindu al monte Meru, e il viaggio dentro il bindu ----------------
// (disegno ispirato allo Sri Yantra: 4 triangoli in su, 5 in giù, loti a 8 e 16 petali, cinta con quattro porte)
const YANTRA_SU = [[-0.80, 0.98], [-0.55, 0.62], [-0.32, 0.42], [-0.12, 0.22]];          // [base, punta], y verso l'alto
const YANTRA_GIU = [[0.80, -0.98], [0.62, -0.52], [0.44, -0.30], [0.26, -0.66], [0.06, -0.24]];
const YANTRA_ORDINE = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3], [0, 4]];   // [in su?, quale], alternati
function geoPuntiTriangolo(b, a, R) {
  const hw = Math.min(Math.abs(a - b) * 0.62, Math.sqrt(Math.max(0, 1 - b * b))) * 0.99;
  return [[-hw * R, -b * R], [hw * R, -b * R], [0, -a * R]];
}
// un petalo che si apre (u da 0 a 1): si allunga, si allarga e si srotola un poco; ve riceve la nervatura
function geoPetaloAperto(p, ve, r1, r2, a, d, u) {
  const k = liscio(u), rt = r1 + (r2 - r1) * geoMolla(u), aa = a + (1 - k) * 0.35;
  geoPetalo(p, r1, rt, aa, d * lerp(0.2, 1, k));
  ve.moveTo(Math.cos(aa) * (r1 + (rt - r1) * 0.15), Math.sin(aa) * (r1 + (rt - r1) * 0.15));
  ve.lineTo(Math.cos(aa) * (r1 + (rt - r1) * 0.7), Math.sin(aa) * (r1 + (rt - r1) * 0.7));
}
// lo Sri Yantra, intero o in parte, già centrato. In o: tri (0-9 triangoli tracciati), cerchio, l8, l16, giri, cinta,
// riempi, flusso, velo (0-1: veli colorati), h colore, forza, k (1 di fronte, meno = inclinato), rot (giro nel suo piano), r8/r16 (giro dei loti),
// alza (strati sollevati: il monte Meru), bindu (0-1). Va chiamato con g in modo 'lighter'.
function geoYantra(g, R, w, s, o) {
  const f = o.forza, h = o.h, piani = [0, 0.3, 0.55, 0.8, 1];
  // durante lo zoom le linee attraversano tutto lo schermo: bastano due passate di luce (più leggero)
  const neon = o.lieve ? (g, p, col, w, forza) => geoFilo(g, p, col, w * 1.2, forza) : window.neon;
  const strato = (i, fn) => { g.save(); g.translate(0, -o.alza * piani[i] * R); g.scale(1, o.k); g.rotate(o.rot); fn(); g.restore(); };
  if (o.cinta > 0 || o.giri > 0) strato(0, () => {   // cinta quadrata con le quattro porte (bhupura) e tre cerchi
    const B = 1.95 * R, gw = 0.26 * R, ge = 0.13 * R, gd = 0.11 * R;
    const lato = [[-B, -B], [-gw, -B], [-gw, -B - gd], [-gw - ge, -B - gd], [-gw - ge, -B - 2 * gd], [gw + ge, -B - 2 * gd], [gw + ge, -B - gd], [gw, -B - gd], [gw, -B], [B, -B]];
    const cinta = new Path2D();
    for (let k = 0; k < 4; k++) {   // i quattro lati si disegnano insieme
      const c = Math.cos(k * Math.PI / 2), sn = Math.sin(k * Math.PI / 2);
      const pu = geoTraccia(cinta, lato.map(([x, y]) => [x * c - y * sn, x * sn + y * c]), o.cinta, false);
      if (o.cinta > 0 && o.cinta < 1) luce(g, pu[0], pu[1], R * 0.12, h + 150, f);
    }
    neon(g, cinta, hsl(h + 150, 100, 55), w, f * (0.55 + s.alti * 0.8));
    const giri = new Path2D();
    for (const k of [1.76, 1.82, 1.88]) geoArco(giri, 0, 0, k * R, -Math.PI / 2, o.giri);
    neon(g, giri, hsl(h + 20, 100, 60), w * 0.7, f * (0.5 + s.medi * 0.6));
  });
  for (const [n, pr, r1, r2, piano, giro, col] of [[16, o.l16, 1.42, 1.7, 1, o.r16, h + 70], [8, o.l8, 1.06, 1.36, 2, o.r8, h + 300]]) {
    if (pr <= 0) continue;
    strato(piano, () => {   // i loti: i petali si aprono uno dopo l'altro
      const p = new Path2D(), ve = new Path2D(), c = new Path2D();
      for (let i = 0; i < n; i++) {
        const u = clamp(pr * 1.6 - i / n * 0.6, 0, 1);
        if (u > 0) geoPetaloAperto(p, ve, r1 * R, (r2 + 0.12 * s.v[(i * 3 + 2) % 48]) * R, giro + i * TAU / n + (n === 8 ? Math.PI / 8 : 0), Math.PI / n, u);
      }
      geoArco(c, 0, 0, (r1 - 0.02) * R, -Math.PI / 2, clamp(pr * 2, 0, 1));
      if (o.velo > 0.01) { g.fillStyle = hsl(col, 100, 55, 0.1 * f * o.velo * (1 + s.colpo)); g.fill(p); }
      neon(g, c, hsl(h + 40, 100, 55), w * 0.7, f * 0.5);
      neon(g, p, hsl(col, 100, 60), w, f * (0.55 + (n === 8 ? s.bassi : s.medi) * 0.9));
      neon(g, ve, hsl(col + 30, 100, 70), w * 0.5, f * 0.5, false);
    });
  }
  strato(3, () => {   // i nove triangoli: in su (ciano, Shiva) e in giù (magenta, Shakti), intrecciati
    const su = new Path2D(), giu = new Path2D(), pieni = [new Path2D(), new Path2D()], punte = [];
    YANTRA_ORDINE.forEach(([t, i], n) => {
      const u = clamp(o.tri - n, 0, 1);
      if (u <= 0) return;
      const [b, a] = (t ? YANTRA_SU : YANTRA_GIU)[i], pts = geoPuntiTriangolo(b, a, R), pu = geoTraccia(t ? su : giu, pts, u);
      if (u < 1) punte.push(pu); else geoTraccia(pieni[t], pts, 1);
    });
    if (o.riempi * o.velo > 0.01) {   // i veli colorati si sommano dove i triangoli si incrociano
      g.fillStyle = hsl(h + 300, 100, 55, 0.07 * o.riempi * o.velo * f); g.fill(pieni[0]);
      g.fillStyle = hsl(h + 165, 100, 55, 0.07 * o.riempi * o.velo * f); g.fill(pieni[1]);
    }
    const c = new Path2D(); geoArco(c, 0, 0, 1.03 * R, -Math.PI / 2, o.cerchio);
    neon(g, c, hsl(h + 40, 100, 55), w * 0.7, f * 0.55);
    neon(g, su, hsl(h + 165, 100, 60), w, f * (0.6 + s.medi * 0.8));
    neon(g, giu, hsl(h + 300, 100, 62), w, f * (0.6 + s.bassi * 0.8));
    if (o.flusso > 0.01) {   // luce che scorre lungo le linee
      g.setLineDash([R * 0.12, R * 0.22]); g.lineDashOffset = -s.fase * R * 0.6;
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = w * 0.8; g.globalAlpha = (0.35 + s.colpo * 0.5) * o.flusso * f;
      g.stroke(su); g.stroke(giu);
      g.setLineDash([]); g.globalAlpha = 1;
    }
    for (const [x, y] of punte) luce(g, x, y, R * 0.1, h + 60, f);
  });
  if (o.bindu > 0) strato(4, () => luce(g, 0, 0, R * (0.14 + s.bassi * 0.12 + s.colpo * 0.1) * o.bindu, h + 10, f));
}
// la piastra che vibra (cimatica): per ogni suono [punte, onde lungo il raggio, onde del secondo suono, quanto pesa il secondo]
const YANTRA_SUONI = [[0, 2.5, 1, 0], [3, 3, 4.5, 0.6], [4, 3, 2.5, 0.7], [6, 2.5, 4.5, 0.6], [8, 3.5, 3, 0.75], [9, 4, 5.5, 0.6]];
const YANTRA_N = 72, YANTRA_PX = [0, 0, 0, 0], YANTRA_PY = [0, 0, 0, 0];   // quadretti per lato della griglia
const YANTRA_NR = 320, YANTRA_NA = 1440;   // in quanti passi sono divisi il raggio e il giro (tabelle dei seni: vedi yantraSuono)
function yantraPiastra(st) {   // raggio e angolo di ogni nodo della griglia: si calcolano una volta sola
  if (!st.piastra) {
    const n = YANTRA_N + 1, r = new Float32Array(n * n), ir = new Uint16Array(n * n), ia = new Uint16Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = i / YANTRA_N * 2 - 1, y = j / YANTRA_N * 2 - 1, o = j * n + i, a = (Math.atan2(y, x) + Math.PI / 2 + TAU) % TAU;
      r[o] = Math.hypot(x, y); ir[o] = Math.min(YANTRA_NR - 1, Math.round(r[o] / 1.07 * (YANTRA_NR - 1))); ia[o] = Math.round(a / TAU * YANTRA_NA) % YANTRA_NA;
    }
    st.piastra = { r, ir, ia, v: new Float32Array(n * n), R1: new Float32Array(YANTRA_NR), R2: new Float32Array(YANTRA_NR), A1: new Float32Array(YANTRA_NA), A2: new Float32Array(YANTRA_NA) };
  }
  return st.piastra;
}
// Le figure del suono sulla piastra di raggio Rp: dove la piastra sta ferma la sabbia si raccoglie in linee (linee di livello
// del campo, trovate quadretto per quadretto). q dice a che punto si è tra un suono e il seguente: le figure si trasformano.
function yantraSuono(g, s, st, Rp, w, q, forza, h, tv) {
  const P = yantraPiastra(st), n = YANTRA_N + 1, v = P.v, i0 = Math.min(YANTRA_SUONI.length - 2, Math.floor(q)), k = liscio((q - i0 - 0.42) / 0.58);
  const [n1, a1, b1, c1] = YANTRA_SUONI[i0], [n2, a2, b2, c2] = YANTRA_SUONI[i0 + 1], resp = 1 + 0.25 * Math.sin(tv * 1.9) + 0.5 * s.bassi;
  // il campo è (onda lungo il raggio) × (onda lungo il giro) + (onda del secondo suono): seni e coseni si calcolano una volta
  // per ogni passo di raggio e di giro, non per ogni nodo (così costa poco anche con la griglia fitta)
  const { R1, R2, A1, A2, ir, ia } = P, giro = tv * 0.06;
  for (let i = 0; i < YANTRA_NR; i++) {
    const pr = Math.PI * i / (YANTRA_NR - 1) * 1.07;
    R1[i] = (1 - k) * Math.sin(a1 * pr); A1[i] = k * Math.sin(a2 * pr);   // A1 qui fa solo da appoggio, si riscrive sotto
    R2[i] = (1 - k) * c1 * resp * Math.cos(b1 * pr) + k * c2 * resp * Math.cos(b2 * pr);
  }
  const Rb = st.piastraB || (st.piastraB = new Float32Array(YANTRA_NR));
  for (let i = 0; i < YANTRA_NR; i++) Rb[i] = A1[i];
  for (let i = 0; i < YANTRA_NA; i++) { const t = i * TAU / YANTRA_NA + giro; A1[i] = Math.cos(n1 * t); A2[i] = Math.cos(n2 * t); }
  for (let j = 0; j < n * n; j++) {
    if (P.r[j] > 1.06) { v[j] = 9; continue; }
    const a = ir[j], b = ia[j];
    v[j] = R1[a] * A1[b] + Rb[a] * A2[b] + R2[a];
  }
  const passo = 2 * Rp / YANTRA_N, bordo = new Path2D(), px = YANTRA_PX, py = YANTRA_PY;
  // dove la piastra si muove di più: un velo di colore appena accennato (ciano dove sale, magenta dove scende), che verso
  // l'orlo si spegne. Le luci stanno fuori dal ritaglio tondo: ritagliate una per una costano al Mac moltissimo (provato il 16/12/2026).
  // Sono centinaia di luci grandi e sfumate che si sovrappongono: si dipingono su una tela piccola (VN quadretti per 2·VE·Rp)
  // e la tela si ristampa ingrandita una volta sola; il velo è morbido, l'ingrandimento non si vede (a tutto schermo costava
  // alla scheda grafica come 7 riempimenti dello schermo intero)
  const VN = 192, VE = 1.3, vs = VN / (2 * VE * Rp), vt = st.veloTela || (st.veloTela = document.createElement('canvas'));
  if (vt.width !== VN) vt.width = vt.height = VN;
  const vg = vt.getContext('2d');
  vg.globalCompositeOperation = 'source-over'; vg.clearRect(0, 0, VN, VN); vg.globalCompositeOperation = 'lighter';
  for (let j = 1; j < n; j += 3) for (let i = 1; i < n; i += 3) {
    const f = v[j * n + i], m = Math.abs(f), orlo = Math.min(1, (1 - P.r[j * n + i]) * 4.5);
    if (f > 5 || m < 0.3 || orlo <= 0.02) continue;
    luce(vg, VN / 2 + (-Rp + i * passo) * vs, VN / 2 + (-Rp + j * passo) * vs, passo * 7 * vs, f > 0 ? h + 165 : h + 300, forza * 0.055 * Math.min(1.2, m) * orlo);
  }
  g.drawImage(vt, -VE * Rp, -VE * Rp, 2 * VE * Rp, 2 * VE * Rp);
  g.save(); cerchio(bordo, 0, 0, Rp * 0.995); g.clip(bordo);
  // linee[0] è la sabbia (dove la piastra sta ferma); le altre sono le curve di livello di ciò che sale e di ciò che scende
  const linee = [new Path2D(), new Path2D(), new Path2D()], liv = [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9], grani = [];
  for (let j = 0; j < YANTRA_N; j++) for (let i = 0; i < YANTRA_N; i++) {
    const o = j * n + i, va = v[o], vb = v[o + 1], vc = v[o + n + 1], vd = v[o + n];
    if (va > 5 || vb > 5 || vc > 5 || vd > 5) continue;
    const x = -Rp + i * passo, y = -Rp + j * passo;
    for (let l = 0; l < 7; l++) {
      const lv = liv[l], sa = va < lv, sb = vb < lv, sc = vc < lv, sd = vd < lv, p = linee[l ? 2 - l % 2 : 0];
      if (sa === sb && sb === sc && sc === sd) continue;
      let m = 0;   // i punti dove la linea taglia i lati del quadretto (due, o quattro)
      if (sa !== sb) { px[m] = x + passo * (lv - va) / (vb - va); py[m++] = y; }
      if (sb !== sc) { px[m] = x + passo; py[m++] = y + passo * (lv - vb) / (vc - vb); }
      if (sd !== sc) { px[m] = x + passo * (lv - vd) / (vc - vd); py[m++] = y + passo; }
      if (sa !== sd) { px[m] = x; py[m++] = y + passo * (lv - va) / (vd - va); }
      p.moveTo(px[0], py[0]); p.lineTo(px[1], py[1]);
      if (m === 4) { p.moveTo(px[2], py[2]); p.lineTo(px[3], py[3]); }
      if (l === 0 && (i * 7 + j * 13) % 4 === 0) grani.push((px[0] + px[1]) / 2, (py[0] + py[1]) / 2);
    }
  }
  g.lineCap = 'butt';   // tanti trattini sottili: senza le punte tonde costano molto meno, e non si vede
  geoFilo(g, linee[1], hsl(h + 165, 100, 60), w * 0.5, forza * (0.3 + s.alti * 0.5));
  geoFilo(g, linee[2], hsl(h + 300, 100, 62), w * 0.5, forza * (0.3 + s.bassi * 0.4));
  g.lineCap = 'round';
  neon(g, linee[0], hsl(h + 12, 90, 72), w * 1.1, forza * (0.75 + s.medi * 0.6));
  g.restore();
  const tic = Math.floor(tv * 6), orlo2 = Rp * Rp * 0.95;   // i granelli di sabbia che brillano lungo le linee
  for (let i = 0; i < grani.length; i += 2) {
    if (grani[i] * grani[i] + grani[i + 1] * grani[i + 1] > orlo2) continue;
    const tw = hash(i * 1.3 + tic); luce(g, grani[i], grani[i + 1], w * (2.5 + 4 * tw) * (1 + s.alti), 45, forza * (0.3 + 0.6 * tw));
  }
}
const YANTRA_VECCHI = [0, 10.4, 10.4, 24, 36, 44.4, 44.4, 59];   // vedi geoTempo: gli atti II e VI sono nuovi
const YANTRA_CHAKRA = [[4, 0], [6, 26], [10, 52], [12, 130], [16, 196], [2, 250]];   // petali e colore, dalla radice alla fronte
scena({
  id: 'yantra', nome: 'Sri Yantra', tema: 'Geometria sacra',
  storia: [['Il bindu', 12], ['Il suono che dà forma', 14], ['I nove triangoli', 15], ['Il loto si apre', 13], ['Le porte del monte Meru', 11],
    ['La kundalini sale', 16], ['Il viaggio al centro', 16]],
  foto: 84.4,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, tv = s.ts, w = Math.max(1, U * 0.0026);
    // ts è il tempo «di prima» (fermo nei due atti nuovi), tv quello vero; eC ed eK i secondi dentro il suono e la kundalini
    const ts = geoTempo(s, YANTRA_VECCHI), eC = tv - s.inizi[1], dC = s.durate[1], eK = tv - s.inizi[5], dK = s.durate[5];
    const T = (a, b) => liscio((ts - a) / (b - a)), NC = (a, b) => liscio((eC - a) / (b - a)), NK = (a, b) => liscio((eK - a) / (b - a));
    // quanto ci sono il suono e la kundalini (sfumano via nei primi istanti dell'atto seguente), e quanto ci si avvicina alla piastra
    const wC = NC(0, 2.2) * (1 - NC(dC - 1, dC + 1)), wK = NK(0, 2.6) * (1 - NK(dK - 0.6, dK + 2)), wZ = NC(0, 2.2) * (1 - NC(dC - 2.6, dC));
    const h = 35 + 30 * Math.sin(s.fase * 0.09) + 50 * T(50, 56);
    const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.65);
    fondo.addColorStop(0, hsl(h - 25, 80, 8 + s.bassi * 4)); fondo.addColorStop(1, '#020110');
    sfondo(g, L, A, s, fondo, 0.35);
    geoStelle(g, L, A, s, 34, 0.45, h + 20, 7);
    // per il suono ci si avvicina alla piastra; per la kundalini il yantra si fa piccolo e scende, per lasciare posto alla colonna
    const Z = lerp(lerp(lerp(1.7, 1.15, T(7, 14)), 1, T(27, 33)), 2, wZ), R = U * 0.2 * Z * lerp(1, 0.6, wK) * (1 + s.bassi * 0.05);
    const tl = T(39.2, 41.6) * (1 - T(44.6, 46.8));   // il monte Meru: il yantra si inclina, gli strati salgono
    const zv = Math.exp(Math.log(1 / 0.075) * T(48, 56.5)), psi = geoGiro(ts - 48, 0.5, 3);   // lo zoom dentro il bindu
    g.save(); g.translate(cx, cy + U * (0.09 * tl + 0.22 * wK)); g.globalCompositeOperation = 'lighter';
    // atto I: polvere d'oro che cade a spirale nel bindu, onde che partono dal centro, la croce delle quattro direzioni
    const wI = (1 - T(9, 12)) * T(0, 1.5);
    if (wI > 0.01) {
      if (wC < 0.99) for (let i = 0; i < 70; i++) {
        const P = 5 + hash(i) * 4, u = ((tv + hash(i * 3) * P) % P) / P, a = hash(i * 5.1) * TAU + u * 2.6, d = U * 0.62 * Math.pow(1 - u, 1.2);
        luce(g, Math.cos(a) * d, Math.sin(a) * d, U * (0.005 + 0.006 * hash(i * 2)), 40 + hash(i) * 20, Math.sin(Math.PI * u) * 0.8 * wI * (1 - wC));
      }
      g.strokeStyle = hsl(h + 10, 100, 65); g.lineWidth = w;
      for (let j = 0; j < 6; j++) {   // (nell'atto del suono sono le onde che fanno vibrare la piastra)
        const k = Math.floor(tv / 1.3) - j, e = tv - k * 1.3;
        if (k < 0) continue;
        const p = new Path2D(); cerchio(p, 0, 0, e * U * 0.1);
        g.globalAlpha = clamp(1 - e / 7.8, 0, 1) * 0.5 * wI; g.stroke(p);
      }
      g.globalAlpha = 1;
    }
    const ua = T(6, 8.5) * 2.1 * R * (1 - T(21, 24));
    if (ua > 1) { const ax = new Path2D(); ax.moveTo(-ua, 0); ax.lineTo(ua, 0); ax.moveTo(0, -ua); ax.lineTo(0, ua); neon(g, ax, hsl(h + 20, 80, 70), w * 0.5, 0.6 * (1 - 0.75 * wC), false); }
    // atto II: il bindu suona e il cerchio diventa una piastra che vibra; sei suoni, sei figure (l'ultima ha nove punte)
    if (wC > 0.01) yantraSuono(g, s, st, R * 1.03, w, clamp((eC - 1.5) / (dC - 4), 0, 1) * (YANTRA_SUONI.length - 1), wC, h, tv);
    // il yantra che si costruisce: cerchio, triangoli, loti, cinta; poi il Meru e lo zoom
    const o = {
      tri: clamp((ts - 10.5) / 1.25, 0, 9), cerchio: T(8, 10.2), riempi: T(12, 22), flusso: T(21.5, 23.5),
      l8: clamp((ts - 24.5) / 4, 0, 1), l16: clamp((ts - 28) / 4.5, 0, 1), cinta: clamp((ts - 36) / 3.2, 0, 1), giri: clamp((ts - 36.5) / 2.5, 0, 1),
      h, forza: 1 - T(52, 55.5), velo: clamp(2.5 - zv, 0, 1), lieve: zv > 2, k: lerp(1, 0.42, tl), alza: tl * 0.9,
      rot: TAU * T(39.5, 46.5) + psi + 2 * TAU * geoDentro(s, 5) / dK,   // sotto la kundalini il monte fa due giri interi
      r16: s.fase * 0.04, r8: -s.fase * 0.05, bindu: T(0, 2.5) / Math.pow(zv, 0.6),
    };
    if (o.forza > 0.01) geoYantra(g, R * zv, w, s, o);
    if (tl > 0.01) {   // colonne di luce dalle quattro porte e l'asse del mondo che sale dal bindu
      const col = new Path2D(), alto = U * 0.42 * tl * lerp(1, 0.4, wK);
      for (let k = 0; k < 4; k++) {
        const a = o.rot + k * Math.PI / 2 - Math.PI / 2, x = Math.cos(a) * 2.17 * R, y = Math.sin(a) * 2.17 * R * o.k;
        col.moveTo(x, y); col.lineTo(x, y - alto);
        luce(g, x, y - alto, U * 0.03 * (1 + s.colpo), h + 40, tl);
        for (let j = 0; j < 5; j++) { const u = (tv * 0.6 + j / 5 + k * 0.13) % 1; luce(g, x, y - u * alto, U * 0.012, h + 60, tl * Math.sin(Math.PI * u)); }
      }
      col.moveTo(0, -o.alza * R); col.lineTo(0, -A * 1.4);
      neon(g, col, hsl(h + 40, 100, 65), w * 0.8, tl * (0.6 + s.bassi));
    }
    // ---- atto VI, la kundalini: lungo l'asse del mondo due serpenti di luce salgono incrociandosi; a ogni incrocio si apre
    // un loto (i chakra, dalla radice alla fronte), in cima il loto dai mille petali e la pioggia di luce che ricade ----
    if (wK > 0.01) {
      const y0 = -o.alza * R - U * 0.045, sp = U * 0.088, rc = U * 0.08, sch = 0.42, amp = U * 0.05, yc = i => y0 - i * sp;
      const H = clamp((eK - 2.2) / 1.25, 0, 5), Hc = H + NK(8.45, 9.9);   // fin dove sono arrivati i serpenti (in chakra) e la luce
      const ks = NK(0.5, 2) * (1 - NK(2.2, 4.2));   // il serpente arrotolato che dorme alla radice
      if (ks > 0.01) {
        const sp0 = new Path2D();
        g.save(); g.translate(0, yc(0)); g.scale(1, sch);
        spirale(sp0, 0, 0, rc * 0.08, rc * 0.8, 3.5, tv * 0.9); neon(g, sp0, hsl(18, 100, 60), w, wK * ks);
        g.restore();
      }
      if (H > 0) {
        const ser = [new Path2D(), new Path2D()], n = Math.ceil(H * 20), su = new Path2D();
        for (let q = 0; q < 2; q++) for (let i = 0; i <= n; i++) {
          const v = H * i / n, x = (q ? -1 : 1) * amp * Math.sin(Math.PI * v) * (1 + 0.18 * Math.sin(tv * 3 - v * 2.2)), y = y0 - v * sp;
          i ? ser[q].lineTo(x, y) : ser[q].moveTo(x, y);
          if (i === n && H < 5) luce(g, x, y, U * 0.03 * (1 + s.colpo * 0.6), q ? 200 : 18, wK);
        }
        su.moveTo(0, y0); su.lineTo(0, y0 - Hc * sp);
        neon(g, su, hsl(50, 100, 78), w * 1.2, wK * (0.6 + s.bassi * 0.8));   // sushumna, il canale di mezzo
        neon(g, ser[0], hsl(18, 100, 60), w * 1.1, wK * (0.7 + s.bassi * 0.7));   // pingala, il canale del sole
        neon(g, ser[1], hsl(200, 100, 64), w * 1.1, wK * (0.7 + s.alti * 0.9));   // ida, il canale della luna
        for (let j = 0; j < 9; j++) { const u = (tv * 0.5 + j / 9) % 1; luce(g, 0, y0 - u * Hc * sp, U * 0.012 * (1 + s.alti), 50, wK * Math.sin(Math.PI * u)); }
        if (Hc > 5 && Hc < 6) luce(g, 0, y0 - Hc * sp, U * 0.04, 50, wK);
      }
      YANTRA_CHAKRA.forEach(([np, hh], i) => {
        const eo = eK - 2.2 - i * 1.25, ai = clamp(eo / 0.7, 0, 1), rot = np === 2 ? 0 : tv * 0.3 * (i % 2 ? -1 : 1);
        const p = new Path2D(), ve = new Path2D(), c = new Path2D();
        g.save(); g.translate(0, yc(i)); g.scale(1, sch);
        cerchio(c, 0, 0, rc * 0.42);
        if (i === 0) poligono(c, 0, 0, rc * 0.4, 4, rot + Math.PI / 4);   // il segno di ogni chakra
        else if (i === 1) { c.moveTo(rc * 0.3, 0); c.arc(0, 0, rc * 0.3, 0, Math.PI); c.arc(0, -rc * 0.12, rc * 0.32, Math.PI - 0.38, 0.38, true); }
        else if (i === 3) { poligono(c, 0, 0, rc * 0.4, 3, rot); poligono(c, 0, 0, rc * 0.4, 3, rot + Math.PI); }
        else { poligono(c, 0, 0, rc * 0.4, 3, Math.PI / 2); if (i > 3) cerchio(c, 0, 0, rc * 0.16); }
        for (let k = 0; ai > 0 && k < np; k++) {
          geoPetaloAperto(p, ve, rc * 0.42, rc * (np === 2 ? 1.3 : 1) * (1 + 0.15 * s.v[(i * 7 + k) % 48]), rot + k * TAU / np, Math.PI / np * (np === 2 ? 0.42 : 0.92), ai);
        }
        g.fillStyle = hsl(hh, 100, 55, 0.16 * wK * ai); g.fill(p);
        neon(g, c, hsl(hh, 100, 62), w * 0.7, wK * (0.22 + 0.6 * ai));
        neon(g, p, hsl(hh, 100, 60), w * 0.9, wK * ai * (0.6 + s.v[i * 6 + 2] * 1.2));
        geoFilo(g, ve, hsl(hh + 25, 100, 72), w * 0.5, wK * ai * 0.5);
        const on = new Path2D();   // le onde dell'accensione e, dopo, quelle di ogni battito
        for (let j = 0; j < 2; j++) { const e2 = eo - j * 0.55; if (e2 > 0 && e2 < 2.8) geoFilo(g, (() => { const q = new Path2D(); cerchio(q, 0, 0, rc * (1 + e2 * 1.5)); return q; })(), hsl(hh, 100, 66), w * 0.8, wK * (1 - e2 / 2.8)); }
        if (ai >= 1) { cerchio(on, 0, 0, rc * (1.5 + (1 - s.colpo) * 1.3)); geoFilo(g, on, hsl(hh, 100, 66), w * 0.6, wK * s.colpo * 0.5); }
        g.restore();
        luce(g, 0, yc(i), rc * 0.55 * ai * (1 + s.colpo * 0.8), hh, wK * ai * 0.8);
      });
      const kO = clamp((eK - 9.9) / 3.4, 0, 1), kF = NK(10.8, 12.6);   // il loto dai mille petali si apre, poi piove luce
      if (kO > 0) {
        const Rc = U * 0.17, raggi = new Path2D();
        g.save(); g.translate(0, yc(6)); g.scale(1, sch);
        [[18, 0.2, 0.5, 285], [26, 0.47, 0.78, 312], [34, 0.74, 1.04, 48]].forEach(([np, r1, r2, hh], j) => {
          const p = new Path2D(), ve = new Path2D(), rot = tv * 0.12 * (j % 2 ? -1 : 1);
          for (let k = 0; k < np; k++) {
            const u = clamp(kO * 2.4 - j * 0.45 - k / np * 0.4, 0, 1);
            if (u > 0) geoPetaloAperto(p, ve, r1 * Rc, (r2 + 0.1 * s.v[(k * 3 + j) % 48]) * Rc, rot + k * TAU / np, Math.PI / np, u);
          }
          g.fillStyle = hsl(hh, 100, 60, 0.1 * wK); g.fill(p);
          neon(g, p, hsl(hh, 100, 66), w * 0.8, wK * (0.6 + s.alti));
          geoFilo(g, ve, hsl(hh + 20, 100, 78), w * 0.5, wK * 0.5);
        });
        g.restore();
        for (let k = 0; k < 21; k++) {   // i raggi sopra la corona
          const a = -Math.PI + (k + 0.5) / 21 * Math.PI, r1 = U * 0.05, r2 = U * (0.075 + 0.1 * s.v[(k * 2 + 5) % 48] + 0.03 * (k % 2)) * kO;
          raggi.moveTo(Math.cos(a) * r1 * 2, yc(6) + Math.sin(a) * r1); raggi.lineTo(Math.cos(a) * (r1 + r2) * 2, yc(6) + Math.sin(a) * (r1 + r2));
        }
        geoFilo(g, raggi, hsl(50, 100, 72), w * 0.7, wK * kO * (0.5 + s.medi));
        luce(g, 0, yc(6), U * 0.1 * kO * (1 + s.colpo * 0.5), 50, wK * 0.85 * kO);
      }
      if (kF > 0.01) for (let i = 0; i < 90; i++) {   // la pioggia di luce: dalla corona ricade tutt'attorno, fino al monte
        const u = (tv * 0.3 + hash(i * 1.7)) % 1, fi = hash(i * 3.3) * TAU, ro = U * 0.46 * (1 - (1 - u) * (1 - u)) * (0.55 + 0.45 * hash(i * 5.1));
        const x = Math.cos(fi) * ro, y = yc(6) - U * 0.05 * Math.sin(Math.PI * Math.min(1, u * 2.2)) + U * 0.68 * Math.pow(u, 2.1) + Math.sin(fi) * ro * 0.16;
        luce(g, x, y, U * (0.006 + 0.008 * hash(i)) * (1 + s.alti), lerp(50, 300, u), Math.sin(Math.PI * u) * kF * wK * 0.9);
      }
    }
    // il viaggio: scie di luce che vengono incontro, e dentro il bindu un altro yantra che cresce
    const wS = T(48, 49.5) * (1 - T(55.5, 57));
    if (wS > 0.01) {
      const p = new Path2D();
      for (let i = 0; i < 70; i++) {
        const u = (ts * 0.35 + hash(i)) % 1, a = hash(i * 3.7) * TAU + psi * 0.3, d0 = U * 0.04 * Math.exp(u * 3.6), d1 = d0 * (1.08 + 0.1 * u);
        p.moveTo(Math.cos(a) * d0, Math.sin(a) * d0); p.lineTo(Math.cos(a) * d1, Math.sin(a) * d1);
      }
      geoFilo(g, p, hsl(h + 30, 90, 70), w * 0.6, wS * (0.5 + s.energia));
    }
    const wN = T(48.5, 51) * (1 - T(56.5, 58.8));
    if (wN > 0.01) geoYantra(g, R * zv * 0.075 * (1 + 0.4 * T(56.5, 58.8)), w, s, {
      tri: 9, cerchio: 1, riempi: 1, flusso: 1, velo: 1, l8: 1, l16: 1, cinta: 1, giri: 1, h: h + 120, forza: wN, k: 1, rot: -psi * 0.5, alza: 0,
      r16: s.fase * 0.04, r8: -s.fase * 0.05, bindu: 1,
    });
    const fine = T(56, 58.5);   // resta solo il bindu: si ricomincia
    if (fine > 0) luce(g, 0, 0, U * 0.04 * (1 + s.bassi * 0.6), 45, fine);
    g.restore();
  },
});

// ---------------- Portale: la porta di pietra, il tunnel, la corsa, l'occhio, il cielo ----------------
// simboli incisi nella pietra (spirale, triskele, occhio, sole, onde, triangoli, stella, vesica), grandi circa d
function geoGlifo(p, k, x, y, d) {
  switch (k % 8) {
    case 0: spirale(p, x, y, d * 0.08, d * 0.9, 2.5); break;
    case 1: for (let i = 0; i < 3; i++) { const a = i * TAU / 3 - Math.PI / 2; spirale(p, x + Math.cos(a) * d * 0.42, y + Math.sin(a) * d * 0.42, d * 0.05, d * 0.42, 1.3, a + Math.PI); } break;
    case 2: p.moveTo(x - d, y); p.quadraticCurveTo(x, y - d * 0.9, x + d, y); p.quadraticCurveTo(x, y + d * 0.9, x - d, y); cerchio(p, x, y, d * 0.3); break;
    case 3: cerchio(p, x, y, d * 0.45); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; p.moveTo(x + Math.cos(a) * d * 0.62, y + Math.sin(a) * d * 0.62); p.lineTo(x + Math.cos(a) * d * 0.95, y + Math.sin(a) * d * 0.95); } break;
    case 4: for (let j = 0; j < 3; j++) { const yy = y + (j - 1) * d * 0.55; p.moveTo(x - d, yy); for (let i = 1; i <= 8; i++) p.lineTo(x - d + i * d / 4, yy + (i % 2 ? -1 : 1) * d * 0.2); } break;
    case 5: poligono(p, x, y, d, 3, -Math.PI / 2); poligono(p, x, y + d * 0.12, d * 0.45, 3, -Math.PI / 2); break;
    case 6: poligono(p, x, y, d, 3, -Math.PI / 2); poligono(p, x, y, d, 3, Math.PI / 2); cerchio(p, x, y, d * 0.25); break;
    default: cerchio(p, x - d * 0.3, y, d * 0.6); cerchio(p, x + d * 0.3, y, d * 0.6);
  }
}
// la nebulosa del cielo aperto: dipinta una volta su una tela piccola, poi ingrandita (morbida e velocissima)
let GEO_NEBULOSA = null;
function geoNebulosa() {
  if (GEO_NEBULOSA) return GEO_NEBULOSA;
  const c = document.createElement('canvas'), x = c.getContext('2d'), r = caso(2026), tinte = [272, 300, 322, 196, 214, 250];
  c.width = 400; c.height = 225;
  x.fillStyle = '#030114'; x.fillRect(0, 0, 400, 225);
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {   // nubi lungo una fascia che attraversa il cielo
    const t = r(), px = 20 + t * 360 + (r() - 0.5) * 70, py = 165 - t * 105 + Math.sin(t * 6) * 22 + (r() - 0.5) * 55;
    const rad = 14 + r() * 58, hh = tinte[i % tinte.length] + (r() - 0.5) * 20, al = 0.07 + r() * 0.16;
    const gr = x.createRadialGradient(px, py, 0, px, py, rad);
    gr.addColorStop(0, hsl(hh, 90, 62, al)); gr.addColorStop(0.5, hsl(hh, 90, 45, al * 0.45)); gr.addColorStop(1, hsl(hh, 90, 40, 0));
    x.fillStyle = gr; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  GEO_NEBULOSA = c;
  return c;
}
// l'ipercubo (un cubo a quattro dimensioni): 16 punte e 32 spigoli [i, j, famiglia: 0 e 1 i due cubi, 2 gli spigoli che li uniscono];
// e il suo «duale» (8 punte sugli assi, 24 spigoli), che gli sta dentro
const GEO_IPER = (() => {
  const v = [], e = [], v2 = [], e2 = [];
  for (let i = 0; i < 16; i++) v.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
  for (let i = 0; i < 16; i++) for (let b = 0; b < 4; b++) if (!(i & (1 << b))) e.push([i, i | (1 << b), b === 3 ? 2 : i & 8 ? 1 : 0]);
  e.sort((p, q) => p[2] - q[2]);
  for (let i = 0; i < 4; i++) for (const k of [-1.15, 1.15]) { const p = [0, 0, 0, 0]; p[i] = k; v2.push(p); }
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (i >> 1 !== j >> 1) e2.push([i, j]);
  return { v, e, v2, e2 };
})();
const PORTALE_VECCHI = [0, 12, 23, 35, 35, 46, 54.5, 54.5];   // vedi geoTempo: gli atti IV e VII sono nuovi
// seni e coseni fissi del toro (atto IV) e i numeri a caso delle sue 140 scintille: calcolati una volta sola
const PORTALE_TRIG = (() => {
  const t = { sc: [] };
  for (const n of [18, 24, 72]) { t['c' + n] = []; t['s' + n] = []; for (let j = 0; j <= n; j++) { t['c' + n].push(Math.cos(j * TAU / n)); t['s' + n].push(Math.sin(j * TAU / n)); } }
  for (let i = 0; i < 140; i++) t.sc.push([hash(i * 1.7) * TAU, hash(i * 3.1) * TAU, 1 + hash(i * 5.3), hash(i) * 120, 0.35 + 0.5 * hash(i * 7.7)]);
  return t;
})();
scena({
  id: 'portale', nome: 'Portale', tema: 'Geometria sacra',
  storia: [['La porta di pietra', 13], ['Il tunnel', 13], ['La corsa', 14], ['Il toro di luce', 15], ["L'occhio in fondo", 13], ['Il cielo aperto', 12],
    ["L'ipercubo", 16]],
  foto: 61.5,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, tv = s.ts, R = Math.hypot(L, A) * 0.16, dt = Math.min(s.dt, 0.1);
    // eT ed eI: i secondi dentro i due atti nuovi (il toro, l'ipercubo). ts è il tempo «di prima»: fermo nel toro e nell'ipercubo,
    // riparte negli ultimi istanti per il buio finale; tc e tq sono lo stesso tempo, ma senza fermate (tc mai, tq solo nel toro): per ciò che deve continuare a muoversi
    const eT = tv - s.inizi[3], dT = s.durate[3], eI = tv - s.inizi[6], dI = s.durate[6];
    const ts = geoTempo(s, PORTALE_VECCHI) + Math.max(0, eI - (dI - 3.4)), tq = ts + clamp(eI, 0, dI - 3.4), tc = tq + geoDentro(s, 3);
    const w = Math.max(1, U * 0.0026), T = (a, b) => liscio((ts - a) / (b - a));
    const NT = (a, b) => liscio((eT - a) / (b - a)), NI = (a, b) => liscio((eI - a) / (b - a));
    const wTo = NT(0, 2.5) * (1 - NT(dT - 0.9, dT + 1.3)), wIp = NI(0.3, 2.5) * (1 - NI(dI - 4.2, dI - 1.6));   // quanto ci sono il toro e l'ipercubo
    if (!st.anelli) {
      st.anelli = []; st.nascita = 0; st.conta = 0; st.giro = 0; st.strada = 0;
      for (let z = 9; z > 0.5; z -= 0.45) st.anelli.push({ z, n: [6, 3, 8, 4, 5, 12][st.conta % 6], seme: hash(++st.conta), rot: z });
      const r = caso(77);
      st.stelle = Array.from({ length: 160 }, () => ({ a: r() * TAU, z: 0.4 + r() * 9, h: r() * 360 }));
    }
    // quanto si corre: piano dietro la porta, il tunnel, la corsa, si rallenta davanti all'occhio, la quiete del cielo
    let v0 = lerp(0.35, 0.9, T(9, 12));
    v0 = lerp(v0, 2.8, T(23, 28)); v0 = lerp(v0, 0.45, T(34.5, 39.5)); v0 *= 1 - T(43, 46);
    v0 = lerp(v0, 0.55, wTo);   // nella sala del toro si rallenta
    const vel = v0 * (0.8 + s.bassi * 1.3 + s.colpo * 1.8) * dt;
    st.strada += vel;
    st.giro += dt * 0.25 * (0.5 + v0 * 0.4) * Math.cos(tc * 0.16);
    const giro = st.giro, curva = T(24, 27) * (1 - T(32, 35.5));
    // nella corsa il tunnel si piega: il centro di ogni anello dipende da quanto è lontano
    const dritto = [cx, cy];   // fuori dalla corsa (curva 0) il centro è sempre lo stesso: niente conti per ogni stella e anello
    const centro = z => {
      if (curva === 0) return dritto;
      const k = curva * U * 0.24 * Math.pow(z / 9, 1.3);
      return [cx + k * (Math.sin(tc * 0.45 + z * 0.32) - Math.sin(tc * 0.45)), cy + k * 0.6 * (Math.cos(tc * 0.37 + z * 0.28) - Math.cos(tc * 0.37))];
    };
    sfondo(g, L, A, s, '#020110', ts < 12 || ts > 46 ? 0.6 : ts > 23 && ts < 35 ? 0.55 : 0.45);
    // la porta: grandezza, centro dell'apertura, quanto si sono aperte le lastre (servono anche al tunnel)
    const wD = T(0, 2), D = U * 0.55 * lerp(0.78, 1, T(0, 8)) * Math.exp(Math.pow(T(9.3, 12.4), 2) * Math.log(9));
    const ox = cx, oy = cy + U * 0.06 * (1 - T(9, 11.5)), sl = T(7, 9.6) * 0.31 * D;
    if (ts < 12.5) geoStelle(g, L, A, s, 90, 0.8 * wD, 230, 5);
    // ---- il tunnel (dietro la porta lo si vede solo tra le lastre) ----
    st.nascita -= dt;
    if ((st.nascita <= 0 || s.battito) && ts < 39.5 && v0 > 0.05) {
      st.nascita = 0.3 / Math.max(0.4, v0 / 0.9);
      st.anelli.unshift({ z: 9, n: [6, 3, 8, 4, 5, 12][st.conta % 6], seme: hash(++st.conta), rot: s.fase * 0.4 });
    }
    for (let i = st.anelli.length - 1; i >= 0; i--) { st.anelli[i].z -= vel; if (st.anelli[i].z < 0.25) st.anelli.splice(i, 1); }
    for (const p of st.stelle) { p.z -= vel * 0.9; if (p.z < 0.3) { p.z = 9; p.a = Math.random() * TAU; } }
    // davanti all'occhio il tunnel si spegne; nella sala del toro resta solo un'ombra
    const wTun = T(6.5, 8.5) * (1 - 0.75 * T(36.5, 40.5)) * (1 - T(44, 46.5)) * (1 - 0.72 * wTo);
    if (wTun > 0.01) {
      g.save();
      // dietro la porta si vede solo la fessura tra le lastre: le luci che cadono fuori non si disegnano (dentro un ritaglio costano molto)
      const fx0 = ox - sl, fx1 = ox + sl, fy0 = oy - 0.62 * D, fy1 = oy + 0.62 * D, chiusa = ts < 12.5;
      const vede = (x, y, r) => !chiusa || (x + r >= fx0 && x - r <= fx1 && y + r >= fy0 && y - r <= fy1);
      if (chiusa) { const cl = new Path2D(); cl.rect(ox - sl, oy - 0.62 * D, 2 * sl, 1.24 * D); g.clip(cl); }
      g.globalCompositeOperation = 'lighter';
      // stelle che corrono incontro; nella corsa diventano strisce
      const scia = T(23, 26) * (1 - T(34, 37)) * (1 - wTo), strisce = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      for (const p of st.stelle) {
        const [x0, y0] = centro(p.z), r = R / p.z * 1.6, a = p.a + giro * 0.5, x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r;
        if (vede(x, y, U * 0.018 / p.z)) luce(g, x, y, U * 0.018 / p.z, p.h, clamp((9 - p.z) / 3, 0, 1) * 0.7 * wTun);
        if (scia > 0.01) {
          const z2 = p.z + 0.08 + v0 * 0.1, [x2, y2] = centro(z2), r2 = R / z2 * 1.6, q = strisce[Math.floor(p.h / 90) % 4];
          q.moveTo(x, y); q.lineTo(x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2);
        }
      }
      if (scia > 0.01) strisce.forEach((p, i) => geoFilo(g, p, hsl(i * 90 + 45 + tc * 40, 100, 65), Math.max(1, U * 0.002), scia * wTun * 0.8));
      // le pareti: dodici linee che corrono lungo il tunnel (e si piegano con lui)
      const wP = T(12, 15) * (1 - T(38, 42));
      if (wP > 0.01) {
        const pa = new Path2D();
        for (let k = 0; k < 12; k++) {
          const a = giro * 0.8 + k * TAU / 12;
          [9, 6, 4.5, 3.4, 2.6, 2, 1.5, 1.1, 0.8, 0.55, 0.4].forEach((z, i) => {
            const [x0, y0] = centro(z), x = x0 + Math.cos(a) * R / z, y = y0 + Math.sin(a) * R / z;
            i ? pa.lineTo(x, y) : pa.moveTo(x, y);
          });
        }
        geoFilo(g, pa, hsl(235 + 80 * peso(s, 2, 3) + tc * 6, 80, 55), Math.max(1, U * 0.0015), wP * (0.3 + s.medi * 0.5));
      }
      // simboli antichi che passano sulle pareti
      const wG = T(12.5, 15) * (1 - T(33, 36)), gl = new Path2D();
      if (wG > 0.01) {
        for (let i = 0; i < 9; i++) {
          const z = 9 - ((st.strada + i * 1.0) % 9) + 0.3, [x0, y0] = centro(z), a = giro * 0.8 + (i * 4 + 0.5) * TAU / 12;
          if (z < 0.5) continue;
          geoGlifo(gl, i, x0 + Math.cos(a) * R / z * 0.88, y0 + Math.sin(a) * R / z * 0.88, R * 0.09 / z);
        }
        neon(g, gl, hsl(45 + 140 * peso(s, 2, 3), 100, 62), Math.max(1, U * 0.002), wG * (0.6 + s.alti));
      }
      g.globalCompositeOperation = 'source-over';
      // le forme sacre, dalla più lontana alla più vicina
      const tinta = o => lerp(lerp(215 + o.seme * 110, ts * 90 + o.seme * 360 + o.z * 25, peso(s, 2, 3)), 38 + o.seme * 25, daAtto(s, 4, 3));
      for (let i = 0; i < st.anelli.length; i++) {
        const o = st.anelli[i], [x0, y0] = centro(o.z), r = R / o.z, wl = Math.max(1, U * 0.0035 / Math.sqrt(o.z));
        const lum = clamp((9 - o.z) / 2.5, 0, 1) * clamp(o.z / 0.6, 0, 1) * wTun, rot = o.rot + giro, p = new Path2D(), hh = tinta(o);
        if (lum < 0.02) continue;
        poligono(p, x0, y0, r, o.n, rot);
        if (o.n === 6) { poligono(p, x0, y0, r * 0.87, 3, rot + Math.PI / 6); poligono(p, x0, y0, r * 0.87, 3, rot + Math.PI / 2); }
        if (o.n === 12 || o.n === 8) cerchio(p, x0, y0, r * 0.72);
        if (o.n === 4 || o.n === 5) cerchio(p, x0, y0, r * 1.08);
        neon(g, p, hsl(hh + s.v[i % 48] * 60, 100, 60), wl, lum * (0.6 + s.energia * 0.8));
        g.globalCompositeOperation = 'lighter';
        for (let k = 0; k < o.n; k++) {
          const a = rot + k * TAU / o.n, x = x0 + Math.cos(a) * r, y = y0 + Math.sin(a) * r;
          if (vede(x, y, wl * 3.5)) luce(g, x, y, wl * 3.5, hh + 180, lum * 0.8);
        }
        g.globalCompositeOperation = 'source-over';
      }
      // la luce in fondo, e i lampi della corsa sui battiti
      const [fx, fy] = centro(9);
      g.globalCompositeOperation = 'lighter';
      luce(g, fx, fy, U * 0.09 * (1 + s.bassi * 0.8), (tc * 28 + 180) % 360, 0.7 * wTun);
      if (scia > 0.01) luce(g, fx, fy, U * 0.5 * s.colpo, tc * 40, 0.5 * s.colpo * scia);
      g.restore();
    }
    // ---- atto IV, il toro di luce: il tunnel si apre in una sala buia dove gira un grande anello di luce; la luce gli scorre
    // attorno e dentro il foro; alla fine si mette di fronte e gli si passa in mezzo ----
    if (wTo > 0.01) {
      const fine = NT(9.5, 12.5), Rm = U * lerp(0.02, 0.27, NT(0.3, 4)) * Math.exp(Math.pow(NT(11.8, 16), 2) * Math.log(16)) * (1 + s.bassi * 0.05);
      const rm = 0.42, incl = lerp(0.5 + 0.28 * Math.sin(eT * 0.5), Math.PI / 2, fine), rollio = 0.3 * Math.sin(eT * 0.37) * (1 - fine);
      const gira = eT * 0.22, scorre = tv * 0.55, ht = 200 + tv * 14;
      // un punto del toro: fi attorno all'asse, te attorno al tubo (di raggio rt), poi inclinato e messo in prospettiva.
      // Stessi conti di geoRuota(…, 0, incl, rollio), ma con seni e coseni presi una volta sola e senza creare liste
      // (sono circa 1800 punti a fotogramma). Scrive x, y e k (prospettiva) in PT.
      const cI = Math.cos(incl), sI = Math.sin(incl), cR = Math.cos(rollio), sR = Math.sin(rollio), PT = [0, 0, 0];
      const puntoCS = (cf, sf, ct, st_, rt) => {
        const q = 1 + rt * ct, x = q * cf, y0 = rt * st_, z0 = q * sf;
        const y = y0 * cI - z0 * sI, z = y0 * sI + z0 * cI, X = x * cR - y * sR, Y = x * sR + y * cR, k = 4.6 / (4.6 - z);
        PT[0] = cx + X * Rm * k; PT[1] = cy + Y * Rm * k; PT[2] = k;
        return PT;
      };
      const punto = (fi, te, rt) => puntoCS(Math.cos(fi), Math.sin(fi), Math.cos(te), Math.sin(te), rt);
      const TT = PORTALE_TRIG;
      g.save(); g.globalCompositeOperation = 'lighter';
      const campo = new Path2D(), cerchi = Array.from({ length: 6 }, () => new Path2D()), giri = new Path2D();
      for (let i = 0; i < 12; i++) {   // il campo attorno: anelli larghi che passano quasi per il centro
        const fi = i * TAU / 12 - gira * 0.5, cf = Math.cos(fi), sf = Math.sin(fi);
        for (let j = 0; j <= 24; j++) { const P = puntoCS(cf, sf, TT.c24[j], TT.s24[j], 0.93); j ? campo.lineTo(P[0], P[1]) : campo.moveTo(P[0], P[1]); }
      }
      for (let i = 0; i < 36; i++) {   // gli anelli del tubo, a spicchi di colore
        const fi = i * TAU / 36 + gira, cf = Math.cos(fi), sf = Math.sin(fi), p = cerchi[Math.floor(i / 6)];
        for (let j = 0; j <= 18; j++) { const P = puntoCS(cf, sf, TT.c18[j], TT.s18[j], rm); j ? p.lineTo(P[0], P[1]) : p.moveTo(P[0], P[1]); }
      }
      for (let j = 0; j < 9; j++) {   // i giri lunghi: scorrono da fuori verso il foro, senza fermarsi mai
        const te = j * TAU / 9 + scorre, ct = Math.cos(te), sn = Math.sin(te);
        for (let i = 0; i <= 72; i++) { const P = puntoCS(TT.c72[i], TT.s72[i], ct, sn, rm); i ? giri.lineTo(P[0], P[1]) : giri.moveTo(P[0], P[1]); }
      }
      geoFilo(g, campo, hsl(ht + 150, 80, 62), Math.max(1, U * 0.0012), wTo * (0.22 + s.medi * 0.3));
      cerchi.forEach((p, i) => geoFilo(g, p, hsl(ht + i * 60, 100, 62), w * 0.8, wTo * (0.55 + s.v[i * 7 + 2] * 0.9)));
      neon(g, giri, hsl(ht + 180, 60, 78), w * 0.7, wTo * (0.4 + s.alti * 0.7), false);
      for (let i = 0; i < 140; i++) {   // scintille che scorrono sulla pelle del toro (i numeri a caso sono già pronti)
        const h = TT.sc[i], [x, y, k] = punto(h[0] + gira, h[1] + tv * h[2], rm);
        luce(g, x, y, U * 0.009 * k * (1 + s.alti * 1.5), ht + h[3], wTo * h[4]);
      }
      for (let j = 0; j < 14; j++) {   // l'asse: la luce che attraversa il foro, dal basso verso l'alto
        const u = (tv * 0.45 + j / 14) % 1, [xx, yy, z] = geoRuota([0, lerp(1.9, -1.9, u), 0], 0, incl, rollio), k = 4.6 / (4.6 - z);
        luce(g, cx + xx * Rm * k, cy + yy * Rm * k, U * 0.016 * k * (1 + s.colpo), ht + 60, wTo * Math.sin(Math.PI * u));
      }
      luce(g, cx, cy, Rm * 0.5 * (1 + s.bassi * 0.6 + s.colpo * 0.4), ht + 40, wTo * 0.55);
      g.restore();
    }
    // il cielo aperto: la nebulosa ingrandita, i nodi che pulsano, tante stelle
    // riq = [x0, y0, x1, y1]: se c'è, del cielo serve solo quel riquadro (la pupilla, ritagliata): si disegna solo ciò che ci cade
    // dentro, perché le luci dentro un ritaglio costano moltissimo anche quando non si vedono. Ciò che si vede resta identico.
    const cielo = (f, riq) => {
      const nb = geoNebulosa(), k = Math.max(L / 400, A / 225) * 1.25 * (1 + 0.04 * Math.sin(tq * 0.12));
      const tx = cx - (tq - 44) * U * 0.006, rot = Math.sin(tq * 0.05) * 0.03;
      let lx0 = -Infinity, ly0 = -Infinity, lx1 = Infinity, ly1 = Infinity;   // il riquadro visto dentro il cielo (girato)
      if (riq) {
        const cr = Math.cos(rot), sr = Math.sin(rot);
        lx0 = ly0 = Infinity; lx1 = ly1 = -Infinity;
        for (const [px, py] of [[riq[0], riq[1]], [riq[2], riq[1]], [riq[0], riq[3]], [riq[2], riq[3]]]) {
          const dx = px - tx, dy = py - cy, lx = dx * cr + dy * sr, ly = -dx * sr + dy * cr;
          lx0 = Math.min(lx0, lx); lx1 = Math.max(lx1, lx); ly0 = Math.min(ly0, ly); ly1 = Math.max(ly1, ly);
        }
      }
      g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = f;
      g.translate(tx, cy); g.rotate(rot);
      if (!riq) g.drawImage(nb, -200 * k, -112.5 * k, 400 * k, 225 * k);
      else {   // solo il pezzo di nebulosa sotto il riquadro (con due pixel di margine)
        const u0 = Math.max(0, Math.floor((lx0 + 200 * k) / k) - 2), u1 = Math.min(400, Math.ceil((lx1 + 200 * k) / k) + 2);
        const v0 = Math.max(0, Math.floor((ly0 + 112.5 * k) / k) - 2), v1 = Math.min(225, Math.ceil((ly1 + 112.5 * k) / k) + 2);
        if (u1 > u0 && v1 > v0) g.drawImage(nb, u0, v0, u1 - u0, v1 - v0, -200 * k + u0 * k, -112.5 * k + v0 * k, (u1 - u0) * k, (v1 - v0) * k);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {
        const t = hash(i * 9.1), x = (-180 + t * 360) * k * 0.95, y = (52 - t * 105 + Math.sin(t * 6) * 22) * k;
        const r = U * (0.05 + 0.05 * hash(i)) * (1 + s.bassi * 0.5);
        if (x + r < lx0 || x - r > lx1 || y + r < ly0 || y - r > ly1) continue;
        luce(g, x, y, r, 270 + hash(i * 3) * 80, f * (0.25 + 0.2 * Math.sin(tq * 0.8 + i)));
      }
      g.restore();
      if (!riq) { geoStelle(g, L, A, s, 110, f * 0.9, 200, 11); return; }
      // le stesse stelle di geoStelle (stessi numeri), ma solo quelle che cadono nel riquadro
      const forza = f * 0.9;
      if (forza <= 0.01) return;
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 110; i++) {
        const kk = i + 11000, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(kk * 1.7) * 2.5) + kk);
        const x = hash(kk * 3.1) * L, y = hash(kk * 7.3) * A, r = U * (0.003 + 0.007 * hash(kk * 1.3)) * (0.8 + s.alti * tw);
        if (x + r < riq[0] || x - r > riq[2] || y + r < riq[1] || y - r > riq[3]) continue;
        luce(g, x, y, r, 200 + hash(kk * 5.9) * 90, forza * (0.2 + 0.6 * tw));
      }
      g.globalCompositeOperation = 'source-over';
    };
    // ---- l'occhio in fondo al tunnel: si apre, cresce, e nella pupilla c'è già il cielo ----
    if (ts > 35 && ts < 46.6) {
      const [ex, ey] = centro(9), E = U * lerp(0.05, 0.4, T(35.5, 41.5)) * Math.exp(Math.pow(T(42, 45.8), 2) * Math.log(32)) * (1 + s.bassi * 0.04);
      const op = T(36.5, 39.2), he = 40 + 20 * Math.sin(ts * 0.5), wE = T(35.2, 37);
      g.save(); g.translate(ex, ey); g.globalCompositeOperation = 'lighter';
      luce(g, 0, 0, E * 1.6, he, 0.35 * wE);
      const ra = new Path2D();
      for (let i = 0; i < 36; i++) {
        const a = i * TAU / 36 + ts * 0.05, r1 = E * 1.2, r2 = E * (1.32 + 0.4 * (0.3 + s.v[i % 48]));
        ra.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ra.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      }
      neon(g, ra, hsl(he, 100, 62), w, wE * 0.8);
      const s6 = new Path2D();
      poligono(s6, 0, 0, E * 1.55, 3, -Math.PI / 2 + ts * 0.04); poligono(s6, 0, 0, E * 1.55, 3, Math.PI / 2 + ts * 0.04);
      cerchio(s6, 0, 0, E * 1.7); cerchio(s6, 0, 0, E * 1.1);
      neon(g, s6, hsl(he + 180, 100, 60), w, wE * (0.6 + s.medi));
      const occ = new Path2D(), ap = E * (0.02 + 0.93 * op);
      occ.moveTo(-E, 0); occ.quadraticCurveTo(0, -ap, E, 0); occ.quadraticCurveTo(0, ap, -E, 0); occ.closePath();
      if (op > 0.02) {
        g.save(); g.clip(occ);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(2,1,16,.85)'; g.fill(occ);
        g.globalCompositeOperation = 'lighter';
        const ir = new Path2D();
        cerchio(ir, 0, 0, E * 0.45);
        for (const [rr, v] of [[0.42, ts * 0.3], [0.3, -ts * 0.22 + Math.PI / 6]]) { poligono(ir, 0, 0, E * rr, 3, v); poligono(ir, 0, 0, E * rr, 3, v + Math.PI); }
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - ts * 0.1; cerchio(ir, Math.cos(a) * E * 0.36, Math.sin(a) * E * 0.36, E * 0.07); }
        neon(g, ir, hsl(he + 150, 100, 60), w, wE * (0.7 + s.alti));
        const pu = new Path2D(); cerchio(pu, 0, 0, E * 0.17);
        const rp = E * 0.17 + 3;
        g.save(); g.clip(pu); g.translate(-ex, -ey); cielo(1, [ex - rp, ey - rp, ex + rp, ey + rp]); g.restore();
        g.globalCompositeOperation = 'lighter';
        neon(g, pu, hsl(he, 100, 70), w, wE);
        g.restore();
      }
      g.globalCompositeOperation = 'lighter';
      neon(g, occ, hsl(he + 20, 100, 65), w * 1.3, wE);
      g.restore();
    }
    if (ts > 45.9) {
      cielo(1);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 70; i++) {   // si fluttua piano in avanti: le stelle vicine si allargano verso i bordi
        const u = (tq * 0.07 + hash(i * 2.3)) % 1, a = hash(i * 4.1) * TAU, d = U * 0.06 * Math.exp(u * 3.2);
        luce(g, cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d, U * 0.004 * (1 + u * 3) * (1 + s.alti), 190 + hash(i) * 120, Math.sin(Math.PI * u) * 0.9);
      }
      for (let j = 0; j < 2; j++) {   // stelle cadenti
        const k = Math.floor(tq / 2.3) - j, e = tq - k * 2.3;
        if (e > 1.1) continue;
        const x0 = hash(k * 1.7) * L, y0 = hash(k * 3.1) * A * 0.5, a = 0.45 + hash(k) * 0.5, len = U * 0.4 * e;
        const p = new Path2D(); p.moveTo(x0, y0); p.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len);
        neon(g, p, hsl(200, 80, 75), Math.max(1, U * 0.002), 1 - e / 1.1, false);
        luce(g, x0 + Math.cos(a) * len, y0 + Math.sin(a) * len, U * 0.015, 200, 1 - e / 1.1);
      }
      // una costellazione lontana: il Seme della Vita disegnato tra le stelle
      const wC = T(47.5, 49) * (1 - T(54.5, 56.5)) * (1 - 0.85 * wIp);
      if (wC > 0.01) {
        const X = cx + L * 0.22, Y = cy - A * 0.17, rr = U * 0.075, u = T(48, 52), p = new Path2D(), c = new Path2D();
        const nodi = [[0, 0], ...GEO_ANELLO];
        GEO_ANELLO.forEach(([x, y], i) => {
          const [x2, y2] = GEO_ANELLO[(i + 1) % 6], k = clamp(u * 2 - i / 6, 0, 1);
          p.moveTo(X, Y); p.lineTo(X + x * rr * k, Y + y * rr * k);
          p.moveTo(X + x * rr, Y + y * rr); p.lineTo(X + lerp(x, x2, k) * rr, Y + lerp(y, y2, k) * rr);
        });
        for (const [x, y] of nodi) cerchio(c, X + x * rr, Y + y * rr, rr);
        neon(g, p, hsl(190, 90, 70), Math.max(1, U * 0.0016), wC * 0.7, false);
        neon(g, c, hsl(280, 90, 65), Math.max(1, U * 0.0012), wC * 0.35 * u, false);
        for (const [x, y] of nodi) luce(g, X + x * rr, Y + y * rr, U * 0.014 * (1 + s.alti), 200, wC);
      }
      // ---- atto VII, l'ipercubo: sedici stelle si raccolgono e diventano le punte di un cubo a quattro dimensioni, che gira
      // anche nella quarta: il cubo di dentro esce, quello di fuori entra, senza mai rompersi ----
      const wPu = NI(0.2, 1.2) * (1 - NI(dI - 4.2, dI - 1.6));
      if (wPu > 0.01) {
        const Sq = U * 0.135 * (1 + 0.5 * NI(dI - 4.2, dI - 1.6)) * (1 + s.colpo * 0.04), a1 = geoGiro(eI - 4.5, 0.55, 3), a2 = geoGiro(eI - 7.5, 0.36, 3);
        const ra = 0.4 + eI * 0.11, rb = 0.45 + 0.22 * Math.sin(eI * 0.31);
        let c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
        const proietta = v => {   // da quattro dimensioni a tre (prospettiva lungo la quarta), poi sullo schermo
          let [x, y, z, q] = v;
          [x, q] = [x * c1 - q * s1, x * s1 + q * c1]; [y, q] = [y * c2 - q * s2, y * s2 + q * c2];
          const k4 = 3.2 / (3.2 - q), [X, Y, Z] = geoRuota([x * k4, y * k4, z * k4], ra, rb, 0), k3 = 9 / (9 - Z);
          return [cx + X * Sq * k3, cy + Y * Sq * k3, k4];
        };
        luce(g, cx, cy, Sq * 3.2, 275, wIp * (0.22 + s.bassi * 0.2));
        const eco = NI(6, 8);   // le scie: l'ipercubo com'era un attimo fa, due volte, sempre più tenue
        if (eco > 0.01) for (let q = 2; q >= 1; q--) {
          c1 = Math.cos(a1 - q * 0.16); s1 = Math.sin(a1 - q * 0.16); c2 = Math.cos(a2 - q * 0.1); s2 = Math.sin(a2 - q * 0.1);
          const E = GEO_IPER.v.map(proietta), sc = new Path2D();
          for (const [i, j] of GEO_IPER.e) { sc.moveTo(E[i][0], E[i][1]); sc.lineTo(E[j][0], E[j][1]); }
          geoFilo(g, sc, hsl(q === 1 ? 250 : 285, 100, 66), w * 0.6, wIp * eco * (q === 1 ? 0.4 : 0.22));
        }
        c1 = Math.cos(a1); s1 = Math.sin(a1); c2 = Math.cos(a2); s2 = Math.sin(a2);
        const raccolta = NI(0.4, 3.6), fam = [new Path2D(), new Path2D(), new Path2D()], pt = [];
        const P = GEO_IPER.v.map((v, i) => {   // ogni punta arriva da una stella lontana
          const [x, y, k] = proietta(v);
          return [lerp(hash(i * 3.1 + 5) * L, x, raccolta), lerp(hash(i * 7.3 + 5) * A, y, raccolta), k];
        });
        const kc = NI(4.5, 7.5);   // tre cerchi attorno, come una sfera armillare
        if (kc > 0.01) {
          const sf = new Path2D();
          for (let c = 0; c < 3; c++) for (let i = 0; i <= 48; i++) {
            const a = i * TAU / 48 * kc, p = [0, 0, 0];
            p[c] = Math.cos(a) * 2.6; p[(c + 1) % 3] = Math.sin(a) * 2.6;
            const [X, Y, Z] = geoRuota(p, -ra * 0.6, rb + 0.5, 0), k3 = 9 / (9 - Z);
            i ? sf.lineTo(cx + X * Sq * k3, cy + Y * Sq * k3) : sf.moveTo(cx + X * Sq * k3, cy + Y * Sq * k3);
          }
          geoFilo(g, sf, hsl(215, 80, 72), w * 0.5, wIp * 0.5);
        }
        GEO_IPER.e.forEach(([i, j, f], n) => {   // gli spigoli: prima un cubo, poi l'altro, poi gli otto che li uniscono
          const u = liscio((eI - 3 - n * 0.11) / 0.7);
          if (u <= 0) return;
          const x = lerp(P[i][0], P[j][0], u), y = lerp(P[i][1], P[j][1], u);
          fam[f].moveTo(P[i][0], P[i][1]); fam[f].lineTo(x, y);
          if (u < 1) pt.push([x, y]);
        });
        neon(g, fam[0], hsl(188, 100, 62), w, wIp * (0.6 + s.medi * 0.8));
        neon(g, fam[1], hsl(312, 100, 62), w, wIp * (0.6 + s.bassi * 0.8));
        neon(g, fam[2], hsl(46, 100, 64), w * 0.8, wIp * (0.5 + s.alti));
        const kd = NI(8.5, 10.5);   // dentro, il suo duale: otto punte sugli assi
        if (kd > 0.01) {
          const du = new Path2D(), Q = GEO_IPER.v2.map(proietta);
          for (const [i, j] of GEO_IPER.e2) { du.moveTo(Q[i][0], Q[i][1]); du.lineTo(Q[j][0], Q[j][1]); }
          geoFilo(g, du, hsl(268, 100, 70), w * 0.6, wIp * kd * (0.5 + s.alti * 0.6));
          for (const [x, y, k] of Q) luce(g, x, y, U * 0.012 * k, 268, wIp * kd * 0.8);
        }
        for (const [x, y, k] of P) luce(g, x, y, U * 0.017 * k * (1 + s.colpo * 0.8), lerp(188, 312, clamp((k - 0.7) / 1.2, 0, 1)), wPu);
        for (const [x, y] of pt) luce(g, x, y, U * 0.022, 50, wIp);
      }
      g.restore();
      const nero = T(55.5, 58);   // il buio prima di ricominciare
      if (nero > 0) { g.fillStyle = `rgba(2,1,16,${nero * 0.85})`; g.fillRect(0, 0, L, A); }
    }
    // ---- la porta di pietra (davanti a tutto) ----
    if (ts < 12.5) {
      g.save(); g.translate(ox, oy);
      const pietre = new Path2D();
      const blocco = (x0, y0, x1, y1, n) => {   // pietre un po' storte, come quelle vere
        const j = k => (hash(n * 13 + k) - 0.5) * 0.025 * D;
        pietre.moveTo(x0 * D + j(1), y0 * D + j(2)); pietre.lineTo(x1 * D + j(3), y0 * D + j(4));
        pietre.lineTo(x1 * D + j(5), y1 * D + j(6)); pietre.lineTo(x0 * D + j(7), y1 * D + j(8)); pietre.closePath();
      };
      blocco(-0.58, 0.24, -0.31, 0.66, 1); blocco(-0.57, -0.19, -0.32, 0.24, 2); blocco(-0.58, -0.62, -0.31, -0.19, 3);
      blocco(0.31, 0.24, 0.58, 0.66, 4); blocco(0.32, -0.19, 0.57, 0.24, 5); blocco(0.31, -0.62, 0.58, -0.19, 6);
      blocco(-0.7, -0.92, 0.7, -0.62, 7);
      g.globalAlpha = wD; g.fillStyle = '#0b0a1a'; g.fill(pietre); g.globalAlpha = 1;
      neon(g, pietre, hsl(250, 35, 55), w, 0.45 * wD, false);
      const suolo = new Path2D(); suolo.moveTo(-L, 0.66 * D); suolo.lineTo(L, 0.66 * D);
      neon(g, suolo, hsl(250, 40, 45), w * 0.7, 0.35 * wD, false);
      // i simboli incisi si accendono uno a uno
      const posti = [[-0.52, -0.77], [-0.26, -0.77], [0, -0.77], [0.26, -0.77], [0.52, -0.77], [-0.445, -0.42], [0.445, -0.42], [-0.445, 0.02], [0.445, 0.02], [-0.445, 0.45], [0.445, 0.45]];
      const spenti = new Path2D();
      posti.forEach(([x, y], i) => {
        const k = T(0.8 + i * 0.42, 1.4 + i * 0.42);
        if (k < 1) geoGlifo(spenti, i, x * D, y * D, D * 0.085);
        if (k > 0) { const p = new Path2D(); geoGlifo(p, i, x * D, y * D, D * 0.085); neon(g, p, hsl(i % 2 ? 175 : 35, 100, 60), w * 0.8, k * wD * (0.6 + s.v[i * 4] * 0.8)); }
      });
      neon(g, spenti, hsl(250, 20, 50), w * 0.6, 0.3 * wD, false);
      // le due lastre, con il Seme della Vita inciso a metà su ognuna: si accende, si fende, scorrono via
      const ap = new Path2D(); ap.rect(-0.31 * D, -0.62 * D, 0.62 * D, 1.24 * D);
      g.save(); g.clip(ap);
      for (const lato of [-1, 1]) {
        const sp = new Path2D(); sp.rect(lato < 0 ? -0.31 * D - sl : sl, -0.62 * D, 0.31 * D, 1.24 * D);
        g.globalAlpha = wD; g.fillStyle = '#0d0b1e'; g.fill(sp); g.globalAlpha = 1;
        neon(g, sp, hsl(250, 35, 50), w, 0.4 * wD, false);
        g.save(); g.clip(sp); g.translate(lato * sl, -0.05 * D);
        const sim = new Path2D(), rr = 0.085 * D;
        cerchio(sim, 0, 0, rr); GEO_ANELLO.forEach(([x, y]) => cerchio(sim, x * rr, y * rr, rr)); cerchio(sim, 0, 0, 2 * rr); cerchio(sim, 0, 0, 2.2 * rr);
        neon(g, sim, hsl(45, 100, 62), w, wD * (0.25 + 0.75 * T(4.5, 6.5)) * (0.7 + s.bassi));
        g.restore();
      }
      g.restore();
      const fessura = T(5.5, 7) * (1 - T(8.5, 10));   // la luce che filtra dalla fessura
      if (fessura > 0.01) {
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) luce(g, 0, (-0.52 + i * 0.21) * D, D * 0.16 * fessura * (1 + s.bassi * 0.4), 45, fessura * 0.8);
        luce(g, 0, -0.05 * D, D * 0.6 * fessura * T(7, 8.5), 45, fessura * 0.6);
        g.globalCompositeOperation = 'source-over';
      }
      g.restore();
    }
    if (ts > 12 && ts < 46) {   // vignetta del tunnel
      const vig = g.createRadialGradient(cx, cy, U * 0.3, cx, cy, Math.max(L, A) * 0.75);
      vig.addColorStop(0, 'rgba(2,1,16,0)'); vig.addColorStop(1, 'rgba(2,1,16,.5)');
      g.fillStyle = vig; g.fillRect(0, 0, L, A);
    }
    g.globalCompositeOperation = 'source-over';
  },
});

// ---------------- Mandala: dal seme di colore al mandala di sabbia, che torna al centro ----------------
// ogni strato è uno spicchio (1/24 di giro, asse x = raggio) ripetuto 12 volte e specchiato
let GEO_COPIE = null;
function geoCopie() {
  if (!GEO_COPIE) { GEO_COPIE = []; for (let i = 0; i < 12; i++) for (const sp of [1, -1]) GEO_COPIE.push(new DOMMatrix().rotate(i * 30).scale(1, sp)); }
  return GEO_COPIE;
}
function geoFoglia(p, r0, r1, y, R) {
  p.moveTo(r0, 0);
  p.bezierCurveTo(r0 + (r1 - r0) * 0.3, r0 * 0.25 + R * 0.03, r1 * 0.95, y + r1 * 0.12, r1, y);
  p.bezierCurveTo(r1 * 0.95, y - r1 * 0.05, r0 + (r1 - r0) * 0.5, R * 0.01, r0, 0);
}
function geoArchetto(p, r, R, v) { p.moveTo(r, 0); p.quadraticCurveTo(r + R * 0.05 * (1 + v), r * 0.156, r * Math.cos(0.2618), r * Math.sin(0.2618)); }
const GEO_STRATI = [   // [raggio (frazione di R), disegno dello spicchio]
  [0.14, (p, R, s, f) => geoFoglia(p, R * 0.05, R * (0.2 + s.v[0] * 0.1), R * 0.044 * Math.sin(f * 0.9), R)],
  [0.24, (p, R, s) => geoArchetto(p, R * 0.24, R, s.v[10])],
  [0.32, (p, R, s, f) => { const r1 = R * (0.4 + s.v[7] * 0.12); geoFoglia(p, R * 0.22, r1, r1 * 0.22 * Math.sin(f * 0.9 + 1.3), R); }],
  [0.47, (p, R, s) => { cerchio(p, R * 0.47, R * 0.045, R * (0.018 + s.v[14] * 0.012)); p.moveTo(R * 0.5, 0); p.lineTo(R * (0.56 + s.v[16] * 0.03), 0); }],
  [0.58, (p, R, s, f) => {
    geoArchetto(p, R * 0.58, R, s.v[18]);
    for (let i = 0; i <= 16; i++) { const u = i / 16, r = R * (0.3 + u * 0.32), y = r * 0.2 * Math.sin(u * 9 - f * 1.4) * (0.6 + s.medi); i ? p.lineTo(r, y) : p.moveTo(r, y); }
  }],
  [0.62, (p, R, s, f) => { const r1 = R * (0.74 + s.v[21] * 0.12); geoFoglia(p, R * 0.5, r1, r1 * 0.22 * Math.sin(f * 0.9 + 3.9), R); }],
  [0.8, (p, R, s) => {
    geoArchetto(p, R * 0.8, R, s.v[26]);
    const a = 0.2618, r2 = R * (0.9 + s.v[30] * 0.06);
    p.moveTo(Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82); p.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
  }],
  [0.95, (p, R, s, f) => { const r1 = R * (0.94 + s.v[35] * 0.06); geoFoglia(p, R * 0.7, r1, r1 * 0.22 * Math.sin(f * 0.9 + 5.2), R); geoArchetto(p, R * 0.99, R, s.v[40]); }],
  [1.06, (p, R, s, f) => {   // la corona di fiamme (arriva negli anelli controcorrente)
    const a = 0.13, b = R * 1.02, t = R * (1.1 + s.v[44] * 0.07), ag = a + Math.sin(f * 3) * 0.03, pol = (r, q) => [Math.cos(q) * r, Math.sin(q) * r];
    const [x1, y1] = pol(b, a - 0.09), [c1x, c1y] = pol(R * 1.07, a - 0.07), [xt, yt] = pol(t, ag), [c2x, c2y] = pol(R * 1.07, a + 0.07), [x2, y2] = pol(b, a + 0.09);
    p.moveTo(x1, y1); p.quadraticCurveTo(c1x, c1y, xt, yt); p.quadraticCurveTo(c2x, c2y, x2, y2);
  }],
];
// il mandala di sabbia, dipinto un pezzo alla volta su una tela a parte (rosso, giallo, verde, blu, bianco, rosa)
const GEO_SABBIA = ['#e0342f', '#f2b51d', '#2a9d4b', '#2f6fd6', '#f2f0e6', '#e85aa8'];
function geoSabbiaPasso(c, k) {
  const x = c.getContext('2d'), S = c.width, m = S / 2, R = m * 0.985, r = caso(31 + k);
  const disco = (rr, col) => { x.fillStyle = col; x.beginPath(); x.arc(0, 0, rr, 0, TAU); x.fill(); };
  x.save(); x.translate(m, m);
  if (k === 0) {   // il cerchio di fuoco
    disco(R, '#d22a2a');
    x.lineWidth = R * 0.02;
    ['#f07c1d', '#f2c21d'].forEach((col, i) => {
      x.strokeStyle = col; x.beginPath();
      for (let j = 0; j <= 240; j++) { const a = j / 240 * TAU, rr = R * (0.955 - i * 0.022 + 0.018 * Math.abs(Math.sin(a * 18 + i))); j ? x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : x.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      x.stroke();
    });
    disco(R * 0.91, '#2f6fd6'); disco(R * 0.895, '#2a9d4b');
  } else if (k === 1) {   // il cerchio dei vajra (scuro, con i segni d'oro) e il loto rosa
    disco(R * 0.88, '#1a1633');
    x.fillStyle = '#f2b51d';
    for (let i = 0; i < 40; i++) {
      const a = i * TAU / 40, rr = R * 0.845, p = (dr, da) => [Math.cos(a + da) * (rr + dr), Math.sin(a + da) * (rr + dr)];
      x.beginPath(); [p(-R * 0.022, 0), p(0, 0.03), p(R * 0.022, 0), p(0, -0.03)].forEach(([X, Y], j) => j ? x.lineTo(X, Y) : x.moveTo(X, Y)); x.fill();
    }
    disco(R * 0.815, '#f2f0e6'); disco(R * 0.805, '#3a0f2e');
    x.fillStyle = '#e85aa8'; x.strokeStyle = '#f2f0e6'; x.lineWidth = R * 0.005;
    for (let i = 0; i < 32; i++) { x.beginPath(); geoPetalo(x, R * 0.745, R * 0.8, i * TAU / 32, Math.PI / 32); x.closePath(); x.fill(); x.stroke(); }
  } else if (k === 2) {   // il giardino attorno al palazzo, con le nuvolette colorate
    disco(R * 0.745, '#f2f0e6'); disco(R * 0.735, '#1d2c6e');
    for (let i = 0; i < 90; i++) { const a = r() * TAU, rr = R * (0.56 + r() * 0.16); x.fillStyle = GEO_SABBIA[i % 6]; x.beginPath(); x.arc(Math.cos(a) * rr, Math.sin(a) * rr, R * (0.008 + r() * 0.012), 0, TAU); x.fill(); }
  } else if (k === 3) {   // il palazzo: quattro spicchi colorati (blu, giallo, rosso, verde) e le porte a T
    const a = R * 0.5, col = ['#2f6fd6', '#f2b51d', '#e0342f', '#2a9d4b'];
    for (let q = 0; q < 4; q++) {
      x.save(); x.rotate(q * Math.PI / 2);
      x.fillStyle = col[q]; x.beginPath(); x.moveTo(0, 0); x.lineTo(-a, a); x.lineTo(a, a); x.closePath(); x.fill();
      x.fillStyle = '#f2f0e6'; x.fillRect(-R * 0.12, a, R * 0.24, R * 0.1); x.fillRect(-R * 0.17, a + R * 0.1, R * 0.34, R * 0.04);
      x.fillStyle = col[q]; x.fillRect(-R * 0.09, a, R * 0.18, R * 0.08);
      x.restore();
    }
  } else if (k === 4) {   // le mura: cinque bordi colorati
    const cols = ['#f2f0e6', '#f2b51d', '#e0342f', '#2a9d4b', '#2f6fd6'];
    x.lineWidth = R * 0.016;
    cols.forEach((col, i) => { const a = R * (0.5 - i * 0.017); x.strokeStyle = col; x.strokeRect(-a, -a, 2 * a, 2 * a); });
    x.strokeStyle = '#f2f0e6'; x.lineWidth = R * 0.006;
    x.beginPath(); x.moveTo(-R * 0.48, -R * 0.48); x.lineTo(R * 0.48, R * 0.48); x.moveTo(R * 0.48, -R * 0.48); x.lineTo(-R * 0.48, R * 0.48); x.stroke();
  } else if (k === 5) {   // il loto del centro
    disco(R * 0.3, '#f2f0e6'); disco(R * 0.29, '#b0103a');
    for (let i = 0; i < 8; i++) { x.fillStyle = GEO_SABBIA[[1, 2, 3, 4][i % 4]]; x.beginPath(); geoPetalo(x, R * 0.07, R * 0.27, i * TAU / 8, Math.PI / 8.5); x.closePath(); x.fill(); }
    disco(R * 0.08, '#f2b51d'); disco(R * 0.03, '#f2f0e6');
  } else {   // i granelli: chiari, scuri e qualche puntino colorato
    const q = Math.max(1, S * 0.0028);
    x.beginPath(); x.arc(0, 0, R, 0, TAU); x.clip();
    for (const [col, n] of [['rgba(255,255,255,.22)', 1200], ['rgba(0,0,0,.3)', 1200], [GEO_SABBIA[k % 6], 160]]) {
      x.fillStyle = col;
      for (let i = 0; i < n; i++) { const a = r() * TAU, rr = R * Math.sqrt(r()); x.fillRect(Math.cos(a) * rr, Math.sin(a) * rr, q * (0.6 + r()), q * (0.6 + r())); }
    }
  }
  x.restore();
}
const MANDALA_VECCHI = [0, 10, 23, 35, 35, 47, 55.2, 55.2];   // vedi geoTempo: gli atti IV e VII sono nuovi
scena({
  id: 'mandala', nome: 'Mandala', tema: 'Geometria sacra',
  storia: [['Il seme di colore', 12], ['La fioritura', 14], ['Anelli controcorrente', 13], ['La rete di Indra', 16], ['Il mandala di sabbia', 13],
    ['La sabbia torna al centro', 11], ['Il fiume', 17]],
  foto: 35,
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, tv = s.ts, f = s.fase, dt = Math.min(s.dt, 0.1);
    // ts è il tempo «di prima» (fermo nei due atti nuovi), tv quello vero; eN ed eF i secondi dentro la rete di Indra e il fiume
    const ts = geoTempo(s, MANDALA_VECCHI), eN = tv - s.inizi[3], dN = s.durate[3], eF = tv - s.inizi[6], dF = s.durate[6];
    const T = (a, b) => liscio((ts - a) / (b - a)), NN = (a, b) => liscio((eN - a) / (b - a)), NF = (a, b) => liscio((eF - a) / (b - a));
    // nella rete di Indra il mandala si fa piccolo (zN) e tutt'attorno compaiono i suoi riflessi (aN); poi torna grande
    // (i riflessi ci sono solo quando il mandala è già abbastanza piccolo: da lì in poi anche quello al centro è una copia della gemma)
    const zN = lerp(1, 0.34, NN(0.5, 5) * (1 - NN(dN - 4.4, dN - 0.3))), aN = NN(3.1, 5.2) * (1 - NN(dN - 4.8, dN - 2.75));
    const aR = NN(2.2, 5) * (1 - NN(dN - 0.6, dN + 1.6));   // i fili della rete: restano attorno al mandala anche quando è tornato solo
    const wAq = NF(0.3, 3) * (1 - NF(dF - 3.6, dF - 0.9)), spX = -L * 0.27 * NF(0.5, 4);   // il fiume: l'acqua, e di quanto ci si sposta a valle
    const R = U * 0.43 * (1 + 0.1 * T(24, 29) * (1 - T(31, 35))) * (1 + s.bassi * 0.03) * zN, Rs = U * 0.43, w = Math.max(1, U * 0.0022);
    const hb = (tv * 11 + f * 12) % 360;
    sfondo(g, L, A, s, '#03010f', ts > 36 ? 0.4 : 0.24);
    if (wAq > 0.01) { g.fillStyle = `rgba(3,20,42,${0.3 * wAq})`; g.fillRect(0, 0, L, A); }   // l'acqua scura della notte
    if (!st.rot) { st.rot = new Array(9).fill(0); st.nati = []; st.giro = 0; st.onde = []; }
    st.giro += dt * 0.07 * (0.5 + s.energia) * (1 - T(35, 38));
    // la fioritura: uno strato nuovo a ogni battito (e comunque in orario, anche se la musica tace)
    if (s.atto === 1 && s.battito && st.nati.length < 8 && (!st.nati.length || ts - st.nati[st.nati.length - 1] > 0.8)) st.nati.push(ts);
    for (let k = st.nati.length; k < 9; k++) { const t = k < 8 ? 10.6 + k * 1.45 : 25; if (ts >= t) st.nati.push(t); else break; }
    // anelli controcorrente: ogni strato gira per conto suo, uno in un verso e il seguente nell'altro
    const wRot = T(23, 25.5) * (1 - T(37, 40));
    for (let k = 0; k < 9; k++) st.rot[k] += dt * wRot * (k % 2 ? -1 : 1) * (0.12 + 0.04 * k) * (0.5 + s.energia * 1.4);
    g.save(); g.translate(cx, cy); g.rotate(st.giro); g.globalCompositeOperation = 'lighter';
    // atto I: le linee guida di gesso, come fanno i monaci prima della sabbia
    const wG = T(1.5, 3) * (1 - T(15, 19));
    if (wG > 0.01) {
      const gs = new Path2D(), u = T(2, 5), a = 0.52 * R;
      for (let i = 0; i < 12; i++) { const q = i * TAU / 12; gs.moveTo(0, 0); gs.lineTo(Math.cos(q) * R * u, Math.sin(q) * R * u); }
      [0.24, 0.47, 0.62, 0.8, 0.99].forEach((k, i) => geoArco(gs, 0, 0, R * k, -Math.PI / 2, T(4 + i * 0.6, 5.6 + i * 0.6)));
      geoTraccia(gs, [[-a, -a], [a, -a], [a, a], [-a, a]], T(7, 9));
      g.strokeStyle = '#fff0d8'; g.globalAlpha = 0.16 * wG; g.lineWidth = Math.max(1, w * 0.5); g.stroke(gs); g.globalAlpha = 1;
    }
    // il seme: un fiorellino che pulsa, gocce di colore che gli girano attorno, onde a ogni battito
    const wF = T(3.5, 6) * (1 - T(11, 13));
    if (wF > 0.01) {
      const p = new Path2D();
      for (let i = 0; i < 8; i++) geoPetalo(p, R * 0.015, R * (0.07 + 0.02 * s.bassi), i * TAU / 8 + ts * 0.3, Math.PI / 8);
      neon(g, p, hsl(hb + 40, 100, 62), w, wF * (0.6 + s.bassi));
      for (let i = 0; i < 6; i++) { const a = ts * 1.1 + i * TAU / 6, d = R * 0.12 * T(2.5, 5); luce(g, Math.cos(a) * d, Math.sin(a) * d, U * 0.014, hb + i * 60, wF); }
    }
    const wD = 1 - T(11, 14);   // gocce di colore che cadono sui cerchi di gesso
    if (wD > 0.01 && ts > 4.5) for (let i = 0; i < 24; i++) {
      const e = ts - 4.6 - i * 0.2, a = (i * 7 % 24) * TAU / 24 + TAU / 48, r = R * [0.24, 0.47, 0.62, 0.8][i % 4];
      if (e > 0) luce(g, Math.cos(a) * r, Math.sin(a) * r, U * (0.01 + 0.05 * Math.exp(-e * 5)) * (1 + s.alti), hb + i * 15, wD * (0.6 + 0.4 * Math.exp(-e * 3)));
    }
    if (s.battito && ts < 10) st.onde.push({ r: U * 0.03, a: 1 });
    for (let i = st.onde.length - 1; i >= 0; i--) {
      const o = st.onde[i]; o.r += dt * U * 0.25; o.a -= dt * 0.8;
      if (o.a <= 0) { st.onde.splice(i, 1); continue; }
      const p = new Path2D(); cerchio(p, 0, 0, o.r); neon(g, p, hsl(hb + 20, 100, 60), w, o.a * 0.7, false);
    }
    // gli strati di luce (fioritura, anelli controcorrente), finché la sabbia non li copre. Si disegnano attorno allo zero del
    // foglio c, con raggio Rr: sul foglio vero il mandala, su un foglietto a parte la «gemma» che la rete di Indra ripete
    const wL = 1 - T(36.5, 41);
    const strati = (c, Rr, forza, zz) => {
      for (let k = 0; k < 9; k++) {
        const nato = st.nati[k];
        if (nato === undefined) continue;
        const eta = ts - nato, al = clamp(eta / 0.35, 0, 1) * forza;
        if (al < 0.01) continue;
        const sc = 1 - Math.exp(-eta * 5) * Math.cos(eta * 12) * 0.4, fetta = new Path2D(), hk = hb + k * 40, rk = GEO_STRATI[k][0] * Rr;
        GEO_STRATI[k][1](fetta, Rr, s, f);
        c.save(); c.rotate(st.rot[k]); c.scale(sc, sc);
        // due passate invece delle tre di neon(), e lo spicchio ridisegnato 24 volte: un solo Path2D con tutte
        // le copie che si incrociano è molto più lento da tracciare per il Mac (provato il 13/12/2026)
        const fz = al * (0.45 + [s.bassi, s.medi, s.alti][k % 3] * 0.9);
        c.strokeStyle = hsl(hk, 100, 60 + (k % 3) * 2);
        for (const [lw, aa] of [[4.5, 0.16], [1, 0.85]]) {
          c.globalAlpha = Math.min(1, aa * fz); c.lineWidth = w * lw * (0.5 + 0.5 * zz);
          for (const m of geoCopie()) { c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.stroke(fetta); c.restore(); }
        }
        c.globalAlpha = 1;
        if (k % 2) for (let i = 0; i < 12; i++) {   // perle sugli anelli
          const a = i * TAU / 12 + TAU / 24;
          luce(c, Math.cos(a) * rk, Math.sin(a) * rk, U * 0.008 * (0.3 + 0.7 * zz) * (1 + s.v[k * 5] * 2.5), hk + 60, 0.7 * al);
        }
        c.restore();
        if (c === g && eta < 0.9) { const p = new Path2D(); cerchio(p, 0, 0, rk * (1 + eta * 0.8)); neon(g, p, hsl(hk, 100, 70), w, (1 - eta / 0.9) * forza); }
      }
    };
    if (wL > 0.01 && aN <= 0) strati(g, R, wL, zN);
    // la luce del centro: il seme all'inizio, nascosta dalla sabbia, poi di nuovo il seme alla fine (quando il fiume ha portato via tutto)
    const wC = clamp(1 - T(36, 39) + NF(dF - 3.2, dF - 0.6), 0, 1);
    luce(g, 0, 0, U * (0.02 + 0.07 * T(0, 3)) * zN * (1 + s.bassi + s.colpo * 0.5), hb + 180, 0.9 * wC);
    g.restore();
    // ---- atto IV, la rete di Indra: una rete senza fine con una gemma a ogni nodo, e ogni gemma riflette tutte le altre.
    // Il mandala si allontana e attorno compaiono i suoi riflessi, a nido d'ape, che girano uno al contrario dell'altro ----
    if (aR > 0.01) {
      const capo = U * 0.27, Rg = Math.min(R, capo), lato = Math.ceil(capo * 2.36), ig = st.gemma || (st.gemma = document.createElement('canvas'));
      if (aN > 0) {   // la gemma: gli stessi strati di luce, disegnati una volta sola su un foglietto a parte
        if (ig.width !== lato) ig.width = ig.height = lato;
        const x = ig.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, lato, lato);
        x.lineCap = 'round'; x.lineJoin = 'round'; x.translate(lato / 2, lato / 2); x.globalCompositeOperation = 'lighter';
        strati(x, Rg, 1, Rg / (U * 0.43));
        x.setTransform(1, 0, 0, 1, 0, 0);
      }
      const D = 2.14 * R, giroRete = -0.045 * eN, cr = Math.cos(giroRete), sr = Math.sin(giroRete), sc0 = R / Rg, rete = new Path2D(), nodi = [];
      g.save(); g.translate(cx, cy); g.rotate(giroRete); g.globalCompositeOperation = 'lighter';
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const px = (i + j / 2) * D, py = j * GEO_Q3 * D, anello = Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j));
        if (Math.abs(px * cr - py * sr) > L / 2 + 1.25 * R || Math.abs(px * sr + py * cr) > A / 2 + 1.25 * R) continue;
        poligono(rete, px, py, D / Math.sqrt(3), 6, Math.PI / 6);
        nodi.push(px, py + D / Math.sqrt(3), px + D / 2, py + D / Math.sqrt(3) / 2);   // due nodi della rete per ogni cella
        if (aN <= 0) continue;
        // un'onda di luce attraversa la rete, da una gemma alla vicina (quella al centro è il mandala stesso, e non cambia)
        const onda = Math.pow(Math.max(0, Math.sin(tv * 2.1 - anello * 0.85)), 2), k = anello ? sc0 * (1 + 0.05 * onda + 0.04 * s.colpo) : sc0;
        const al = anello ? Math.min(1, aN * (0.55 + 0.45 * onda) / (1 + 0.1 * anello)) : 1;
        g.save(); g.translate(px, py); g.rotate(anello ? (anello % 2 ? -1 : 1) * (st.giro * 2 + anello * 0.5) - giroRete : st.giro - giroRete);
        g.globalAlpha = al;
        g.drawImage(ig, -lato / 2 * k, -lato / 2 * k, lato * k, lato * k);
        g.restore();
        if (anello) luce(g, px, py, R * 0.22 * (1 + s.bassi), hb + 180, al * 0.8);
      }
      g.globalAlpha = 1;
      geoFilo(g, rete, hsl(44, 90, 62), Math.max(1, w * 0.6), aR * (0.3 + s.alti * 0.6));   // i fili della rete, e le gocce di luce sui nodi
      for (let i = 0; i < nodi.length; i += 2) {
        const tw = 0.5 + 0.5 * Math.sin(tv * 2.6 + i * 1.9);
        luce(g, nodi[i], nodi[i + 1], U * (0.008 + 0.012 * tw) * (1 + s.alti), hb + i * 23, aR * (0.4 + 0.6 * tw));
      }
      g.restore();
    }
    // ---- il mandala di sabbia: si prepara in silenzio (un pezzo per fotogramma), poi si versa dal centro ----
    if (ts > 30) {
      if (!st.sab) { st.sab = document.createElement('canvas'); st.sab.width = st.sab.height = Math.round(clamp(U * 0.9, 256, 1100)); st.passo = 0; }
      if (st.passo < 14) geoSabbiaPasso(st.sab, st.passo++);
    }
    if (st.sab && ts > 36 && ts < 47.05) {
      const rev = T(36, 42.5);
      g.save(); g.translate(cx, cy); g.rotate(st.giro);
      const cl = new Path2D(); cerchio(cl, 0, 0, Rs * 1.01 * rev);
      g.save(); g.clip(cl); g.drawImage(st.sab, -Rs, -Rs, 2 * Rs, 2 * Rs); g.restore();
      g.globalCompositeOperation = 'lighter';
      if (rev < 1) {   // il cono di metallo che versa la sabbia gira sul bordo
        const a = ts * 4.2, x = Math.cos(a) * Rs * rev, y = Math.sin(a) * Rs * rev, q = U * 0.004;
        luce(g, x, y, U * 0.03, hb, 0.9);
        for (let i = 0; i < 14; i++) { const k = Math.floor(ts * 20) * 31 + i; g.fillStyle = GEO_SABBIA[i % 6]; g.fillRect(x + (hash(k) - 0.5) * U * 0.05, y + (hash(k + 7) - 0.5) * U * 0.05, q, q); }
      }
      const bo = new Path2D(); cerchio(bo, 0, 0, Rs * 1.01 * rev); cerchio(bo, 0, 0, Rs * 1.04 * rev);
      neon(g, bo, hsl(45, 100, 60), w, 0.7 + s.bassi * 0.5);
      luce(g, Math.cos(ts * 0.8) * Rs * 0.55, Math.sin(ts * 0.8) * Rs * 0.55, Rs * 0.5, 45, 0.12 * rev);
      const kb = Math.floor(ts * 1.5);   // scintille sui granelli
      for (let i = 0; i < 24; i++) { const a = hash(kb * 31 + i) * TAU, d = Rs * Math.sqrt(hash(kb * 17 + i)) * rev; luce(g, Math.cos(a) * d, Math.sin(a) * d, U * 0.01, 50, (0.2 + s.colpo * 0.7) * s.alti * 2); }
      g.restore();
    }
    // ---- la dissoluzione: otto tagli, poi la sabbia gira a spirale e scende al centro, mescolando i colori ----
    if (st.sab && ts >= 47) {
      const sx = st.sab.getContext('2d'), S = st.sab.width, m = S / 2;
      if (ts < 49.8) {
        sx.save(); sx.translate(m, m); sx.strokeStyle = '#120d22'; sx.lineCap = 'round'; sx.lineWidth = S * 0.012;
        for (let i = 0; i < 8; i++) {
          const u = T(47.2 + i * 0.25, 48.1 + i * 0.25), a = i * TAU / 8 + Math.PI / 8;
          if (u > 0) { sx.beginPath(); sx.moveTo(Math.cos(a) * m, Math.sin(a) * m); sx.lineTo(Math.cos(a) * m * (1 - u), Math.sin(a) * m * (1 - u)); sx.stroke(); }
        }
        sx.restore();
      }
      const uS = T(49, 55.2), K = 12;
      // i colori si mescolano (finché la sabbia si vede: dopo, nel fiume, ridipingere la tela grande a ogni fotogramma è lavoro perso)
      if (ts > 49 && uS < 1) { sx.globalCompositeOperation = 'source-atop'; sx.globalAlpha = 1 - Math.exp(-dt * 0.55); sx.fillStyle = '#7a6489'; sx.fillRect(0, 0, S, S); sx.globalAlpha = 1; sx.globalCompositeOperation = 'source-over'; }
      g.save(); g.translate(cx + spX, cy); g.rotate(st.giro);
      if (uS <= 0) g.drawImage(st.sab, -Rs, -Rs, 2 * Rs, 2 * Rs);
      else for (let k = 0; k < K; k++) {   // la scopa passa dal bordo al centro: ciò che è fuori si schiaccia sul fronte e gira
        const ra = k / K, rb = (k + 1) / K, mk = Math.min(1, (1 - uS) / rb), th = uS * uS * (1 + 3 * rb) + (1 - mk) * (2 + 2 * rb);
        if (mk * rb * Rs < 0.5) continue;
        const an = new Path2D(); an.arc(0, 0, rb * Rs * 1.01 * mk, 0, TAU);
        if (k) { an.moveTo(ra * Rs * mk, 0); an.arc(0, 0, ra * Rs * mk, 0, TAU, true); }
        g.save(); g.clip(an); g.rotate(th); g.scale(mk, mk); g.drawImage(st.sab, -Rs, -Rs, 2 * Rs, 2 * Rs); g.restore();
      }
      const gr = GEO_SABBIA.map(() => new Path2D()), q = U * 0.004;   // granelli che volano verso il centro
      for (let i = 0; i < 260; i++) {
        const u = T(49 + hash(i) * 2.5, 53 + hash(i + 1) * 2.2);
        if (u <= 0 || u >= 1) continue;
        const a = hash(i * 7) * TAU + u * (3 + 4 * hash(i * 5)), d = Rs * (0.35 + 0.65 * hash(i * 3)) * Math.pow(1 - u, 1.2);
        gr[i % 6].rect(Math.cos(a) * d - q / 2, Math.sin(a) * d - q / 2, q, q);
      }
      gr.forEach((p, i) => { g.fillStyle = GEO_SABBIA[i]; g.fill(p); });
      g.globalCompositeOperation = 'lighter';
      const bo = new Path2D(); cerchio(bo, 0, 0, Rs * 1.02 * Math.pow(1 - uS, 2.2));
      neon(g, bo, hsl(45, 100, 60), w, (1 - uS) * 0.7);
      const mu = T(53.5, 55.5) * (1 - NF(2.5, 8));   // il mucchietto di sabbia mescolata (il fiume poi se lo porta via)
      if (mu > 0.01) {
        g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(122,100,137,${mu})`;
        g.beginPath(); g.arc(0, 0, U * 0.035 * (0.6 + 0.4 * mu), 0, TAU); g.fill();
        g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, U * 0.09, 300, mu * 0.5);
      }
      g.restore();
    }
    // ---- atto VII, il fiume: come vuole il rito, la sabbia mescolata si versa nell'acqua che scorre, e l'acqua la porta
    // lontano; i colori si sciolgono in lunghi nastri che seguono la corrente, poi resta l'acqua buia e un seme di luce ----
    if (wAq > 0.01) {
      const sx = cx + spX, om = Math.max(1, U * 0.0016);
      // la corrente: dove passa il filo d'acqua che parte all'altezza y0 (la sabbia segue le stesse curve)
      const corr = (x, y0, fa) => y0 + U * 0.014 * (Math.sin(x / U * 5.2 + tv * 0.7 + fa) + 0.5 * Math.sin(x / U * 11 - tv * 0.45 + fa * 2.3));
      g.save(); g.globalCompositeOperation = 'lighter';
      const acqua = new Path2D();
      for (let j = 0; j < 26; j++) {
        const y0 = A * (j + 0.5) / 26, fa = j * 1.7;
        for (let i = 0; i <= 36; i++) {
          const x = L * (i / 36 * 1.1 - 0.05), d2 = ((x - sx) * (x - sx) + (y0 - cy) * (y0 - cy)) / (U * U * 0.012);
          const y = corr(x, y0, fa) + Math.sign(y0 - cy) * U * 0.035 * Math.exp(-d2) * (1 - NF(3, 7.5));   // attorno al mucchietto l'acqua si apre
          i ? acqua.lineTo(x, y) : acqua.moveTo(x, y);
        }
      }
      geoFilo(g, acqua, hsl(196, 80, 50), om, wAq * (0.16 + s.medi * 0.2));
      g.setLineDash([U * 0.06, U * 0.13]); g.lineDashOffset = -tv * U * 0.14;   // i riflessi che scendono con la corrente
      g.strokeStyle = hsl(190, 90, 72); g.lineWidth = om; g.globalAlpha = wAq * (0.3 + s.alti * 0.5); g.stroke(acqua);
      g.setLineDash([]); g.globalAlpha = 1;
      for (let i = 0; i < 46; i++) {   // luccichii sull'acqua
        const x = ((hash(i * 2.9) + tv * 0.05 * (0.6 + hash(i))) % 1) * L * 1.1 - L * 0.05, tw = Math.pow(0.5 + 0.5 * Math.sin(tv * 2.2 + i * 2.1), 3);
        luce(g, x, corr(x, hash(i * 5.3) * A, i * 1.7), U * 0.012 * (0.5 + tw) * (1 + s.alti), 195, wAq * tw * 0.8);
      }
      for (let j = 0; j < 4; j++) {   // i cerchi nell'acqua dove la sabbia entra
        const e = (eF * 0.5 + j / 4) % 1, on = new Path2D(), k = NF(0.8, 2.5) * (1 - NF(7, 10));
        if (k < 0.01) break;
        on.ellipse(sx + e * U * 0.1, cy, U * (0.03 + 0.24 * e), U * (0.03 + 0.19 * e), 0, 0, TAU);
        geoFilo(g, on, hsl(185, 90, 75), om, wAq * k * (1 - e) * 0.8);
      }
      // gli anelli di colore: la sabbia lascia il mucchietto a cerchi, come gli anelli del mandala; la corrente, che non corre
      // uguale dappertutto, li tira in lunghe lingue (come nella carta marmorizzata) e se li porta via
      const anelli = GEO_SABBIA.map(() => new Path2D()), tinte = [3, 44, 135, 216, 50, 325], luci = [];
      const veloce = y => 0.5 + 0.35 * Math.sin((y - cy) / U * 11) + 0.15 * Math.sin((y - cy) / U * 23 + 1);
      for (let k = 0; k < 16; k++) {
        const a = eF - 1.4 - k * 0.5;
        if (a <= 0) break;
        const r = U * (0.012 + 0.003 * k + 0.024 * Math.pow(a, 0.8)), p = anelli[k % 6];
        for (let i = 0; i <= 180; i++) {
          const th = i * TAU / 180, y0 = cy + Math.sin(th) * r * (1 + 0.12 * a);
          const x = sx + Math.cos(th) * r + U * (0.045 + 0.115 * veloce(y0)) * a, y = corr(x, y0, 0);
          i ? p.lineTo(x, y) : p.moveTo(x, y);
          if (i % 15 === k % 15) luci.push(x, y, k % 6);
        }
      }
      anelli.forEach((p, i) => neon(g, p, GEO_SABBIA[i], Math.max(1, U * 0.002), wAq * (0.55 + s.v[i * 7 + 3] * 0.9), false));
      for (let i = 0; i < luci.length; i += 3) {
        const tw = 0.5 + 0.5 * Math.sin(tv * 3 + i);
        luce(g, luci[i], luci[i + 1], U * 0.012 * (0.5 + tw) * (1 + s.alti), tinte[luci[i + 2]], wAq * (0.3 + 0.6 * tw));
      }
      for (let j = 0; j < 7; j++) {   // qua e là un granello tocca l'acqua e fa un cerchio
        const giro = Math.floor(eF / 2.6 + j / 7), e = (eF / 2.6 + j / 7) % 1, on = new Path2D();
        on.ellipse(sx + (0.15 + hash(giro * 7 + j) * 1.1) * U + e * U * 0.05, cy + (hash(giro * 3 + j * 5) - 0.5) * U * 0.8, U * 0.07 * e, U * 0.055 * e, 0, 0, TAU);
        geoFilo(g, on, hsl(185, 90, 75), om, wAq * NF(2, 4) * (1 - e) * 0.6);
      }
      g.globalCompositeOperation = 'source-over';
      const gr = GEO_SABBIA.map(() => new Path2D()), q = Math.max(1, U * 0.0034);   // e i granelli sciolti
      for (let i = 0; i < 300; i++) {
        const b = 1.2 + hash(i * 1.3) * 9, v = U * (0.1 + 0.12 * hash(i * 2.7)), d = v * (eF - b);
        if (d <= 0) continue;
        const x = sx + d;
        if (x > L * 1.02) continue;
        const y = corr(x, cy + (hash(i * 4.1) - 0.5) * U * 0.86 * (1 - Math.exp(-d / (U * 0.45))), i * 0.37) + (hash(i * 9.1) - 0.5) * U * 0.02;
        gr[i % 6].rect(x - q / 2, y - q / 2, q, q);
      }
      g.globalAlpha = wAq; gr.forEach((p, i) => { g.fillStyle = GEO_SABBIA[i]; g.fill(p); }); g.globalAlpha = 1;
      g.restore();
    }
    g.globalCompositeOperation = 'source-over';
  },
});
