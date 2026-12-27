// Radio Neon · visual «Mistica» (16/12/2026): I sette chakra, Merkaba
// Ogni scena è un viaggio in 7 atti (storia, vedi motore.js): quasi tutto si disegna in funzione di s.ts,
// così la scena funziona anche se comincia a metà (anteprime e provini).
'use strict';

(() => {
  // ---------------- attrezzi comuni alle due scene ----------------
  // filo di luce leggero (alone stretto e colore): per le tante linee sottili costa la metà di neon
  const misFilo = (g, p, col, w, forza, alone = 3.2) => {
    if (forza <= 0.01) return;
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
    g.globalAlpha = Math.min(1, 0.26 * forza); g.lineWidth = w * alone; g.stroke(p);
    g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
    g.globalAlpha = 1; g.globalCompositeOperation = op;
  };
  // linea sola, una passata: per griglie, raggi e sfondi fatti di linee lunghe (a tutto schermo ogni passata larga pesa)
  const misLinea = (g, p, col, w, forza) => {
    if (forza <= 0.01) return;
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col; g.globalAlpha = Math.min(1, forza); g.lineWidth = w; g.stroke(p);
    g.globalAlpha = 1; g.globalCompositeOperation = op;
  };
  // neon leggero (alone stretto, colore, anima chiara): circa metà del lavoro di neon
  const misNeon = (g, p, col, w, forza, anima = true) => {
    if (forza <= 0.01) return;
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
    g.globalAlpha = Math.min(1, 0.2 * forza); g.lineWidth = w * 3.6; g.stroke(p);
    g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
    if (anima) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.globalAlpha = Math.min(1, 0.55 * forza); g.lineWidth = w * 0.4; g.stroke(p); }
    g.globalAlpha = 1; g.globalCompositeOperation = op;
  };
  // stelle lontane che brillano piano (sempre le stesse per lo stesso seme)
  const misStelle = (g, L, A, s, n, forza, h, seme) => {
    if (forza <= 0.01) return;
    const U = Math.min(L, A);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const k = i + seme * 1000, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(k * 1.7) * 2.5) + k);
      luce(g, hash(k * 3.1) * L, hash(k * 7.3) * A, U * (0.003 + 0.007 * hash(k * 1.3)) * (0.8 + s.alti * tw), h + hash(k * 5.9) * 80, forza * (0.2 + 0.6 * tw));
    }
    g.globalCompositeOperation = 'source-over';
  };
  // rimbalzo morbido, per ciò che sboccia (0 → 1, passando un po' oltre)
  const misMolla = u => { const k = clamp(u, 0, 1) - 1; return Math.max(0.001, 1 + 2.7 * k * k * k + 1.7 * k * k); };
  // curva morbida che passa per i punti dati (Catmull-Rom), come spezzata fitta
  const misCurva = (pts, passi = 5) => {
    const out = [], n = pts.length;
    for (let i = 0; i < n - 1; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
      for (let k = 0; k < passi; k++) {
        const t = k / passi, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
      }
    }
    out.push(pts[n - 1].slice());
    return out;
  };
  const misSpezzata = (p, pl) => { pl.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); };
  const misLung = pl => pl.reduce((a, q, i) => a + (i ? Math.hypot(q[0] - pl[i - 1][0], q[1] - pl[i - 1][1]) : 0), 0);
  // strada fatta da ciò che accelera da a a b, va a velocità w fino a c e si ferma in d (e la sua velocità)
  const misTrap = (t, a, b, c, d, w) => {
    if (t <= a) return 0;
    let x = w * Math.pow(Math.min(t, b) - a, 2) / (2 * (b - a));
    if (t > b) x += w * (Math.min(t, c) - b);
    if (t > c) { const u = Math.min(t, d) - c; x += w * (u - u * u / (2 * (d - c))); }
    return x;
  };
  const misTrapV = (t, a, b, c, d, w) => (t <= a || t >= d ? 0 : t < b ? w * (t - a) / (b - a) : t <= c ? w : w * (d - t) / (d - c));
  // il respiro: 0 a polmoni vuoti, 1 pieni (5,4 secondi a giro)
  const misRespiro = t => { const b = ((t / 5.4) % 1 + 1) % 1; return liscio(b < 0.45 ? b / 0.45 : 1 - (b - 0.45) / 0.55); };

  // ================= I sette chakra =================
  // La figura è disegnata in «unità»: 0 = dove siede, -1 = la cima della testa; x = 0 è la colonna.
  const CHK_Y = [-0.03, -0.16, -0.305, -0.5, -0.715, -0.895, -1.27];   // dove stanno i sette centri
  const CHK_H = [0, 26, 50, 130, 195, 245, 282];                       // i loro colori
  const CHK_N = [4, 6, 10, 12, 16, 2, 0];                              // i petali
  const CHK_R = [0.06, 0.056, 0.06, 0.068, 0.046, 0.03, 0.1];          // la grandezza sul corpo
  const CHK_GRANDE = [0.25, 0.22, 0.24, 0.27, 0.21, 0.085];            // la grandezza del mandala che emana
  const CHK_T = [17, 31, 36.5, 44, 57.5, 63.5, 72];                    // quando si accendono
  const CHK_VIA = [26.5, 35, 40.5, 55.5, 61.5, 68.5];                    // quando il mandala grande si ritira
  const CHK_SALITA = [[27, 31], [32.5, 36.5], [40.5, 43.8], [54.5, 57.3], [60.5, 63.3], [68.5, 71.5]];   // i serpenti salgono di un centro
  // la «camera»: [da, a, ingrandimento, altezza guardata]
  const CHK_CAMERA = [[11.5, 15.5, 1.65, -0.2], [26, 30, 1.7, -0.2], [30, 39, 1.7, -0.29], [40.5, 44.5, 1.75, -0.5],
    [54.5, 58.5, 1.9, -0.74], [61.5, 65, 2.45, -0.87], [68.5, 72.5, 1.3, -1.0], [82.5, 87, 0.78, -0.5]];
  const CHK_CORPO = (() => {
    const spec = pl => pl.map(([x, y]) => [-x, y]);
    // mezzo contorno, dalla cima della testa al centro delle gambe incrociate (la mano è posata sul ginocchio)
    const meta = misCurva([[0, -0.995], [0.052, -0.978], [0.084, -0.915], [0.083, -0.85], [0.062, -0.785], [0.04, -0.752], [0.042, -0.715],
      [0.075, -0.686], [0.16, -0.668], [0.235, -0.645], [0.283, -0.585], [0.305, -0.48], [0.335, -0.36], [0.385, -0.23], [0.445, -0.105],
      [0.505, -0.058], [0.585, -0.02], [0.615, 0.035], [0.575, 0.085], [0.42, 0.11], [0.2, 0.125], [0, 0.13]], 5);
    const sag = new Path2D(); misSpezzata(sag, meta); misSpezzata(sag, spec(meta));
    const giro = meta.concat(spec(meta).reverse());
    const pieno = new Path2D(); misSpezzata(pieno, giro); pieno.closePath();
    const punti = giro.filter((_, i) => i % 2 === 0);
    const doppio = (p, pts, passi = 4) => { const pl = misCurva(pts, passi); misSpezzata(p, pl); misSpezzata(p, spec(pl)); pl.forEach((q, i) => { if (i % 3 === 0) punti.push(q, [-q[0], q[1]]); }); };
    const interni = new Path2D();
    doppio(interni, [[0.41, -0.115], [0.35, -0.235], [0.288, -0.345], [0.25, -0.44], [0.205, -0.535]]);                                   // interno del braccio
    doppio(interni, [[0.205, -0.535], [0.2, -0.46], [0.17, -0.36], [0.152, -0.27], [0.17, -0.17], [0.215, -0.09], [0.33, -0.062], [0.44, -0.045]]);   // fianco e coscia
    doppio(interni, [[0.022, -0.668], [0.1, -0.677], [0.185, -0.655]]);                                                                   // clavicola
    doppio(interni, [[0.55, 0.02], [0.38, 0.0], [0.18, 0.03], [-0.04, 0.065], [-0.17, 0.06], [-0.225, 0.04], [-0.25, 0.055], [-0.215, 0.08], [-0.16, 0.082]]);   // stinco e piede
    doppio(interni, [[0.47, -0.07], [0.5, -0.02], [0.505, 0.012]], 3); doppio(interni, [[0.455, -0.066], [0.476, -0.016], [0.478, 0.014]], 3);   // dita
    doppio(interni, [[0.44, -0.062], [0.452, -0.02], [0.452, 0.01]], 3);
    cerchio(interni, 0.425, -0.036, 0.013); cerchio(interni, -0.425, -0.036, 0.013);                                                     // pollice e indice uniti
    const viso = new Path2D();
    doppio(viso, [[0.018, -0.874], [0.035, -0.866], [0.053, -0.874]], 3); doppio(viso, [[0.012, -0.896], [0.035, -0.905], [0.062, -0.893]], 3);   // occhi chiusi, sopracciglia
    doppio(viso, [[0.085, -0.9], [0.098, -0.885], [0.096, -0.845], [0.082, -0.825]], 3);                                                  // orecchie
    doppio(viso, [[0, -0.836], [0.013, -0.838]], 2); doppio(viso, [[0, -0.803], [0.012, -0.804], [0.024, -0.808]], 3);                    // naso, bocca
    viso.moveTo(0, -0.887); viso.lineTo(0, -0.842);
    // i canali sottili (nadi) che portano la luce nel corpo
    const nadi = new Path2D();
    doppio(nadi, [[0, -0.5], [0.1, -0.6], [0.23, -0.605], [0.29, -0.47], [0.312, -0.36], [0.37, -0.22], [0.43, -0.1], [0.47, -0.05]]);
    doppio(nadi, [[0, -0.305], [0.09, -0.2], [0.2, -0.07], [0.38, -0.025], [0.55, 0.012]]);
    doppio(nadi, [[0, -0.03], [0.15, 0.045], [0.35, 0.05], [0.52, 0.042]]);
    doppio(nadi, [[0, -0.5], [0.1, -0.47], [0.172, -0.4], [0.15, -0.3], [0.06, -0.2], [0, -0.16]]);
    doppio(nadi, [[0, -0.895], [0.05, -0.935], [0.072, -0.88], [0.05, -0.795], [0, -0.715]]);
    doppio(nadi, [[0, -0.715], [0.09, -0.64], [0.19, -0.6]]);
    // l'aura: sette gusci che dal contorno del corpo vanno verso un uovo di luce. Il contorno è letto «a raggiera» dal petto
    // (per ogni direzione il punto più lontano) e lisciato, così i gusci non fanno mai pieghe
    const aura = [], C = -0.44, NB = 180, rs = new Array(NB).fill(0);
    giro.forEach((a, i) => {
      const b = giro[(i + 1) % giro.length];
      for (let q = 0; q < 6; q++) {
        const x = lerp(a[0], b[0], q / 6), y = lerp(a[1], b[1], q / 6) - C, n = Math.floor(((Math.atan2(y, x) / TAU + 1) % 1) * NB) % NB;
        rs[n] = Math.max(rs[n], Math.hypot(x, y));
      }
    });
    for (let i = 0; i < NB * 2; i++) if (!rs[i % NB]) rs[i % NB] = rs[(i + NB - 1) % NB];
    for (let v = 0; v < 2; v++) { const c = rs.slice(); for (let i = 0; i < NB; i++) rs[i] = (c[(i + NB - 1) % NB] + 2 * c[i] + c[(i + 1) % NB]) / 4; }
    for (let j = 1; j <= 7; j++) {
      const p = new Path2D(), m = j / 7 * 0.9, k = 1 + 0.09 * j;
      for (let i = 0; i < NB; i++) {
        const th = (i + 0.5) / NB * TAU, cs = Math.cos(th), sn = Math.sin(th), rr = lerp(rs[i], 1 / Math.hypot(cs / 0.74, sn / (sn > 0 ? 0.55 : 0.6)), m) * k;
        i ? p.lineTo(cs * rr, C + sn * rr) : p.moveTo(cs * rr, C + sn * rr);
      }
      p.closePath(); aura.push(p);
    }
    const ossa = new Path2D();   // le vertebre
    for (let i = 0; i < 27; i++) { const y = -0.07 - i * 0.0235, d = 0.013 - 0.004 * (i / 27); ossa.moveTo(-d, y); ossa.lineTo(d, y); }
    return { meta, sag, pieno, interni, viso, nadi, aura, ossa, punti, lung: misLung(meta) };
  })();
  // petalo di loto a ogiva tra i raggi r1 e r2, centrato sull'angolo a, largo 2d; ve riceve la nervatura
  function chkPetalo(p, ve, r1, r2, a, d) {
    const P = (r, t) => [Math.cos(t) * r, Math.sin(t) * r], m = r2 - r1;
    const [x1, y1] = P(r1, a - d), [x2, y2] = P(r1, a + d), [xt, yt] = P(r2, a);
    const [a1, b1] = P(r1 + m * 0.55, a - d * 1.25), [a2, b2] = P(r1 + m * 0.8, a - d * 0.25);
    const [a3, b3] = P(r1 + m * 0.8, a + d * 0.25), [a4, b4] = P(r1 + m * 0.55, a + d * 1.25);
    p.moveTo(x1, y1); p.bezierCurveTo(a1, b1, a2, b2, xt, yt); p.bezierCurveTo(a3, b3, a4, b4, x2, y2);
    if (ve) { const [u1, v1] = P(r1 + m * 0.12, a), [u2, v2] = P(r1 + m * 0.72, a); ve.moveTo(u1, v1); ve.lineTo(u2, v2); }
  }
  // lo yantra dentro ogni chakra (raggio q): terra, acqua, fuoco, aria, etere, mente
  function chkYantra(p, i, q) {
    const giu = Math.PI / 2;
    if (i === 0) { poligono(p, 0, 0, q, 4, Math.PI / 4); poligono(p, 0, 0, q * 0.58, 3, giu); }                      // quadrato e triangolo
    else if (i === 1) { cerchio(p, 0, 0, q * 0.86); cerchio(p, 0, -q * 0.24, q * 0.66); cerchio(p, 0, q * 0.5, q * 0.09); }   // falce di luna
    else if (i === 2) {                                                                                           // triangolo di fuoco con le tre porte a T
      poligono(p, 0, 0, q, 3, giu);
      for (let k = 0; k < 3; k++) {
        const a = giu + Math.PI + k * TAU / 3, c = Math.cos(a), sn = Math.sin(a);
        p.moveTo(c * q * 0.5, sn * q * 0.5); p.lineTo(c * q * 0.74, sn * q * 0.74);
        p.moveTo(c * q * 0.74 - sn * q * 0.16, sn * q * 0.74 + c * q * 0.16); p.lineTo(c * q * 0.74 + sn * q * 0.16, sn * q * 0.74 - c * q * 0.16);
      }
    } else if (i === 3) { poligono(p, 0, 0, q, 3, giu); poligono(p, 0, 0, q, 3, -giu); cerchio(p, 0, 0, q * 0.2); }      // stella a sei punte
    else if (i === 4) { poligono(p, 0, 0, q, 3, giu); cerchio(p, 0, 0, q * 0.5); cerchio(p, 0, 0, q * 0.16); }           // cerchio nel triangolo
    else { cerchio(p, 0, 0, q); poligono(p, 0, 0, q * 0.9, 3, giu); cerchio(p, 0, 0, q * 0.2); }                         // triangolo nel cerchio
  }
  // un chakra intero, già centrato: petali che si aprono uno dopo l'altro, cerchi, yantra, punto di luce.
  // ricco = il mandala grande che emana (in più: una corona di petali piccoli e un giro di tacche)
  // fino = visto da vicino (tutte le passate di luce); da lontano bastano linee più leggere
  function chkRuota(g, i, R, ap, rot, f, s, wu, ricco, fino) {
    if (ap <= 0.01 || f <= 0.01) return;
    const h = CHK_H[i], n = CHK_N[i], due = n === 2, r1 = R * 0.6, li = i === 5 ? 68 : 60;
    const pe = new Path2D(), ve = new Path2D(), ya = new Path2D(), ce = ricco ? new Path2D() : ve;   // sul corpo cerchi e nervature fanno un solo tratto
    for (let j = 0; j < n; j++) {
      const u = clamp(ap * 1.7 - j / n * 0.7, 0, 1);
      if (u <= 0) continue;
      const a = due ? j * Math.PI : rot - Math.PI / 2 + j * TAU / n;
      chkPetalo(pe, ve, r1, r1 + (R * (due ? 2.3 : 1) - r1) * misMolla(u) * (1 + 0.1 * s.v[(j * 5 + 3) % 48]), a, (due ? 0.62 : Math.PI / n * 0.92) * lerp(0.25, 1, liscio(u)));
    }
    const giro = clamp(ap * 2, 0, 1) * TAU;
    ce.moveTo(0, -r1 * 0.96); ce.arc(0, 0, r1 * 0.96, -Math.PI / 2, -Math.PI / 2 + giro);
    ce.moveTo(0, -R * 1.04); ce.arc(0, 0, R * 1.04, -Math.PI / 2, -Math.PI / 2 - giro, true);
    if (ricco) {
      const m = due ? 16 : n * 2, u = clamp(ap * 1.8 - 0.8, 0, 1), Rf = R * (due ? 2.3 : 1);
      if (u > 0) for (let j = 0; j < m; j++) chkPetalo(ve, null, Rf * 1.07, Rf * (1.07 + 0.2 * misMolla(u)), -rot * 0.6 + (j + 0.5) * TAU / m, Math.PI / m * 0.8);
      const t = due ? 48 : n * 6, rt = Rf * 1.36;
      cerchio(ce, 0, 0, rt * clamp(ap * 1.3, 0.01, 1));
      if (ap > 0.6) for (let j = 0; j < t; j++) { const a = rot * 0.4 + j * TAU / t, c = Math.cos(a), sn = Math.sin(a), k = j % 3 ? 1.03 : 1.07; ce.moveTo(c * rt, sn * rt); ce.lineTo(c * rt * k, sn * rt * k); }
    }
    const ay = liscio(ap * 2 - 0.5), q = r1 * 0.84 * misMolla(ay);
    if (ay > 0.01) chkYantra(ya, i, q);
    g.fillStyle = hsl(h, 100, 55, 0.13 * f * (1 + s.colpo * 0.6)); g.fill(pe);
    if (ricco || !fino) misFilo(g, pe, hsl(h, 100, li), wu, f * (0.6 + s.medi * 0.8), 2.4); else misNeon(g, pe, hsl(h, 100, li), wu, f * (0.6 + s.medi * 0.8));
    misLinea(g, ve, hsl(h + 18, 100, 74), wu * 0.55, f * 0.7);
    if (ricco) misFilo(g, ce, hsl(h, 90, li + 6), wu * 0.6, f * 0.6, 2.2);
    if (ricco || fino) misNeon(g, ya, hsl(h + 14, 95, 76), wu * 0.8, f * ay * (0.7 + s.bassi * 0.6), ricco); else misLinea(g, ya, hsl(h + 14, 95, 78), wu * 0.8, f * ay);
    luce(g, 0, 0, R * (0.34 + 0.22 * s.colpo + 0.2 * s.bassi), h, f * 0.9);
  }
  // il loto dai mille petali: sette corone di petali che si aprono dal centro, frangia di raggi, scintille sulle punte
  const CHK_CORONE = [8, 12, 16, 22, 28, 36, 46], CHK_TINTE = [48, 325, 295, 282, 274, 264, 252];
  function chkMille(g, R, ap, ts, f, s, wu) {
    if (ap <= 0.01 || f <= 0.01) return;
    for (let j = CHK_CORONE.length - 1; j >= 0; j--) {
      const u = clamp(ap * 2.4 - j * 0.2, 0, 1);
      if (u <= 0) continue;
      const n = CHK_CORONE[j], p = new Path2D(), r1 = R * (0.08 + 0.118 * j), r2 = r1 + R * 0.21 * misMolla(u) * (1 + 0.14 * s.v[(j * 6 + 2) % 48]);
      const rot = (j % 2 ? 1 : -1) * ts * 0.05 + (j % 2) * Math.PI / n - Math.PI / 2, d = Math.PI / n * 0.95 * lerp(0.3, 1, liscio(u));
      for (let i = 0; i < n; i++) chkPetalo(p, null, r1, r2, rot + i * TAU / n, d);
      const col = hsl(CHK_TINTE[j], j ? 100 : 90, j ? 72 - j : 84);
      if (j < 4) { g.fillStyle = hsl(CHK_TINTE[j], 100, 62, 0.08 * f * (1 + s.colpo)); g.fill(p); }
      if (j < 2) misNeon(g, p, col, wu * 0.9, f * (0.65 + s.medi * 0.7)); else if (j < 3) misFilo(g, p, col, wu * 0.8, f * (0.75 + s.alti * 0.8), 2.2); else misLinea(g, p, col, wu * 0.85, f * (0.9 + s.alti * 0.8));
      if (j === 6 && u > 0.5) for (let i = 0; i < n; i += 2) {   // scintille sulle punte dell'ultima corona
        const a = rot + i * TAU / n, tw = 0.5 + 0.5 * Math.sin(ts * 3 + i * 1.9);
        luce(g, Math.cos(a) * r2, Math.sin(a) * r2, R * 0.035 * (0.6 + tw * 0.7 + s.alti), 290, f * (u - 0.5) * 2 * (0.4 + 0.6 * tw));
      }
    }
    const fr = clamp(ap * 2.4 - 1.3, 0, 1);
    if (fr > 0.01) {
      const p = new Path2D();
      for (let i = 0; i < 92; i++) { const a = i * TAU / 92 + ts * 0.03, c = Math.cos(a), sn = Math.sin(a), k = 1.04 + (i % 2 ? 0.05 : 0.11) * fr; p.moveTo(c * R * 1.03, sn * R * 1.03); p.lineTo(c * R * k, sn * R * k); }
      misLinea(g, p, hsl(275, 100, 80), wu * 0.55, f * fr * 0.85);
    }
    luce(g, 0, 0, R * (0.3 + 0.12 * s.colpo + 0.12 * s.bassi) * misMolla(ap * 3), 50, f);
  }

  scena({
    id: 'chakra', nome: 'I sette chakra', tema: 'Mistica',
    storia: [['Il respiro nel buio', 13], ['Il serpente addormentato', 14], ['La risalita', 15], ['Il cuore', 14], ['La voce e la visione', 14],
      ['Il loto dai mille petali', 14], ['Il corpo di luce', 16]],
    foto: 90.5,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, dt = Math.min(s.dt, 0.1), w = Math.max(1, U * 0.0026), T = (a, b) => tra(s, a, b);
      const B = CHK_CORPO, ap = CHK_T.map((t, i) => T(t, t + (i === 6 ? 9 : 4.5)));
      // il colore del viaggio: dalla notte al rosso della terra, e su fino al viola
      let h = 235;
      [360, 386, 410, 490, 555, 605, 642].forEach((x, i) => { h = lerp(h, x, T(CHK_T[i] - 1.5, CHK_T[i] + 2)); });
      const fine = T(91.5, 99.5), corpo = 1 - T(91.5, 96.5), tutti = T(84, 88), inh = misRespiro(ts);
      const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
      fondo.addColorStop(0, hsl(h, 75, 7 + s.bassi * 4)); fondo.addColorStop(1, '#020109');
      sfondo(g, L, A, s, fondo, 0.5);
      misStelle(g, L, A, s, 46, 0.35 + 0.4 * fine, 200, 11);
      let Z = 1, fy = -0.45;
      for (const [a, b, z, y] of CHK_CAMERA) { const q = T(a, b); Z = lerp(Z, z, q); fy = lerp(fy, y, q); }
      const k = U * 0.62 * Z, wu = w / k, mezza = 0.5 * A / k, vede = (y, r) => y + r > fy - mezza && y - r < fy + mezza;   // ciò che è fuori dal riquadro non si disegna
      let sal = 0;   // fin dove sono saliti i serpenti (0 = base, 6 = sopra la testa)
      for (const [a, b] of CHK_SALITA) sal += T(a, b);
      const yDi = q => { const i = Math.min(5, Math.floor(q)); return lerp(CHK_Y[i], CHK_Y[i + 1], q - i); };
      if (st.onde === undefined) st.onde = [];
      g.save(); g.translate(cx, cy - fy * k); g.scale(k, k); g.globalCompositeOperation = 'lighter';

      // ---- l'acqua ferma su cui siede: cerchi che si allargano piano ----
      for (let j = 0; j < 4; j++) {
        const u = (ts * 0.06 + j / 4) % 1, rx = 0.3 + 1.5 * u, p = new Path2D();
        if (!vede(0.15, rx * 0.12)) continue;
        p.ellipse(0, 0.15, rx, rx * 0.12, 0, 0, TAU);
        misLinea(g, p, hsl(h + 15, 80, 66), wu * 0.7, Math.sin(Math.PI * u) * 0.52 * T(2, 7) * (1 - 0.75 * tutti));
      }
      // ---- atto I: i cerchi del respiro attorno alla figura, con le tacche ----
      const wAl = T(2.5, 6) * (1 - T(11.5, 14.5));
      if (wAl > 0.01) for (let j = 0; j < 3; j++) {
        const r = (0.64 + 0.17 * j) * (0.94 + 0.1 * misRespiro(ts - j * 0.5)), p = new Path2D(), n = 36 * (j + 1), rot = ts * 0.03 * (j % 2 ? 1 : -1);
        cerchio(p, 0, -0.45, r); cerchio(p, 0, -0.45, r * 1.02);
        for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, c = Math.cos(a), sn = Math.sin(a), q = i % 3 ? 0.975 : 0.95; p.moveTo(c * r, -0.45 + sn * r); p.lineTo(c * r * q, -0.45 + sn * r * q); }
        misLinea(g, p, hsl(232 + j * 16, 85, 70), wu * 0.6, wAl * (0.58 - 0.13 * j) * (0.6 + 0.6 * inh));
      }
      // ---- i mandala grandi che emanano dai chakra appena accesi ----
      for (let i = 0; i < 6; i++) {
        const e = T(CHK_T[i], CHK_T[i] + 3) * (1 - T(CHK_VIA[i], CHK_VIA[i] + 3));
        if (e <= 0.01 || !vede(CHK_Y[i], CHK_GRANDE[i] * 1.5)) continue;
        g.save(); g.translate(0, CHK_Y[i]);
        chkRuota(g, i, CHK_GRANDE[i] * (1 + 0.04 * s.bassi), T(CHK_T[i], CHK_T[i] + 5.5), ts * 0.1 * (i % 2 ? -1 : 1), 0.5 * e * (1 + 0.3 * s.colpo), s, wu, true, true);
        g.restore();
      }
      // ---- atto IV: le onde del cuore (cerchi e stelle a sei punte che si allargano) ----
      const wCu = T(45.5, 48) * (1 - T(55.5, 58));
      if (wCu > 0.01) {
        for (let j = 0; j < 5; j++) {
          const u = (ts * 0.16 + j / 5) % 1, r = 0.1 + 1.05 * u, p = new Path2D();
          cerchio(p, 0, CHK_Y[3], r);
          if (j % 2) { poligono(p, 0, CHK_Y[3], r, 3, Math.PI / 2); poligono(p, 0, CHK_Y[3], r, 3, -Math.PI / 2); }
          misLinea(g, p, hsl(j % 2 ? 330 : 130, 100, 68), wu * 0.8, Math.sin(Math.PI * u) * 0.75 * wCu);
        }
        for (let i = 0; i < 46; i++) {   // polline verde e rosa che esce a spirale
          const P0 = 4 + hash(i) * 3, u = ((ts + hash(i * 3) * P0) % P0) / P0, a = hash(i * 5.1) * TAU + u * 2.2, d = 0.07 + 0.85 * u;
          luce(g, Math.cos(a) * d, CHK_Y[3] + Math.sin(a) * d, 0.012 + 0.012 * hash(i * 2), i % 3 ? 130 : 330, Math.sin(Math.PI * u) * 0.8 * wCu);
        }
      }
      if (s.battito && ts > 46 && ts < 56.5) st.onde.push({ r: 0.09, a: 0.9 });
      for (let i = st.onde.length - 1; i >= 0; i--) {
        const o = st.onde[i]; o.r += dt * 0.5; o.a -= dt * 0.75;
        if (o.a <= 0) { st.onde.splice(i, 1); continue; }
        const p = new Path2D(); cerchio(p, 0, CHK_Y[3], o.r); misFilo(g, p, hsl(140, 100, 72), wu, o.a * wCu, 2.2);
      }
      // ---- atto V: la voce (onde di suono dalla gola) e la visione (una grande iride dietro la fronte) ----
      const wVo = T(58.5, 61) * (1 - T(62.5, 65.5));
      if (wVo > 0.01) {
        const yg = CHK_Y[4];
        for (let j = 0; j < 6; j++) {
          const u = (ts * 0.22 + j / 6) % 1, r = 0.09 + 0.75 * u, p = new Path2D();
          p.moveTo(Math.cos(-0.55) * r, yg + Math.sin(-0.55) * r); p.arc(0, yg, r, -0.55, 0.55);
          p.moveTo(Math.cos(Math.PI - 0.55) * r, yg + Math.sin(Math.PI - 0.55) * r); p.arc(0, yg, r, Math.PI - 0.55, Math.PI + 0.55);
          misLinea(g, p, hsl(195, 100, 70), wu * 0.9, Math.sin(Math.PI * u) * 0.9 * wVo);
        }
        const on = new Path2D();   // tre corde di suono, mosse dalla musica
        for (let q = 0; q < 3; q++) for (const v of [-1, 1]) for (let i = 0; i <= 44; i++) {
          const x = 0.07 + i * 0.03, inv = Math.min(1, (x - 0.07) * 4) * Math.exp(-x * 0.9);
          const y = yg + (q - 1) * 0.022 * (1 + x * 3) + inv * (0.02 + 0.09 * s.v[(i + q * 7) % 48]) * Math.sin(x * (26 + q * 7) - ts * (5 + q) + q * 2);
          i ? on.lineTo(v * x, y) : on.moveTo(v * x, y);
        }
        misFilo(g, on, hsl(188, 100, 72), wu * 0.6, wVo * (0.5 + s.medi), 2.2);
      }
      const wVi = T(64, 66.5) * (1 - T(68.5, 71.5));
      if (wVi > 0.01) {
        const yo = CHK_Y[5], irs = [new Path2D(), new Path2D()], an = new Path2D();
        for (let i = 0; i < 120; i++) {
          const ir = irs[i % 2];
          const a = i * TAU / 110 + ts * 0.04 + (hash(i) - 0.5) * 0.04, c = Math.cos(a), sn = Math.sin(a);
          const r0 = 0.14 + 0.04 * hash(i * 3), r1 = ((i % 2 ? 0.2 : 0.34) + 0.17 * hash(i * 7) + 0.1 * s.v[i % 48]) * misMolla(T(64, 67.5));
          ir.moveTo(c * r0, yo + sn * r0); ir.lineTo(c * r1, yo + sn * r1);
        }
        for (const r of [0.135, 0.33, 0.52, 0.54]) cerchio(an, 0, yo, r * misMolla(T(64, 67.5)));
        misLinea(g, irs[0], hsl(250, 100, 72), wu * 0.5, wVi * (0.55 + s.alti)); misLinea(g, irs[1], hsl(285, 100, 76), wu * 0.45, wVi * (0.5 + s.medi));
        misLinea(g, an, hsl(275, 100, 72), wu * 0.8, wVi * 0.8);
      }
      // ---- atto VI: la colonna di luce che scende e il loto dai mille petali, dietro la testa ----
      const wLo = ap[6] > 0 ? (1 - T(93, 97)) : 0;
      if (wLo > 0.01) {
        const ys = CHK_Y[6], wCol = T(70.5, 74) * (1 - 0.5 * tutti) * wLo;
        const gr = g.createLinearGradient(0, ys - 1.3, 0, ys);
        gr.addColorStop(0, 'rgba(190,150,255,0)'); gr.addColorStop(1, `rgba(225,205,255,${0.07 * wCol * (1 + s.bassi)})`);
        g.fillStyle = gr; g.beginPath(); g.moveTo(-0.02, ys); g.lineTo(0.02, ys); g.lineTo(0.3, ys - 1.3); g.lineTo(-0.3, ys - 1.3); g.closePath(); g.fill();
        const rg = new Path2D();   // i raggi che scendono nel loto
        for (let i = 0; i < 17; i++) { const d = (i - 8) / 8, q = 0.55 + 0.45 * hash(i * 3) + 0.3 * s.v[(i * 2) % 48]; rg.moveTo(d * 0.02, ys); rg.lineTo(d * lerp(0.02, 0.42, q), ys - 1.3 * q); }
        misLinea(g, rg, 'rgb(225,205,255)', wu * 0.5, wCol * 0.45);
        g.save(); g.translate(0, ys);
        chkMille(g, lerp(0.3, 0.17, T(83, 87.5)) * (1 + 0.03 * s.bassi), ap[6], ts, wLo, s, wu);
        g.restore();
      }
      // ---- l'aura: un solo guscio che respira, poi (atto VII) i sette gusci con i sette colori ----
      const wA = T(4.5, 8) * (1 - T(83, 85.5));
      if (wA > 0.01) {
        g.save(); g.translate(0, -0.44); g.scale(0.98 + 0.07 * inh, 0.98 + 0.07 * inh); g.translate(0, 0.44);
        misFilo(g, B.aura[0], hsl(h + 25, 90, 70), wu * 0.6, wA * (0.25 + 0.45 * inh), 2.2);
        misLinea(g, B.aura[2], hsl(h + 50, 90, 70), wu * 0.5, wA * 0.4 * inh);
        g.restore();
      }
      if (tutti > 0.01) luce(g, 0, -0.44, 1.25 * (1 + 0.05 * s.colpo), 280, 0.13 * tutti * (1 - fine));   // il chiarore dell'uovo di luce
      if (tutti > 0.01 && fine < 0.98) for (let j = 0; j < 7; j++) {
        const e = T(84.5 + j * 0.45, 87 + j * 0.45) * (1 - fine), onda = 0.5 + 0.5 * Math.sin(ts * 3.2 - j * 0.85), sc = 1 + 0.018 * onda + 0.02 * s.colpo + 0.5 * fine * fine;
        g.save(); g.translate(0, -0.44); g.scale(sc, sc); g.translate(0, 0.44);
        (j % 2 ? misLinea : misFilo)(g, B.aura[j], hsl(CHK_H[j], 100, j === 5 ? 70 : 64), wu * 1.1, e * (0.6 + 0.4 * onda + s.medi * 0.5), 2.4);   // alone solo su un guscio sì e uno no
        g.restore();
      }
      // ---- il corpo: contorno tracciato dalla testa in giù, dettagli, canali con la luce che scorre ----
      const tr = T(1, 6);
      if (ts < 4) luce(g, 0, CHK_Y[3], 0.07 + 0.12 * inh, 230, (1 - T(2.5, 4)) * T(0, 1.2));   // il primo respiro, nel buio
      if (corpo > 0.01 && tr > 0) {
        g.save(); g.translate(0, -0.45); g.scale(1 + 0.014 * inh, 1 + 0.006 * inh); g.translate(0, 0.45);
        g.fillStyle = hsl(h, 80, 55, 0.05 * tr * corpo); g.fill(B.pieno);
        if (tutti > 0.01) {   // il corpo di luce: i sette colori, dal basso in alto
          const ar = g.createLinearGradient(0, 0.1, 0, -1);
          CHK_H.forEach((x, i) => ar.addColorStop(i / 6, hsl(x, 100, 58, 0.16 * tutti * corpo * (1 + s.colpo * 0.5))));
          g.fillStyle = ar; g.fill(B.pieno);
        }
        if (tr < 1) g.setLineDash([B.lung * tr, B.lung * 2]);
        misFilo(g, B.sag, hsl(h, 55, 78), wu * 0.8, corpo * (0.65 + 0.3 * inh + s.bassi * 0.4), 2.6);
        g.setLineDash([]);
        if (tr < 1) {   // la punta che traccia il contorno: si spegne piano in fondo, invece di sparire di colpo a 6 s
          const q = B.meta[Math.floor(tr * (B.meta.length - 1))], fa = 1 - T(5.3, 6);
          luce(g, q[0], q[1], 0.03, h + 30, fa); luce(g, -q[0], q[1], 0.03, h + 30, fa);
        }
        misLinea(g, B.interni, hsl(h, 45, 76), wu * 0.6, corpo * T(4.5, 7.5) * 0.8);
        misLinea(g, B.viso, hsl(h, 40, 80), wu * 0.5, corpo * T(5.5, 8.5) * 0.85);
        const wN = corpo * T(7, 10.5);
        misLinea(g, B.nadi, hsl(h + 30, 85, 66), wu * 0.5, wN * (0.4 + 0.3 * tutti));
        misLinea(g, B.ossa, hsl(h + 20, 50, 80), wu * 0.5, wN * 0.5);
        g.setLineDash([0.018, 0.075]); g.lineDashOffset = -ts * 0.055;
        misLinea(g, B.nadi, '#fff', wu * 0.6, wN * (0.35 + 0.5 * s.energia + 0.4 * tutti));
        g.setLineDash([]);
        g.restore();
      }
      // ---- atto I: il prana, pulviscolo che entra ed esce con il respiro ----
      const wPr = T(3, 6) * (1 - T(11.5, 14.5));
      if (wPr > 0.01) for (let i = 0; i < 44; i++) {
        const a = Math.PI * (0.08 + 0.84 * hash(i * 3.1)) + 0.4 * Math.sin(ts * 0.4 + i), d = (0.05 + 0.42 * hash(i * 5.3)) * (1.05 - 0.8 * inh);
        luce(g, Math.cos(a) * d * 1.3, -0.84 + Math.sin(a) * d, 0.008 + 0.01 * hash(i), 215 + hash(i * 2) * 50, wPr * (0.25 + 0.6 * inh) * (0.5 + 0.5 * hash(i * 9)));
      }
      // ---- atto II: braci che salgono dalla terra ----
      const wBr = T(13.5, 16.5) * (1 - T(28, 32));
      if (wBr > 0.01) for (let i = 0; i < 40; i++) {
        const P0 = 3.5 + hash(i) * 3, u = ((ts + hash(i * 3) * P0) % P0) / P0;
        luce(g, (hash(i * 5.7) - 0.5) * 1.5 + 0.03 * Math.sin(ts * 1.3 + i), 0.16 - u * (0.3 + 0.3 * hash(i * 2)), 0.007 + 0.009 * hash(i * 4), 5 + hash(i) * 30, Math.sin(Math.PI * u) * 0.8 * wBr);
      }
      // ---- il canale centrale (sushumna): la luce che sale ----
      if (sal > 0.001 && corpo > 0.01) {
        const yt = yDi(sal), p = new Path2D(), mov = Math.sin(Math.PI * (sal % 1));
        p.moveTo(0, CHK_Y[0]); p.lineTo(0, yt);
        misNeon(g, p, hsl(48, 100, 80), wu * 1.3, corpo * (0.6 + s.bassi * 0.5 + 0.3 * tutti));
        luce(g, 0, yt, (0.022 + 0.03 * mov) * (1 + s.colpo * 0.5), 48, corpo * (0.4 + 0.6 * mov) * (1 - T(72, 74)));
        for (let i = 0; i < 26; i++) {   // faville che salgono lungo la colonna
          const P0 = 1.6 + hash(i) * 1.6, u = ((ts + hash(i * 3) * P0) % P0) / P0, y = lerp(CHK_Y[0], yt, u);
          luce(g, (hash(i * 7) - 0.5) * 0.11 * Math.sin(u * 9 + i), y, 0.008 + 0.008 * hash(i * 2), i % 2 ? 30 : 200, corpo * Math.sin(Math.PI * u) * 0.8);
        }
      }
      // ---- atto II: il serpente arrotolato tre giri e mezzo attorno al primo chakra, che poi si sveglia ----
      const wSe = T(12.5, 15.5) * (1 - T(28.5, 32));
      if (wSe > 0.01) {
        const sv = T(21, 25.5), giri = 3.5 * (1 - 0.9 * T(27, 31.5)), n = 110, y0 = CHK_Y[0], pt = [];
        const co = [new Path2D(), new Path2D(), new Path2D()], rot = 0.3 * Math.sin(ts * 0.45) * sv;
        for (let i = 0; i <= n; i++) {
          const u = i / n, a = -Math.PI / 2 - (1 - u) * giri * TAU + rot, r = lerp(0.15, 0.08, u) * (1 + 0.025 * Math.sin(ts * 1.3 + u * 10));
          const al = Math.max(0, (u - 0.84) / 0.16);
          pt.push([Math.cos(a) * r * 1.12 + sv * 0.018 * al * al * Math.sin(ts * 1.7), y0 + Math.sin(a) * r * 0.9 - sv * 0.07 * al * al]);
          if (i) { const q = co[u < 0.28 ? 0 : u < 0.8 ? 1 : 2]; q.moveTo(pt[i - 1][0], pt[i - 1][1]); q.lineTo(pt[i][0], pt[i][1]); }
        }
        const col = hsl(lerp(12, 34, sv), 100, lerp(52, 62, sv)), fz = wSe * (0.45 + 0.2 * inh + 0.5 * sv + s.bassi * 0.4);
        misNeon(g, co[0], col, wu * 1.3, fz, false); misNeon(g, co[1], col, wu * 2.3, fz); misNeon(g, co[2], col, wu * 3, fz);
        g.setLineDash([0.005, 0.011]); misLinea(g, co[1], '#fff', wu * 1.2, fz * 0.3); misLinea(g, co[2], '#fff', wu * 1.6, fz * 0.3); g.setLineDash([]);   // le squame
        for (let m = 0; m < 3; m++) { const q = pt[Math.floor(((ts * 0.16 + m / 3) % 1) * n)]; luce(g, q[0], q[1], 0.028, 40, wSe * (0.35 + 0.5 * sv)); }
        const [tx, ty] = pt[n], [qx, qy] = pt[n - 3], dx = tx - qx, dy = ty - qy, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, te = new Path2D();
        te.moveTo(tx + ux * 0.034, ty + uy * 0.034); te.lineTo(tx - uy * 0.015, ty + ux * 0.015); te.lineTo(tx - ux * 0.012, ty - uy * 0.012); te.lineTo(tx + uy * 0.015, ty - ux * 0.015); te.closePath();
        if (sv > 0.6 && Math.sin(ts * 7) > 0.2) {   // la lingua
          const bx = tx + ux * 0.034, by = ty + uy * 0.034;
          te.moveTo(bx, by); te.lineTo(bx + ux * 0.016, by + uy * 0.016);
          te.lineTo(bx + ux * 0.028 - uy * 0.008, by + uy * 0.028 + ux * 0.008); te.moveTo(bx + ux * 0.016, by + uy * 0.016); te.lineTo(bx + ux * 0.028 + uy * 0.008, by + uy * 0.028 - ux * 0.008);
        }
        g.fillStyle = hsl(30, 100, 55, 0.35 * fz); g.fill(te);
        neon(g, te, hsl(40, 100, 68), wu * 0.9, fz);
        luce(g, tx + ux * 0.008, ty + uy * 0.008, 0.012 + 0.022 * sv, 55, wSe * sv);   // l'occhio che si apre
      }
      // ---- atto III e seguenti: ida (luna) e pingala (sole) salgono intrecciandosi e si incrociano in ogni chakra ----
      if (sal > 0.001 && corpo > 0.01) {
        const q5 = Math.min(sal, 5), ida = new Path2D(), pin = new Path2D(), n = Math.max(4, Math.ceil(q5 * 24));
        let tx = 0, ty = CHK_Y[0];
        for (let i = 0; i <= n; i++) {
          const q = q5 * i / n; ty = yDi(q); tx = 0.052 * (1 - 0.07 * q) * Math.sin(Math.PI * q) * (1 + s.bassi * 0.25);
          if (i) { ida.lineTo(-tx, ty); pin.lineTo(tx, ty); } else { ida.moveTo(-tx, ty); pin.moveTo(tx, ty); }
        }
        const fz = corpo * T(27, 29) * (0.7 + s.medi * 0.6);
        misNeon(g, ida, hsl(205, 100, 72), wu * 1.5, fz); misNeon(g, pin, hsl(30, 100, 62), wu * 1.5, fz);
        g.setLineDash([0.012, 0.05]); g.lineDashOffset = -ts * 0.13;
        misLinea(g, ida, '#fff', wu * 0.9, fz * 0.6); misLinea(g, pin, '#fff', wu * 0.9, fz * 0.6);
        g.setLineDash([]);
        if (sal < 5) for (const v of [-1, 1]) {   // le due teste
          const te = new Path2D(), x = v * tx;
          te.moveTo(x, ty - 0.03); te.lineTo(x + 0.012, ty - 0.006); te.lineTo(x, ty + 0.006); te.lineTo(x - 0.012, ty - 0.006); te.closePath();
          const mov = Math.sin(Math.PI * (sal % 1));
          neon(g, te, hsl(v < 0 ? 205 : 30, 100, 75), wu, fz * (0.3 + 0.7 * mov));
          luce(g, x, ty - 0.01, 0.04 * (1 + s.colpo * 0.4), v < 0 ? 205 : 30, fz * mov);
        }
      }
      // ---- i chakra sul corpo ----
      const fCh = 1 - T(93.5, 97.5);
      for (let i = 0; i < 6; i++) {
        if (ap[i] <= 0.01 || fCh <= 0.01 || !vede(CHK_Y[i], 0.1)) continue;
        g.save(); g.translate(0, CHK_Y[i]);
        chkRuota(g, i, CHK_R[i] * (1 + 0.3 * tutti + 0.1 * s.colpo * tutti), ap[i], ts * 0.25 * (i % 2 ? -1 : 1), fCh, s, wu, false, Z > 1.2);
        g.restore();
        if (tutti > 0.01) {   // atto VII: tutto vibra insieme, un anello di luce da ogni centro
          const u = (ts * 0.3 + i * 0.13) % 1, p = new Path2D();
          p.ellipse(0, CHK_Y[i], 0.06 + 0.8 * u, (0.06 + 0.8 * u) * 0.13, 0, 0, TAU);
          misLinea(g, p, hsl(CHK_H[i], 100, 66), wu * 0.8, (1 - u) * 0.85 * tutti * corpo);
        }
      }
      // ---- il terzo occhio che si apre in mezzo alla fronte ----
      const o3 = T(64, 67.5) * fCh;
      if (o3 > 0.01) {
        const yo = CHK_Y[5], oc = new Path2D(), ra = new Path2D(), ax = 0.036, ay = 0.019 * o3;
        oc.moveTo(-ax, yo); oc.quadraticCurveTo(0, yo - ay * 2, ax, yo); oc.quadraticCurveTo(0, yo + ay * 2, -ax, yo);
        cerchio(oc, 0, yo, Math.min(ay * 0.85, 0.013));
        for (let i = 0; i < 18; i++) { const a = i * TAU / 18 + ts * 0.2, c = Math.cos(a), sn = Math.sin(a), r1 = 0.052, r2 = 0.052 + (i % 2 ? 0.018 : 0.034) * o3 * (1 + s.alti); ra.moveTo(c * r1, yo + sn * r1 * 0.8); ra.lineTo(c * r2, yo + sn * r2 * 0.8); }
        neon(g, oc, hsl(255, 100, 80), wu * 0.8, o3);
        misLinea(g, ra, hsl(270, 100, 78), wu * 0.55, o3 * 0.9);
        luce(g, 0, yo, 0.016 * o3 * (1 + s.colpo * 0.6), 250, o3);
      }
      // ---- atto VI: la pioggia di luce ----
      const wPi = T(73.5, 77) * (1 - T(85, 89));
      if (wPi > 0.01) {
        const pi = new Path2D();
        for (let i = 0; i < 64; i++) {
          const P0 = 1.8 + hash(i) * 2.2, u = ((ts + hash(i * 3) * P0) % P0) / P0, x = (hash(i * 5.7) - 0.5) * 2.6, y = -1.75 + u * 2.1, lu = 0.05 + 0.12 * hash(i * 2);
          pi.moveTo(x, y - lu); pi.lineTo(x, y);
          if (i % 2) luce(g, x, y, 0.012 + 0.012 * hash(i), i % 4 === 1 ? 50 : 280, wPi * Math.sin(Math.PI * u) * 0.9);
        }
        misLinea(g, pi, hsl(275, 100, 82), wu * 0.6, wPi * (0.5 + s.alti));
        for (let i = 0; i < 24; i++) {   // petali di luce che scendono piano dal loto
          const P0 = 5 + hash(i) * 4, u = ((ts + hash(i * 3.3) * P0) % P0) / P0, a = hash(i * 9.1) * TAU;
          luce(g, Math.cos(a) * (0.15 + 0.5 * u) + 0.05 * Math.sin(ts + i), CHK_Y[6] + 0.1 + u * 1.0, 0.018 + 0.014 * hash(i), i % 2 ? 300 : 50, wPi * Math.sin(Math.PI * u) * 0.7);
        }
      }
      const wCa = T(79.5, 81.5) * (1 - T(85, 88));   // la luce del loto scende lungo il corpo, anello dopo anello
      if (wCa > 0.01) for (let j = 0; j < 5; j++) {
        const u = (ts * 0.2 + j / 5) % 1, rx = 0.08 + 0.34 * Math.sin(Math.PI * Math.min(1, u * 1.25) * 0.5), p = new Path2D();
        p.ellipse(0, lerp(-1.0, 0.1, u), rx, rx * 0.17, 0, 0, TAU);
        misLinea(g, p, hsl(285, 100, 84), wu * 0.8, wCa * Math.sin(Math.PI * u) * 0.9);
      }
      // ---- atto VII: la colonna bianca che unisce cielo e terra, poi tutto si scioglie in stelle ----
      if (tutti > 0.01) {
        const p = new Path2D(); p.moveTo(0, -2.2); p.lineTo(0, 0.13);
        misFilo(g, p, 'rgb(255,250,235)', wu * 1.2, tutti * (1 - fine) * (0.35 + s.colpo * 0.4));
      }
      if (fine > 0.001) {
        const P = B.punti, nasce = T(91.5, 94);
        for (let i = 0; i < P.length * 2; i++) {
          const [x, y] = P[i >> 1], r = Math.hypot(x, y + 0.45) || 0.01, e = Math.pow(fine, 1.5) * (0.15 + 1.7 * hash(i * 3.7));
          const a = Math.atan2(y + 0.45, x) + (hash(i * 9.1) - 0.5) * 1.8 * fine, tw = 0.55 + 0.45 * Math.sin(s.t * (2 + hash(i) * 4) + i);
          luce(g, Math.cos(a) * (r + e), -0.45 + Math.sin(a) * (r + e), 0.014 + 0.026 * hash(i * 2.3) + 0.012 * s.alti, CHK_H[clamp(Math.floor((0.08 - y) / 1.1 * 7), 0, 6)], nasce * tw * (1 - 0.35 * fine));
        }
        for (let i = 0; i < 7; i++) luce(g, 0, CHK_Y[i], 0.05 * (1 + 0.3 * Math.sin(ts * 2 + i) + s.colpo * 0.4), CHK_H[i], T(93.5, 96.5));   // restano sette stelle in fila
        const fl = new Path2D(), an = new Path2D(); fl.moveTo(0, CHK_Y[0]); fl.lineTo(0, CHK_Y[6]);
        cerchio(an, 0, -0.45, 0.35 + 1.25 * fine); cerchio(an, 0, -0.45, 0.2 + 0.8 * fine);
        misFilo(g, fl, 'rgb(255,250,235)', wu * 0.6, 0.3 * T(94, 97));
        misLinea(g, an, hsl(280, 90, 75), wu * 0.7, 0.45 * Math.sin(Math.PI * fine));
      }
      g.restore();
      g.globalCompositeOperation = 'source-over';
    },
  });

  // ================= Merkaba =================
  // Stella tetraedrica in vera prospettiva: y verso l'alto, raggio 1. Il tetraedro del cielo ha la punta in su, quello della terra in giù.
  const MKB_R3 = Math.sqrt(8) / 3, MKB_SPIGOLI = [[0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1]], MKB_FACCE = [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 2, 3]];
  // le velocità sono scelte perché i due tetraedri si fermino di nuovo incastrati (ogni 60 gradi)
  const MKB_W1 = 36 * (Math.PI / 3) / 25, MKB_W2 = 54 * (Math.PI / 3) / 10.25;
  const mkbGiro = t => misTrap(t, 41, 47, 66, 72, MKB_W1) + misTrap(t, 85, 88, 95, 98.5, MKB_W2);
  const mkbVel = t => misTrapV(t, 41, 47, 66, 72, MKB_W1) + misTrapV(t, 85, 88, 95, 98.5, MKB_W2);
  function mkbTetra(fi, giu, yo) {
    const sg = giu ? -1 : 1, v = [[0, sg + yo, 0]];
    for (let j = 0; j < 3; j++) { const a = Math.PI / 2 + j * TAU / 3 + (giu ? Math.PI : 0) + fi; v.push([MKB_R3 * Math.cos(a), -sg / 3 + yo, MKB_R3 * Math.sin(a)]); }
    return v;
  }
  // dal punto nello spazio al punto sullo schermo: giro attorno alla verticale, inclinazione, prospettiva
  function mkbPr(c, v) {
    const x = v[0] * c.ca + v[2] * c.sa, z = v[2] * c.ca - v[0] * c.sa, y = v[1] * c.ce - z * c.se, k = c.d / (c.d - (v[1] * c.se + z * c.ce));
    return [c.cx + x * c.R * k, c.cy - y * c.R * k];
  }
  const mkbMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  // arco orizzontale (all'altezza y, raggio r, dall'angolo a0 all'angolo a1) visto in prospettiva
  function mkbArco(p, c, y, r, a0, a1, n) {
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), q = mkbPr(c, [Math.cos(a) * r, y, Math.sin(a) * r]); i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]); }
  }
  const MKB_FIORE = (() => {   // i 19 centri del Fiore della Vita
    const o = [[0, 0]];
    for (let j = 0; j < 6; j++) o.push([Math.cos(j * TAU / 6), Math.sin(j * TAU / 6)]);
    for (let j = 0; j < 6; j++) { const b = j * TAU / 6 + TAU / 12; o.push([Math.sqrt(3) * Math.cos(b), Math.sqrt(3) * Math.sin(b)], [2 * Math.cos(j * TAU / 6), 2 * Math.sin(j * TAU / 6)]); }
    return o;
  })();

  scena({
    id: 'merkaba', nome: 'Merkaba', tema: 'Mistica',
    storia: [['Il punto e il respiro', 13], ['Il tetraedro del cielo', 14], ['Il tetraedro della terra', 14], ['La stella gira', 14], ['Il campo di luce', 15],
      ['La sfera e il cubo', 15], ['Il viaggio', 15]],
    foto: 66.5,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, U * 0.0027), T = (a, b) => tra(s, a, b);
      const CAL = 36, FRE = 195, mR = Math.hypot(L, A) / 2, inh = misRespiro(ts);
      let h = 250;
      [[11.5, 385], [25.5, 200], [39.5, 280], [53.5, 265], [68.5, 225], [83.5, 250]].forEach(([t, x]) => { h = lerp(h, x, T(t, t + 3)); });
      const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
      fondo.addColorStop(0, hsl(h, 75, 7 + s.bassi * 4)); fondo.addColorStop(1, '#020109');
      sfondo(g, L, A, s, fondo, 0.42);
      misStelle(g, L, A, s, 50, 0.45, 200, 23);
      // la camera gira piano attorno alla stella; la grandezza cambia a ogni atto
      const R = Math.min(U, L * 0.62) * lerp(lerp(lerp(lerp(lerp(0.36, 0.265, T(25.5, 29.5)), 0.285, T(40, 44)), 0.225, T(54, 58.5)), 0.33, T(69, 73.5)), 0.19, T(84, 87.5)) * (1 + s.bassi * 0.04);
      const y0 = lerp(lerp(lerp(0, 0.33, T(11.5, 15)), -0.5, T(26, 29.5)), 0, T(33.5, 39));
      const az = 0.45 + ts * 0.115 + 0.25 * Math.sin(ts * 0.23), el = 0.3 + 0.12 * Math.sin(ts * 0.21 + 1) - 0.1 * T(84, 88);
      const viaggio = T(84.5, 87.5), quiete = T(95.5, 99), vV = misTrapV(ts, 85, 88.5, 94.5, 98.5, 1), dV = misTrap(ts, 85, 88.5, 94.5, 98.5, 1);
      const c = { cx, cy: cy + y0 * R + U * 0.012 * Math.sin(ts * 1.4) * viaggio * (1 - quiete), R, d: 5.5, ca: Math.cos(az), sa: Math.sin(az), ce: Math.cos(el), se: Math.sin(el) };
      const P = v => mkbPr(c, v), O = P([0, 0, 0]);
      const fi = mkbGiro(ts), vel = mkbVel(ts), yo = lerp(-1.15, 0, T(33.5, 39));
      const cielo = mkbTetra(fi, false, 0), terra = mkbTetra(-fi, true, yo);
      g.globalCompositeOperation = 'lighter';
      // cerchi del respiro con le tacche (atto I, e di nuovo nella quiete finale)
      const cerchiRespiro = (x, y, r0, passo, e, hh) => {
        for (let j = 0; j < 5; j++) {
          const ej = e * T(1 + j * 1.3, 3.5 + j * 1.3) * (0.85 - j * 0.11);
          if (ej <= 0.01) continue;
          const rr = (r0 + passo * j) * (0.82 + 0.3 * misRespiro(ts - j * 0.4)), p = new Path2D(), n = 12 * (j + 2), rot = ts * 0.05 * (j % 2 ? 1 : -1);
          cerchio(p, x, y, rr); if (j % 2 === 0) cerchio(p, x, y, rr * 1.03);
          for (let i = 0; i < n; i++) { const a = rot + i * TAU / n, cc = Math.cos(a), sn = Math.sin(a), q = i % 4 ? 0.955 : 0.91; p.moveTo(x + cc * rr, y + sn * rr); p.lineTo(x + cc * rr * q, y + sn * rr * q); }
          misFilo(g, p, hsl(hh + j * 16, 95, 70), w * 0.75, ej * (0.6 + s.medi * 0.6), 2.2);
        }
      };

      // ---- atto I: il punto nel vuoto, la polvere che gli cade dentro, i cerchi del respiro ----
      const wI = 1 - T(12.5, 16.5);
      if (wI > 0.01) {
        for (let i = 0; i < 90; i++) {
          const P0 = 6 + hash(i) * 5, u = ((ts + hash(i * 3) * P0) % P0) / P0, a = hash(i * 5.1) * TAU + u * 3, dd = U * 0.72 * Math.pow(1 - u, 1.25);
          luce(g, cx + Math.cos(a) * dd * 1.35, cy + Math.sin(a) * dd * 0.8, U * (0.004 + 0.007 * hash(i * 2)), 225 + hash(i) * 90, Math.sin(Math.PI * u) * 0.8 * wI * T(0, 2));
        }
        cerchiRespiro(cx, cy, U * 0.085, U * 0.082, wI, 245);
        const u = ((ts / 5.4) % 1 - 0.45) / 0.55;   // l'onda che parte a ogni espirazione
        if (u > 0 && ts > 2) { const p = new Path2D(); cerchio(p, cx, cy, U * (0.05 + 0.62 * u)); misFilo(g, p, hsl(200, 100, 76), w, (1 - u) * 0.5 * wI, 2.2); }
        const rg = new Path2D();   // dodici raggi sottili attorno al punto
        for (let i = 0; i < 12; i++) {
          const a = i * TAU / 12 + ts * 0.07, r1 = U * 0.03, r2 = U * (0.05 + 0.035 * inh + 0.03 * s.v[i * 3]) * T(3, 6);
          rg.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); rg.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        }
        misFilo(g, rg, hsl(260, 80, 80), w * 0.5, 0.5 * wI * T(3, 6));
        const wOr = T(4.5, 8.5) * wI;   // tre orbite sottili attorno al punto, ognuna con la sua perla di luce: lo spazio prende profondità
        if (wOr > 0.01) {
          const or = new Path2D();
          for (let j = 0; j < 3; j++) {
            const inc = j * Math.PI / 3 + ts * 0.07, ci = Math.cos(inc), si = Math.sin(inc), ro = 1.05 + 0.1 * j + 0.06 * inh;
            for (let q = 0; q <= 64; q++) { const a = q * TAU / 64, e = P([Math.cos(a) * ro, Math.sin(a) * ro * ci, Math.sin(a) * ro * si]); q ? or.lineTo(e[0], e[1]) : or.moveTo(e[0], e[1]); }
            const a = ts * (0.5 + 0.13 * j) + j * 2, e = P([Math.cos(a) * ro, Math.sin(a) * ro * ci, Math.sin(a) * ro * si]);
            luce(g, e[0], e[1], U * 0.014 * (1 + s.alti), 215 + j * 35, wOr);
          }
          misLinea(g, or, hsl(232, 85, 72), w * 0.6, wOr * 0.4);
        }
      }
      // ---- atto VI: il Fiore della Vita dietro la sfera (la griglia sacra) ----
      const wFl = T(74, 76) * (1 - T(84, 87));
      if (wFl > 0.01) {
        const fl = new Path2D(), rf = R * 0.46, rot = ts * 0.03, cr = Math.cos(rot), sr = Math.sin(rot);
        MKB_FIORE.forEach(([x, y], i) => { const u = T(74.3 + i * 0.28, 75.6 + i * 0.28); if (u > 0) cerchio(fl, O[0] + (x * cr - y * sr) * rf, O[1] + (x * sr + y * cr) * rf, rf * misMolla(u)); });
        const gi = T(79, 82) * TAU; fl.moveTo(O[0], O[1] - rf * 3.02); fl.arc(O[0], O[1], rf * 3.02, -Math.PI / 2, -Math.PI / 2 + gi); fl.moveTo(O[0], O[1] - rf * 3.12); fl.arc(O[0], O[1], rf * 3.12, -Math.PI / 2, -Math.PI / 2 - gi, true);
        misLinea(g, fl, hsl(285, 95, 70), w * 0.75, wFl * (0.6 + s.medi * 0.4));
      }
      // ---- atto VII: le stelle che corrono incontro e gli anelli che passano ----
      if (viaggio > 0.01) {
        const s1 = new Path2D(), s2 = new Path2D();
        for (let i = 0; i < 150; i++) {
          const z = (dV * 0.32 + hash(i * 1.7)) % 1, a = hash(i * 7.9) * TAU, z0 = Math.max(0, z - (0.01 + 0.09 * vV)), ca = Math.cos(a), sa = Math.sin(a);
          const r1 = U * 0.06 + mR * 1.05 * Math.pow(z, 2.3), r0 = U * 0.06 + mR * 1.05 * Math.pow(z0, 2.3), p = i % 2 ? s1 : s2;
          p.moveTo(cx + ca * r0, cy + sa * r0); p.lineTo(cx + ca * r1, cy + sa * r1);
          const kL = i % 2 === 0 ? 1 : 1 - liscio((vV - 0.4) / 0.2);   // a velocità piena metà delle luci si spegne, ma in dissolvenza
          if (kL > 0.01) luce(g, cx + ca * r1, cy + sa * r1, U * (0.004 + 0.013 * z), i % 3 ? 205 : 42, kL * viaggio * Math.min(1, z * 5) * (0.55 + 0.45 * Math.sin(s.t * 3 + i)));
        }
        misLinea(g, s1, hsl(205, 100, 80), w * 0.8, viaggio * (0.3 + 0.7 * vV)); misLinea(g, s2, hsl(278, 100, 82), w * 0.8, viaggio * (0.3 + 0.7 * vV));
        for (let j = 0; j < 5; j++) {
          const z = (dV * 0.2 + j / 5) % 1, rr = U * 0.13 + mR * 1.1 * Math.pow(z, 2.2), p = new Path2D();
          cerchio(p, cx, cy, rr); if (z < 0.6) cerchio(p, cx, cy, rr * 1.04);
          if (j % 2) { poligono(p, cx, cy, rr, 3, -Math.PI / 2 + z * 1.6); poligono(p, cx, cy, rr, 3, Math.PI / 2 + z * 1.6); }
          else for (let i = 0; i < 36; i++) { const a = i * TAU / 36 + z, cc = Math.cos(a), sn = Math.sin(a); p.moveTo(cx + cc * rr * 0.93, cy + sn * rr * 0.93); p.lineTo(cx + cc * rr, cy + sn * rr); }
          // vicino l'anello perde l'alone: sfumato tra z 0,36 e 0,48 (prima spariva di colpo a 0,42)
          const fA = viaggio * Math.pow(Math.sin(Math.PI * Math.min(1, z * 1.12)), 0.8) * Math.min(1, vV * 1.6) * (0.55 + s.medi * 0.6), kA = 1 - liscio((z - 0.36) / 0.12);
          const colA = hsl([FRE, CAL, 285][j % 3], 100, 66), wA = w * (0.7 + 1.5 * z);
          if (kA > 0.01) misLinea(g, p, colA, wA * 3.2, Math.min(1, 0.26 * fA) * kA);
          misLinea(g, p, colA, wA, Math.min(1, fA) * lerp(1, 0.9, kA));
        }
        cerchiRespiro(O[0], O[1], R * 1.35, R * 0.24, quiete * 0.8, 215);
      }
      // ---- la luce che scende dal cielo (calda) e quella che sale dalla terra (fredda), con il loro pulviscolo ----
      const wSu = T(13, 16) * (1 - T(37.5, 40.5)), wGiu = T(26.5, 29.5) * (1 - T(38, 41));
      if (wSu > 0.01) {
        const a = P(cielo[0]), gr = g.createLinearGradient(0, 0, 0, a[1]);
        gr.addColorStop(0, hsl(CAL, 100, 60, 0)); gr.addColorStop(1, hsl(CAL, 100, 66, 0.2 * wSu * (1 + s.bassi)));
        g.fillStyle = gr; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] - U * 0.17, 0); g.lineTo(a[0] + U * 0.17, 0); g.closePath(); g.fill();
        const rg = new Path2D();   // raggi larghi dal cielo
        for (let i = 0; i < 22; i++) { const d = (i - 10.5) / 10.5, q = 0.4 + 0.45 * hash(i * 3) + 0.3 * s.v[(i * 2) % 48]; rg.moveTo(a[0] + d * U * 0.12, 0); rg.lineTo(a[0] + d * lerp(U * 0.12, L * 0.62, q), A * q); }
        misLinea(g, rg, hsl(CAL + 8, 100, 68), w * 0.55, wSu * 0.28);
        for (let i = 0; i < 40; i++) {
          const P0 = 3 + hash(i) * 3, u = ((ts + hash(i * 3) * P0) % P0) / P0, y = a[1] * u;
          luce(g, a[0] + (hash(i * 5.3) - 0.5) * U * 0.32 * (1 - u), y, U * (0.004 + 0.006 * hash(i * 2)), CAL + hash(i) * 20, Math.sin(Math.PI * u) * 0.8 * wSu);
        }
      }
      if (wGiu > 0.01) {
        const a = P(terra[0]), gr = g.createLinearGradient(0, A, 0, a[1]);
        gr.addColorStop(0, hsl(FRE, 100, 60, 0)); gr.addColorStop(1, hsl(FRE, 100, 66, 0.2 * wGiu * (1 + s.bassi)));
        g.fillStyle = gr; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] - U * 0.17, A); g.lineTo(a[0] + U * 0.17, A); g.closePath(); g.fill();
        const rg = new Path2D();   // raggi larghi dalla terra
        for (let i = 0; i < 22; i++) { const d = (i - 10.5) / 10.5, q = 0.4 + 0.45 * hash(i * 5) + 0.3 * s.v[(i * 2 + 1) % 48]; rg.moveTo(a[0] + d * U * 0.12, A); rg.lineTo(a[0] + d * lerp(U * 0.12, L * 0.62, q), A * (1 - q)); }
        misLinea(g, rg, hsl(FRE, 100, 68), w * 0.55, wGiu * 0.28);
        for (let i = 0; i < 40; i++) {
          const P0 = 3 + hash(i) * 3, u = ((ts + hash(i * 3) * P0) % P0) / P0, y = lerp(A, a[1], u);
          luce(g, a[0] + (hash(i * 5.3) - 0.5) * U * 0.32 * (1 - u), y, U * (0.004 + 0.006 * hash(i * 2)), FRE + hash(i) * 25, Math.sin(Math.PI * u) * 0.8 * wGiu);
        }
      }
      // ---- l'asse verticale (il filo di luce che passa per le due punte) e il cerchio di base ----
      const wAs = T(7.5, 11.5) * (1 - 0.5 * T(69, 72));
      if (wAs > 0.01) {
        const lu = lerp(1.25, 1.9, T(55, 60)) * T(7.5, 12), a = P([0, lu, 0]), b = P([0, -lu + Math.min(0, yo), 0]), p = new Path2D();
        p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
        misFilo(g, p, hsl(50, 60, 85), w * 0.5, wAs * (0.2 + 0.12 * T(55, 60) + s.colpo * 0.15));
        for (let i = 0; i < 6; i++) { const u = (ts * 0.17 + i / 6) % 1; luce(g, lerp(b[0], a[0], u), lerp(b[1], a[1], u), U * 0.008, 50, Math.sin(Math.PI * u) * 0.7 * wAs); }
      }
      const wBa = T(9.5, 12.5) * (1 - T(23.5, 26.5));
      if (wBa > 0.01) {
        const p = new Path2D();
        mkbArco(p, c, -1 / 3, MKB_R3, 0, TAU * T(9.5, 13), 60); mkbArco(p, c, -1 / 3, MKB_R3 * 1.05, 0, TAU * T(10, 13.5), 60);
        for (let j = 1; j < 4; j++) { const q = P(cielo[j]); p.moveTo(O[0], O[1]); p.lineTo(q[0], q[1]); luce(g, q[0], q[1], U * 0.014, CAL, wBa * T(11, 13)); }
        g.setLineDash([R * 0.025, R * 0.035]); misLinea(g, p, hsl(CAL + 10, 80, 72), w * 0.65, wBa * 0.75); g.setLineDash([]);
      }
      const wCs = T(17.5, 21) * (1 - T(39.5, 42.5));   // il cerchio che racchiuderà la stella, a tratti, con le tacche
      if (wCs > 0.01) {
        const p = new Path2D(), tk = new Path2D(), rc = R * 1.02, gi = T(17.5, 23) * TAU;
        p.moveTo(O[0], O[1] - rc); p.arc(O[0], O[1], rc, -Math.PI / 2, -Math.PI / 2 + gi);
        for (let i = 0; i < 72; i++) { const a = -Math.PI / 2 + i * TAU / 72; if (a + Math.PI / 2 > gi) break; const k = i % 6 ? 1.035 : 1.07; tk.moveTo(O[0] + Math.cos(a) * rc, O[1] + Math.sin(a) * rc); tk.lineTo(O[0] + Math.cos(a) * rc * k, O[1] + Math.sin(a) * rc * k); }
        g.setLineDash([R * 0.03, R * 0.03]); misLinea(g, p, hsl(h + 30, 80, 72), w * 0.65, wCs * 0.65); g.setLineDash([]);
        misLinea(g, tk, hsl(h + 30, 80, 72), w * 0.55, wCs * 0.55);
      }
      // ---- atto IV: raggi sottili dal cuore della stella ----
      const wRa = T(41.5, 45) * (1 - T(54, 57.5));
      if (wRa > 0.01) {
        const p = new Path2D();
        for (let i = 0; i < 72; i++) { const a = i * TAU / 72 - ts * 0.08, r1 = R * 1.28, r2 = R * (i % 2 ? 1.36 + 0.3 * s.v[(i * 2) % 48] : 1.5 + 0.35 * hash(i * 3) + 0.7 * s.v[(i * 2) % 48]); p.moveTo(O[0] + Math.cos(a) * r1, O[1] + Math.sin(a) * r1); p.lineTo(O[0] + Math.cos(a) * r2, O[1] + Math.sin(a) * r2); }
        misLinea(g, p, hsl(285, 100, 74), w * 0.5, wRa * (0.4 + s.alti));
        const an = new Path2D(); cerchio(an, O[0], O[1], R * 1.22); cerchio(an, O[0], O[1], R * 1.25);
        misFilo(g, an, hsl(285, 100, 70), w * 0.6, wRa * 0.45, 2.2);
      }
      const wGi = T(47.5, 51) * (1 - T(54.5, 58));   // due anelli con le tacche, come un giroscopio, che girano in versi opposti
      if (wGi > 0.01) for (const [vs, hh] of [[1, CAL], [-1, FRE]]) {
        const p = new Path2D(), ya = -vs * 0.62, ra = 1.28 * misMolla(T(47.5, 51.5));
        mkbArco(p, c, ya, ra, 0, TAU, 60); mkbArco(p, c, ya, ra * 1.04, 0, TAU, 60);
        for (let i = 0; i < 36; i++) { const a = vs * fi * 0.35 + i * TAU / 36, k = i % 3 ? 0.95 : 0.88, e = P([Math.cos(a) * ra, ya, Math.sin(a) * ra]), f = P([Math.cos(a) * ra * k, ya, Math.sin(a) * ra * k]); p.moveTo(e[0], e[1]); p.lineTo(f[0], f[1]); }
        misFilo(g, p, hsl(hh, 100, 68), w * 0.6, wGi * (0.5 + s.alti * 0.6), 2.2);
      }
      // ---- atto V: il campo di luce (un toro di linee che scorrono) e il disco che si allarga ----
      const wTo = T(55, 59.5) * (1 - T(69, 72.5));
      if (wTo > 0.01) {
        const pt = [new Path2D(), new Path2D()], N = 14, gT = misMolla(T(55, 61.5));
        for (let sh = 0; sh < 2; sh++) {
          const R0 = (sh ? 2.2 : 1.5) * gT, nq = sh ? 36 : 26;
          for (let i = 0; i < N; i++) {
            const a = ts * 0.2 * (sh ? -1 : 1) + (i + sh * 0.5) * TAU / N, ca = Math.cos(a), sa = Math.sin(a);
            for (let q = 0; q <= nq; q++) {
              const th = 0.05 + (Math.PI - 0.1) * q / nq, sn = Math.sin(th), ro = R0 * sn * sn * sn, e = P([ro * ca, R0 * sn * sn * Math.cos(th) * 1.6, ro * sa]);
              q ? pt[sh].lineTo(e[0], e[1]) : pt[sh].moveTo(e[0], e[1]);
            }
          }
        }
        misLinea(g, pt[0], hsl(280, 100, 70), w * 0.8, wTo * (0.55 + s.medi * 0.5)); misLinea(g, pt[1], hsl(205, 100, 70), w * 0.7, wTo * (0.42 + s.alti * 0.5));
        for (let i = 0; i < 64; i++) {   // perle di luce che scorrono lungo le linee del campo
          const sh = i % 2, R0 = (sh ? 2.2 : 1.5) * gT, a = ts * 0.2 * (sh ? -1 : 1) + ((i >> 1) % N + sh * 0.5) * TAU / N;
          const th = 0.05 + (Math.PI - 0.1) * ((ts * 0.22 + hash(i * 3.3) + (i >> 5) * 0.5) % 1), sn = Math.sin(th), ro = R0 * sn * sn * sn;
          const e = P([ro * Math.cos(a), R0 * sn * sn * Math.cos(th) * 1.6, ro * Math.sin(a)]);
          luce(g, e[0], e[1], U * (0.007 + 0.006 * s.alti), sh ? 205 : 285, wTo * (0.35 + 0.65 * sn));
        }
      }
      const rd = lerp(lerp(2.75 * T(61.5, 67.5), 1, T(70, 74)), 1.55, viaggio), wDi = T(61.5, 63) * (1 - 0.45 * T(70, 74));
      if (wDi > 0.01 && rd > 0.02) {
        const p = new Path2D(), bordo = new Path2D(), rot = ts * 0.3;
        for (const q of [0.82, 0.6, 0.36]) mkbArco(p, c, 0, rd * q, 0, TAU, 56);
        for (let i = 0; i < 48; i++) { const a = rot + i * TAU / 48, r1 = rd * (i % 4 ? 0.95 : 0.88), e = P([Math.cos(a) * r1, 0, Math.sin(a) * r1]), f = P([Math.cos(a) * rd, 0, Math.sin(a) * rd]); p.moveTo(e[0], e[1]); p.lineTo(f[0], f[1]); }
        mkbArco(bordo, c, 0, rd, 0, TAU, 72); mkbArco(bordo, c, 0, rd * 1.03, 0, TAU, 72);
        const u = (ts * 0.35) % 1, on = new Path2D(); mkbArco(on, c, 0, rd * u, 0, TAU, 48);   // l'onda che corre sul disco
        misLinea(g, p, hsl(48, 100, 70), w * 0.6, wDi * 0.62); misFilo(g, on, hsl(48, 100, 80), w * 0.8, wDi * (1 - u) * 0.8, 2.2);
        misFilo(g, bordo, hsl(44, 100, 66), w * 0.85, wDi * (0.6 + s.bassi * 0.6));
      }
      // ---- atto VI: la sfera (meridiani e paralleli) e gli archi che uniscono i vertici ----
      const wSf = T(70.5, 74.5) * (1 - 0.55 * viaggio);
      if (wSf > 0.01) {
        const sf = new Path2D(), eq = new Path2D(), cr = new Path2D(), griglia = 1 - viaggio;   // in viaggio della sfera resta il guscio (l'equatore)
        if (griglia > 0.02) for (let i = 0; i < 12; i++) {
          const a = ts * 0.1 + i * TAU / 12, ca = Math.cos(a), sa = Math.sin(a), fin = Math.round(24 * T(70.5 + i * 0.12, 73.5 + i * 0.12));
          for (let q = 0; q <= fin; q++) { const th = Math.PI * q / 24, e = P([Math.sin(th) * ca, Math.cos(th), Math.sin(th) * sa]); q ? sf.lineTo(e[0], e[1]) : sf.moveTo(e[0], e[1]); }
        }
        if (griglia > 0.02) for (const la of [-1, -0.5, 0.5, 1]) mkbArco(sf, c, Math.sin(la * 1.05), Math.cos(la * 1.05), 0, TAU * T(72, 75), 48);
        mkbArco(eq, c, 0, 1, 0, TAU * T(72, 75), 48);
        // la griglia si spegne con il viaggio (prima restava a metà e poi spariva di colpo); l'equatore resta
        const fSf = wSf * (0.55 + s.alti * 0.4);
        if (griglia > 0.02) misLinea(g, sf, hsl(222, 95, 70), w * 0.6, fSf * griglia);
        misLinea(g, eq, hsl(222, 95, 70), w * 0.6, fSf * Math.max(griglia, 0.5));
        cerchio(cr, O[0], O[1], R * c.d / Math.sqrt(c.d * c.d - 1));
        misFilo(g, cr, hsl(210, 100, 72), w * 0.9, wSf * (0.6 + s.bassi * 0.4));
        const wAr = T(79, 82) * (1 - viaggio);
        if (wAr > 0.01) for (const [V3, hh] of [[cielo, CAL], [terra, FRE]]) {
          const ar = new Path2D();
          for (const [i, j] of MKB_SPIGOLI) for (let q = 0; q <= 10; q++) { const m = mkbMix(V3[i], V3[j], q / 10), n = Math.hypot(m[0], m[1], m[2]), e = P([m[0] / n, m[1] / n, m[2] / n]); q ? ar.lineTo(e[0], e[1]) : ar.moveTo(e[0], e[1]); }
          misLinea(g, ar, hsl(hh, 100, 72), w * 0.7, wAr * 0.72);
        }
      }
      // ---- la stella: facce velate, spigoli tracciati uno dopo l'altro, scie sui vertici ----
      const traccia = (V3, e, col, hh, forza) => {
        const p = new Path2D();
        MKB_SPIGOLI.forEach(([a, b], i) => {
          if (e[i] <= 0) return;
          const q1 = P(V3[a]), q2 = P(mkbMix(V3[a], V3[b], e[i]));
          p.moveTo(q1[0], q1[1]); p.lineTo(q2[0], q2[1]);
          if (e[i] < 1) luce(g, q2[0], q2[1], U * 0.03 * (1 + s.alti), hh + 15, 1);   // la punta che disegna
        });
        misNeon(g, p, col, w * 1.2, forza);
      };
      const velo = (V3, hh, a) => {
        if (a <= 0.004) return;
        const q = V3.map(P); g.fillStyle = hsl(hh, 100, 56, a);
        for (const [i, j, m] of MKB_FACCE) { g.beginPath(); g.moveTo(q[i][0], q[i][1]); g.lineTo(q[j][0], q[j][1]); g.lineTo(q[m][0], q[m][1]); g.closePath(); g.fill(); }
      };
      const eC = MKB_SPIGOLI.map((_, i) => T(13.6 + i * 1.55, 15.1 + i * 1.55)), eT = MKB_SPIGOLI.map((_, i) => T(27.5 + i * 0.85, 28.5 + i * 0.85));
      const fS = 0.65 + s.medi * 0.7 + s.colpo * 0.2;
      const fV = 0.055 * (1 + s.colpo * 0.6) * (1 - 0.45 * T(54, 58));
      velo(cielo, CAL, fV * T(22.5, 25)); velo(terra, FRE, fV * T(32.5, 35));
      traccia(cielo, eC, hsl(CAL, 100, 60), CAL, fS); traccia(terra, eT, hsl(FRE, 100, 60), FRE, fS);
      // l'ottaedro nascosto: dove i due tetraedri si incastrano (i punti di mezzo degli spigoli)
      const wOt = T(38.8, 40.2) * (1 - T(42, 45));
      if (wOt > 0.01) {
        const m = MKB_SPIGOLI.map(([a, b]) => mkbMix(cielo[a], cielo[b], 0.5)), p = new Path2D();
        for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (Math.hypot(m[i][0] - m[j][0], m[i][1] - m[j][1], m[i][2] - m[j][2]) < 0.95) { const a = P(m[i]), b = P(m[j]); p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); }
        misFilo(g, p, 'rgb(255,245,225)', w * 0.7, wOt * (0.6 + s.colpo * 0.5));
      }
      // il cubo: ogni vertice del cielo si lega ai tre vertici vicini della terra
      const wCb = T(73, 74) * (1 - T(84, 87));
      if (wCb > 0.01) {
        const p = new Path2D(); let n = 0;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          if (Math.hypot(cielo[i][0] - terra[j][0], cielo[i][1] - terra[j][1], cielo[i][2] - terra[j][2]) > 1.3) continue;
          const u = T(73.3 + n * 0.42, 74.7 + n * 0.42); n++;
          if (u <= 0) continue;
          const a = P(cielo[i]), b = P(mkbMix(cielo[i], terra[j], u));
          p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]);
          if (u < 1) luce(g, b[0], b[1], U * 0.024, 300, 1);
        }
        misNeon(g, p, hsl(322, 100, 76), w, wCb * (0.7 + s.medi * 0.6));
      }
      // scie dei vertici che girano (versi opposti) e faville lanciate via
      const scia = Math.min(TAU / 3, vel * 0.7 * (1 + 3.5 * T(48.5, 53)));
      if (scia > 0.02) for (const [giu, hh] of [[0, CAL], [1, FRE]]) {
        const pz = [new Path2D(), new Path2D(), new Path2D(), new Path2D()], vs = giu ? -1 : 1;
        for (let j = 0; j < 3; j++) {
          const a = Math.PI / 2 + j * TAU / 3 + (giu ? Math.PI : 0) + vs * fi;
          for (let m = 0; m < 4; m++) mkbArco(pz[m], c, giu ? 1 / 3 : -1 / 3, MKB_R3, a - vs * scia * m / 4, a - vs * scia * (m + 1) / 4, 6);
        }
        pz.forEach((p, m) => (m < 2 ? misFilo : misLinea)(g, p, hsl(hh + 8, 100, 68), w * (1.3 - m * 0.2), (1 - m / 4.4) * (0.75 + s.alti) * (1 - 0.45 * T(54, 58))));
      }
      if (vel > 0.05) for (const [giu, hh] of [[false, CAL], [true, FRE]]) for (let m = 1; m <= 3; m++) {   // le immagini che la stella lascia dietro di sé girando
        const V3 = mkbTetra((giu ? -1 : 1) * (fi - vel * 0.085 * m), giu, 0).map(P), p = new Path2D();
        for (const [a, b] of MKB_SPIGOLI) { p.moveTo(V3[a][0], V3[a][1]); p.lineTo(V3[b][0], V3[b][1]); }
        misLinea(g, p, hsl(hh, 100, 62), w * 0.8, Math.min(1, vel) * 0.42 / m * (1 - 0.5 * viaggio));
      }
      const wFa = T(43, 46) * (1 - T(66, 70)) + viaggio * (1 - quiete);
      if (wFa > 0.01) for (let i = 0; i < 36; i++) {
        const giu = i % 2, vs = giu ? -1 : 1, eta = ((ts * 0.8 + hash(i * 3.3)) % 1) * 1.3, f0 = mkbGiro(ts - eta);
        const a = Math.PI / 2 + (i % 3) * TAU / 3 + (giu ? Math.PI : 0) + vs * f0, d = eta * (0.5 + 0.5 * hash(i)) * 1.1;
        const q = P([MKB_R3 * Math.cos(a) - vs * Math.sin(a) * d, (giu ? 1 : -1) / 3 + (hash(i * 7) - 0.5) * eta * 0.5, MKB_R3 * Math.sin(a) + vs * Math.cos(a) * d]);
        luce(g, q[0], q[1], U * (0.006 + 0.008 * hash(i * 2)), giu ? FRE : CAL, wFa * (1 - eta / 1.3) * Math.min(1, vel));
      }
      // luci sui vertici e nel cuore
      const lC = T(22, 23.5), lT = T(32, 33.5);
      cielo.forEach((v, i) => { if (eC[i ? i - 1 : 0] > 0) { const q = P(v); luce(g, q[0], q[1], U * 0.02 * (1 + s.colpo * 0.8 + lC * 0.4), CAL + 10, 0.45 + 0.5 * lC); } });
      terra.forEach((v, i) => { if (eT[i ? i - 1 : 0] > 0) { const q = P(v); luce(g, q[0], q[1], U * 0.02 * (1 + s.colpo * 0.8 + lT * 0.4), FRE, 0.45 + 0.5 * lT); } });
      const wTc = T(78, 80) * (1 - T(84, 87));   // atto VI: i vertici toccano la sfera
      if (wTc > 0.01) cielo.concat(terra).forEach((v, i) => {
        const q = P(v), u = (ts * 0.5 + i * 0.125) % 1, p = new Path2D();
        cerchio(p, q[0], q[1], U * (0.012 + 0.04 * u)); misFilo(g, p, hsl(i < 4 ? CAL : FRE, 100, 76), w * 0.6, wTc * (1 - u));
      });
      // il cuore: il punto di luce che resta sempre, e i lampi quando qualcosa si compie
      const unione = Math.exp(-Math.pow((ts - 39.1) / 0.45, 2)) + 0.6 * Math.exp(-Math.pow((ts - 23.3) / 0.4, 2)) + 0.5 * Math.exp(-Math.pow((ts - 79.4) / 0.4, 2));
      luce(g, O[0], O[1], U * (0.02 + 0.028 * inh * wI + 0.018 * T(39, 41)) * (1 + s.bassi * 0.6 + s.colpo * 0.4), 45, 1);
      luce(g, O[0], O[1], R * (0.8 + 0.3 * viaggio) * (1 + s.bassi * 0.3), h + 20, 0.09 * T(39, 42) + 0.05 * viaggio);
      if (unione > 0.01) luce(g, O[0], O[1], U * 0.6 * unione, 45, unione * 0.9);
      for (const t0 of [23.3, 39.1, 39.5, 79.4]) {   // onde d'urto
        const u = (ts - t0) / 2.2;
        if (u > 0 && u < 1) { const p = new Path2D(); cerchio(p, O[0], O[1], R * 0.3 + U * 0.65 * u); misFilo(g, p, hsl(t0 < 30 ? CAL : 285, 100, 70), w, 1 - u); }
      }
      g.globalCompositeOperation = 'source-over';
    },
  });
})();
