// Radio Neon · visual «Psichedelia» (16/12/2026): Cimatica (il suono visibile) e Il viaggio dello sciamano
// Due storie in 7 atti (vedi motore.js). Quasi tutto si disegna in funzione di s.ts, così la scena funziona
// anche se comincia a metà (anteprime, salti e provini). Tutto sta in un blocco: i nomi non escono da qui.
'use strict';

{
  // ---------------- attrezzi comuni alle due scene ----------------
  // filo di luce leggero (due passate): per le tante linee fini, costa meno di neon
  function trFilo(g, p, col, w, forza) {
    if (forza <= 0.01) return;
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
    g.globalAlpha = Math.min(1, 0.26 * forza); g.lineWidth = w * 3; g.stroke(p);
    g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
    g.globalAlpha = 1; g.globalCompositeOperation = op;
  }
  // stelle o pulviscolo che brillano piano (sempre gli stessi per lo stesso «seme»)
  function trStelle(g, L, A, s, n, forza, h, seme) {
    if (forza <= 0.01) return;
    const U = Math.min(L, A), op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const k = i + seme * 1000, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(k * 1.7) * 2.5) + k);
      luce(g, hash(k * 3.1) * L, hash(k * 7.3) * A, U * (0.003 + 0.007 * hash(k * 1.3)) * (0.8 + s.alti * tw),
        h + hash(k * 5.9) * 70, forza * (0.2 + 0.6 * tw));
    }
    g.globalCompositeOperation = op;
  }
  // traccia solo la parte u (0-1) di una spezzata (chiusa o no) e dice dov'è la punta
  function trTraccia(p, pts, u, chiusa) {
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
  // rimbalzo morbido, per ciò che sboccia (0 → 1, passando un po' oltre)
  function trMolla(u) { const k = clamp(u, 0, 1) - 1; return Math.max(0.001, 1 + 2.7 * k * k * k + 1.7 * k * k); }
  // petalo a punta dal cerchio r1 al cerchio r2, centrato sull'angolo a, largo 2d
  function trPetalo(p, r1, r2, a, d) {
    const pol = (r, t) => [Math.cos(t) * r, Math.sin(t) * r];
    const [x1, y1] = pol(r1, a - d), [xt, yt] = pol(r2, a), [x2, y2] = pol(r1, a + d);
    const [c1x, c1y] = pol(r1 + (r2 - r1) * 0.85, a - d * 0.8), [c2x, c2y] = pol(r1 + (r2 - r1) * 0.85, a + d * 0.8);
    p.moveTo(x1, y1); p.quadraticCurveTo(c1x, c1y, xt, yt); p.quadraticCurveTo(c2x, c2y, x2, y2);
  }

  // ================= CIMATICA: il suono che disegna la materia =================
  // Le figure di Chladni su lastra quadrata: cos(nπx)cos(mπy) ± cos(mπx)cos(nπy) = 0 (le linee ferme, dove va la sabbia)
  const CIM_N = 3000;
  const CIM_FIG = [[2, 0, 1], [3, 1, 1], [2, 5, -1], [4, 6, 1], [5, 8, -1], [1, 4, -1]];   // [n, m, segno]
  // le note: [secondo in cui parte, figura, durata della migrazione, ritardo massimo di un granello]
  const CIM_NOTE = [[16, 0, 3.5, 3], [28.3, 1, 1.5, 1], [32.2, 2, 1.5, 1], [36.1, 3, 1.5, 1], [40, 4, 1.5, 1], [88.5, 5, 3, 3]];
  const CIM_P0 = new Float32Array(CIM_N * 2);   // dove cade ogni granello quando la sabbia viene sparsa
  for (let i = 0; i < CIM_N; i++) { CIM_P0[2 * i] = 0.02 + 0.96 * hash(i * 1.31 + 0.7); CIM_P0[2 * i + 1] = 0.02 + 0.96 * hash(i * 2.77 + 3.1); }
  const cimPose = [], cimMappe = [], cimLavori = [];
  // i due numeri a caso di ogni granello (sempre uguali): calcolati una volta sola invece che a ogni fotogramma
  const CIM_R1 = new Float64Array(CIM_N), CIM_R2 = new Float64Array(CIM_N);
  for (let i = 0; i < CIM_N; i++) { CIM_R1[i] = hash(i * 3.7 + 0.5); CIM_R2[i] = hash(i * 9.1 + 4.2); }
  // dove si ferma ogni granello per una figura: scende lungo la vibrazione fino alla linea ferma più vicina (calcolato una volta)
  function cimCalcola(q, P, da, fino) {
    const [n, m, sg] = CIM_FIG[q], a = n * Math.PI, b = m * Math.PI, eps = (a * a + b * b) * 0.03;
    for (let i = da; i < fino; i++) {
      let x = CIM_P0[2 * i], y = CIM_P0[2 * i + 1];
      for (let k = 0; k < 18; k++) {
        const f = Math.cos(a * x) * Math.cos(b * y) + sg * Math.cos(b * x) * Math.cos(a * y);
        const fx = -a * Math.sin(a * x) * Math.cos(b * y) - sg * b * Math.sin(b * x) * Math.cos(a * y);
        const fy = -b * Math.cos(a * x) * Math.sin(b * y) - sg * a * Math.cos(b * x) * Math.sin(a * y);
        const d = fx * fx + fy * fy + eps;
        let dx = -f * fx / d, dy = -f * fy / d;
        const l = Math.hypot(dx, dy);
        if (l > 0.04) { dx *= 0.04 / l; dy *= 0.04 / l; }
        x = clamp(x + dx, 0.012, 0.988); y = clamp(y + dy, 0.012, 0.988);
      }
      P[2 * i] = x + (hash(i * 6.3 + q) - 0.5) * 0.007; P[2 * i + 1] = y + (hash(i * 8.9 + q * 3) - 0.5) * 0.007;
    }
  }
  // un pezzetto per fotogramma (500 granelli), nei secondi prima della nota: così la figura è pronta senza un fotogramma lento
  function cimPrepara(q, quanti) {
    if (cimPose[q]) return;
    const l = cimLavori[q] || (cimLavori[q] = { P: new Float32Array(CIM_N * 2), i: 0 }), fino = Math.min(CIM_N, l.i + quanti);
    cimCalcola(q, l.P, l.i, fino); l.i = fino;
    if (fino >= CIM_N) cimPose[q] = l.P;
  }
  function cimAssesta(q) { cimPrepara(q, CIM_N); return cimPose[q]; }
  // la lastra che vibra: una piccola immagine per figura (azzurro dove sale, magenta dove scende, buio sulle linee ferme)
  function cimMappa(q) {
    if (cimMappe[q]) return cimMappe[q];
    const [n, m, sg] = CIM_FIG[q], D = 96, c = document.createElement('canvas');
    c.width = c.height = D;
    const x = c.getContext('2d'), im = x.createImageData(D, D);
    for (let j = 0; j < D; j++) for (let i = 0; i < D; i++) {
      const u = (i + 0.5) / D * Math.PI, v = (j + 0.5) / D * Math.PI, o = (j * D + i) * 4;
      const f = Math.cos(n * u) * Math.cos(m * v) + sg * Math.cos(m * u) * Math.cos(n * v);
      im.data[o] = f > 0 ? 60 : 255; im.data[o + 1] = f > 0 ? 150 : 60; im.data[o + 2] = f > 0 ? 255 : 200;
      im.data[o + 3] = 255 * Math.pow(Math.min(1, Math.abs(f) / 1.7), 1.5);
    }
    x.putImageData(im, 0, 0);
    return (cimMappe[q] = c);
  }
  // armonografo: la penna di due pendoli che si smorzano; disegna da 0 a tau, le parti più vecchie più tenui
  function cimArmonografo(g, R, tau, o, col, w, forza) {
    if (forza <= 0.01 || tau <= 0) return null;
    const N = 1800, n = Math.max(2, Math.ceil(Math.min(1, tau / o.T) * N)), parti = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
    let prima = -1, px = 0, py = 0;
    for (let i = 0; i <= n; i++) {
      const t = tau * i / n, e = Math.exp(-o.d * t);
      const x = R * e * (o.a1 * Math.sin(o.f1 * t + o.p1) + o.a2 * Math.sin(o.f2 * t + o.p2));
      const y = R * e * (o.a1 * Math.sin(o.f3 * t + o.p3) + o.a2 * Math.sin(o.f4 * t + o.p4));
      const c = clamp(Math.floor((tau - t) / o.T * 4), 0, 3);
      if (c !== prima) { parti[c].moveTo(i ? px : x, i ? py : y); prima = c; }
      parti[c].lineTo(x, y); px = x; py = y;
    }
    [1, 0.7, 0.45, 0.28].forEach((a, c) => trFilo(g, parti[c], col, w, forza * a));
    return [px, py];
  }

  scena({
    id: 'cimatica', nome: 'Cimatica: il suono visibile', tema: 'Psichedelia',
    storia: [['Il piatto silenzioso', 14], ['La prima nota', 14], ['Le figure di Chladni', 16], ["L'acqua vibra", 14], ['Il mantra', 15], ["L'armonia", 14], ['Il silenzio', 13]],
    foto: 69,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, U * 0.0026), T = (a, b) => tra(s, a, b);
      // il colore del viaggio: acciaio blu, acqua, magenta del canto, indaco e oro, di nuovo blu
      let h = 218;
      [[44.5, 192], [58.5, 318], [73.5, 232], [87.5, 224]].forEach(([t, x]) => { h = lerp(h, x, T(t - 1.5, t + 1.5)); });
      const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(L, A) * 0.7);
      fondo.addColorStop(0, hsl(h, 60, 7 + s.bassi * 3)); fondo.addColorStop(1, '#02020c');
      sfondo(g, L, A, s, fondo, 0.5);
      trStelle(g, L, A, s, 70, 0.5, h + 20, 11);   // pulviscolo nell'aria
      const prima = ts < 60;   // prima parte (lastra che suona) o ritorno finale
      const suono = T(12.5, 15.5) * (1 - T(87, 91));   // quanto «suona» la storia
      const nota = prima ? T(13, 15.5) * (1 - T(43, 44.8)) : 0.5 * T(88.5, 89.5) * (1 - T(89.5, 95.5));   // la lastra suona (nel VII: l'eco che si spegne)
      const S = U * 0.74;   // lato della lastra
      let k = -1;
      for (let j = 0; j < CIM_NOTE.length; j++) if (ts >= CIM_NOTE[j][0]) k = j;
      for (const [t0, fi] of CIM_NOTE) if (ts > t0 - 6 && ts < t0 && !cimPose[fi]) { cimPrepara(fi, 500); break; }

      // ---- il suono nell'aria: due tracce d'onda in alto e in basso (piatte nel silenzio), cerchi che si allargano ----
      {
        const p = new Path2D(), fr = lerp(lerp(lerp(3, 7, T(28, 42)), 11, T(44, 56)), 5, T(58, 62));
        for (const [y0, v] of [[A * 0.055, 1], [A * 0.945, -1]]) for (let i = 0; i <= 240; i++) {
          const q = i / 240, x = q * L, env = Math.sin(Math.PI * q);
          const y = y0 + A * 0.026 * env * (0.07 * Math.sin(q * 40 + ts) +
            suono * (0.45 + s.bassi) * (Math.sin(q * fr * TAU + ts * 4 * v) + 0.4 * Math.sin(q * fr * 2 * TAU - ts * 6.1)));
          i ? p.lineTo(x, y) : p.moveTo(x, y);
        }
        trFilo(g, p, hsl(h + 150, 90, 62), w * 0.7, 0.55 * (1 - 0.6 * T(95, 100)));
        const R1 = Math.hypot(L, A) / 2;
        if (suono > 0.01) for (let q = 0; q < 6; q++) {
          const u = (ts * 0.16 + q / 6) % 1, c = new Path2D();
          cerchio(c, cx, cy, S * 0.56 + u * (R1 - S * 0.5));
          trFilo(g, c, hsl(h + 30, 90, 62), w * 0.6, suono * (1 - u) * 0.4 * (0.6 + s.bassi));
        }
      }

      g.save(); g.translate(cx, cy);
      // ---- la lastra (atti I-III e VII): si scioglie in una goccia rotonda alla fine del III ----
      const lastra = prima ? 1 - T(45.6, 47.2) : T(87, 90) * (1 - 0.75 * T(95.5, 100));
      const fuso = prima ? T(43.5, 46) : 0, Rg = U * 0.37;
      if (lastra > 0.01) {
        const hs = lerp(S / 2, Rg, fuso), bordo = new Path2D(), tacche = new Path2D();
        if (fuso <= 0) bordo.rect(-hs, -hs, 2 * hs, 2 * hs);
        else {   // dal quadrato al cerchio (superellisse)
          const e = 2 / (2 + 12 * Math.pow(1 - fuso, 2));
          for (let i = 0; i <= 96; i++) {
            const a = i / 96 * TAU, c = Math.cos(a), sn = Math.sin(a);
            const x = Math.sign(c) * Math.pow(Math.abs(c), e) * hs, y = Math.sign(sn) * Math.pow(Math.abs(sn), e) * hs;
            i ? bordo.lineTo(x, y) : bordo.moveTo(x, y);
          }
        }
        g.globalCompositeOperation = 'lighter'; luce(g, 0, 0, hs * 2.3, h, 0.3 * lastra * (0.7 + nota * 0.5 + s.bassi * 0.3)); g.globalCompositeOperation = 'source-over';
        const met = g.createLinearGradient(-hs, -hs, hs, hs);
        met.addColorStop(0, hsl(h, 32, 6)); met.addColorStop(0.5, hsl(h + 15, 36, 10)); met.addColorStop(1, hsl(h, 30, 5));
        g.globalAlpha = lastra * 0.96; g.fillStyle = met; g.fill(bordo); g.globalAlpha = 1;
        // dove la lastra vibra si accende; le linee ferme restano buie
        if (k >= 0 && nota > 0.01) {
          const [t0, fi] = CIM_NOTE[k], a = T(t0 + 0.3, t0 + 1.9), forza = nota * (0.27 + s.bassi * 0.45 + s.colpo * 0.15) * (1 - fuso * 2);
          g.globalCompositeOperation = 'lighter';
          if (forza > 0.01) {
            g.globalAlpha = Math.min(1, forza * a); g.drawImage(cimMappa(fi), -S / 2, -S / 2, S, S);
            if (k > 0 && k < 5 && a < 1) { g.globalAlpha = Math.min(1, forza * (1 - a)); g.drawImage(cimMappa(CIM_NOTE[k - 1][1]), -S / 2, -S / 2, S, S); }
          }
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        }
        // bordo (doppio quando vibra), tacche di misura, il perno al centro
        neon(g, bordo, hsl(h + 10, 85, 66), w, lastra * (0.5 + nota * 0.35 + s.colpo * 0.2));
        if (nota > 0.01) for (const z of [1 + 0.007 * nota * (1 + s.bassi), 1 - 0.006 * nota]) { g.save(); g.scale(z, z); trFilo(g, bordo, hsl(h + 40, 90, 70), w * 0.5 / z, lastra * nota * 0.45); g.restore(); }
        if (fuso < 0.5) {
          for (let i = 0; i <= 16; i++) {
            const v = (i / 16 - 0.5) * S, d = S / 2 + w * 3, l = U * (i % 4 ? 0.008 : 0.018);
            tacche.moveTo(v, -d); tacche.lineTo(v, -d - l); tacche.moveTo(v, d); tacche.lineTo(v, d + l);
            tacche.moveTo(-d, v); tacche.lineTo(-d - l, v); tacche.moveTo(d, v); tacche.lineTo(d + l, v);
          }
          cerchio(tacche, 0, 0, S * 0.014); tacche.moveTo(-S * 0.035, 0); tacche.lineTo(S * 0.035, 0); tacche.moveTo(0, -S * 0.035); tacche.lineTo(0, S * 0.035);
          trFilo(g, tacche, hsl(h + 20, 60, 62), w * 0.6, lastra * 0.55 * (1 - fuso * 2));
          const inc = new Path2D();   // le incisioni del costruttore: cerchi, diagonali, mezzerie
          for (const r of [0.16, 0.32, 0.485]) cerchio(inc, 0, 0, S * r);
          for (const [a, b] of [[-1, -1], [1, -1], [0, -1], [-1, 0]]) { inc.moveTo(a * S / 2, b * S / 2); inc.lineTo(-a * S / 2, -b * S / 2); }
          trFilo(g, inc, hsl(h + 10, 50, 60), w * 0.4, lastra * (0.2 - nota * 0.1) * (1 - fuso * 2));
        }
      }

      // atto I: il velo di sabbia che cade (una riga di luce che attraversa la lastra) e un riflesso che scorre sul metallo
      if (ts < 13.5 && lastra > 0.01) {
        const xs = (ts - 1.6) / 9, sh = ((ts * 0.09) % 1) * 2.4 - 1.2, cl = new Path2D();
        cl.rect(-S / 2, -S / 2, S, S);
        g.save(); g.clip(cl); g.globalCompositeOperation = 'lighter';
        const ri = g.createLinearGradient((sh - 0.25) * S, 0, (sh + 0.25) * S, S * 0.3);
        ri.addColorStop(0, 'rgba(120,150,255,0)'); ri.addColorStop(0.5, 'rgba(120,150,255,.09)'); ri.addColorStop(1, 'rgba(120,150,255,0)');
        g.fillStyle = ri; g.fillRect(-S / 2, -S / 2, S, S);
        if (xs > -0.05 && xs < 1.05) for (let q = 0; q < 44; q++) {
          const u = (ts * 1.7 + hash(q * 4.1)) % 1, y = (hash(q * 2.3 + Math.floor(ts * 1.7 + hash(q * 4.1))) - 0.5) * S;
          luce(g, (xs - 0.5 + (hash(q * 9.7) - 0.5) * 0.07) * S, y - (1 - u) * S * 0.06, U * 0.015 * (1.5 - u), 44, 0.9 * Math.sin(Math.PI * u));
        }
        g.restore(); g.globalCompositeOperation = 'source-over';
      }

      // ---- i granelli: posizioni calcolate dal secondo della storia (mai accumulate) ----
      const gA = prima ? 1 - T(43.8, 45.8) : 1 - 0.7 * T(95.5, 100);
      if (gA > 0.01 && (ts < 46 || ts >= CIM_NOTE[5][0])) {   // nel VII la sabbia ricade solo con l'ultima nota (prima si accendeva di colpo per mezzo secondo)
        const a = new Path2D(), b = new Path2D(), gs = Math.max(0.9, U * 0.0023), fot = Math.floor(s.t * 30), lucine = [];
        const da = k > 0 && k < 5 ? cimAssesta(CIM_NOTE[k - 1][1]) : CIM_P0, verso = k >= 0 ? cimAssesta(CIM_NOTE[k][1]) : CIM_P0;
        const [t0, , D, Rit] = k >= 0 ? CIM_NOTE[k] : [0, 0, 1, 0];
        const trema = nota * 0.0028 * (1 + s.bassi * 2.5 + s.colpo), via = prima ? T(43.6, 46) : 0;
        for (let i = 0; i < CIM_N; i++) {
          const r1 = CIM_R1[i], r2 = CIM_R2[i], j1 = hash(i * 1.37 + fot * 7.13) - 0.5, j2 = hash(i * 2.11 + fot * 3.77) - 0.5;
          let x, y, mosso = false;
          if (k < 0) {   // atto I: la sabbia viene sparsa da sinistra a destra; con la prima arcata comincia a tremare
            const u = (ts - 0.8 - CIM_P0[2 * i] * 9 - r1 * 2) / 0.7;
            if (u <= 0) continue;
            const c = Math.pow(1 - Math.min(1, u), 2);
            x = CIM_P0[2 * i] + j1 * trema * 2 + (r2 - 0.5) * 0.08 * c; y = CIM_P0[2 * i + 1] + j2 * trema * 2 - 0.1 * c; mosso = u < 1;
          } else if (k === 5) {   // atto VII: la sabbia ricade (da vicino all'occhio fin sulla lastra) e si posa sull'ultima figura
            const u = clamp((ts - t0 - r1 * Rit) / D, 0, 1);
            if (u <= 0) continue;
            const c = 1 - liscio(u);
            x = 0.5 + (verso[2 * i] - 0.5 + (r2 - 0.5) * 0.35 * c) * (1 + c * 0.9); y = 0.5 + (verso[2 * i + 1] - 0.5 + (r1 - 0.5) * 0.35 * c) * (1 + c * 0.9); mosso = u < 1;
          } else {   // i granelli migrano saltellando dalla figura di prima a quella nuova
            const u = clamp((ts - t0 - r1 * Rit) / D, 0, 1), e = liscio(u), sb = Math.sin(Math.PI * u) * 0.035 + trema;
            x = lerp(da[2 * i], verso[2 * i], e) + j1 * sb; y = lerp(da[2 * i + 1], verso[2 * i + 1], e) + j2 * sb; mosso = u > 0 && u < 1;
          }
          if (via > 0) { const z = 1 + via * (0.25 + r2 * 0.9); x = 0.5 + (x - 0.5) * z; y = 0.5 + (y - 0.5) * z; }
          const px = (x - 0.5) * S, py = (y - 0.5) * S;
          (mosso || i % 4 === 0 ? b : a).rect(px - gs / 2, py - gs / 2, gs, gs);
          if (i % 13 === 0) lucine.push(px, py, i);
        }
        g.globalCompositeOperation = 'lighter';
        g.fillStyle = hsl(44, 60, 82); g.globalAlpha = gA * 0.95; g.fill(a);
        g.fillStyle = hsl(34, 80, 70); g.globalAlpha = gA * 0.62; g.fill(b);
        g.globalAlpha = 1;
        for (let i = 0; i < lucine.length; i += 3) {
          const tw = 0.5 + 0.5 * Math.sin(s.t * 3 + lucine[i + 2]);
          luce(g, lucine[i], lucine[i + 1], gs * (2.6 + 3 * tw * (0.4 + s.alti * 2)), 42, gA * (0.22 + 0.3 * tw));
        }
        g.globalCompositeOperation = 'source-over';
      }

      // ---- l'archetto di luce sul bordo destro, e le due corde che mostrano i modi n e m ----
      const arco = prima ? T(4, 8.5) * (1 - T(42.8, 45)) : 0;
      if (arco > 0.01) {
        const len = S * 0.95, sc = Math.sin(ts * 2.3) * S * 0.2 * T(12, 14), cr = new Path2D(), ba = new Path2D();
        g.save(); g.translate(S / 2 + w * 2.5 + (1 - T(4, 8.5)) * U * 0.6, S * 0.14); g.rotate(0.09 + 0.02 * Math.sin(ts * 1.1));
        cr.moveTo(0, -len / 2 + sc); cr.lineTo(0, len / 2 + sc);
        ba.moveTo(0, -len / 2 + sc); ba.lineTo(S * 0.016, -len / 2 + sc); ba.quadraticCurveTo(S * 0.075, sc, S * 0.016, len / 2 + sc); ba.lineTo(0, len / 2 + sc);
        ba.rect(-S * 0.006, len / 2 + sc - S * 0.05, S * 0.03, S * 0.05);
        neon(g, cr, hsl(50, 80, 82), w * 0.8, arco * (0.55 + nota * 0.5));
        trFilo(g, ba, hsl(28, 85, 60), w, arco * 0.75);
        g.globalCompositeOperation = 'lighter';
        luce(g, 0, 0, U * 0.04 * (1 + s.bassi + s.colpo * 0.5), 45, nota * 0.9);
        for (let q = 0; q < 10; q++) {   // polvere di pece e scintille dove l'archetto tocca
          const u = (ts * 1.6 + hash(q * 3.3)) % 1;
          luce(g, -u * S * 0.09 * hash(q + 5) + S * 0.01, (hash(q * 7.7) - 0.5) * S * 0.3 * u, U * 0.008, 40 + q * 4, nota * (1 - u) * 0.8);
        }
        g.restore(); g.globalCompositeOperation = 'source-over';
      }
      const dS = Math.min(L / 2 - U * 0.09, S / 2 + U * 0.24), corde = (dS > S / 2 + U * 0.08 ? 1 : 0) * lastra * (prima ? T(1, 4) : 1) * (1 - fuso);
      if (corde > 0.01) {
        const fig = k >= 0 ? CIM_FIG[CIM_NOTE[k][1]] : [1, 1];
        for (const [x0, modo] of [[-dS, Math.max(1, fig[0])], [dS, Math.max(1, fig[1])]]) {
          const amp = U * 0.032 * nota * (0.55 + s.bassi * 0.9), co = new Path2D(), inv = new Path2D(), f = Math.cos(ts * 11 + x0);
          for (const v of [1, -1, f]) for (let i = 0; i <= 48; i++) {
            const q = i / 48, x = x0 + amp * Math.sin(modo * Math.PI * q) * v, y = (q - 0.5) * S, p = v === f ? co : inv;
            i ? p.lineTo(x, y) : p.moveTo(x, y);
          }
          const reg = new Path2D(), lato = Math.sign(x0), xr = x0 + lato * U * 0.05;   // il regolo del monocordo: tacche a 1/2, 1/3, 1/4…
          reg.moveTo(xr, -S / 2); reg.lineTo(xr, S / 2);
          for (let den = 2; den <= 8; den++) for (let num = 1; num < den; num++) { const y = (num / den - 0.5) * S; reg.moveTo(xr, y); reg.lineTo(xr - lato * U * 0.05 / den * 1.6, y); }
          for (const y of [-S / 2, S / 2]) { reg.moveTo(x0 - U * 0.02, y); reg.lineTo(xr + lato * U * 0.012, y); }
          trFilo(g, reg, hsl(h + 30, 60, 62), w * 0.45, corde * 0.5);
          trFilo(g, inv, hsl(h + 40, 80, 60), w * 0.5, corde * 0.4 * nota);
          neon(g, co, hsl(h + 60, 90, 72), w * 0.7, corde * (0.4 + nota * 0.45));
          g.globalCompositeOperation = 'lighter';
          for (let q = 0; q <= modo; q++) luce(g, x0, (q / modo - 0.5) * S, U * (q % modo ? 0.012 : 0.02), h + 60, corde * 0.8);
          g.globalCompositeOperation = 'source-over';
        }
      }

      // ---- atto IV: la goccia d'acqua vista dall'alto, onde ferme a 6, 8, 12 lobi ----
      const acqua = ts > 43 && ts < 60 ? T(44.6, 46.6) * (1 - T(57.2, 59.6)) : 0;
      if (acqua > 0.01) {
        const R = Rg * (1 + s.bassi * 0.03), NR = 10, M = 96, om = ts * 5.5;
        const pesi = [[6, 1 - T(48, 49.6)], [8, T(48, 49.6) * (1 - T(52.6, 54.2))], [12, T(52.6, 54.2)]];
        const kd = pesi.reduce((x, y) => (y[1] > x[1] ? y : x))[0];
        const amp = R * 0.05 * (0.75 + s.bassi * 0.9 + s.colpo * 0.3);
        const onda = (th, j) => { let d = 0; for (const [kk, wk] of pesi) if (wk > 0.01) d += wk * Math.cos(kk * th + j * Math.PI); return d * Math.cos(om + j * 0.55); };
        const orlo = new Path2D(), pari = new Path2D(), dispari = new Path2D();
        for (let i = 0; i <= M; i++) { const th = i / M * TAU, r = R + amp * 0.8 * onda(th, NR); i ? orlo.lineTo(Math.cos(th) * r, Math.sin(th) * r) : orlo.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
        const corpo = g.createRadialGradient(-R * 0.2, -R * 0.25, 0, 0, 0, R);
        corpo.addColorStop(0, hsl(186, 90, 34, 0.5 * acqua)); corpo.addColorStop(0.6, hsl(200, 90, 20, 0.5 * acqua)); corpo.addColorStop(1, hsl(222, 90, 10, 0.75 * acqua));
        g.fillStyle = corpo; g.fill(orlo);
        for (let j = 1; j < NR; j++) {
          const p = j % 2 ? dispari : pari, rj = R * j / NR, aj = amp * (0.3 + 0.7 * j / NR);
          for (let i = 0; i <= M; i++) { const th = i / M * TAU, r = rj + aj * onda(th, j); i ? p.lineTo(Math.cos(th) * r, Math.sin(th) * r) : p.moveTo(Math.cos(th) * r, Math.sin(th) * r); }
        }
        neon(g, pari, hsl(186, 100, 62), w * 0.8, acqua * (0.5 + s.medi * 0.6));
        neon(g, dispari, hsl(212, 100, 68), w * 0.8, acqua * (0.5 + s.alti * 0.8));
        neon(g, orlo, hsl(175, 100, 70), w * 1.2, acqua * (0.7 + s.colpo * 0.3));
        g.globalCompositeOperation = 'lighter';
        // la rete di luce sul fondo: fili a zig-zag da un cerchio all'altro, con tante punte quanti sono i lobi
        for (const [kk, wk] of pesi) {
          if (wk <= 0.01) continue;
          const rete = new Path2D();
          for (let j = 1; j < NR; j += 1) for (let l = 0; l <= 2 * kk; l++) {
            const th = l * Math.PI / kk + j * Math.PI / kk * 0.5 + Math.sin(om * 0.5 + j) * 0.03, r = R * (j + (l % 2 ? 1 : 0)) / NR + (l % 2 ? -1 : 1) * amp * 0.5 * Math.cos(om + j * 0.55);
            l ? rete.lineTo(Math.cos(th) * r, Math.sin(th) * r) : rete.moveTo(Math.cos(th) * r, Math.sin(th) * r);
          }
          trFilo(g, rete, hsl(kk === 8 ? 160 : kk === 12 ? 265 : 195, 100, 70), w * 0.45, acqua * wk * (0.22 + s.alti * 0.5));
        }
        // riflessi che si accendono e si spengono sulle creste (a scacchi, come nelle fotografie di cimatica)
        for (let j = 1; j < NR; j++) {
          const c = Math.cos(om + j * 0.55), rj = R * j / NR, rr = R * 0.034 * (0.5 + 0.7 * j / NR) * (1 + s.alti * 1.5);
          for (let l = 0; l < kd; l++) {
            const th = (l + (j % 2) * 0.5 + (c > 0 ? 0 : 0.5)) * TAU / kd;
            luce(g, Math.cos(th) * rj, Math.sin(th) * rj, rr * (0.6 + Math.abs(c)), 185 + j * 4, acqua * Math.abs(c) * 0.85);
          }
        }
        for (let l = 0; l < kd; l++) {   // goccioline che saltano dal bordo
          const u = (ts * 0.9 + hash(l * 5.1)) % 1, th = (l + 0.5) * TAU / kd, r = R * (1.04 + 0.17 * u);
          luce(g, Math.cos(th) * r, Math.sin(th) * r, R * 0.022 * (1 - u * 0.5), 190, acqua * Math.sin(Math.PI * u) * (0.35 + s.bassi));
        }
        luce(g, 0, 0, R * 0.2 * (1 + s.colpo * 0.5), 190, 0.5 * acqua);
        // il riflesso del cielo sulla goccia
        g.strokeStyle = '#fff'; g.lineCap = 'round';
        for (const [r, a0, a1, lw, al] of [[0.87, 1.1, 1.36, 0.05, 0.17], [0.78, 1.15, 1.3, 0.022, 0.13], [0.9, 0.16, 0.25, 0.03, 0.1]]) {
          g.globalAlpha = al * acqua; g.lineWidth = R * lw; g.beginPath(); g.arc(0, 0, R * r, Math.PI * a0, Math.PI * a1); g.stroke();
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }

      // ---- atto V: il mantra. Onde concentriche e un grande fiore a corone di petali che pulsa con i bassi ----
      const mantra = ts > 56 && ts < 76 ? T(57.8, 60.2) * (1 - T(72, 74.6)) : 0;
      if (mantra > 0.01) {
        const R = U * 0.45 * (1 + s.bassi * 0.06 + s.colpo * 0.025), hm = h + 20 * Math.sin(s.fase * 0.2), R1 = Math.hypot(L, A) / 2;
        g.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 9; q++) {   // la voce: cerchi che partono dal centro
          const u = (ts * 0.11 + q / 9) % 1, c = new Path2D();
          cerchio(c, 0, 0, u * R1);
          trFilo(g, c, hsl(hm + 40 - u * 60, 100, 62), w * (0.6 + u), mantra * Math.sin(Math.PI * u) * 0.5 * (0.6 + s.bassi));
        }
        // rosetta di dodici cerchi che passano per il centro
        const ur = T(59.6, 62.6);
        if (ur > 0) {
          const ro = new Path2D(), rr = R * 0.265;
          for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + ts * 0.03; ro.moveTo(0, 0); ro.arc(Math.cos(a) * rr, Math.sin(a) * rr, rr, a + Math.PI, a + Math.PI + ur * TAU); }
          trFilo(g, ro, hsl(hm + 85, 100, 66), w * 0.6, mantra * (0.45 + s.medi * 0.6));
        }
        // quattro corone di petali: 8, 12, 16, 24
        [[8, 0.1, 0.36, 59.2], [12, 0.31, 0.58, 61.2], [16, 0.53, 0.8, 63.2], [24, 0.75, 1, 65.2]].forEach(([n, r1, r2, t0], i) => {
          const u = clamp((ts - t0) / 2.4, 0, 1);
          if (u <= 0) return;
          const p = new Path2D(), rot = (i % 2 ? -1 : 1) * (ts - 58) * 0.045 - Math.PI / 2, alto = lerp(r1, r2, trMolla(u)) * (1 + s.bassi * 0.05 * (i + 1));
          for (let q = 0; q < n; q++) trPetalo(p, r1 * R, (alto + 0.05 * s.v[(q * 5 + i * 7) % 48]) * R, rot + q * TAU / n, Math.PI / n * lerp(0.3, 1, liscio(u)));
          g.fillStyle = hsl(hm + i * 24, 100, 55, 0.075 * mantra * (1 + s.colpo)); g.fill(p);
          neon(g, p, hsl(hm + i * 24, 100, 63), w * (i < 3 ? 1 : 0.8), mantra * (0.5 + s.bassi * 0.9));
          const ci = new Path2D(); cerchio(ci, 0, 0, r1 * R);
          trFilo(g, ci, hsl(hm + 60, 100, 66), w * 0.6, mantra * u * 0.6);
          for (let q = 0; q < n; q++) {   // una luce su ogni punta
            const a = rot + q * TAU / n, tw = 0.5 + 0.5 * Math.sin(ts * 2.4 - i * 1.1 + q * 0.5);
            luce(g, Math.cos(a) * alto * R, Math.sin(a) * alto * R, U * 0.012 * (1 + tw + s.colpo * 1.5), hm + 60 + i * 20, mantra * u * (0.4 + 0.5 * tw));
          }
        });
        // la stella a sei punte e il quadrato doppio, fermi nel cuore; le tacche del canto tutt'attorno
        const us = T(62, 64.5), st6 = new Path2D(), ta = new Path2D();
        if (us > 0) {
          poligono(st6, 0, 0, R * 0.31 * us, 3, -Math.PI / 2 - ts * 0.06); poligono(st6, 0, 0, R * 0.31 * us, 3, Math.PI / 2 - ts * 0.06);
          poligono(st6, 0, 0, R * 0.53 * us, 4, ts * 0.04); poligono(st6, 0, 0, R * 0.53 * us, 4, Math.PI / 4 + ts * 0.04);
          trFilo(g, st6, hsl(hm + 130, 100, 68), w * 0.7, mantra * us * (0.5 + s.medi * 0.7));
        }
        const ut = T(66.5, 69);
        if (ut > 0) {
          for (let i = 0; i < 72; i++) { const a = i * TAU / 72 - ts * 0.05, r0 = R * 1.04, r1 = R * (i % 6 ? 1.065 : 1.1) + R * 0.05 * s.v[i % 48]; ta.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ta.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); }
          cerchio(ta, 0, 0, R * 1.035);
          trFilo(g, ta, hsl(hm + 45, 100, 68), w * 0.7, mantra * ut * 0.8);
        }
        // il punto al centro e i suoi raggi
        const ra = new Path2D();
        for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + ts * 0.02, r = R * (0.04 + 0.07 * s.v[(i * 2) % 48] + 0.02 * s.bassi); ra.moveTo(Math.cos(a) * R * 0.025, Math.sin(a) * R * 0.025); ra.lineTo(Math.cos(a) * (R * 0.03 + r), Math.sin(a) * (R * 0.03 + r)); }
        trFilo(g, ra, hsl(hm + 60, 100, 75), w * 0.6, mantra);
        luce(g, 0, 0, R * 0.16 * (1 + s.bassi + s.colpo * 0.6), hm + 30, mantra);
        luce(g, 0, 0, R * 0.55 * (1 + s.bassi * 0.5), hm, mantra * 0.3);
        g.globalCompositeOperation = 'source-over';
      }

      // ---- atto VI: l'armonia. Due figure di armonografo e sei medaglioni di Lissajous ----
      const armonia = ts > 71 && ts < 90 ? T(72.6, 75) * (1 - T(86, 88.6)) : 0;
      if (armonia > 0.01) {
        const R = U * 0.4, pe = [];
        const A1 = { T: 95, d: 0.018, a1: 1, a2: 0, f1: 3.012, f2: 0, f3: 2, f4: 0, p1: Math.PI / 2 + ts * 0.03, p2: 0, p3: 0, p4: 0 };
        const A2 = { T: 95, d: 0.016, a1: 0.62, a2: 0.38, f1: 1, f2: -3.02, f3: 1, f4: -3.02, p1: Math.PI / 2, p2: Math.PI / 2 + ts * 0.05, p3: 0, p4: ts * 0.05 };
        const f1 = armonia * (1 - T(79.5, 83)), f2 = armonia * T(79.8, 80.6);
        const q1 = cimArmonografo(g, R, clamp((ts - 73.6) / 6.5, 0, 1) * 95, A1, hsl(46, 100, 66), w * 0.55, f1 * (0.75 + s.medi * 0.5));
        const q2 = cimArmonografo(g, R, clamp((ts - 80) / 6, 0, 1) * 95, A2, hsl(184, 100, 64), w * 0.55, f2 * (0.75 + s.alti * 0.8));
        if (q1 && ts < 80.2) pe.push([q1, 46, f1]);
        if (q2 && ts < 86.1) pe.push([q2, 184, f2]);
        g.globalCompositeOperation = 'lighter';
        for (const [[x, y], hh, f] of pe) {   // la penna e i due bracci dei pendoli
          luce(g, x, y, U * 0.025 * (1 + s.colpo), hh, f);
          g.strokeStyle = hsl(hh, 80, 70); g.globalAlpha = 0.16 * f; g.lineWidth = w * 0.6;
          g.beginPath(); g.moveTo(-U * 0.55, -cy); g.lineTo(x, y); g.lineTo(U * 0.55, -cy); g.stroke(); g.globalAlpha = 1;
        }
        g.globalCompositeOperation = 'source-over';
        const dX = Math.min(L / 2 - U * 0.14, U * 0.72);
        if (dX > U * 0.52) [[1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [5, 6]].forEach(([a, b], i) => {
          const u = T(73.6 + i * 0.7, 75.6 + i * 0.7) * armonia;
          if (u <= 0.01) return;
          const x0 = (i % 2 ? 1 : -1) * dX, y0 = ((i >> 1) - 1) * U * 0.3, r = U * 0.095, li = new Path2D(), co = new Path2D(), ph = ts * 0.55 + i * 1.3;
          for (let q = 0; q <= 120; q++) { const t = q / 120 * TAU, x = x0 + r * Math.sin(a * t + ph), y = y0 + r * Math.sin(b * t); q ? li.lineTo(x, y) : li.moveTo(x, y); }
          cerchio(co, x0, y0, r * 1.2);
          for (let q = 0; q < 12; q++) { const t = q * TAU / 12; co.moveTo(x0 + Math.cos(t) * r * 1.2, y0 + Math.sin(t) * r * 1.2); co.lineTo(x0 + Math.cos(t) * r * (q % 3 ? 1.26 : 1.34), y0 + Math.sin(t) * r * (q % 3 ? 1.26 : 1.34)); }
          trFilo(g, co, hsl(h + 30, 70, 62), w * 0.5, u * 0.55);
          neon(g, li, hsl(i % 2 ? 300 - i * 12 : 150 + i * 14, 100, 66), w * 0.7, u * (0.5 + s.v[(i * 7 + 3) % 48] * 0.9), false);
        });
      }
      g.restore();
      g.globalCompositeOperation = 'source-over';
    },
  });

  // ================= IL VIAGGIO DELLO SCIAMANO =================
  // Gli spiriti animali, come costellazioni: contorno chiuso (c), linee interne (l), spirali sulle giunture (s: x, y, raggio),
  // occhio (o). Lupo e orso guardano a destra; l'aquila è vista dall'alto, con la testa in su.
  const SCI_LUPO = {
    c: [[1, -0.34], [0.82, -0.44], [0.72, -0.52], [0.66, -0.6], [0.63, -0.84], [0.54, -0.6], [0.4, -0.52], [0.24, -0.46], [-0.16, -0.4], [-0.5, -0.4],
      [-0.64, -0.34], [-0.84, -0.24], [-1.04, -0.02], [-0.84, -0.08], [-0.68, -0.16], [-0.66, 0.04], [-0.8, 0.3], [-0.76, 0.6], [-0.64, 0.64], [-0.66, 0.32],
      [-0.48, 0.12], [-0.28, 0.02], [0.04, 0.08], [0.1, 0.36], [0.06, 0.62], [0.18, 0.64], [0.2, 0.36], [0.26, 0.06], [0.36, -0.08], [0.5, -0.22],
      [0.64, -0.26], [0.86, -0.24], [0.96, -0.28]],
    l: [[[0.24, 0.06], [0.4, 0.3], [0.44, 0.58], [0.54, 0.6]], [[-0.46, 0.12], [-0.36, 0.36], [-0.46, 0.6], [-0.36, 0.62]], [[0.96, -0.28], [0.76, -0.31]],
      [[0.4, -0.52], [0.43, -0.3], [0.36, -0.08]], [[0.24, -0.3], [-0.2, -0.25], [-0.56, -0.27]], [[0.66, -0.6], [0.6, -0.68], [0.54, -0.6]]],
    s: [[0.2, -0.14, 0.13], [-0.5, -0.12, 0.15]], o: [0.75, -0.46],
  };
  const SCI_ORSO = {
    c: [[1, 0], [0.9, -0.12], [0.78, -0.22], [0.72, -0.34], [0.66, -0.42], [0.58, -0.36], [0.46, -0.4], [0.24, -0.6], [0, -0.54], [-0.3, -0.52],
      [-0.6, -0.5], [-0.84, -0.34], [-0.92, -0.22], [-0.86, -0.14], [-0.9, 0.14], [-0.82, 0.44], [-0.9, 0.6], [-0.6, 0.62], [-0.6, 0.44], [-0.48, 0.18],
      [-0.22, 0.2], [0.08, 0.18], [0.12, 0.42], [0.06, 0.6], [0.34, 0.62], [0.36, 0.42], [0.44, 0.16], [0.56, 0.1], [0.72, 0.14], [0.88, 0.16], [0.99, 0.1]],
    l: [[[-0.46, 0.2], [-0.34, 0.44], [-0.4, 0.6], [-0.16, 0.62]], [[0.38, 0.18], [0.54, 0.4], [0.54, 0.58], [0.76, 0.6]], [[0.99, 0.1], [0.82, 0.06]],
      [[0.46, -0.4], [0.4, -0.1], [0.44, 0.16]], [[0.2, -0.38], [-0.2, -0.32], [-0.6, -0.3]]],
    s: [[0.22, -0.16, 0.17], [-0.62, -0.1, 0.19]], o: [0.82, -0.11],
  };
  const SCI_AQUILA = (() => {
    const d = [[0, -0.44], [0.05, -0.36], [0.06, -0.26], [0.14, -0.24], [0.34, -0.36], [0.56, -0.4], [0.8, -0.36], [1, -0.24], [0.9, -0.2], [1.02, -0.1],
      [0.88, -0.08], [0.98, 0.04], [0.84, 0.02], [0.88, 0.16], [0.74, 0.08], [0.6, 0.16], [0.48, 0.1], [0.36, 0.18], [0.24, 0.1], [0.12, 0.16],
      [0.1, 0.3], [0.2, 0.5], [0.07, 0.46], [0, 0.54]];
    const m = [[[0.1, -0.2], [0.56, -0.34], [0.97, -0.21]], [[0.56, -0.34], [0.99, -0.09]], [[0.56, -0.34], [0.95, 0.03]], [[0.56, -0.34], [0.85, 0.14]],
      [[0.34, -0.3], [0.6, 0.14]], [[0.22, -0.24], [0.36, 0.16]], [[0, 0.28], [0.18, 0.48]]];
    const sp = l => l.map(([x, y]) => [-x, y]);
    return { c: d.concat(sp(d.slice(1, -1)).reverse()), l: m.concat(m.map(sp), [[[0, -0.3], [0, 0.5]]]), s: [], o: null };
  })();
  // la sagoma dello sciamano seduto (guarda a sinistra, verso il fuoco): alto 1, i piedi a terra in y = 0
  const SCI_UOMO = [[-0.4, -0.11], [-0.44, -0.03], [-0.3, 0], [0.26, 0], [0.3, -0.1], [0.29, -0.3], [0.25, -0.46], [0.17, -0.57], [0.09, -0.62],
    [-0.02, -0.61], [-0.08, -0.55], [-0.14, -0.46], [-0.3, -0.4], [-0.36, -0.42], [-0.35, -0.36], [-0.16, -0.36], [-0.12, -0.24], [-0.3, -0.19]];
  const SCI_CORNA = [[[0, -0.8], [-0.03, -0.9], [-0.02, -1], [-0.06, -1.07]], [[-0.03, -0.9], [-0.11, -0.96]], [[-0.02, -1], [0.03, -1.06]],
    [[0.06, -0.79], [0.12, -0.88], [0.14, -0.98], [0.11, -1.05]], [[0.12, -0.88], [0.2, -0.91]], [[0.14, -0.98], [0.2, -1.03]]];

  // uno spirito animale: il contorno si traccia per la parte u, poi le linee interne; una stella su ogni vertice
  function sciSpirito(g, fig, x, y, sc, fx, rot, u, h, f, s, w) {
    if (f <= 0.01 || u <= 0 || sc < 1) return;
    const c = Math.cos(rot), sn = Math.sin(rot), P = ([a, b]) => [x + (a * fx * c - b * sn) * sc, y + (a * fx * sn + b * c) * sc];
    const cont = new Path2D(), dentro = new Path2D(), pts = fig.c.map(P), punta = trTraccia(cont, pts, u, true), ui = clamp(u * 2 - 1, 0, 1);
    if (ui > 0) {
      for (const l of fig.l) trTraccia(dentro, l.map(P), ui, false);
      for (const [a, b, r] of fig.s) { const [px, py] = P([a, b]); spirale(dentro, px, py, 0, r * sc * ui, 1.7, rot + s.ts * 0.4, fx < 0 ? -1 : 1); }
    }
    g.globalCompositeOperation = 'lighter';
    luce(g, x, y, sc * 1.25, h, 0.13 * f * u);
    neon(g, cont, hsl(h, 90, 66), w, f * (0.55 + s.medi * 0.6));
    trFilo(g, dentro, hsl(h + 20, 85, 72), w * 0.6, f * 0.6);
    g.globalCompositeOperation = 'lighter';
    const nv = Math.ceil(pts.length * u);
    for (let i = 0; i < nv; i++) {
      const tw = 0.5 + 0.5 * Math.sin(s.t * (1.5 + hash(i) * 2) + i * 2.1), gr = i % 3 === 0;
      luce(g, pts[i][0], pts[i][1], sc * (gr ? 0.085 : 0.045) * (0.8 + tw * 0.5 + s.colpo * 0.5), h + (gr ? 30 : 0), f * (0.45 + 0.5 * tw));
    }
    if (u < 1) luce(g, punta[0], punta[1], sc * 0.14, h + 40, f);
    if (fig.o && ui > 0) { const [ex, ey] = P(fig.o); luce(g, ex, ey, sc * 0.07 * (1 + s.colpo), h + 160, f * ui); }
    g.globalCompositeOperation = 'source-over';
  }
  // profilo di una cresta di montagna: rumore a punte (0-1)
  function sciCresta(x, seme) {
    const n = q => 1 - Math.abs(2 * rumore(q, seme) - 1);
    return 0.6 * n(x) + 0.28 * n(x * 2.3 + 7) + 0.12 * rumore(x * 6, seme + 3);
  }
  // dove stanno le cose nella steppa
  function sciLuoghi(L, A) {
    const U = Math.min(L, A), cx = L / 2;
    const o = { U, cx, yO: A * 0.66, fx: cx, fy: A * 0.845, tx: Math.max(U * 0.25, cx - U * 0.5), ty: A * 0.86, ux: Math.min(L - U * 0.22, cx + U * 0.29), uy: A * 0.88, hu: U * 0.28 };
    o.dx = o.ux - 0.44 * o.hu; o.dy = o.uy - 0.4 * o.hu;   // il tamburo in mano allo sciamano
    return o;
  }
  // il fuoco: bagliore, lingue di fiamma, ceppi, braci, scintille che salgono, fumo
  function sciFuoco(g, fx, fy, U, s, f, forza, w) {
    const ts = s.ts;
    g.globalCompositeOperation = 'lighter';
    luce(g, fx, fy - U * 0.04, U * 0.42 * (0.6 + 0.4 * forza) * (1 + s.bassi * 0.25), 22, 0.55 * f * forza);
    const fiam = g.createLinearGradient(0, fy, 0, fy - U * 0.27 * forza), cuore = g.createLinearGradient(0, fy, 0, fy - U * 0.13 * forza);
    fiam.addColorStop(0, hsl(40, 100, 62, 0.6 * f)); fiam.addColorStop(0.4, hsl(24, 100, 54, 0.42 * f)); fiam.addColorStop(0.8, hsl(6, 100, 48, 0.2 * f)); fiam.addColorStop(1, hsl(350, 100, 45, 0));
    cuore.addColorStop(0, hsl(52, 100, 88, 0.75 * f)); cuore.addColorStop(0.6, hsl(44, 100, 68, 0.4 * f)); cuore.addColorStop(1, hsl(30, 100, 60, 0));
    for (let i = 0; i < 11; i++) {
      const k = i / 10 - 0.5, alt = U * (0.06 + 0.17 * rumore(ts * 2.6 + i * 3.7, i)) * forza * (1 + s.bassi * 0.6 + s.colpo * 0.3) * (1 - Math.abs(k) * 1.15);
      const bx = fx + k * U * 0.11, lw = U * 0.017 * (0.6 + forza * 0.4), pg = Math.sin(ts * 5 + i * 2) * U * 0.012 + Math.sin(ts * 2.1 + i) * U * 0.008, p = new Path2D();
      p.moveTo(bx - lw, fy); p.bezierCurveTo(bx - lw * 1.5, fy - alt * 0.45, bx + pg - lw * 0.1, fy - alt * 0.72, bx + pg * 1.8, fy - alt);
      p.bezierCurveTo(bx + pg + lw * 0.4, fy - alt * 0.62, bx + lw * 1.6, fy - alt * 0.4, bx + lw, fy); p.closePath();
      g.fillStyle = fiam; g.fill(p);
      g.save(); g.translate(bx, fy); g.scale(0.55, 0.55); g.translate(-bx, -fy); g.fillStyle = cuore; g.fill(p); g.restore();
    }
    const ceppi = new Path2D();
    for (const [a, b, c, d] of [[-0.085, 0.014, 0.07, -0.006], [-0.07, -0.004, 0.085, 0.016], [-0.02, 0.02, 0.03, -0.012]]) { ceppi.moveTo(fx + a * U, fy + b * U); ceppi.lineTo(fx + c * U, fy + d * U); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = hsl(18, 50, 7, f); g.lineWidth = U * 0.014; g.stroke(ceppi);
    trFilo(g, ceppi, hsl(16, 100, 52), w * 0.7, f * (0.5 + 0.4 * forza));
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 9; i++) {   // braci
      const tw = 0.5 + 0.5 * Math.sin(ts * (2 + hash(i) * 3) + i * 4);
      luce(g, fx + (hash(i * 3.1) - 0.5) * U * 0.15, fy + (hash(i * 5.7) - 0.3) * U * 0.02, U * 0.012 * (0.6 + tw), 12 + i * 3, f * (0.4 + 0.5 * tw));
    }
    for (let i = 0; i < 40; i++) {   // scintille
      const P = 2.6 + hash(i * 1.9) * 2.8, u = ((ts + hash(i * 7.3) * P) % P) / P;
      if (hash(i * 4.4) > forza * 0.9 + 0.1) continue;
      const x = fx + (hash(i * 2.2) - 0.5) * U * 0.07 + Math.sin(u * 7 + i) * U * 0.035 * u + u * u * U * 0.07, y = fy - U * 0.04 - u * U * (0.25 + 0.42 * hash(i * 3.3));
      luce(g, x, y, U * 0.009 * (1.3 - u), 34 - u * 22, f * Math.pow(1 - u, 1.2) * (0.6 + s.alti));
    }
    g.globalCompositeOperation = 'source-over';
    for (let q = 0; q < 2; q++) {   // fumo
      const p = new Path2D();
      for (let i = 0; i <= 26; i++) { const u = i / 26, x = fx + Math.sin(u * 5 + ts * 0.6 + q * 2) * U * 0.035 * u * 2 + u * u * U * (0.1 + q * 0.05), y = fy - U * 0.12 - u * U * 0.55; i ? p.lineTo(x, y) : p.moveTo(x, y); }
      g.strokeStyle = hsl(250, 15, 70); g.lineWidth = w * (2 + q * 2); g.globalAlpha = f * (0.05 + 0.07 * (1 - forza * 0.5)); g.stroke(p);
    }
    g.globalAlpha = 1;
  }
  // la steppa di notte (o all'alba): cielo, montagne lontane, erba, tenda, fuoco, lo sciamano seduto con il tamburo
  function sciSteppa(g, L, A, s, f, fuoco, alba, o, w) {
    const { U, cx, yO, fx, fy, tx, ty, ux, uy, hu } = o, ts = s.ts;
    const cielo = g.createLinearGradient(0, 0, 0, yO);
    cielo.addColorStop(0, hsl(lerp(246, 222, alba), 55, lerp(4, 17, alba)));
    cielo.addColorStop(0.6, hsl(lerp(262, 300, alba), 50, lerp(7, 24, alba)));
    cielo.addColorStop(1, hsl(lerp(275, 382, alba), lerp(55, 85, alba), lerp(11, 48, alba)));
    g.globalAlpha = f; g.fillStyle = cielo; g.fillRect(-L, -A, 3 * L, yO + A + 2); g.globalAlpha = 1;
    trStelle(g, L, yO, s, 150, f * 1.3 * (1 - alba * 0.9), 215, 21);
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 120; i++) {   // la via lattea, di traverso
      const q = hash(i * 3.9 + 2), d = (hash(i * 7.7) + hash(i * 1.9) - 1) * 0.12;
      luce(g, L * (0.12 + q * 0.85) + d * L * 0.35, yO * (0.92 - q * 0.9) + d * yO, U * (0.003 + 0.004 * hash(i)), 230 + hash(i * 2) * 60, f * (1 - alba) * (0.4 + 0.5 * hash(i * 5)));
    }
    const mx = L * 0.17, my = A * 0.15, mr = U * 0.04;   // luna calante
    luce(g, mx - mr * 0.4, my, mr * 3.2, 50, 0.28 * f * (1 - alba * 0.6));
    if (alba > 0.01) { luce(g, L * 0.72, yO, U * 0.8 * alba, 28, 0.5 * alba * f); luce(g, L * 0.72, yO, U * 0.32 * alba, 45, 0.6 * alba * f); }
    g.globalCompositeOperation = 'source-over';
    const luna = new Path2D();
    luna.arc(mx, my, mr, Math.PI / 2, Math.PI * 1.5); luna.ellipse(mx, my, mr * 0.42, mr, 0, Math.PI * 1.5, Math.PI / 2, true);
    g.save(); g.translate(mx, my); g.rotate(-0.45); g.translate(-mx, -my); g.fillStyle = hsl(48, 60, 86, f * (1 - alba * 0.45)); g.fill(luna); g.restore();
    // tre file di montagne (l'ultima è la terra della steppa)
    for (let k = 0; k < 3; k++) {
      const amp = U * [0.27, 0.17, 0.07][k], base = yO + U * [0, 0.006, 0.014][k], p = new Path2D(), cr = new Path2D();
      p.moveTo(-L, 3 * A); p.lineTo(-L, base);
      for (let i = -8; i <= 72; i++) {
        const x = i / 64 * L, y = base - amp * sciCresta((x - cx) / U * [1.1, 1.7, 2.6][k] + 20 + k * 9, k * 5 + 1);
        p.lineTo(x, y); i > -8 ? cr.lineTo(x, y) : cr.moveTo(x, y);
      }
      p.lineTo(2 * L, base); p.lineTo(2 * L, 3 * A); p.closePath();
      g.globalAlpha = f; g.fillStyle = hsl(lerp(256, 268, alba), 40, lerp(3.4 + k * 0.9, 13 - k * 3.5, alba)); g.fill(p); g.globalAlpha = 1;
      trFilo(g, cr, hsl(lerp(228 + k * 14, 335 + k * 18, alba), 75, lerp(48, 66, alba)), w * 0.7, f * (0.4 - k * 0.08 + alba * 0.45));
    }
    // la luce del fuoco sulla terra, l'erba mossa dal vento
    g.globalCompositeOperation = 'lighter';
    g.save(); g.translate(fx, fy + U * 0.012); g.scale(1, 0.24); luce(g, 0, 0, U * 0.62 * (0.6 + 0.4 * fuoco) * (1 + s.bassi * 0.15), 24, 0.6 * f * fuoco); g.restore();
    g.globalCompositeOperation = 'source-over';
    const caldo = new Path2D(), freddo = new Path2D();
    for (let i = 0; i < 120; i++) {
      const d = hash(i * 2.9 + 1), x = (hash(i * 5.3) * 1.3 - 0.15) * L, y = lerp(yO + U * 0.035, A * 1.02, d * d), l = U * (0.012 + 0.036 * d);
      const vento = Math.sin(ts * 1.3 + x * 0.012 + i) * 0.22 + 0.12, p = Math.hypot((x - fx) / (U * 0.44), (y - fy) / (U * 0.14)) < 1 ? caldo : freddo;
      for (let q = -1; q <= 1; q++) { p.moveTo(x + q * l * 0.18, y); p.quadraticCurveTo(x + q * l * 0.3, y - l * 0.6, x + (q * 0.45 + vento) * l, y - l * (1 - Math.abs(q) * 0.25)); }
    }
    trFilo(g, freddo, hsl(lerp(238, 72, alba), 50, lerp(44, 52, alba)), w * 0.6, f * (0.32 + alba * 0.3));
    trFilo(g, caldo, hsl(28, 95, 58), w * 0.6, f * (0.2 + 0.5 * fuoco));
    // la tenda: pelli su pali incrociati, una fascia a zig-zag, la porta con la luce dentro
    {
      const tw = U * 0.17, th = U * 0.37, ay = ty - th, telo = new Path2D(), porta = new Path2D(), pali = new Path2D(), fascia = new Path2D(), lato = new Path2D(), ombra = new Path2D();
      const lar = v => tw * (1 - v) * (1 - 0.16 * v);
      telo.moveTo(tx - tw, ty); telo.quadraticCurveTo(tx - tw * 0.42, ty - th * 0.5, tx - U * 0.01, ay); telo.lineTo(tx + U * 0.01, ay); telo.quadraticCurveTo(tx + tw * 0.42, ty - th * 0.5, tx + tw, ty); telo.closePath();
      porta.moveTo(tx + tw * 0.08, ty); porta.quadraticCurveTo(tx + tw * 0.2, ty - th * 0.34, tx + tw * 0.33, ty - th * 0.4); porta.quadraticCurveTo(tx + tw * 0.48, ty - th * 0.3, tx + tw * 0.6, ty); porta.closePath();
      g.globalAlpha = f; g.fillStyle = hsl(258, 35, lerp(4.6, 10, alba)); g.fill(telo);
      g.fillStyle = hsl(24, 85, 8 + 7 * fuoco); g.fill(porta); g.globalAlpha = 1;
      for (const [dx, k] of [[-0.05, 1], [0.045, 1.1], [-0.018, 0.8], [0.022, 0.72]]) { pali.moveTo(tx - dx * U * 0.3, ay + U * 0.025); pali.lineTo(tx + dx * U * k, ay - U * 0.075 * k); }
      for (const q of [-0.55, -0.18, 0.78]) { pali.moveTo(tx, ay); pali.quadraticCurveTo(tx + tw * q * 0.42, ty - th * 0.5, tx + tw * q, ty); }
      for (let i = 0; i <= 16; i++) { const v = i % 2 ? 0.27 : 0.18, x = tx + (i / 16 * 2 - 1) * lar(v) * 0.97; i ? fascia.lineTo(x, ty - th * v) : fascia.moveTo(x, ty - th * v); }
      for (const v of [0.155, 0.295, 0.62]) { fascia.moveTo(tx - lar(v) * 0.98, ty - th * v); fascia.quadraticCurveTo(tx, ty - th * (v - 0.02), tx + lar(v) * 0.98, ty - th * v); }
      lato.moveTo(tx + U * 0.01, ay); lato.quadraticCurveTo(tx + tw * 0.42, ty - th * 0.5, tx + tw, ty);
      ombra.moveTo(tx - U * 0.01, ay); ombra.quadraticCurveTo(tx - tw * 0.42, ty - th * 0.5, tx - tw, ty);
      trFilo(g, pali, hsl(lerp(240, 30, alba), 40, 55), w * 0.6, f * 0.5);
      trFilo(g, fascia, hsl(18, 95, 58), w * 0.6, f * (0.3 + 0.45 * fuoco));
      trFilo(g, porta, hsl(30, 100, 60), w * 0.6, f * (0.25 + 0.4 * fuoco));
      trFilo(g, ombra, hsl(225, 70, 62), w * 0.6, f * 0.4);
      neon(g, lato, hsl(26, 100, 60), w * 0.8, f * (0.25 + 0.5 * fuoco * (0.8 + s.bassi * 0.4)));
    }
    sciFuoco(g, fx, fy, U, s, f, fuoco, w);
    // lo sciamano: sagoma scura, il lato verso il fuoco acceso d'arancio; piume sul capo, frange, il tamburo in mano
    {
      const P = ([a, b]) => [ux + a * hu, uy + b * hu], corpo = new Path2D(), lume = new Path2D(), dorso = new Path2D(), tamb = new Path2D(), corna = new Path2D();
      const tr = (p, l) => l.forEach((q, i) => { const [x, y] = P(q); i ? p.lineTo(x, y) : p.moveTo(x, y); });
      const [hx, hy] = P([0.02, -0.71]), hr = hu * 0.095;
      tr(corpo, SCI_UOMO); corpo.closePath(); corpo.moveTo(hx + hr, hy); corpo.arc(hx, hy, hr, 0, TAU);
      tr(lume, SCI_UOMO.slice(9).concat(SCI_UOMO.slice(0, 3))); lume.moveTo(hx, hy + hr); lume.arc(hx, hy, hr, Math.PI / 2, Math.PI * 1.5);
      tr(dorso, SCI_UOMO.slice(3, 9)); dorso.moveTo(hx, hy - hr); dorso.arc(hx, hy, hr, -Math.PI / 2, Math.PI / 2);
      for (const x of [-0.32, -0.27, -0.22, -0.17]) tr(lume, [[x, -0.36], [x - 0.012, -0.27 - 0.03 * hash(x * 9)]]);   // frange del mantello
      for (const [x, y] of [[0.27, -0.4], [0.3, -0.3], [0.31, -0.2], [0.31, -0.1]]) tr(dorso, [[x, y], [x + 0.05, y + 0.07]]);
      tr(dorso, [[0.1, -0.68], [0.17, -0.5], [0.15, -0.42]]);   // la treccia
      tr(lume, [[-0.06, -0.52], [-0.2, -0.53], [-0.37, -0.47 - 0.07 * (1 - s.colpo)]]);   // il braccio con il battente, a tempo
      for (const l of SCI_CORNA) tr(corna, l);   // le corna di renna sul copricapo
      g.globalAlpha = f; g.fillStyle = hsl(255, 40, lerp(3.2, 7, alba)); g.fill(corpo); g.globalAlpha = 1;
      trFilo(g, dorso, hsl(228, 60, 62), w * 0.6, f * 0.45);
      trFilo(g, corna, hsl(34, 85, 66), w * 0.6, f * (0.35 + 0.4 * fuoco));
      neon(g, lume, hsl(24, 100, 60), w * 0.8, f * (0.28 + 0.55 * fuoco * (0.8 + s.bassi * 0.4)));
      g.save(); g.translate(o.dx, o.dy); g.rotate(-0.14);
      tamb.ellipse(0, 0, hu * 0.07, hu * 0.19, 0, 0, TAU);
      g.globalAlpha = f; g.fillStyle = hsl(30, 50, 11 + s.colpo * 6); g.fill(tamb); g.globalAlpha = 1;
      neon(g, tamb, hsl(32, 100, 62), w * 0.8, f * (0.4 + 0.4 * fuoco + s.colpo * 0.5));
      g.restore();
    }
  }
  // i disegni rituali del tamburo (raggio 1), fatti una volta sola
  let sciSegni = null;
  function sciDisegni() {
    if (sciSegni) return sciSegni;
    const bordo = new Path2D(), cielo = new Path2D(), gente = new Path2D(), sole = new Path2D(), bestie = new Path2D();
    const pl = (p, pts, x = 0, y = 0, dir = 1) => pts.forEach(([a, b], i) => (i ? p.lineTo(x + a * dir, y + b) : p.moveTo(x + a * dir, y + b)));
    for (const r of [1, 0.93, 0.8]) cerchio(bordo, 0, 0, r);
    for (let i = 0; i <= 72; i++) { const a = i * TAU / 72, r = i % 2 ? 0.915 : 0.815; i ? bordo.lineTo(Math.cos(a) * r, Math.sin(a) * r) : bordo.moveTo(r, 0); }
    // il mondo di sopra: l'arco del cielo, sole, luna, stelle, un uccello
    cielo.moveTo(-0.76, -0.04); cielo.quadraticCurveTo(0, -0.16, 0.76, -0.04);
    for (const r of [0.58, 0.62]) { cielo.moveTo(Math.cos(Math.PI + 0.3) * r, -0.06 + Math.sin(Math.PI + 0.3) * r); cielo.arc(0, -0.06, r, Math.PI + 0.3, TAU - 0.3); }
    cerchio(cielo, -0.24, -0.36, 0.07);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; cielo.moveTo(-0.24 + Math.cos(a) * 0.085, -0.36 + Math.sin(a) * 0.085); cielo.lineTo(-0.24 + Math.cos(a) * 0.118, -0.36 + Math.sin(a) * 0.118); }
    cielo.moveTo(0.24 + Math.cos(-1.9) * 0.075, -0.36 + Math.sin(-1.9) * 0.075); cielo.arc(0.24, -0.36, 0.075, -1.9, 1.9);
    cielo.quadraticCurveTo(0.3, -0.36, 0.24 + Math.cos(-1.9) * 0.075, -0.36 + Math.sin(-1.9) * 0.075);
    for (const [x, y] of [[-0.44, -0.2], [0.44, -0.2], [-0.08, -0.3], [0.1, -0.28], [0, -0.66], [-0.3, -0.56], [0.3, -0.56]]) { cielo.moveTo(x - 0.02, y); cielo.lineTo(x + 0.02, y); cielo.moveTo(x, y - 0.02); cielo.lineTo(x, y + 0.02); }
    pl(cielo, [[-0.08, -0.47], [-0.035, -0.52], [0, -0.47], [0.035, -0.52], [0.08, -0.47]]);
    // gli antenati per mano sull'orizzonte, due tende
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.17, t = (x / 0.76 + 1) / 2, y = -0.04 - 0.24 * t * (1 - t);
      pl(gente, [[x - 0.032, y], [x, y - 0.065], [x + 0.032, y]]); pl(gente, [[x, y - 0.065], [x - 0.026, y - 0.105], [x, y - 0.145], [x + 0.026, y - 0.105], [x, y - 0.065]]);
      pl(gente, [[x - 0.085, y - 0.095], [x - 0.045, y - 0.135], [x, y - 0.145], [x + 0.045, y - 0.135], [x + 0.085, y - 0.095]]);
      poligono(gente, x, y - 0.172, 0.024, 4, 0); pl(gente, [[x - 0.012, y - 0.19], [x - 0.03, y - 0.215]]); pl(gente, [[x + 0.012, y - 0.19], [x + 0.03, y - 0.215]]);
    }
    for (const x of [-0.58, 0.58]) { pl(gente, [[x - 0.055, 0.12], [x, 0], [x + 0.055, 0.12], [x - 0.055, 0.12]]); pl(gente, [[x - 0.012, -0.02], [x, 0], [x + 0.012, -0.02]]); }
    // il sole a rombo del mondo di mezzo, con i quattro raggi
    poligono(sole, 0, 0.3, 0.09, 4, 0); cerchio(sole, 0, 0.3, 0.022);
    for (let k = 0; k < 4; k++) {
      const c = Math.cos(k * Math.PI / 2), sn = Math.sin(k * Math.PI / 2);
      sole.moveTo(c * 0.09, 0.3 + sn * 0.09); sole.lineTo(c * 0.19, 0.3 + sn * 0.19);
      sole.moveTo(c * 0.155 - sn * 0.025, 0.3 + sn * 0.155 + c * 0.025); sole.lineTo(c * 0.155 + sn * 0.025, 0.3 + sn * 0.155 - c * 0.025);
    }
    // le renne ai lati, il serpente del mondo di sotto
    const renna = [[[-0.15, -0.03], [-0.12, 0], [0.1, 0], [0.16, -0.08], [0.22, -0.06]], [[-0.1, 0], [-0.12, 0.12]], [[-0.06, 0], [-0.04, 0.12]], [[0.06, 0], [0.04, 0.12]], [[0.1, 0], [0.12, 0.12]],
      [[0.16, -0.08], [0.13, -0.2], [0.07, -0.24]], [[0.14, -0.16], [0.19, -0.2]], [[0.13, -0.2], [0.17, -0.26]]];
    for (const l of renna) { pl(bestie, l, -0.46, 0.27, 1); pl(bestie, l, 0.46, 0.27, -1); }
    for (let i = 0; i <= 20; i++) { const x = -0.42 + i * 0.04, y = 0.6 + (i % 2 ? -0.035 : 0.035); i ? bestie.lineTo(x, y) : bestie.moveTo(x, y); }
    pl(bestie, [[0.38, 0.635], [0.43, 0.6], [0.47, 0.635], [0.43, 0.665], [0.38, 0.635]]); pl(bestie, [[0.47, 0.635], [0.51, 0.62]]); pl(bestie, [[0.47, 0.635], [0.51, 0.655]]);
    return (sciSegni = { bordo, cielo, gente, sole, bestie });
  }
  // il grande tamburo: pelle, disegni che si accendono a onda, pendagli, il battente, onde di luce a ogni battito
  function sciTamburo(g, x, y, R, s, f, st, w) {
    const ts = s.ts, D = sciDisegni(), dt = Math.min(s.dt, 0.1), T = (a, b) => tra(s, a, b);
    for (let q = 0; q < 4; q++) {   // le onde lente, che ci sono sempre
      const eta = (ts % 0.8) + q * 0.8, c = new Path2D();
      cerchio(c, x, y, R * (1.03 + eta * 0.5)); trFilo(g, c, hsl(30 + q * 8, 100, 60), w, f * 0.55 * (1 - eta / 3.2));
    }
    if (s.battito && f > 0.3) st.onde.push({ r: 1.02, a: 1 });
    for (let i = st.onde.length - 1; i >= 0; i--) {
      const o = st.onde[i]; o.r += dt * 1.1; o.a -= dt * 0.8;
      if (o.a <= 0) { st.onde.splice(i, 1); continue; }
      const c = new Path2D(); cerchio(c, x, y, R * o.r); neon(g, c, hsl(40, 100, 64), w * 1.2, o.a * f);
    }
    // pendagli di piume e campanelli sotto il tamburo
    const pend = new Path2D(), punte = [];
    for (let q = 0; q < 7; q++) {
      const a = Math.PI / 2 + (q - 3) * 0.2, x0 = x + Math.cos(a) * R, y0 = y + Math.sin(a) * R, l = R * (0.2 + 0.1 * hash(q * 3.3)), sw = Math.sin(ts * 1.6 + q) * 0.12 + s.colpo * 0.1 * (q % 2 ? 1 : -1);
      const x1 = x0 + Math.sin(sw) * l, y1 = y0 + Math.cos(sw) * l;
      pend.moveTo(x0, y0); pend.lineTo(x1, y1); pend.moveTo(x1 - l * 0.12, y1 + l * 0.3); pend.lineTo(x1, y1); pend.lineTo(x1 + l * 0.12, y1 + l * 0.3); pend.moveTo(x1, y1); pend.lineTo(x1, y1 + l * 0.38);
      punte.push([x1, y1]);
    }
    trFilo(g, pend, hsl(36, 80, 62), w * 0.7, f * 0.7);
    const pelle = g.createRadialGradient(x - R * 0.2, y - R * 0.25, 0, x, y, R);
    pelle.addColorStop(0, hsl(34, 45, 17 + s.colpo * 5)); pelle.addColorStop(0.7, hsl(26, 50, 10)); pelle.addColorStop(1, hsl(18, 55, 5));
    g.globalAlpha = f * 0.95; g.fillStyle = pelle; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.globalAlpha = 1;
    g.save(); g.translate(x, y); g.rotate(Math.sin(ts * 0.4) * 0.03); g.scale(R * (1 + s.colpo * 0.012), R * (1 + s.colpo * 0.012));
    const wu = w / R, onda = i => 0.5 + 0.5 * Math.max(0, Math.sin(ts * 1.3 - i * 1.25)) + s.colpo * 0.3;
    neon(g, D.bordo, hsl(30, 95, 58), wu, f * 0.8 * onda(0));
    neon(g, D.cielo, hsl(48, 100, 66), wu * 0.8, f * T(15.5, 17.5) * onda(1));
    neon(g, D.gente, hsl(24, 60, 80), wu * 0.8, f * T(17, 19) * onda(2));
    neon(g, D.sole, hsl(350, 100, 62), wu * 0.9, f * T(18.5, 20.5) * onda(3));
    neon(g, D.bestie, hsl(12, 100, 58), wu * 0.8, f * T(20, 22) * onda(4));
    g.restore();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 36; i++) { const a = i * TAU / 36, tw = 0.5 + 0.5 * Math.sin(ts * 3 - i * 0.7); luce(g, x + Math.cos(a) * R * 0.965, y + Math.sin(a) * R * 0.965, R * 0.022 * (1 + tw * 0.6 + s.colpo), 38, f * (0.35 + 0.5 * tw)); }
    for (let i = 0; i < 24; i++) { const a = i * TAU / 24 + ts * 0.05; luce(g, x + Math.cos(a) * R * 0.745, y + Math.sin(a) * R * 0.745, R * 0.014 * (1 + s.v[(i * 2) % 48] * 2), i % 2 ? 20 : 48, f * 0.6); }
    luce(g, x, y + R * 0.3, R * 0.2 * (1 + s.bassi), 350, f * T(18.5, 20.5) * 0.5);
    luce(g, x, y, R * 1.5, 26, f * (0.12 + s.colpo * 0.2));
    for (const [px, py] of punte) luce(g, px, py, R * 0.03, 45, f * 0.8);
    for (let q = 0; q < 3; q++) { const c = new Path2D(); cerchio(c, x + R * 0.36, y + R * 0.3, R * (0.08 + q * 0.11) * (1.3 - s.colpo * 0.3)); trFilo(g, c, hsl(40, 100, 70), w * 0.6, f * s.colpo * (0.7 - q * 0.2)); }
    // il battente: sale e batte a tempo
    const px = x + R * 1.6, py = y + R * 1.2, an = (1 - s.colpo) * 0.2, c = Math.cos(an), sn = Math.sin(an), vx = -1.24 * R, vy = -0.9 * R;
    const hx = px + vx * c - vy * sn, hy = py + vx * sn + vy * c, bx = px + (vx * c - vy * sn) * 0.2, by = py + (vx * sn + vy * c) * 0.2, ba = new Path2D(), te = new Path2D();
    ba.moveTo(bx, by); ba.lineTo(hx, hy); cerchio(te, hx, hy, R * 0.075);
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = hsl(22, 45, 9, f); g.lineWidth = R * 0.035; g.stroke(ba);
    g.fillStyle = hsl(30, 35, 20, f); g.fill(te);
    trFilo(g, ba, hsl(28, 90, 55), w * 0.7, f * 0.7); neon(g, te, hsl(36, 100, 66), w * 0.8, f * (0.5 + s.colpo * 0.5));
    g.globalCompositeOperation = 'lighter'; luce(g, hx, hy, R * 0.3 * s.colpo, 40, f * s.colpo); g.globalCompositeOperation = 'source-over';
  }
  // il volo: creste di montagne a strati che vengono incontro, due fiumi di luce nelle valli, la luna grande
  let sciVoloHH = [];
  const sciVoloOcc = new Float32Array(81);
  function sciVolo(g, L, A, s, f, w) {
    const U = Math.min(L, A), cx = L / 2, ts = s.ts, yO = A * 0.36, G = (A - yO) * 0.9, K = 9, v = 0.55, d = (ts * v) % 1, base = Math.floor(ts * v), Z0 = 0.45;
    const camx = Math.sin(ts * 0.23) * 0.5, sx = (xw, z) => cx + (xw - camx) * U * 0.9 / z, sy = z => yO + G / z, zw = z => z - 1 - Z0 + ts * v;
    const fiumi = [[q => 0.8 * Math.sin(q * 0.6) + 0.35 * Math.sin(q * 1.7 + 1), 186, 1], [q => 2.5 + 0.7 * Math.sin(q * 0.5 + 2), 44, 0.7], [q => -2.7 + 0.6 * Math.sin(q * 0.45 + 4), 300, 0.6]];
    const cielo = g.createLinearGradient(0, 0, 0, yO * 1.2);
    cielo.addColorStop(0, '#02020c'); cielo.addColorStop(1, hsl(268, 60, 16));
    g.globalAlpha = f; g.fillStyle = cielo; g.fillRect(0, 0, L, A); g.globalAlpha = 1;
    trStelle(g, L, yO * 1.1, s, 80, f, 220, 31);
    const mx = cx + U * 0.46 - camx * U * 0.06, my = yO - U * 0.06, mr = U * 0.105;
    g.globalCompositeOperation = 'lighter';
    luce(g, mx, my, mr * 3.6, 45, 0.35 * f);
    g.save(); g.translate(cx, sy(K + Z0)); g.scale(1, 0.07); luce(g, 0, 0, L * 0.75, 285, 0.55 * f); g.restore();
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = hsl(46, 55, 84, 0.92 * f); g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
    g.fillStyle = hsl(40, 30, 66, 0.4 * f);
    for (const [a, b, r] of [[-0.3, -0.2, 0.22], [0.25, 0.1, 0.3], [-0.1, 0.4, 0.16], [0.35, -0.45, 0.12]]) { g.beginPath(); g.arc(mx + a * mr, my + b * mr, r * mr, 0, TAU); g.fill(); }
    // (19/12/2026, più fluido) prima le altezze di tutte le creste (stessi 81 punti in x), poi per ogni cresta il bordo più alto
    // delle creste davanti, piene e opache: le linee che stanno tutte sotto quel bordo verrebbero coperte e non si tracciano (stessa immagine)
    const NX = 80, HH = sciVoloHH.length === K ? sciVoloHH : (sciVoloHH = Array.from({ length: K }, () => new Float32Array(NX + 1))), occ = sciVoloOcc;
    for (let j = 0; j < K; j++) {
      const z = Z0 + j + 1 - d, id = base + j, Hm = U * 0.44 / Math.pow(z, 0.8), val = fiumi.map(q => q[0](id)), H = HH[j];
      for (let i = 0; i <= NX; i++) {
        const xw = (i / NX * L - cx) * z / (U * 0.9) + camx;
        let valle = 1;
        for (const r of val) valle *= liscio((Math.abs(xw - r) - 0.06) / 0.42);
        H[i] = Hm * Math.pow(sciCresta(xw * 1.25 + id * 5.3, (id % 7) + 2), 1.35) * valle;
      }
    }
    for (let j = K - 1; j >= 0; j--) {
      const z = Z0 + j + 1 - d, id = base + j, lont = clamp((K + Z0 - z) / 1.3, 0, 1), yb = sy(z), Hm = U * 0.44 / Math.pow(z, 0.8), H = HH[j];
      const pieno = new Path2D(), top = new Path2D(), c1 = new Path2D(), c2 = new Path2D(), co = new Path2D(), val = fiumi.map(q => q[0](id));
      occ.fill(1e9);   // il bordo delle creste davanti (y più piccola = più in alto); copre solo se la cresta è del tutto opaca
      if (f >= 0.999) for (let k = 0; k < j; k++) {
        const zk = Z0 + k + 1 - d;
        if ((K + Z0 - zk) / 1.3 < 1) continue;
        const ybk = sy(zk), Hk = HH[k];
        for (let i = 0; i <= NX; i++) { const yk = ybk - Hk[i]; if (yk < occ[i]) occ[i] = yk; }
      }
      const mg = w * 4, sotto = (i, y) => y > occ[i] + mg;
      const spezzata = (p, k) => {   // la linea a quota k della cresta, saltando i tratti coperti
        let su = false;
        for (let i = 1; i <= NX; i++) {
          const y0 = yb - H[i - 1] * k, y = yb - H[i] * k;
          if (sotto(i - 1, y0) && sotto(i, y)) { su = false; continue; }
          if (!su) p.moveTo((i - 1) / NX * L, y0);
          p.lineTo(i / NX * L, y); su = true;
        }
      };
      pieno.moveTo(0, A + 2);
      for (let i = 0; i <= NX; i++) pieno.lineTo(i / NX * L, yb - H[i]);
      spezzata(top, 1); spezzata(c1, 0.62); spezzata(c2, 0.3);
      for (let i = 0; i <= NX; i += 2) {   // costole dei versanti
        const hh = H[i];
        if (hh <= Hm * 0.12) continue;
        const x = i / NX * L, y = yb - hh, y1 = yb - hh * 0.62, y2 = yb - hh * 0.3, pd = (hash(i * 3.7 + id) - 0.5) * L / 80 * 2.4;
        let lim = -1e9;
        for (let q = Math.max(0, i - 2); q <= Math.min(NX, i + 2); q++) lim = Math.max(lim, occ[q]);
        if (Math.min(y, y1, y2) > lim + mg) continue;
        co.moveTo(x, y); co.lineTo(x + pd, y1); co.lineTo(x + pd * 1.8, y2);
      }
      pieno.lineTo(L, A + 2); pieno.closePath();
      g.globalAlpha = f * lont; g.fillStyle = hsl(lerp(264, 242, clamp(z / K, 0, 1)), 45, lerp(3, 11.5, clamp(z / K, 0, 1))); g.fill(pieno); g.globalAlpha = 1;
      const col = hsl(lerp(312, 205, clamp(z / 6, 0, 1)), 85, 64);
      trFilo(g, c1, col, w * 0.5, f * lont * 0.3); trFilo(g, c2, col, w * 0.5, f * lont * 0.18); trFilo(g, co, col, w * 0.5, f * lont * 0.22);
      trFilo(g, top, col, w * (0.6 + 0.7 / z), f * lont * (0.45 + 0.35 / z + s.medi * 0.3));
      // la piana davanti alla cresta: una rete in prospettiva, e un lago che riflette la luna
      const zn = j ? z - 1 : 0.62, rete = new Path2D(), lim = L / 2 * z / (U * 0.9);
      for (const k of [0.25, 0.5, 0.75]) { const y = sy(lerp(z, zn, k)); rete.moveTo(0, y); rete.lineTo(L, y); }
      for (let xw = Math.ceil((camx - lim) * 2) / 2; xw <= camx + lim; xw += 0.5) { rete.moveTo(sx(xw, z), yb); rete.lineTo(sx(xw, zn), sy(zn)); }
      trFilo(g, rete, col, w * 0.45, f * lont * 0.2);
      const zl = z - 0.45;
      if (zl > 1.4) {
        const lago = new Path2D(), lx = val[0] + (hash(id * 3.3) > 0.5 ? 1 : -1) * (0.75 + hash(id * 1.7) * 0.7);
        lago.ellipse(sx(lx, zl), sy(zl), U * 0.27 / zl, (sy(zl - 0.13) - sy(zl + 0.13)) / 2, 0, 0, TAU);
        g.fillStyle = hsl(200, 100, 60, 0.09 * f * lont); g.globalCompositeOperation = 'lighter'; g.fill(lago);
        trFilo(g, lago, hsl(190, 100, 72), w * 0.6, f * lont * (0.4 + s.alti * 0.6));
        g.globalCompositeOperation = 'source-over';
      }
      // il tratto di fiume davanti a questa cresta, con le luci che scendono con la corrente
      for (const [fn, hh, lw] of fiumi) {
        const p = new Path2D();
        for (let q = 0; q <= 10; q++) { const zz = lerp(z, zn, q / 10), x = sx(fn(zw(zz)), zz), y = sy(zz); q ? p.lineTo(x, y) : p.moveTo(x, y); }
        neon(g, p, hsl(hh, 100, 64), Math.min(U * 0.02, w * 2 * lw / ((z + zn) / 2)), f * lont * (0.5 + s.bassi * 0.5));
        g.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 14; q++) {
          const zq = 0.62 + ((((q / 14 + hh) * 8.5 - ts * 1.25) % 8.5) + 8.5) % 8.5;
          if (zq < zn || zq >= z) continue;
          luce(g, sx(fn(zw(zq)), zq), sy(zq), Math.min(U * 0.05, U * 0.028 * lw / zq) * (1 + s.colpo), hh, f * 0.85);
        }
        g.globalCompositeOperation = 'source-over';
      }
    }
  }
  // il mondo di sotto: si scende in un pozzo di roccia; sulle pareti scorrono zig-zag e rombi, serpenti di luce, radici
  function sciGrotta(g, L, A, s, f, w, apri) {
    const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, N = 16, DZ = 0.6, v = 0.7, d = (ts * v) % 1, base = Math.floor(ts * v), M = 96, Z0 = 0.3;
    const Rt = Math.hypot(L, A) * 0.5 * apri, ex = lerp(1, L / A, 0.4), giro = ts * 0.06 + Math.sin(ts * 0.2) * 0.2;
    const ox = Math.sin(ts * 0.4) * U * 0.1, oy = Math.cos(ts * 0.31) * U * 0.06;
    const centro = z => { const k = 1 - Math.min(1, 0.7 / z); return [cx + ox * k, cy + oy * k]; };
    const roccia = g.createRadialGradient(cx + ox, cy + oy, 0, cx, cy, Math.hypot(L, A) / 2);
    roccia.addColorStop(0, 'rgba(0,0,0,0)'); roccia.addColorStop(0.35, hsl(350, 60, 5, 0.6 * f)); roccia.addColorStop(1, hsl(14, 70, 11, f));
    g.fillStyle = roccia; g.fillRect(0, 0, L, A);
    const anelli = [];
    for (let j = 0; j <= N; j++) {
      const z = Z0 + (j + 1 - d) * DZ, id = base + j, r = Rt / z, [x0, y0] = centro(z), pts = new Float32Array(M * 2);
      for (let i = 0; i < M; i++) {
        const a = i / M * TAU, rr = r * (1 + 0.24 * (rumore(Math.cos(a) * 1.6 + 5 + id * 3.3, Math.sin(a) * 1.6 + 9) - 0.5));
        pts[2 * i] = x0 + Math.cos(a + giro) * rr * ex; pts[2 * i + 1] = y0 + Math.sin(a + giro) * rr;
      }
      anelli.push({ z, id, pts, al: clamp((N * DZ + Z0 - z) / 1.4, 0, 1) });
    }
    const TINTE = [[14, 100, 58], [168, 100, 56], [40, 100, 60], [48, 35, 78]];
    for (let j = N - 1; j >= 0; j--) {
      const n = anelli[j], q = anelli[j + 1], tipo = ((n.id % 4) + 4) % 4, p = new Path2D(), an = new Path2D(), [th, tsat, tl] = TINTE[tipo];
      const al = n.al * f * (0.55 + s.v[((n.id * 5) % 48 + 48) % 48] * 0.9 + s.colpo * 0.25);
      if (al <= 0.01) continue;
      const X = (i, k) => { i %= M; return n.pts[2 * i] + (q.pts[2 * i] - n.pts[2 * i]) * k; }, Y = (i, k) => { i %= M; return n.pts[2 * i + 1] + (q.pts[2 * i + 1] - n.pts[2 * i + 1]) * k; };
      for (let i = 0; i <= M; i++) i ? an.lineTo(X(i, 0), Y(i, 0)) : an.moveTo(X(0, 0), Y(0, 0));
      if (tipo === 0) for (let i = 0; i <= M; i++) { const k = i % 2 ? 0.9 : 0.1; i ? p.lineTo(X(i, k), Y(i, k)) : p.moveTo(X(i, k), Y(i, k)); }
      else if (tipo === 1) for (let i = 0; i < M; i += 4) {   // rombi, uno dentro l'altro
        for (const [a, b] of [[2, 0.4], [1, 0.18]]) { p.moveTo(X(i + 2 - a, 0.5), Y(i + 2 - a, 0.5)); p.lineTo(X(i + 2, 0.5 - b), Y(i + 2, 0.5 - b)); p.lineTo(X(i + 2 + a, 0.5), Y(i + 2 + a, 0.5)); p.lineTo(X(i + 2, 0.5 + b), Y(i + 2, 0.5 + b)); p.closePath(); }
      } else if (tipo === 2) for (const [k0, k1] of [[0.08, 0.46], [0.54, 0.92]]) for (let i = 0; i <= M; i++) { const k = i % 2 ? k1 : k0; i ? p.lineTo(X(i, k), Y(i, k)) : p.moveTo(X(i, k), Y(i, k)); }
      else {   // tacche e una riga di triangoli
        for (let i = 0; i < M; i += 2) { p.moveTo(X(i, 0.12), Y(i, 0.12)); p.lineTo(X(i, 0.42), Y(i, 0.42)); }
        for (let i = 0; i < M; i += 4) { p.moveTo(X(i, 0.9), Y(i, 0.9)); p.lineTo(X(i + 2, 0.55), Y(i + 2, 0.55)); p.lineTo(X(i + 4, 0.9), Y(i + 4, 0.9)); }
      }
      trFilo(g, an, hsl(18, 85, 52), w * (0.6 + 0.7 / n.z), al * 0.75);
      trFilo(g, p, hsl(th, tsat, tl), w * (0.5 + 0.6 / n.z), al);
    }
    g.globalCompositeOperation = 'lighter';
    const [vx, vy] = centro(99);
    luce(g, vx, vy, U * 0.2 * (1 + s.bassi * 0.5), 135, 0.5 * f); luce(g, vx, vy, U * 0.06 * (1 + s.colpo), 80, 0.9 * f);
    for (let q = 0; q < 40; q++) {   // lucciole e spore che ci vengono incontro
      const z = 0.8 + ((((hash(q * 1.7) * 8 - ts * 1.1) % 8) + 8) % 8), [x0, y0] = centro(z), a = hash(q * 5.1) * TAU + ts * 0.05, r = Rt / z * (0.2 + 0.5 * hash(q * 2.9));
      luce(g, x0 + Math.cos(a) * r * ex, y0 + Math.sin(a) * r, U * 0.02 / Math.pow(z, 0.7), q % 3 ? 140 : 50, f * clamp((8.6 - z) / 2, 0, 1) * 0.8);
    }
    // tre serpenti di luce che scendono a spirale lungo le pareti: la testa vicina, la coda nel buio
    for (let k = 0; k < 3; k++) {
      const fs = f * liscio((ts - 60.5 - k * 1.2) / 2.5);
      if (fs <= 0.01) continue;
      const zh = 1.75 + 0.3 * Math.sin(ts * 0.6 + k * 2), ver = k % 2 ? -1 : 1, hh = [125, 355, 48][k], pts = [];
      for (let i = 0; i <= 42; i++) {
        const u = i / 42, z = zh + u * 5, [x0, y0] = centro(z);
        const a = k * TAU / 3 + ver * (ts * 0.3 + u * 2.5) + Math.sin(u * 11 - ts * 3.4 + k) * 0.13 * (0.4 + u), r = Rt / z * 0.72;
        pts.push([x0 + Math.cos(a) * r * ex, y0 + Math.sin(a) * r, z]);
      }
      for (const [a, b] of [[0, 9], [9, 20], [20, 42]]) {
        const p = new Path2D();
        for (let i = a; i <= b; i++) i > a ? p.lineTo(pts[i][0], pts[i][1]) : p.moveTo(pts[i][0], pts[i][1]);
        neon(g, p, hsl(hh, 100, 60), Math.max(w * 0.7, U * 0.032 / pts[(a + b) >> 1][2]), fs * (0.6 + s.medi * 0.5));
      }
      g.globalCompositeOperation = 'lighter';
      for (let i = 1; i <= 42; i += 2) luce(g, pts[i][0], pts[i][1], U * 0.045 / pts[i][2], hh + (i % 4 === 1 ? 40 : -20), fs * 0.8);
      const [x0, y0] = pts[0], dl = Math.hypot(x0 - pts[1][0], y0 - pts[1][1]) || 1, dx = (x0 - pts[1][0]) / dl, dy = (y0 - pts[1][1]) / dl, hl = U * 0.085 / zh;
      const testa = new Path2D(), lingua = new Path2D(), tx = x0 + dx * hl * 1.3, ty = y0 + dy * hl * 1.3;
      testa.moveTo(tx, ty); testa.lineTo(x0 - dy * hl * 0.55, y0 + dx * hl * 0.55); testa.lineTo(x0 - dx * hl * 0.3, y0 - dy * hl * 0.3); testa.lineTo(x0 + dy * hl * 0.55, y0 - dx * hl * 0.55); testa.closePath();
      const li = 0.5 + 0.5 * Math.sin(ts * 7 + k * 2);
      lingua.moveTo(tx, ty); lingua.lineTo(tx + dx * hl * 0.6 * li, ty + dy * hl * 0.6 * li);
      for (const sg of [-1, 1]) { lingua.moveTo(tx + dx * hl * 0.6 * li, ty + dy * hl * 0.6 * li); lingua.lineTo(tx + (dx * 0.95 - sg * dy * 0.25) * hl * li, ty + (dy * 0.95 + sg * dx * 0.25) * hl * li); }
      g.fillStyle = hsl(hh, 100, 50, 0.25 * fs); g.fill(testa);
      neon(g, testa, hsl(hh, 100, 66), w, fs); trFilo(g, lingua, hsl(0, 100, 62), w * 0.7, fs);
      g.globalCompositeOperation = 'lighter';
      for (const sg of [-1, 1]) luce(g, x0 + dx * hl * 0.5 - sg * dy * hl * 0.24, y0 + dy * hl * 0.5 + sg * dx * hl * 0.24, hl * 0.3, 55, fs);
    }
    // le radici che pendono dall'alto all'ingresso, e che restano indietro mentre si scende
    const fr = f * tra(s, 59, 61) * (1 - tra(s, 66, 71));
    if (fr > 0.01) {
      const p = new Path2D(), su = -tra(s, 62, 71) * A * 0.8, punte = [];
      const ramo = (x, y, a, n, l, seme) => {
        p.moveTo(x, y);
        for (let i = 0; i < n; i++) {
          a += (rumore(seme + i * 0.55, ts * 0.12) - 0.5) * 1.1; a = lerp(a, Math.PI / 2, 0.12);
          x += Math.cos(a) * l; y += Math.sin(a) * l; l *= 0.94; p.lineTo(x, y);
          if (seme < 100 && (i === 3 || i === 7 || i === 10)) { ramo(x, y, a + (i % 2 ? 0.8 : -0.8), 6, l * 0.8, seme + 100 + i * 9); p.moveTo(x, y); }
        }
        punte.push([x, y]);
      };
      for (let q = 0; q < 9; q++) ramo(L * (0.04 + 0.92 * (q + hash(q * 2.2) * 0.8) / 9), su - A * 0.02, Math.PI / 2 + (hash(q * 3.1) - 0.5) * 0.6, 15, A * (0.05 + 0.03 * hash(q * 1.3)), q * 7.7);
      trFilo(g, p, hsl(95, 55, 64), w, fr * 0.9);
      g.globalCompositeOperation = 'lighter';
      for (const [x, y] of punte) luce(g, x, y, U * 0.012 * (1 + s.alti * 2), 110, fr * 0.8);
    }
    g.globalCompositeOperation = 'source-over';
  }
  // il mondo di sopra: aurora, gli antenati in cerchio, la scala di stelle
  function sciAlto(g, L, A, s, f, w) {
    const U = Math.min(L, A), cx = L / 2, ts = s.ts, T = (a, b) => tra(s, a, b);
    const cielo = g.createLinearGradient(0, 0, 0, A);
    cielo.addColorStop(0, hsl(252, 60, 4)); cielo.addColorStop(0.7, hsl(215, 60, 9)); cielo.addColorStop(1, hsl(185, 60, 14));
    g.globalAlpha = f; g.fillStyle = cielo; g.fillRect(0, 0, L, A); g.globalAlpha = 1;
    trStelle(g, L, A * 0.8, s, 120, f, 190, 41);
    // l'aurora: tre tende di luce fatte di raggi verticali
    g.lineCap = 'butt';
    for (let k = 0; k < 3; k++) {
      const cl = [new Path2D(), new Path2D(), new Path2D(), new Path2D(), new Path2D()], orlo = new Path2D(), nR = 160, y0 = A * (0.4 + k * 0.075);
      for (let i = 0; i <= nR; i++) {
        const x = (i + (hash(i * 1.3 + k * 50) - 0.5) * 0.8) / nR * L, q = x / U;
        const y = y0 + Math.sin(q * 2.1 + ts * 0.35 + k * 2) * A * 0.05 + Math.sin(q * 5.3 - ts * 0.5 + k) * A * 0.02;
        const b = clamp(1.5 * rumore(q * 2.6 + k * 9, ts * 0.3 + k * 4) * (0.75 + 0.25 * rumore(q * 11 + k * 5, ts * 0.7)) * (0.75 + s.medi * 0.7), 0, 0.999);
        i ? orlo.lineTo(x, y) : orlo.moveTo(x, y);
        const p = cl[Math.floor(b * 5)]; p.moveTo(x, y); p.lineTo(x, y - A * 0.44 * (0.7 + 0.3 * b));
      }
      const gr = g.createLinearGradient(0, y0 + A * 0.07, 0, y0 - A * 0.4);
      gr.addColorStop(0, hsl(138 - k * 12, 100, 55, 0.5)); gr.addColorStop(0.28, hsl(165 + k * 10, 100, 55, 0.26)); gr.addColorStop(0.66, hsl(285, 100, 60, 0.1)); gr.addColorStop(1, hsl(300, 100, 60, 0));
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = gr; g.lineWidth = L / nR * 3.4;
      cl.forEach((p, c) => { g.globalAlpha = Math.min(1, f * (0.07 + c * 0.17) * (0.8 + s.bassi * 0.5)); g.stroke(p); });
      g.globalAlpha = 1;
      g.lineCap = 'round'; trFilo(g, orlo, hsl(135 - k * 10, 100, 70), w * 0.8, f * (0.45 + s.alti * 0.6)); g.lineCap = 'butt';
    }
    g.lineCap = 'round'; g.globalCompositeOperation = 'source-over';
    // un mare di nuvole sotto i piedi
    const yC = A * 0.72, nuv = new Path2D();
    for (let k = 0; k < 7; k++) for (let i = 0; i <= 48; i++) {
      const x = i / 48 * L, y = yC + A * 0.045 * k * (1 + k * 0.12) + Math.sin(x / U * (3 + k) + ts * (0.2 + k * 0.05) + k * 2) * U * 0.008 * (1 + k * 0.5);
      i ? nuv.lineTo(x, y) : nuv.moveTo(x, y);
    }
    trFilo(g, nuv, hsl(195, 70, 66), w * 0.6, f * 0.4);
    // gli antenati: figure di luce in cerchio, per mano; dietro, davanti, e in mezzo la scala
    const RX = Math.min(L * 0.36, U * 0.6), RY = U * 0.1, n = 9, ant = [], mani = new Path2D();
    for (let i = 0; i < n; i++) { const th = i * TAU / n + ts * 0.11, z = Math.sin(th); ant.push({ i, z, x: cx + Math.cos(th) * RX, y: yC + z * RY + U * 0.03, h: U * 0.3 * (1 + 0.24 * z) * liscio((ts - 73 - i * 0.5) / 2.5) }); }
    const mano = (a, lato) => [a.x + lato * 0.2 * a.h, a.y - 0.52 * a.h];
    for (let i = 0; i < n; i++) { const a = ant[i], b = ant[(i + 1) % n]; if (a.h < 1 || b.h < 1) continue; const la = Math.sign(b.x - a.x) || 1, [x1, y1] = mano(a, la), [x2, y2] = mano(b, -la); mani.moveTo(x1, y1); mani.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + U * 0.02, x2, y2); }
    trFilo(g, mani, hsl(50, 90, 72), w * 0.6, f * 0.6);
    const antenato = a => {
      if (a.h < 1) return;
      const { x, y, h, i } = a, p = new Path2D(), veste = new Path2D(), aur = new Path2D(), hh = 40 + i * 17, sw = Math.sin(ts * 0.8 + i * 1.7) * 0.03 * h;
      const fl = f * (0.75 + 0.25 * a.z) * (0.75 + s.v[(i * 5 + 2) % 48] * 0.6);
      veste.moveTo(x - 0.03 * h, y - 0.8 * h);
      veste.bezierCurveTo(x - 0.13 * h, y - 0.78 * h, x - 0.03 * h, y - 0.42 * h, x - 0.15 * h + sw, y);
      veste.quadraticCurveTo(x + sw * 0.5, y + 0.05 * h, x + 0.15 * h + sw, y);
      veste.bezierCurveTo(x + 0.03 * h, y - 0.42 * h, x + 0.13 * h, y - 0.78 * h, x + 0.03 * h, y - 0.8 * h);
      veste.closePath();
      p.ellipse(x, y - 0.87 * h, 0.04 * h, 0.054 * h, 0, 0, TAU);
      for (const q of [-1, 0, 1]) { p.moveTo(x + q * 0.02 * h, y - 0.74 * h); p.bezierCurveTo(x + q * 0.05 * h, y - 0.5 * h, x + q * 0.015 * h, y - 0.3 * h, x + q * 0.085 * h + sw, y - 0.01 * h); }   // pieghe
      for (const sg of [-1, 1]) { p.moveTo(x + sg * 0.07 * h, y - 0.75 * h); p.quadraticCurveTo(x + sg * 0.17 * h, y - 0.7 * h, x + sg * 0.2 * h, y - 0.52 * h); }   // braccia
      for (let q = -2; q <= 2; q++) { const x0 = x + q * 0.06 * h + sw; p.moveTo(x0, y + 0.025 * h); p.quadraticCurveTo(x0 + Math.sin(ts * 1.5 + q + i) * 0.025 * h, y + 0.08 * h, x0 + sw * 0.6, y + 0.14 * h); }   // fili di luce sotto l'orlo
      cerchio(aur, x, y - 0.87 * h, 0.105 * h); aur.moveTo(x - 0.15 * h, y - 0.87 * h); aur.arc(x, y - 0.87 * h, 0.15 * h, Math.PI, TAU);
      g.fillStyle = hsl(hh, 100, 70, 0.07 * fl); g.globalCompositeOperation = 'lighter'; g.fill(veste);
      trFilo(g, veste, hsl(hh, 85, 72), w * 0.8, fl * 0.9); trFilo(g, p, hsl(hh + 15, 90, 78), w * 0.55, fl * 0.75); trFilo(g, aur, hsl(hh + 30, 100, 78), w * 0.5, fl * 0.5);
      g.globalCompositeOperation = 'lighter';
      luce(g, x, y - 0.87 * h, 0.17 * h, hh, fl * 0.7); luce(g, x, y - 0.62 * h, 0.1 * h * (1 + s.colpo), hh + 40, fl * 0.9); luce(g, x, y - 0.4 * h, 0.5 * h, hh, fl * 0.16);
      for (let q = 0; q < 5; q++) { const an = Math.PI * (1.15 + q * 0.175), tw = 0.5 + 0.5 * Math.sin(ts * 2 + q + i); luce(g, x + Math.cos(an) * 0.15 * h, y - 0.87 * h + Math.sin(an) * 0.15 * h, 0.022 * h * (1 + tw), hh + 60, fl * (0.4 + 0.5 * tw)); }
      g.globalCompositeOperation = 'source-over';
    };
    ant.sort((a, b) => a.z - b.z);
    for (const a of ant) if (a.z < 0) antenato(a);
    // la scala di stelle: due montanti che si stringono verso l'alto, pioli di luce, anime che salgono
    {
      const uL = T(75, 82), yB = yC + U * 0.02, yT = A * 0.05, NP = 17, mont = new Path2D(), pioli = new Path2D(), pos = [];
      const pt = v => { const e = 1 - Math.pow(1 - v, 1.7); return [lerp(yB, yT, e), lerp(U * 0.08, U * 0.012, e)]; };
      for (let i = 0; i < NP; i++) { const v = i / (NP - 1); if (v > uL) break; const [y, hw] = pt(v); pos.push([y, hw, i]); pioli.moveTo(cx - hw, y); pioli.lineTo(cx + hw, y); }
      for (const sg of [-1, 1]) for (let q = 0; q <= 24; q++) { const [y, hw] = pt(q / 24 * uL); q ? mont.lineTo(cx + sg * hw, y) : mont.moveTo(cx + sg * hw, y); }
      g.globalCompositeOperation = 'lighter';
      const col = g.createLinearGradient(0, yB, 0, yT); col.addColorStop(0, hsl(50, 100, 70, 0.1 * f * uL)); col.addColorStop(1, hsl(190, 100, 70, 0));
      g.fillStyle = col; g.beginPath(); g.moveTo(cx - U * 0.11, yB); g.lineTo(cx + U * 0.11, yB); g.lineTo(cx + U * 0.02, yT); g.lineTo(cx - U * 0.02, yT); g.fill();
      trFilo(g, mont, hsl(52, 90, 72), w * 0.6, f * 0.55); trFilo(g, pioli, hsl(46, 100, 72), w * 0.7, f * 0.7);
      g.globalCompositeOperation = 'lighter';
      for (const [y, hw, i] of pos) { const tw = 0.5 + 0.5 * Math.sin(ts * 2.6 - i * 0.6), r = U * 0.02 * (1 - i / NP * 0.55) * (0.8 + tw * 0.7 + s.colpo * 0.4); luce(g, cx - hw, y, r, 50, f * (0.5 + 0.5 * tw)); luce(g, cx + hw, y, r, 50, f * (0.5 + 0.5 * tw)); }
      for (let q = 0; q < 6; q++) { const v = ((ts * 0.1 + q / 6) % 1) * uL, [y, hw] = pt(v); luce(g, cx + Math.sin(ts * 1.3 + q * 2) * hw * 0.6, y, U * 0.022 * (1 - v * 0.5), 180 + q * 20, f * Math.sin(Math.PI * v / Math.max(uL, 0.01)) * 0.9); }
      const us = T(81, 83.5);
      if (us > 0) { const ra = new Path2D(), l = U * 0.09 * us * (1 + s.colpo * 0.3); for (let q = 0; q < 8; q++) { const a = q * TAU / 8 + Math.PI / 8 * (q % 2 ? 0 : 0), ll = q % 2 ? l * 0.45 : l; ra.moveTo(cx, yT); ra.lineTo(cx + Math.cos(a) * ll, yT + Math.sin(a) * ll); } trFilo(g, ra, hsl(55, 100, 80), w * 0.7, f * us); g.globalCompositeOperation = 'lighter'; luce(g, cx, yT, U * 0.09 * us * (1 + s.bassi), 55, f * us); }
      g.globalCompositeOperation = 'source-over';
    }
    for (const a of ant) if (a.z >= 0) antenato(a);
  }

  scena({
    id: 'sciamano', nome: 'Il viaggio dello sciamano', tema: 'Psichedelia',
    storia: [['Il fuoco nella steppa', 14], ['Il tamburo', 14], ['Gli spiriti animali', 15], ["Il volo dell'aquila", 15], ['Il mondo di sotto', 14], ['Il mondo di sopra', 14], ["Il ritorno all'alba", 14]],
    foto: 38,
    disegna(g, L, A, s, st) {
      const U = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, U * 0.0026), T = (a, b) => tra(s, a, b), o = sciLuoghi(L, A);
      if (!st.onde) st.onde = [];
      sfondo(g, L, A, s, '#030210', 0.45);
      // ---- la steppa: atti I-III, e di nuovo all'alba nel VII ----
      const steppa = ts < 60 ? (1 - 0.74 * T(13.5, 16) * (1 - T(27.6, 29.6))) * (1 - T(43, 46.2)) : T(85.5, 88.5);
      if (steppa > 0.01) {
        const zoom = ts < 60 ? 1 + 0.05 * (1 - T(0, 12)) + 1.2 * T(13, 16.5) * (1 - T(27.4, 30.2)) : 1;   // nel II lo sguardo si stringe sul tamburo
        const giu = ts < 60 ? T(43, 46.5) * A * 0.8 : (1 - T(85.5, 89.5)) * A * 0.4;   // lo sguardo si alza (IV) e ridiscende (VII)
        const fuoco = ts < 60 ? lerp(0.45, 1, T(0, 6)) + 0.15 * T(28, 31) : lerp(0.6, 0.24, T(88, 96));
        g.save(); g.translate(o.dx, o.dy + giu); g.scale(zoom, zoom); g.translate(-o.dx, -o.dy);
        sciSteppa(g, L, A, s, steppa, fuoco, ts > 60 ? T(88.5, 99.5) : 0, o, w / zoom);
        g.restore();
        if (ts > 87) {   // l'aquila lontana nel cielo dell'alba
          const u = T(88, 100), ex = L * (0.5 + 0.3 * u), ey = A * (0.3 - 0.12 * u) + Math.sin(ts * 0.8) * U * 0.01, sc = U * lerp(0.065, 0.036, u);
          const rot = 0.95 + 0.2 * Math.sin(ts * 0.5), c = Math.cos(rot), sn = Math.sin(rot), ali = 1 - 0.2 * (0.5 + 0.5 * Math.sin(ts * 3)), p = new Path2D(), fa = T(88, 90.5) * steppa;
          SCI_AQUILA.c.forEach(([a, b], i) => { const x = ex + (a * ali * c - b * sn) * sc, y = ey + (a * ali * sn + b * c) * sc; i ? p.lineTo(x, y) : p.moveTo(x, y); });
          p.closePath(); g.fillStyle = hsl(260, 40, 7, 0.85 * fa); g.fill(p); trFilo(g, p, hsl(40, 100, 72), w * 0.5, fa * 0.85);
        }
      }
      // ---- atto II: il grande tamburo esce dalle mani dello sciamano ----
      const tamb = ts < 32 ? T(14, 16.5) * (1 - T(27.6, 29.6)) : 0;
      if (tamb > 0.01) { const k = T(14, 17) * (1 - T(27.6, 30)); sciTamburo(g, lerp(o.dx, cx, k), lerp(o.dy, cy + U * 0.01, k), lerp(U * 0.05, U * 0.36, k), s, tamb, st, w); }
      // ---- atto IV: il volo ----
      const volo = ts > 43 && ts < 60 ? T(43.5, 46.5) * (1 - T(57, 59.6)) : 0;
      if (volo > 0.01) sciVolo(g, L, A, s, volo, w);
      // ---- atto III: lupo e orso girano attorno al fuoco ----
      if (ts > 28 && ts < 45) {
        const esce = 1 - T(42, 44.8), RX = Math.min(L * 0.36, U * 0.6), RY = U * 0.12, yc = A * 0.57, th0 = 0.6 + (ts - 28) * 0.27;
        [[SCI_LUPO, 0, 200, 28.4, 1], [SCI_ORSO, 2.4, 34, 31, 1.22]].map(([fig, da, hh, t0, gr]) => ({ fig, hh, t0, gr, th: th0 + da, z: Math.sin(th0 + da) }))
          .sort((a, b) => a.z - b.z).forEach(q => sciSpirito(g, q.fig, cx + Math.cos(q.th) * RX, yc + q.z * RY - Math.abs(Math.sin(ts * 4 + q.gr * 9)) * U * 0.006,
            U * 0.14 * q.gr * (1 + 0.22 * q.z), clamp(-q.z * 7, -1, 1) || 0.01, 0, T(q.t0, q.t0 + 3), q.hh, esce * (0.25 + 0.75 * clamp(Math.abs(q.z) * 7, 0, 1)), s, w));
      }
      // ---- l'aquila: nasce nel III sopra il fuoco, nel IV vola davanti a noi, poi si tuffa nella terra ----
      if (ts > 33.4 && ts < 59.5) {
        const the = 3.7 - (ts - 33.5) * 0.3, RXe = Math.min(L * 0.3, U * 0.5), k = T(42.5, 46.5), tuffo = T(56.6, 59.4);
        const x3 = cx + Math.cos(the) * RXe, y3 = A * 0.25 + Math.sin(the) * U * 0.07, r3 = Math.atan2(-Math.cos(the) * U * 0.07, Math.sin(the) * RXe) + Math.PI / 2;
        const x4 = cx + Math.sin(ts * 0.23) * U * 0.1, y4 = A * 0.73 + Math.sin(ts * 0.9) * U * 0.012, r4 = Math.cos(ts * 0.23) * 0.13;
        const x = lerp(lerp(x3, x4, k), cx, tuffo), y = lerp(lerp(y3, y4, k), cy, tuffo), sc = lerp(lerp(U * 0.12, U * 0.3, k), U * 0.02, tuffo);
        const rot = lerp(Math.atan2(Math.sin(r3), Math.cos(r3)), r4, k), ali = 1 - 0.1 * k * (0.5 + 0.5 * Math.sin(ts * 2.4));
        if (k > 0.3) {   // polvere di stelle dalle punte delle ali
          g.globalCompositeOperation = 'lighter';
          for (const sg of [-1, 1]) for (let q = 0; q < 9; q++) { const u = (ts * 0.8 + q / 9 + (sg > 0 ? 0.05 : 0)) % 1; luce(g, x + sg * sc * ali * (0.98 - u * 0.1) + Math.sin(u * 9 + q) * sc * 0.03, y - sc * 0.2 + u * sc * 0.9, sc * 0.045 * (1 - u * 0.5), 46 + q * 5, (1 - u) * k * (1 - tuffo) * 0.8); }
          g.globalCompositeOperation = 'source-over';
        }
        sciSpirito(g, SCI_AQUILA, x, y, sc, ali, rot, T(33.5, 36.5), 46, 1 - tuffo, s, w);
      }
      // ---- atto V: il mondo di sotto ----
      const sotto = ts > 56 && ts < 74 ? T(57.2, 60) * (1 - T(71.8, 73.4)) : 0;
      if (sotto > 0.01) sciGrotta(g, L, A, s, sotto, w, lerp(0.2, 1, T(57, 60.5)));
      // ---- atto VI: il mondo di sopra (ci si arriva attraverso la luce in fondo al pozzo) ----
      const sopra = ts > 70 && ts < 89 ? T(72.3, 74.3) * (1 - T(85.2, 87.8)) : 0;
      if (sopra > 0.01) sciAlto(g, L, A, s, sopra, w);
      const lampo = Math.exp(-Math.pow((ts - 72.8) / 0.75, 2));
      if (lampo > 0.01) { g.globalCompositeOperation = 'lighter'; luce(g, cx, cy, Math.max(L, A) * 0.95 * lampo, 150, lampo); }
      g.globalCompositeOperation = 'source-over';
    },
  });
}
