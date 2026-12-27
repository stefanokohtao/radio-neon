// Radio Neon · visual «Mistica» (16/12/2026): I dervisci rotanti, La ruota dello zodiaco
// Due viaggi in sette atti. Quasi tutto si disegna in funzione di s.ts, così anteprime, salti e provini vedono il momento giusto.
// Velocità: i disegni fitti che non cambiano forma (danzatori visti dall'alto, cupola, rosa, lembo, glifi, rosette…) stanno su
// «tele pronte» (ciTela) e si ristampano; la mediana del provino non basta a giudicare, perché il Mac rimanda il disegno vero.
'use strict';
{
  // ---------------- attrezzi (solo di questo file) ----------------
  // filo di luce leggero: due passate (alone stretto e colore); per le tante linee lunghe costa meno di neon
  const ciFilo = (g, p, col, w, forza) => {
    if (forza <= 0.01) return;
    const op = g.globalCompositeOperation;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = col;
    g.globalAlpha = Math.min(1, 0.26 * forza); g.lineWidth = w * 3.2; g.stroke(p);
    g.globalAlpha = Math.min(1, 0.9 * forza); g.lineWidth = w; g.stroke(p);
    g.globalAlpha = 1; g.globalCompositeOperation = op;
  };
  // stelle lontane, sempre le stesse per lo stesso seme, in un rettangolo L×A
  const ciStelle = (g, L, A, s, n, forza, h, seme) => {
    if (forza <= 0.01) return;
    const u = Math.min(L, A);
    for (let i = 0; i < n; i++) {
      const k = i + seme * 1000, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(k * 1.7) * 2.5) + k);
      luce(g, hash(k * 3.1) * L, hash(k * 7.3) * A, u * (0.004 + 0.008 * hash(k * 1.3)) * (0.8 + s.alti * tw), h + hash(k * 5.9) * 70, forza * (0.2 + 0.6 * tw));
    }
  };
  // traccia solo la parte k (0-1) di una spezzata e dice dov'è la punta
  const ciTraccia = (p, pts, k, chiusa = false) => {
    const n = pts.length, m = chiusa ? n : n - 1, lung = [];
    let tot = 0;
    for (let i = 0; i < m; i++) { const a = pts[i], b = pts[(i + 1) % n], d = Math.hypot(b[0] - a[0], b[1] - a[1]); lung.push(d); tot += d; }
    let resto = clamp(k, 0, 1) * tot, punta = pts[0];
    p.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < m; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      if (resto >= lung[i]) { p.lineTo(b[0], b[1]); resto -= lung[i]; punta = b; continue; }
      const q = resto / lung[i];
      punta = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; p.lineTo(punta[0], punta[1]);
      break;
    }
    return punta;
  };
  // arco di cerchio tracciato per la parte k (0-1) partendo dall'angolo a0; dice dov'è la punta
  const ciArco = (p, x, y, r, a0, k, verso = 1) => {
    const a1 = a0 + verso * clamp(k, 0, 1) * TAU;
    p.moveTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); p.arc(x, y, r, a0, a1, verso < 0);
    return [x + Math.cos(a1) * r, y + Math.sin(a1) * r];
  };
  // angolo di ciò che comincia a girare piano e in T secondi arriva a «vel» radianti al secondo
  const ciGiro = (t, vel, T) => t <= 0 ? 0 : t < T ? vel * t * t / (2 * T) : vel * (t - T / 2);
  const ciMolla = k => { const q = clamp(k, 0, 1) - 1; return Math.max(0.001, 1 + 2.7 * q * q * q + 1.7 * q * q); };
  // stella {n/k} di raggio R: n segmenti [x1,y1,x2,y2] (ogni punta unita a quella k posti più avanti)
  const ciStella = (x, y, R, n, k, rot = 0) => {
    const seg = [];
    for (let i = 0; i < n; i++) {
      const a = rot + i * TAU / n, b = rot + (i + k) * TAU / n;
      seg.push([x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(b) * R, y + Math.sin(b) * R]);
    }
    return seg;
  };
  // disegna la parte k (0-1) di un elenco di segmenti, uno dopo l'altro; torna la punta (o null se ha finito)
  const ciSegmenti = (p, seg, k = 1) => {
    const q = clamp(k, 0, 1) * seg.length;
    let punta = null;
    for (let i = 0; i < seg.length; i++) {
      const f = clamp(q - i, 0, 1);
      if (f <= 0) break;
      const [a, b, c, d] = seg[i], x = a + (c - a) * f, y = b + (d - b) * f;
      p.moveTo(a, b); p.lineTo(x, y);
      if (f < 1) punta = [x, y];
    }
    return punta;
  };
  // petalo a punta dal cerchio r1 al cerchio r2 (anche verso dentro), centrato sull'angolo a, largo 2d
  const ciPetalo = (p, r1, r2, a, d) => {
    const pol = (r, t) => [Math.cos(t) * r, Math.sin(t) * r], rm = r1 + (r2 - r1) * 0.85;
    const [x1, y1] = pol(r1, a - d), [xt, yt] = pol(r2, a), [x2, y2] = pol(r1, a + d), [ax, ay] = pol(rm, a - d * 0.8), [bx, by] = pol(rm, a + d * 0.8);
    p.moveTo(x1, y1); p.quadraticCurveTo(ax, ay, xt, yt); p.quadraticCurveTo(bx, by, x2, y2);
  };
  // Tele pronte. Tracciare tante curve a ogni fotogramma costa troppo (misurato a 1600×900 facendo finire davvero il disegno:
  // 25-35 ms con i danzatori, la cupola e la rosa tracciati dal vivo). Ciò che non cambia forma si disegna una volta sola su una
  // tela a parte, tenuta in st, e poi si ristampa (anche girato o ingrandito): stampare costa quasi niente.
  // lw×lh = misura del disegno in punti, con lo zero al centro; «massimo» = lato più lungo in pixel (oltre, si ingrandisce stampando).
  // Si rifà quando cambia la «firma». Senza «disegna» torna la tela vuota, da riempire un po' alla volta (c._d = appunti).
  const ciTela = (st, chiave, firma, lw, lh, massimo, disegna) => {
    const tt = st.tele || (st.tele = {});
    let c = tt[chiave];
    if (c && c._firma === firma) return c;
    if (!c) c = tt[chiave] = document.createElement('canvas');
    const k = Math.min(1, massimo / Math.max(lw, lh));
    c.width = Math.max(2, Math.ceil(lw * k)); c.height = Math.max(2, Math.ceil(lh * k));
    c._firma = firma; c._lw = lw; c._lh = lh; c._d = {};
    const x = c.getContext('2d');
    x.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); x.lineCap = 'round'; x.lineJoin = 'round'; x.globalCompositeOperation = 'lighter';
    if (disegna) disegna(x);
    return c;
  };
  // stampa una tela col centro in (x,y), girata di rot e ingrandita k volte (g in modo 'lighter')
  const ciStampa = (g, c, x, y, alfa, rot = 0, k = 1) => {
    if (alfa <= 0.004) return;
    g.save(); g.translate(x, y);
    if (rot) g.rotate(rot);
    if (k !== 1) g.scale(k, k);
    g.globalAlpha = Math.min(1, alfa); g.drawImage(c, -c._lw / 2, -c._lh / 2, c._lw, c._lh);
    g.restore();
  };
  // butta le tele che non servono più (tutte, o quelle il cui nome comincia così)
  const ciButta = (st, inizio = '') => { for (const k in st.tele || {}) if (k.startsWith(inizio)) { st.tele[k].width = st.tele[k].height = 0; delete st.tele[k]; } };

  // ---------------- il derviscio ----------------
  // Un modello in 3D fatto di fili di luce (Y in su, altezza 1 = H), girato di «giro» attorno al suo asse e guardato con
  // l'inclinazione k (0,25 = di fianco … 1 = dall'alto). ap = gonna aperta 0-1, br = braccia aperte 0-1 (da incrociate sul petto
  // a una mano al cielo e una alla terra). Aggiunge le linee a P e torna dove sono le mani e il capo.
  const ciFogli = () => ({ dav: new Path2D(), die: new Path2D(), orlo: new Path2D(), corpo: new Path2D(), velo: new Path2D(), pieno: new Path2D() });
  const ciDerviscio = (P, x, y, H, giro, k, ap, br, t, fine) => {
    const hv = Math.sqrt(Math.max(0, 1 - k * k)), c = Math.cos(giro), sn = Math.sin(giro);
    const pr = (X, Y, Z) => [x + (X * c + Z * sn) * H, y - Y * hv * H + (Z * c - X * sn) * k * H];
    const nP = fine ? 20 : 12, nO = nP * (fine ? 5 : 3), Rr = lerp(0.085, 0.41, ap), Yr = lerp(0.02, 0.21, ap), Yv = 0.53, Rv = 0.036, rit = 0.55 * ap;
    // un punto dell'orlo: smerlato, in ritardo sul giro, con l'onda della stoffa che vola
    const orlo = a => {
      const b = a - rit, r = Rr * (1 + 0.06 * ap * Math.cos(nP * a)), yy = Yr + ap * (0.035 * Math.sin(3 * b + t * 4.5) + 0.01 * Math.sin(5 * b - t * 3));
      return pr(Math.cos(b) * r, yy, Math.sin(b) * r);
    };
    for (let i = 0; i <= nO; i++) {
      const q = orlo(i / nO * TAU);
      if (i) { P.orlo.lineTo(q[0], q[1]); P.velo.lineTo(q[0], q[1]); } else { P.orlo.moveTo(q[0], q[1]); P.velo.moveTo(q[0], q[1]); }
    }
    for (let i = 0; i < nP; i++) {   // le pieghe: una campana dalla vita all'orlo
      const a = i / nP * TAU, b = a - rit * 0.45, rm = lerp(Rv, Rr, 0.7), p0 = pr(Math.cos(a) * Rv, Yv, Math.sin(a) * Rv), p1 = orlo(a);
      const pm = pr(Math.cos(b) * rm, lerp(Yv, Yr, 0.1), Math.sin(b) * rm), pp = Math.sin(b) * c - Math.cos(b) * sn > 0 ? P.dav : P.die;
      pp.moveTo(p0[0], p0[1]); pp.quadraticCurveTo(pm[0], pm[1], p1[0], p1[1]);
    }
    const linea = (...pt) => pt.forEach((q, i) => { const z = pr(q[0], q[1], q[2]); i ? P.corpo.lineTo(z[0], z[1]) : P.corpo.moveTo(z[0], z[1]); });
    const S = [[0.078, 0.8, 0], [0, 0.8, 0.045], [-0.078, 0.8, 0], [0, 0.8, -0.045]], V = [[0.04, Yv, 0], [0, Yv, 0.036], [-0.04, Yv, 0], [0, Yv, -0.036]];
    linea(...S, S[0]); linea(...V, V[0]);
    for (let i = 0; i < 4; i++) linea(S[i], V[i]);
    linea(S[0], [0, 0.64, 0.045], S[2]);   // lo scollo della giacca
    // le braccia, con la manica
    const mix = (a, b) => [lerp(a[0], b[0], br), lerp(a[1], b[1], br), lerp(a[2], b[2], br)];
    const gD = mix([0.09, 0.66, 0.06], [0.17, 0.87, 0]), mD = mix([-0.04, 0.77, 0.075], [0.225, 1.0, 0]);
    const gS = mix([-0.09, 0.66, 0.06], [-0.18, 0.745, 0]), mS = mix([0.04, 0.745, 0.08], [-0.275, 0.665, 0]);
    linea(S[0], gD, mD, [mD[0] + 0.03 * br, mD[1] + 0.012, mD[2]]);
    linea([0.07, 0.765, 0], [gD[0], gD[1] - 0.04, gD[2]], [mD[0] - 0.006, mD[1] - 0.02, mD[2]]);
    linea(S[2], gS, mS, [mS[0] - 0.03 * br, mS[1] - 0.014, mS[2]]);
    linea([-0.07, 0.765, 0], [gS[0], gS[1] - 0.04, gS[2]], [mS[0] + 0.006, mS[1] - 0.02, mS[2]]);
    // il capo un po' reclinato e l'alto copricapo
    const capo = pr(0.012, 0.862, 0), c0 = pr(0.016, 0.893, 0), c1 = pr(0.026, 1.03, 0), r0 = 0.03 * H, r1 = 0.026 * H;
    linea([0, 0.8, 0], [0.008, 0.83, 0]);
    cerchio(P.corpo, capo[0], capo[1], 0.034 * H);
    for (const pp of [P.corpo, P.pieno]) {
      pp.moveTo(c0[0] - r0, c0[1]); pp.lineTo(c1[0] - r1, c1[1]);
      pp.ellipse(c1[0], c1[1], r1, Math.max(0.4, r1 * k), 0, Math.PI, TAU); pp.lineTo(c0[0] + r0, c0[1]);
      pp.ellipse(c0[0], c0[1], r0, Math.max(0.4, r0 * k), 0, 0, Math.PI);
    }
    P.corpo.moveTo(c1[0] + r1, c1[1]); P.corpo.ellipse(c1[0], c1[1], r1, Math.max(0.4, r1 * k), 0, 0, Math.PI);
    cerchio(P.pieno, capo[0], capo[1], 0.034 * H);
    [S[0], S[1], S[2], V[2], V[1], V[0]].forEach((q, i) => { const z = pr(q[0], q[1], q[2]); i ? P.pieno.lineTo(z[0], z[1]) : P.pieno.moveTo(z[0], z[1]); });
    P.pieno.closePath();
    if (ap > 0.35 && hv > 0.4) for (const q of [-1, 1]) {   // sotto la gonna aperta si vedono le gambe
      const a = pr(q * 0.022, Yr + 0.03, 0), b = pr(q * 0.03, 0.01, 0.01 * q), d = pr(q * 0.03, 0, 0.06);
      P.die.moveTo(a[0], a[1]); P.die.lineTo(b[0], b[1]); P.die.lineTo(d[0], d[1]);
    }
    return { su: pr(mD[0], mD[1], mD[2]), giu: pr(mS[0], mS[1], mS[2]), capo };
  };
  // dipinge i fogli di uno o più dervisci: hG colore della gonna, hC del corpo (g in modo 'lighter')
  const ciDipingi = (g, P, w, hG, hC, f, medi, bassi) => {
    if (f <= 0.01) return;
    g.fillStyle = hsl(hG, 70, 78, 0.07 * f); g.fill(P.velo);
    g.fillStyle = hsl(hC, 90, 60, 0.2 * f); g.fill(P.pieno);
    ciFilo(g, P.die, hsl(hG, 60, 66), w * 0.6, 0.4 * f);
    neon(g, P.dav, hsl(hG, 55, 80), w * 0.75, f * (0.6 + medi * 0.5), false);
    neon(g, P.orlo, hsl(hG, 85, 72), w, f * (0.75 + bassi * 0.6));
    neon(g, P.corpo, hsl(hC, 80, 76), w * 0.85, f * 0.9);
  };
  // il danzatore visto dall'alto non cambia forma, gira soltanto: una tela pronta per ogni colore di gonna
  const ciDanzatore = (st, hG, H, w, fine) => ciTela(st, 'dan' + hG + (fine ? 'f' : ''), H + '|' + w, H * 1.02 + w * 9, H * 1.02 + w * 9, 1024, x => {
    const P = ciFogli();
    ciDerviscio(P, 0, 0, H, 0, 1, 1, 1, 0, fine); ciDipingi(x, P, w, hG, 40, 1, 0.5, 0.45);
  });
  // la lanterna appesa (misure in parti di u, dal gancio in giù)
  const CI_LANTERNA = [[[0, 0], [0, 0.07]], [[0, 0.07], [-0.009, 0.082], [0.009, 0.082], [0, 0.07]],
    [[-0.009, 0.082], [-0.019, 0.102], [-0.013, 0.128], [0.013, 0.128], [0.019, 0.102], [0.009, 0.082]],
    [[0, 0.082], [0, 0.128]], [[-0.019, 0.102], [0.019, 0.102]], [[-0.013, 0.128], [0, 0.142], [0.013, 0.128]], [[0, 0.142], [0, 0.158]]];
  const CI_ORBITE = [[5, 0.175, 0.4, 178], [8, 0.285, 0.27, 325], [11, 0.395, 0.19, 48]];   // [dervisci, raggio, giri, colore]
  const CI_ROSA = [[6, 0.085, 0.18, 48], [8, 0.14, 0.26, 32], [12, 0.2, 0.34, 348], [12, 0.26, 0.42, 325], [16, 0.33, 0.5, 300],
    [24, 0.42, 0.63, 275], [24, 0.55, 0.86, 245], [32, 0.76, 1.12, 225]];   // [petali, da, a, colore]

  scena({
    id: 'dervisci', nome: 'I dervisci rotanti', tema: 'Mistica',
    storia: [['La notte nel cortile', 14], ['Il flauto ney', 13], ['Il primo giro', 15], ['La danza dei pianeti', 15],
      ['La geometria del pavimento', 14], ['La cupola', 14], ["L'unione", 15]],
    foto: 52,
    lascia(st) { ciButta(st); },
    disegna(g, L, A, s, st) {
      const u = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, u * 0.0026), D = Math.hypot(L, A) / 2;
      const T = (a, b) => tra(s, a, b);
      const alto = T(40.5, 44), sale = T(70, 74.5), rosa = T(84, 88.5), scende = sale * A * 1.12;   // dall'alto · verso la cupola · la rosa
      let h = lerp(236, 205, T(26, 30)); h = lerp(h, 228, alto); h = lerp(h, 252, sale); h = lerp(h, 322, rosa);
      const fondo = g.createRadialGradient(cx, cy + u * 0.12 * (1 - alto), 0, cx, cy, D * 1.05);
      fondo.addColorStop(0, hsl(h, 72, 10 + s.bassi * 4 + rosa * 3)); fondo.addColorStop(0.6, hsl(h + 18, 78, 4.5)); fondo.addColorStop(1, '#02010c');
      sfondo(g, L, A, s, fondo, 0.36);
      g.globalCompositeOperation = 'lighter';
      const yPiedi = cy + 0.31 * u;

      // ---- atti I-III: il cortile di notte (archi a sesto acuto, luna, lanterne, pavimento) ----
      if (alto < 0.99) {
        const lum = (1 - alto) * lerp(lerp(1, 0.62, T(13, 16)), 0.45, T(26, 30)), aw = 0.3 * u, cw = 0.02 * u, sp = aw - 3.2 * cw, yF = cy + 0.2 * u, yK = cy + 0.05 * u;
        const yA = yK - sp * 0.866, yT = yA - 0.05 * u, m = Math.ceil(L / 2 / aw), k1 = T(0.2, 3.5), k2 = T(2.2, 6.5), k3 = T(4.5, 9);
        ciStelle(g, L, yF, s, 80, 0.8 * lum, 215, 11);
        // la luna sottile, che sale piano
        const lu = T(1, 6) * lum, mx = cx + Math.min(L * 0.3, 0.52 * u), my = cy - lerp(0.3, 0.375, T(0, 12)) * u, rm = 0.05 * u;
        if (lu > 0.01) {
          const falce = new Path2D();
          falce.arc(0, 0, rm, -2.054, 2.054); falce.arc(-0.18 * rm, 0, 0.93 * rm, 1.883, -1.883, true); falce.closePath();
          g.save(); g.translate(mx, my); g.rotate(-0.55);
          g.fillStyle = hsl(48, 90, 86, 0.8 * lu); g.fill(falce); neon(g, falce, hsl(48, 100, 75), w * 0.6, lu);
          g.restore();
          luce(g, mx, my, rm * 5, 50, 0.3 * lu);
        }
        // lontano, oltre il muro: una cupola e due minareti
        const lont = new Path2D(), xd = cx - Math.min(L * 0.26, 0.44 * u), yb = yT - 0.04 * u, rd = 0.12 * u;
        lont.moveTo(xd - rd, yb); lont.arc(xd + 0.25 * rd, yb, 1.25 * rd, Math.PI, Math.PI + 1.369); lont.arc(xd - 0.25 * rd, yb, 1.25 * rd, -1.369, 0);
        lont.moveTo(xd, yb - 1.225 * rd); lont.lineTo(xd, yb - 1.225 * rd - 0.045 * u); cerchio(lont, xd, yb - 1.225 * rd - 0.022 * u, 0.007 * u);
        for (let i = 1; i < 8; i++) { const a = Math.PI + i * Math.PI / 8; lont.moveTo(xd, yb - 1.225 * rd); lont.quadraticCurveTo(xd + Math.cos(a) * rd * 0.9, yb - rd * 0.8, xd + Math.cos(a) * rd, yb); }
        for (const xm of [xd - 0.21 * u, xd + 0.21 * u]) {
          for (const q of [-1, 1]) { lont.moveTo(xm + q * 0.01 * u, yb); lont.lineTo(xm + q * 0.01 * u, yb - 0.15 * u); lont.lineTo(xm, yb - 0.19 * u); }
          lont.rect(xm - 0.017 * u, yb - 0.115 * u, 0.034 * u, 0.012 * u);
        }
        ciFilo(g, lont, hsl(262, 70, 58), w * 0.6, 0.55 * lum * k3);
        // il muro: colonne con base e capitello, archi a sesto acuto con la ghiera, cornice, fregio e merli
        const muro = new Path2D(), freg = new Path2D();
        for (let i = -m; i <= m + 1; i++) {
          const xb = cx + (i - 0.5) * aw;
          for (const q of [-1, 1]) { muro.moveTo(xb + q * cw / 2, yF - 0.014 * u); muro.lineTo(xb + q * cw / 2, lerp(yF, yK + 0.022 * u, k1)); }
          muro.moveTo(xb - cw / 2, yF - 0.014 * u); muro.lineTo(xb - cw, yF); muro.lineTo(xb + cw, yF); muro.lineTo(xb + cw / 2, yF - 0.014 * u);
          if (k1 >= 1) { muro.moveTo(xb - cw / 2, yK + 0.022 * u); muro.lineTo(xb - 1.6 * cw, yK); muro.lineTo(xb + 1.6 * cw, yK); muro.lineTo(xb + cw / 2, yK + 0.022 * u); muro.closePath(); }
          if (k3 > 0) {   // il medaglione con la stella a otto punte, tra un arco e l'altro
            const ym = yA + 0.05 * u, rmd = 0.034 * u * k3;
            cerchio(freg, xb, ym, rmd); ciSegmenti(freg, ciStella(xb, ym, rmd, 8, 3, ts * 0.1));
          }
          if (i > m || k2 <= 0) continue;
          const xl = xb + 1.6 * cw, xr = xl + sp, ri = sp - 0.02 * u, fi = Math.acos(sp / 2 / ri) * k2;
          muro.moveTo(xl, yK); muro.arc(xr, yK, sp, Math.PI, Math.PI + Math.PI / 3 * k2); muro.moveTo(xr, yK); muro.arc(xl, yK, sp, 0, -Math.PI / 3 * k2, true);
          freg.moveTo(xr - ri, yK); freg.arc(xr, yK, ri, Math.PI, Math.PI + fi); freg.moveTo(xl + ri, yK); freg.arc(xl, yK, ri, 0, -fi, true);
        }
        if (k3 > 0) {
          const mz = k3 * L / 2, passo = 0.05 * u;
          for (const yy of [yT, yT - 0.04 * u]) { muro.moveTo(cx - mz, yy); muro.lineTo(cx + mz, yy); }
          for (let x = passo / 2; x < mz; x += passo) for (const q of [-1, 1]) {
            poligono(freg, cx + q * x, yT - 0.02 * u, 0.013 * u, 4);
            freg.moveTo(cx + q * x - passo / 2, yT - 0.04 * u); freg.lineTo(cx + q * x, yT - 0.064 * u); freg.lineTo(cx + q * x + passo / 2, yT - 0.04 * u);
          }
        }
        neon(g, muro, hsl(198, 90, 58), w, lum * (0.7 + s.medi * 0.4));
        ciFilo(g, freg, hsl(42, 100, 62), w * 0.6, lum * 0.8);
        // il pavimento in prospettiva, con la stella dove danzerà il derviscio
        const pav = new Path2D(), yV = cy - 0.02 * u, sto = new Path2D();
        for (let j = -16; j <= 16; j++) { const xB = cx + j * 0.21 * u; pav.moveTo(cx + (xB - cx) * (yF - yV) / (A - yV), yF); pav.lineTo(xB, A); }
        for (let y = yF; y < A; y = yV + (y - yV) * 1.22) { pav.moveTo(0, y); pav.lineTo(L, y); }
        ciFilo(g, pav, hsl(188, 85, 45), w * 0.6, 0.42 * lum * k1);
        const sg = ciStella(0, 0, 0.26 * u, 8, 3, Math.PI / 8 + ts * 0.03).map(([a, b, c, d]) => [cx + a, yPiedi + b * 0.2, cx + c, yPiedi + d * 0.2]);
        ciSegmenti(sto, sg, k3 * 1.01); sto.moveTo(cx + 0.29 * u, yPiedi); sto.ellipse(cx, yPiedi, 0.29 * u, 0.058 * u, 0, 0, TAU * k3);
        ciFilo(g, sto, hsl(42, 100, 60), w * 0.7, lum * (0.6 + s.bassi * 0.5));
        // le lanterne appese alle chiavi degli archi: oscillano, si accendono una dopo l'altra, si specchiano a terra
        const lant = new Path2D();
        for (let i = -m; i <= m; i++) {
          const xc = cx + i * aw, acc = T(4.5 + Math.abs(i) * 1.1, 6.5 + Math.abs(i) * 1.1), hh = [38, 178, 18, 48, 330][(i + 50) % 5];
          const th = 0.17 * Math.sin(ts * 1.25 + i * 1.9) * (0.65 + 0.35 * Math.sin(ts * 0.31 + i)) + 0.04 * s.colpo * Math.sin(i * 5.3);
          const co = Math.cos(th), si = Math.sin(th), pt = ([x, y]) => [xc + (x * co + y * si) * u, yA + (y * co - x * si) * u];
          if (k2 < 1) continue;
          for (const tr of CI_LANTERNA) tr.forEach((q, n) => { const z = pt(q); n ? lant.lineTo(z[0], z[1]) : lant.moveTo(z[0], z[1]); });
          const [lx, ly] = pt([0, 0.105]), tw = 0.85 + 0.15 * Math.sin(ts * 9 + i * 4) * Math.sin(ts * 5.3 + i);
          luce(g, lx, ly, 0.045 * u * tw * (1 + s.bassi * 0.5), hh, acc * lum);
          luce(g, lx, ly, 0.16 * u * tw, hh, 0.3 * acc * lum);
          g.globalAlpha = 0.32 * acc * lum; g.drawImage(bagliore(hh), lx - 0.12 * u, yF + 0.005 * u, 0.24 * u, 0.06 * u); g.globalAlpha = 1;
        }
        neon(g, lant, hsl(40, 100, 62), w * 0.6, lum * 0.9, false);
        for (let i = 0; i < 26; i++) {   // lucciole e pulviscolo nell'aria della notte
          const x = ((hash(i * 3.7) + ts * 0.004 * (hash(i) - 0.5)) % 1) * L + (rumore(i, ts * 0.25) - 0.5) * 0.2 * u, y = yF - (0.02 + 0.34 * rumore(i * 7 + 3, ts * 0.2)) * u;
          luce(g, x, y, u * 0.007 * (1 + s.alti), 55 + hash(i) * 30, lum * (0.3 + 0.5 * Math.sin(ts * (1 + hash(i * 2)) + i) ** 2) * k2);
        }
      }

      // ---- atto II: il flauto ney e il suo suono, un arabesco di luce che si svolge nell'aria ----
      const wN = T(13.2, 15.5) * (1 - T(26, 29.5));
      if (wN > 0.01) {
        const x0 = cx - Math.min(L * 0.46, 0.82 * u), dx = 0.25 * u, dy = -0.15 * u, xE = x0 + dx, yE = cy + 0.29 * u, xF = cx + Math.min(L * 0.47, 0.84 * u), pro = T(14.8, 24.5);
        // il flauto: canna con i nodi e i fori; il fiato entra in basso, il suono esce in alto
        const ney = new Path2D(), len = Math.hypot(dx, dy), ex = dx / len, ey = dy / len, sp2 = 0.007 * u;
        for (const q of [-1, 1]) { ney.moveTo(xE - dx - ey * sp2 * q, yE - dy + ex * sp2 * q); ney.lineTo(xE - ey * sp2 * q * 1.15, yE + ex * sp2 * q * 1.15); }
        for (let i = 0; i <= 8; i++) { const f = i / 8 * len; ney.moveTo(xE - ex * f - ey * sp2 * 1.3, yE - ey * f + ex * sp2 * 1.3); ney.lineTo(xE - ex * f + ey * sp2 * 1.3, yE - ey * f - ex * sp2 * 1.3); }
        for (let i = 0; i < 6; i++) { const f = (0.16 + i * 0.085 + (i > 2 ? 0.05 : 0)) * len; cerchio(ney, xE - ex * f, yE - ey * f, sp2 * 0.5); }
        neon(g, ney, hsl(36, 95, 62), w * 0.8, wN);
        luce(g, xE - dx, yE - dy, 0.03 * u * (1 + s.medi), 40, 0.5 * wN); luce(g, xE, yE, 0.05 * u * (1 + s.medi * 1.5), 46, 0.8 * wN);
        // i due steli: salgono dal flauto e si intrecciano come una treccia (lato = 1 o -1)
        const stelo = (q, lato = 1) => [lerp(xE, xF, q), lerp(yE, cy - 0.07 * u, 1 - Math.pow(1 - q, 2.2))
          + lato * 0.13 * u * Math.sin(q * TAU * 1.75) * liscio(q * 4) * (1 - 0.4 * q) + 0.012 * u * Math.sin(ts * 1.6 + q * 11) * (0.5 + s.medi * 2) * liscio(q * 5)];
        const ste = new Path2D(), ste2 = new Path2D(), ricci = new Path2D(), ricci2 = new Path2D(), foglie = new Path2D(), gemme = [];
        for (let i = 0; i <= 96; i++) {
          const q = i / 96 * pro, [x, y] = stelo(q), [x2, y2] = stelo(q, -0.55);
          if (i) { ste.lineTo(x, y); ste2.lineTo(x2, y2); } else { ste.moveTo(x, y); ste2.moveTo(x2, y2); }
        }
        for (let j = 0; j < 12; j++) {   // i ricci: grandi spirali a turno sopra e sotto, ognuna con un ricciolo minore e due foglie
          const q0 = 0.06 + j * 0.078, cres = clamp((pro - q0) * 7, 0, 1), lato = j % 2 ? 1 : -1;
          if (cres <= 0) continue;
          const [xa, ya] = stelo(q0), [xb, yb] = stelo(q0 + 0.01), sz = u * (0.13 + 0.1 * hash(j * 3.1)) * (1 + 0.08 * Math.sin(ts * 1.3 + j) * (0.5 + s.medi));
          let x = xa, y = ya, an = Math.atan2(yb - ya, xb - xa) + lato * 0.8;
          const n = Math.round(34 * cres);
          ricci.moveTo(x, y);
          for (let k = 0; k < n; k++) {
            an += lato * (0.045 + 0.0165 * k); const ds = sz * 0.1 * (1 - k / 46);
            x += Math.cos(an) * ds; y += Math.sin(an) * ds; ricci.lineTo(x, y);
            if (k === 4 || k === 13) {   // una foglia a mandorla, verso fuori
              const af = an - lato * 1.0, lf = sz * (k === 4 ? 0.3 : 0.2), tx = x + Math.cos(af) * lf, ty = y + Math.sin(af) * lf, nx = -Math.sin(af) * lf * 0.3, ny = Math.cos(af) * lf * 0.3;
              foglie.moveTo(x, y); foglie.quadraticCurveTo(x + (tx - x) * 0.45 + nx, y + (ty - y) * 0.45 + ny, tx, ty); foglie.quadraticCurveTo(x + (tx - x) * 0.45 - nx, y + (ty - y) * 0.45 - ny, x, y);
              foglie.moveTo(x, y); foglie.lineTo(x + (tx - x) * 0.8, y + (ty - y) * 0.8);
            }
            if (k === 9) {   // il ricciolo minore parte al contrario
              let x2 = x, y2 = y, a2 = an - lato * 0.5;
              ricci2.moveTo(x2, y2);
              for (let q = 0; q < Math.min(18, n - 9); q++) { a2 -= lato * (0.09 + 0.028 * q); const d2 = sz * 0.07 * (1 - q / 26); x2 += Math.cos(a2) * d2; y2 += Math.sin(a2) * d2; ricci2.lineTo(x2, y2); }
              if (n >= 27) gemme.push([x2, y2, 330]);
            }
          }
          gemme.push([x, y, cres < 1 ? 50 : 178]);
        }
        ciFilo(g, ste2, hsl(285, 90, 68), w * 0.7, wN * 0.8);
        neon(g, ste, hsl(44, 100, 64), w * 1.2, wN * (0.8 + s.medi * 0.6));
        neon(g, ricci, hsl(176, 95, 58), w * 0.9, wN * (0.7 + s.alti * 0.8));
        ciFilo(g, ricci2, hsl(328, 95, 66), w * 0.7, wN * 0.85);
        g.fillStyle = hsl(60, 100, 65, 0.12 * wN); g.fill(foglie); ciFilo(g, foglie, hsl(58, 100, 68), w * 0.55, wN * 0.8);
        for (const [x, y, hh] of gemme) luce(g, x, y, u * 0.016 * (1 + s.colpo), hh, wN * 0.9);
        const [px, py] = stelo(pro);
        if (pro < 1) luce(g, px, py, u * 0.04 * (1 + s.alti), 48, wN);
        for (let i = 0; i < 22; i++) {   // le note: luci che corrono lungo gli steli; alla fine si raccolgono dove nascerà il derviscio
          const q = ((ts * 0.085 + i / 22) % 1) * pro, [x, y] = stelo(q, i % 3 ? 1 : -0.55), v = liscio((ts - 25.5 - hash(i) * 1.5) / 2.2);
          luce(g, lerp(x, cx, v), lerp(y, cy + (hash(i * 5) - 0.5) * 0.5 * u, v), u * 0.013 * (1 + s.alti * 1.5), 40 + i * 9, wN * Math.max(0.5, T(25, 27)) * (0.5 + 0.5 * Math.sin(Math.PI * q / Math.max(pro, 0.01))));
        }
      }

      // ---- atti V: sotto i danzatori il pavimento si disegna da sé, linea dopo linea ----
      const wP = T(56.5, 58.5) * (1 - T(71, 74.5));
      if (wP > 0.01) {
        g.save(); g.translate(cx, cy + scende);
        const punte = [], lu = wP * (0.75 + s.medi * 0.5);
        // la stella a dodici punte del centro
        const s12 = new Path2D(), pu = ciSegmenti(s12, ciStella(0, 0, 0.17 * u, 12, 5, -Math.PI / 2), T(57.3, 60.6));
        if (pu) punte.push(pu);
        neon(g, s12, hsl(44, 100, 62), w, lu);
        // l'intreccio girih: tre famiglie di dodici rette, quelle dei lati delle stelle {12/5}, {12/4}, {12/3} prolungati
        const rete = new Path2D();
        [[0.17, 5, 59.6], [0.31, 4, 61], [0.43, 3, 62.4]].forEach(([R, k, t0]) => {
          const d = R * u * Math.cos(Math.PI * k / 12);
          for (let i = 0; i < 12; i++) {
            const f = T(t0 + i * 0.13, t0 + 3.4 + i * 0.13);
            if (f <= 0) continue;
            const a = -Math.PI / 2 + (i + k / 2) * TAU / 12, nx = Math.cos(a), ny = Math.sin(a), m = f * D * 1.05;
            for (const o of [d - 0.006 * u, d + 0.006 * u]) { rete.moveTo(nx * o + ny * m, ny * o - nx * m); rete.lineTo(nx * o - ny * m, ny * o + nx * m); }
            if (f < 1) punte.push([nx * d + ny * m, ny * d - nx * m], [nx * d - ny * m, ny * d + nx * m]);
          }
        });
        g.strokeStyle = hsl(184, 95, 52); g.lineWidth = w * 0.6; g.globalAlpha = Math.min(1, wP * (0.4 + s.medi * 0.4)); g.stroke(rete); g.globalAlpha = 1;
        // le stelle a otto punte sull'orbita di mezzo e negli angoli, le grandi rose a dieci punte ai lati
        const s8 = new Path2D(), s10 = new Path2D(), xs = Math.min(0.68 * u, L / 2 - 0.2 * u), xk = Math.min(0.42 * u, L / 2 - 0.12 * u) + 0.18 * u;
        for (let i = 0; i < 8; i++) {
          const a = (i + 0.5) * TAU / 8, q = ciSegmenti(s8, ciStella(Math.cos(a) * 0.285 * u, Math.sin(a) * 0.285 * u, 0.055 * u, 8, 3, a), (ts - 62.5 - i * 0.42) / 1.4);
          if (q) punte.push(q);
        }
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([qx, qy], i) => {
          const f = (ts - 66 - i * 0.5) / 2;
          for (const k of [3, 2]) { const q = ciSegmenti(s8, ciStella(qx * xk, qy * 0.37 * u, 0.1 * u, 8, k, Math.PI / 8), f); if (q && k === 3) punte.push(q); }
          if (f > 1) cerchio(s8, qx * xk, qy * 0.37 * u, 0.045 * u);
        });
        for (const q of [-1, 1]) {
          const f = (ts - 63.5 - (q + 1) * 0.6) / 4.5;
          [[0.2, 3], [0.2, 4], [0.094, 3]].forEach(([R, k], n) => { const z = ciSegmenti(s10, ciStella(q * xs, 0, R * u, 10, k, -Math.PI / 2), f * 3 - n); if (z) punte.push(z); });
          if (f > 0) ciArco(s10, q * xs, 0, 0.215 * u, -Math.PI / 2, f);
        }
        ciFilo(g, s8, hsl(40, 100, 62), w * 0.8, lu * 1.1);
        ciFilo(g, s10, hsl(212, 100, 64), w * 0.8, lu * 1.1);
        const pieno = T(68, 70.5) * wP;   // alla fine le stelle prendono luce a tempo
        if (pieno > 0.01) {
          g.fillStyle = hsl(44, 100, 60, 0.1 * pieno * (0.6 + s.colpo)); g.fill(s12, 'evenodd');
          g.fillStyle = hsl(212, 100, 60, 0.08 * pieno * (0.6 + s.colpo)); g.fill(s10, 'evenodd');
        }
        for (const [x, y] of punte) luce(g, x, y, u * 0.024 * (1 + s.alti), 48, wP);
        g.restore();
      }

      // ---- atti III-V: il derviscio, poi tutti gli altri che gli girano attorno come pianeti ----
      const wD = T(26.8, 29.8) * (1 - T(71, 74.5));
      if (wD > 0.01) {
        g.save(); g.translate(0, scende);
        const k = lerp(0.25, 1, alto), giro = ciGiro(ts - 29.5, 2.3, 5.5), ap = T(30.5, 38), br = T(28.5, 33.5), H = lerp(0.6 * u, 0.19 * u, alto);
        const yb = lerp(yPiedi, cy, alto), fioco = lerp(1, 0.55, T(57, 60)), lato = 1 - alto;
        const xsL = Math.min(0.68 * u, L / 2 - 0.2 * u), largo = xsL > 0.58 * u;
        const danz = (hh, fine) => ciDanzatore(st, hh, fine ? 0.19 * u : 0.125 * u, w * (fine ? 0.9 : 0.85), fine);
        if (ts > 41.5) {   // il cortile visto da sopra: colonnato, piastrelle e orbite stanno fermi, su una tela pronta; dal vivo le lanterne
          const hx = L / 2 - 0.028 * u, hy = A / 2 - 0.028 * u, eC = T(41.5, 45.5) * wD, nx = Math.max(2, Math.round(hx / (0.1 * u))), ny = Math.max(2, Math.round(hy / (0.1 * u))), col = [];
          for (let i = -nx; i <= nx; i++) col.push([i * hx / nx, -hy, i + nx], [i * hx / nx, hy, i + nx + 1]);
          for (let i = -ny + 1; i < ny; i++) col.push([-hx, i * hy / ny, i + ny], [hx, i * hy / ny, i + ny + 1]);
          const tela = ciTela(st, 'alto', L + '|' + A, L, A, 4096, x => {
            const cor = new Path2D(), pia = new Path2D(), orb = new Path2D(), pt = 0.105 * u;
            cor.rect(-hx - 0.014 * u, -hy - 0.014 * u, 2 * hx + 0.028 * u, 2 * hy + 0.028 * u); cor.rect(-hx + 0.016 * u, -hy + 0.016 * u, 2 * hx - 0.032 * u, 2 * hy - 0.032 * u);
            for (const [px, py] of col) cerchio(cor, px, py, 0.008 * u);
            for (let px = pt / 2; px < hx - 0.02 * u; px += pt) for (const q of [-1, 1]) { pia.moveTo(q * px, -hy + 0.016 * u); pia.lineTo(q * px, hy - 0.016 * u); }
            for (let py = pt / 2; py < hy - 0.02 * u; py += pt) for (const q of [-1, 1]) { pia.moveTo(-hx + 0.016 * u, q * py); pia.lineTo(hx - 0.016 * u, q * py); }
            ciFilo(x, pia, hsl(190, 85, 45), w * 0.5, 0.24);
            ciFilo(x, cor, hsl(198, 90, 58), w * 0.6, 0.6);
            CI_ORBITE.forEach(([n, ro]) => cerchio(orb, 0, 0, ro * u));
            if (largo) for (const q of [-1, 1]) cerchio(orb, q * xsL, 0, 0.125 * u);
            x.setLineDash([u * 0.004, u * 0.016]); ciFilo(x, orb, hsl(200, 80, 60), w * 0.6, 0.5); x.setLineDash([]);
          });
          ciStampa(g, tela, cx, cy, eC * lerp(1, 0.55, T(57, 60)));
          for (const [px, py, i] of col) if (i % 2) luce(g, cx + px, cy + py, 0.03 * u * (0.85 + 0.15 * Math.sin(ts * 7 + i * 3) + s.bassi * 0.4), [38, 178, 18, 48, 330][(i >> 1) % 5], 0.4 * eC);
          // gli altri: entrano a spirale e prendono la loro orbita
          let j = 0;
          CI_ORBITE.forEach(([n, ro, om, hh], q) => {
            const e = T(42.4 + q * 1.1, 46 + q * 1.1), al = e * wD * fioco * (0.75 + 0.4 * s.v[q * 12 + 4]);
            if (e <= 0) { j += n; return; }
            for (let i = 0; i < n; i++, j++) {
              const a = i / n * TAU + om * (ts - 42) + q * 0.7 - (1 - e) * 1.6, rr = ro * u * lerp(1.7, 1, e) * (1 + 0.025 * Math.sin(ts * 0.8 + j));
              const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
              if (s.colpo > 0.5 && q === 0) luce(g, x, y, 0.09 * u, hh, 0.25 * e * wD);
              ciStampa(g, danz(hh), x, y, al, -(giro * (0.85 + 0.3 * hash(j)) + j * 2.1));
            }
          });
          // nei quadri larghi, ai lati: due piccoli sistemi, un danzatore con le sue quattro lune
          const eL = T(45.5, 49.5) * wD * fioco;
          if (largo && eL > 0.01) for (const q of [-1, 1]) {
            ciStampa(g, danz(262), cx + q * xsL, cy, eL, -(giro * 0.9 + q), 0.88);
            for (let i = 0; i < 4; i++) {
              const a = i * TAU / 4 - q * 0.33 * (ts - 42), rr = 0.125 * u * lerp(1.8, 1, T(45.5, 49.5));
              ciStampa(g, danz(262), cx + q * xsL + Math.cos(a) * rr, cy + Math.sin(a) * rr, eL, -(giro * (1 + 0.1 * i) + i * 1.3), 0.72);
            }
          }
          for (let q = 0; q < 3; q++) {   // la musica si allarga sul pavimento come cerchi nell'acqua
            const f = (ts * 0.16 + q / 3) % 1, on = new Path2D();
            cerchio(on, cx, cy, lerp(0.46 * u, D, f));
            ciFilo(g, on, hsl(44, 100, 62), w * 0.7, 0.4 * Math.sin(Math.PI * f) * T(44, 47) * wD * fioco * (0.6 + s.bassi));
          }
        }
        // la terra sotto i piedi: cerchi di luce che si allargano
        if (lato > 0.01 && ts > 30) for (let q = 0; q < 4; q++) {
          const f = (ts * 0.28 + q / 4) % 1, an = new Path2D();
          an.ellipse(cx, yb, lerp(0.08, 0.62, f) * u, lerp(0.08, 0.62, f) * u * k * 0.8, 0, 0, TAU);
          ciFilo(g, an, hsl(180, 90, 60), w * 0.7, (1 - f) * 0.7 * lato * T(30, 33) * wD);
        }
        const fermo = alto >= 1 && ap >= 1 && br >= 1;   // visto dall'alto, a gonna aperta, non cambia più forma
        let mani = null;
        luce(g, cx, lerp(yb - H * 0.4, cy, alto), H * lerp(0.7, 0.9, alto) * (1 + s.bassi * 0.3), 200, 0.16 * (1 - alto) * wD);
        luce(g, cx, lerp(yb - H * 0.4, cy, alto), H * 0.9 * (1 + s.bassi * 0.3), 45, 0.3 * alto * wD);
        if (ts < 31) luce(g, cx, cy, 0.4 * u * (1 - T(27.5, 31)), 45, 0.8 * T(26.8, 28) * (1 - T(28, 31)));   // nasce dalla luce del flauto
        if (fermo) ciStampa(g, danz(192, true), cx, yb, wD * lerp(1, 0.8, T(57, 60)), -giro);
        else {
          const P = ciFogli();
          mani = ciDerviscio(P, cx, yb, H, giro, k, ap, br, ts, true);
          ciDipingi(g, P, w * lerp(1.25, 0.9, alto), 192, 40, wD * lerp(1, 0.8, T(57, 60)), lerp(s.medi, 0.5, alto), lerp(s.bassi, 0.45, alto));
        }
        // dal cielo alla terra: la luce scende nella mano alzata ed esce da quella abbassata
        const wL = T(32, 35) * lato * wD;
        if (wL > 0.01 && mani) {
          luce(g, mani.su[0], mani.su[1], 0.035 * u * (1 + s.colpo), 48, wL);
          luce(g, mani.giu[0], mani.giu[1], 0.028 * u * (1 + s.colpo), 180, wL);
          luce(g, mani.capo[0], mani.capo[1] - 0.02 * u, 0.09 * u, 45, 0.35 * wL);
          for (let i = 0; i < 16; i++) {
            const f = (ts * 0.33 + hash(i * 1.9)) % 1, q = i % 2;
            if (q) luce(g, lerp(cx + (hash(i * 4.1) - 0.5) * 0.3 * u, mani.su[0], liscio(f)), lerp(-0.02 * u, mani.su[1], f), u * 0.012, 42 + i, wL * Math.sin(Math.PI * f));
            else luce(g, mani.giu[0] + (hash(i * 6.3) - 0.5) * 0.2 * u * f, lerp(mani.giu[1], yb + 0.03 * u, f), u * 0.012, 176 + i, wL * Math.sin(Math.PI * f));
          }
        }
        g.restore();
      }

      // ---- atto VI: lo sguardo sale alla cupola, stelle e nicchie in cerchi che ruotano piano attorno all'oculo ----
      // I tredici giri sono fitti di curve: stanno su due tele pronte (giri pari e giri dispari, che ruotano in versi opposti).
      const wK = T(70.3, 72.5) * (1 - T(84.5, 88.5));
      if (ts > 76) ciButta(st, 'alto');
      if (wK <= 0.01 && ts > 86) ciButta(st, 'cup');
      if (wK > 0.01) {
        const NT = 13, R0 = D * 1.06, q = Math.pow(0.09 * u / R0, 1 / NT), n = 30, oc = T(76, 79.5), rot = 0.045 * (ts - 71), giri = [-rot, rot], latoK = 2 * R0 + w * 8;
        const hK = i => i < 7 ? lerp(240, 186, i / 6) : i < 9 ? 192 : 40 + (i - 9) * 3;
        // le forme di un giro, a tela ferma: i contorni, i vetri delle nicchie, ciò che prende luce quando passa l'onda, i punti che brillano
        const giroK = i => {
          const ro = R0 * Math.pow(q, i), ri = ro * q, off = (i % 2) * Math.PI / n, p = new Path2D(), vetri = new Path2D(), luci = new Path2D(), pt = [];
          cerchio(p, 0, 0, ro);
          for (let j = 0; j < n; j++) {
            const a = off + j * TAU / n;
            if (i % 3 === 2) {   // il giro delle stelle a otto punte, con un piccolo rombo tra l'una e l'altra
              const rm = (ro + ri) / 2, rs = (ro - ri) * 0.42;
              if (j % 2) { poligono(p, Math.cos(a) * rm, Math.sin(a) * rm, rs * 0.45, 4, a); continue; }
              ciSegmenti(p, ciStella(Math.cos(a) * rm, Math.sin(a) * rm, rs, 8, 3, a));
              poligono(luci, Math.cos(a) * rm, Math.sin(a) * rm, rs * 0.92, 8, a);
              pt.push([rm, a, hK(i), i + j]);
            } else {   // il giro delle nicchie a sesto acuto, con il vetro dentro
              ciPetalo(p, ro, ri * 1.02, a, Math.PI / n * 0.96);
              for (const pp of [vetri, luci]) ciPetalo(pp, ro * 0.985, lerp(ro, ri, 0.62), a, Math.PI / n * 0.55);
              if (i % 3 === 0 && j % 2) pt.push([ri * 1.03, a, hK(i) + 20, i * 7 + j]);
            }
          }
          return { p, vetri, luci, pt };
        };
        // i giri vanno sulle tele uno per fotogramma, prima che la luce li raggiunga (tutti insieme solo se si arriva qui con un salto)
        const tele = [0, 1].map(par => ciTela(st, 'cup' + par, L + '|' + A, latoK, latoK, 2048, null)), dK = tele[0]._d;
        if (!dK.pt) { dK.pt = []; dK.fatti = 0; dK.luci = []; }
        for (const fino = Math.max(clamp(Math.ceil((ts - 70.3) / 0.3) + 1, 1, NT), Math.min(NT, dK.fatti + 1)); dK.fatti < fino; dK.fatti++) {
          const i = dK.fatti, K = giroK(i), x = tele[i % 2].getContext('2d'), hh = hK(i);
          x.fillStyle = hsl(hh + 15, 100, 60, 0.06 + 0.07 * i / NT); x.fill(K.vetri);
          if (i < 6) ciFilo(x, K.p, hsl(hh, 95, 56), w * 0.9, 0.82); else neon(x, K.p, hsl(hh, 95, 60), w * 0.8, i > 8 ? 0.7 : 0.82, false);
          ciFilo(x, K.vetri, hsl(hh + 15, 100, 66), w * 0.5, 0.58);
          for (const z of K.pt) dK.pt.push([z[0], z[1], z[2], z[3], i % 2]);
          dK.luci[i] = K.luci;   // tenuto per le onde di luce: così non si ricostruisce il giro a ogni fotogramma
        }
        g.save(); g.translate(cx, cy - (1 - sale) * A * 1.12); g.scale(1 + 0.25 * rosa, 1 + 0.25 * rosa);
        // la luce sale dal bordo verso l'oculo e accende i giri che tocca (tre fronti, uno dietro l'altro)
        const fronte = k => R0 * Math.pow(q, clamp((ts - 70.4 - k * 0.6) / 0.3, 0, NT)), aperta = ts > 71.7 + 0.3 * NT;
        for (let par = 0; par < 2; par++) {
          const al = wK * Math.min(1, 0.76 + 0.5 * (par ? s.alti : s.medi));
          if (aperta) { ciStampa(g, tele[par], 0, 0, al, giri[par]); continue; }
          for (let k = 0; k < 3; k++) {
            const r = fronte(k), cl = new Path2D();
            if (r >= R0) continue;
            cl.rect(-R0 * 1.1, -R0 * 1.1, R0 * 2.2, R0 * 2.2); cerchio(cl, 0, 0, r);
            g.save(); g.clip(cl, 'evenodd'); ciStampa(g, tele[par], 0, 0, al / 3, giri[par]); g.restore();
          }
        }
        if (!aperta) for (let k = 0; k < 3; k++) {
          const r = fronte(k), fro = new Path2D();
          if (r >= R0 || r < 0.1 * u) continue;
          cerchio(fro, 0, 0, r); ciFilo(g, fro, hsl(46, 100, 72), w * 0.8, (k ? 0.3 : 0.7) * wK);
        }
        // onde di luce che corrono sui vetri: una sale verso l'oculo, l'altra scende a tempo coi bassi
        const ondaK = (pos, forza) => {
          for (let i = Math.max(0, Math.floor(pos)); i <= Math.min(NT - 1, Math.floor(pos) + 1); i++) {
            const pes = 1 - Math.abs(i - pos);
            if (pes <= 0.02 || forza <= 0.01) continue;
            g.save(); g.rotate(giri[i % 2]); g.fillStyle = hsl(hK(i) + 15, 100, 62, Math.min(1, forza * pes)); g.fill(dK.luci[i] || (dK.luci[i] = giroK(i).luci)); g.restore();
          }
        };
        const wOn = wK * T(74.5, 76.5);
        ondaK(((ts - 74.5) * 1.7) % (NT + 1) - 0.5, 0.22 * wOn * (0.6 + s.medi));
        ondaK(NT - 0.5 - ((ts - 74.5) * 1.1) % (NT + 1), wOn * (0.07 + 0.32 * s.bassi));
        if (ts > 78.5) {   // le finestre sotto l'oculo si accendono una a una
          const fin = new Path2D(), ro = R0 * Math.pow(q, 9), ri = ro * q;
          for (let j = 0; j < n; j++) if ((ts - 78.5) / 5.5 > ((j * 7) % n) / n) ciPetalo(fin, ro * 0.985, lerp(ro, ri, 0.62), Math.PI / n + j * TAU / n, Math.PI / n * 0.55);
          g.save(); g.rotate(giri[1]); g.fillStyle = hsl(46, 100, 70, 0.38 * wK * (0.8 + s.colpo * 0.2)); g.fill(fin); g.restore();
        }
        const br = wK * T(74, 77);
        if (br > 0.01) for (const [r, a, hh, k, par] of dK.pt) luce(g, Math.cos(a + giri[par]) * r, Math.sin(a + giri[par]) * r, u * 0.012 * (1 + s.alti * 1.5), hh, br * (0.35 + 0.6 * Math.sin(ts * 2.2 + k * 1.7) ** 2));
        // l'oculo: l'anello, i raggi che scendono, il pulviscolo nella luce
        const raggi = new Path2D(), ro = 0.09 * u;
        ciStampa(g, ciTela(st, 'oculo', u + '|' + w, 2 * ro + w * 9, 2 * ro + w * 9, 1024, x => {
          const an = new Path2D();
          cerchio(an, 0, 0, ro); cerchio(an, 0, 0, ro * 0.82);
          for (let j = 0; j < 12; j++) ciPetalo(an, ro * 0.82, ro * 0.3, j * TAU / 12, Math.PI / 12 * 0.9);
          neon(x, an, hsl(46, 100, 66), w * 0.8, 1);
        }), 0, 0, wK * (0.4 + 0.6 * oc), -rot * 2);
        if (oc > 0.01) {
          for (let j = 0; j < 14; j++) {
            const a = j * TAU / 14 + rot * 1.5 + 0.2 * Math.sin(ts * 0.3 + j), lr = u * (0.5 + 0.3 * hash(j * 3) + 0.2 * s.v[j * 3]), da = 0.045 + 0.03 * hash(j);
            raggi.moveTo(0, 0); raggi.lineTo(Math.cos(a - da) * lr, Math.sin(a - da) * lr); raggi.lineTo(Math.cos(a + da) * lr, Math.sin(a + da) * lr); raggi.closePath();
          }
          const gr = g.createRadialGradient(0, 0, 0, 0, 0, u * 0.85);
          gr.addColorStop(0, hsl(48, 100, 80, 0.3 * oc * wK)); gr.addColorStop(0.35, hsl(44, 100, 62, 0.1 * oc * wK)); gr.addColorStop(1, hsl(40, 100, 50, 0));
          g.fillStyle = gr; g.fill(raggi);
          luce(g, 0, 0, 0.24 * u * (1 + s.bassi * 0.5), 46, 0.3 * oc * wK); luce(g, 0, 0, 0.085 * u * (1 + s.colpo * 0.4), 50, 0.9 * oc * wK);
          for (let i = 0; i < 44; i++) {
            const f = (ts * 0.05 * (0.6 + hash(i)) + hash(i * 3.3)) % 1, a = hash(i * 7.7) * TAU + ts * 0.12, d = Math.pow(f, 1.4) * 0.62 * u;
            luce(g, Math.cos(a) * d, Math.sin(a) * d, u * (0.005 + 0.012 * f), 44 + hash(i) * 20, Math.sin(Math.PI * f) * 0.8 * oc * wK);
          }
        }
        g.restore();
      }

      // ---- atto VII: dervisci, stelle e cupola diventano una grande rosa di luce che respira ----
      // Ogni giro di petali è una tela pronta: sboccia e respira ingrandendosi, gira piano, prende forza dalla sua banda di suono.
      if (rosa > 0.01) {
        const fiato = 1 + 0.035 * Math.sin(ts * TAU / 6) + 0.03 * s.bassi;
        g.save(); g.translate(cx, cy); g.scale(fiato, fiato);
        for (let j = CI_ROSA.length - 1; j >= 0; j--) {   // i giri di petali sbocciano dal cuore verso fuori
          const [n, r1, r2, hh] = CI_ROSA[j], e = T(84.3 + j * 0.55, 87.7 + j * 0.55);
          if (e <= 0.01) continue;
          const tela = ciTela(st, 'rosa' + j, u + '|' + w, 2 * r2 * u + w * 9, 2 * r2 * u + w * 9, 1536, x => {
            const p = new Path2D(), ve = new Path2D(), rb = r1 * u, rt = r2 * u;
            for (let i = 0; i < n; i++) {
              const a = i * TAU / n;
              ciPetalo(p, rb, rt, a, Math.PI / n * 1.12); ciPetalo(ve, rb * 1.04, lerp(rb, rt, 0.6), a, Math.PI / n * 0.5);
              ve.moveTo(Math.cos(a) * lerp(rb, rt, 0.62), Math.sin(a) * lerp(rb, rt, 0.62)); ve.lineTo(Math.cos(a) * lerp(rb, rt, 0.9), Math.sin(a) * lerp(rb, rt, 0.9));
            }
            x.fillStyle = hsl(hh, 100, 60, j > 5 ? 0.04 : 0.07); x.fill(p);
            if (j > 5) ciFilo(x, p, hsl(hh, 95, 60), w, 0.8); else neon(x, p, hsl(hh, 100, 64), w * 0.9, 0.95);
            ciFilo(x, ve, hsl(hh + 25, 100, 72), w * 0.55, 0.7);
          });
          const rot = (j % 2 ? 1 : -1) * 0.045 * (ts - 85) * (1 - j * 0.07) + j * 0.4, suono = s.v[(j * 5 + 1) % 48];
          const k = lerp(r1 / r2, 1 + 0.08 * Math.sin(ts * 1.05 - j * 0.6) + 0.1 * suono, ciMolla(e)), rt = r2 * u * k;
          ciStampa(g, tela, 0, 0, e * rosa * (0.72 + 0.45 * suono + 0.2 * s.colpo), rot, k);
          if (j === 4) {   // le stelle della cupola, sulle punte dei petali
            const stelle = new Path2D();
            for (let i = 0; i < n; i++) {
              const a = rot + i * TAU / n;
              ciSegmenti(stelle, ciStella(Math.cos(a) * rt * 1.05, Math.sin(a) * rt * 1.05, 0.02 * u, 8, 3, a + ts * 0.4));
              luce(g, Math.cos(a) * rt * 1.05, Math.sin(a) * rt * 1.05, u * 0.022 * (1 + s.alti * 2), 48, e * rosa * (0.5 + 0.5 * Math.sin(ts * 2 + i) ** 2));
            }
            ciFilo(g, stelle, hsl(48, 100, 72), w * 0.55, e * rosa * 0.7);
          }
        }
        // i dervisci, ormai corolle tra i petali
        const eD = T(86.5, 90.5) * rosa, giro = ciGiro(ts - 29.5, 2.3, 5.5);
        if (eD > 0.01) for (let i = 0; i < 12; i++) {
          const a = i * TAU / 12 + 0.12 * (ts - 85), rr = 0.385 * u * lerp(1.5, 1, eD);
          ciStampa(g, ciDanzatore(st, 190, 0.125 * u, w * 0.85, false), Math.cos(a) * rr, Math.sin(a) * rr, eD * (0.75 + 0.3 * s.medi), -(giro * (0.9 + 0.2 * hash(i)) + i), 0.8);
        }
        for (let i = 0; i < 50; i++) {   // polline di luce che sale a spirale dal cuore
          const f = (ts * 0.06 * (0.5 + hash(i * 2)) + hash(i * 5.1)) % 1, a = hash(i * 9.3) * TAU + f * 2.5 + ts * 0.05, d = (0.06 + 0.75 * f) * u;
          luce(g, Math.cos(a) * d, Math.sin(a) * d, u * (0.006 + 0.008 * hash(i)), 330 + hash(i) * 80, Math.sin(Math.PI * f) * 0.8 * rosa);
        }
        // il cuore: l'oculo della cupola
        ciStampa(g, ciTela(st, 'cuore', u + '|' + w, 0.15 * u + w * 9, 0.15 * u + w * 9, 1024, x => {
          const cu = new Path2D();
          cerchio(cu, 0, 0, 0.075 * u);
          for (let i = 0; i < 12; i++) ciPetalo(cu, 0.07 * u, 0.025 * u, i * TAU / 12, Math.PI / 12 * 0.9);
          neon(x, cu, hsl(48, 100, 68), w * 0.8, 1);
        }), 0, 0, rosa, -ts * 0.1);
        luce(g, 0, 0, 0.34 * u * (1 + s.bassi * 0.4), 40, 0.55 * rosa); luce(g, 0, 0, 0.11 * u * (1 + s.colpo * 0.4), 50, rosa);
        g.restore();
      }
      g.globalCompositeOperation = 'source-over';
    },
  });

  // ---------------- la ruota dello zodiaco: dati ----------------
  // punti di un arco (angoli in gradi, y in giù): servono a scrivere i simboli come tratti di penna
  const ciAP = (x, y, r, a0, a1, n = 12) => { const o = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; };
  const CI_M = [[[-0.85, -0.55], [-0.7, -0.4], [-0.7, 0.7]], [[-0.7, -0.3], ...ciAP(-0.5, -0.3, 0.2, 180, 360, 8), [-0.3, 0.7]]];   // le prime gambe di Vergine e Scorpione
  const ciZig = y => [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((x, i) => [x, y + (i % 2 ? -0.17 : 0.17)]);
  // i glifi dei dodici segni: ognuno un elenco di tratti in un riquadro ±1
  const CI_SEGNI = [
    [[[0, 1], [0, -0.35], ...ciAP(-0.45, -0.35, 0.45, 0, -230, 14)], [[0, -0.35], ...ciAP(0.45, -0.35, 0.45, 180, 410, 14)]],   // Ariete
    [ciAP(0, 0.3, 0.55, -90, 270, 24), ciAP(0, -0.85, 0.65, 20, 160, 12)],   // Toro
    [[[-0.4, -0.63], [-0.4, 0.63]], [[0.4, -0.63], [0.4, 0.63]], ciAP(0, -1.55, 1, 40, 140, 10), ciAP(0, 1.55, 1, -40, -140, 10)],   // Gemelli
    [ciAP(-0.5, -0.3, 0.27, -180, 180, 14), ciAP(0, 0.25, 0.95, -144, -30, 12), ciAP(0.5, 0.3, 0.27, 0, 360, 14), ciAP(0, -0.25, 0.95, 36, 150, 12)],   // Cancro
    [ciAP(-0.5, 0.2, 0.25, -45, 315, 14), [[-0.33, 0.02], ...ciAP(0.1, -0.35, 0.45, 190, 380, 16), [0.45, 0.15], ...ciAP(0.58, 0.55, 0.25, 180, 0, 8)]],   // Leone
    [...CI_M, [[-0.3, -0.3], ...ciAP(-0.1, -0.3, 0.2, 180, 360, 8), [0.1, 0.6]], [...ciAP(0.45, -0.05, 0.36, 205, 420, 14), [0, 0.95]]],   // Vergine
    [[[-0.9, 0.65], [0.9, 0.65]], [[-0.9, 0.25], ...ciAP(0, -0.1, 0.5, 135, 405, 18), [0.9, 0.25]]],   // Bilancia
    [...CI_M, [[-0.3, -0.3], ...ciAP(-0.1, -0.3, 0.2, 180, 360, 8), ...ciAP(0.3, 0.5, 0.2, 180, 90, 4), [0.6, 0.7], [0.9, 0.35]], [[0.62, 0.35], [0.9, 0.35], [0.9, 0.65]]],   // Scorpione
    [[[-0.8, 0.8], [0.8, -0.8]], [[0.2, -0.8], [0.8, -0.8], [0.8, -0.2]], [[-0.6, 0], [0, 0.6]]],   // Sagittario
    [[[-0.9, -0.55], [-0.7, -0.7], [-0.5, 0.4], [-0.3, -0.5], ...ciAP(-0.05, -0.5, 0.25, 180, 360, 8), [0.2, 0.45], ...ciAP(0.5, 0.45, 0.3, 180, 540, 20), [0.1, 0.8], [-0.15, 0.95]]],   // Capricorno
    [ciZig(-0.3), ciZig(0.3)],   // Acquario
    [ciAP(-1.2, 0, 0.9, -50, 50, 10), ciAP(1.2, 0, 0.9, 130, 230, 10), [[-0.3, 0], [0.3, 0]]],   // Pesci
  ];
  // le costellazioni, in forma semplice (non sono mappe esatte): ogni vertice è una stella
  const CI_COST = [
    [[[-0.8, 0.3], [-0.1, -0.2], [0.5, -0.1], [0.8, 0.15]]],
    [[[-0.9, -0.7], [-0.15, 0], [0.25, 0.3], [0.8, 0.6]], [[0.25, 0.3], [0.1, -0.1], [-0.5, -0.9]]],
    [[[-0.5, -0.9], [-0.45, -0.2], [-0.6, 0.4], [-0.7, 0.9]], [[0.3, -0.8], [0.3, -0.1], [0.2, 0.5], [0.25, 0.95]], [[-0.45, -0.2], [0.3, -0.1]]],
    [[[0, -0.8], [0.05, -0.1], [-0.6, 0.7]], [[0.05, -0.1], [0.6, 0.6]]],
    [[[0.5, 0.3], [0.45, -0.2], [0.6, -0.55], [0.85, -0.7], [0.95, -0.45]], [[0.5, 0.3], [-0.5, 0.35], [-0.9, 0.5], [-0.55, 0], [0.45, -0.2]]],
    [[[-0.9, -0.5], [-0.3, -0.2], [0.1, 0.1], [0.5, 0.7]], [[-0.3, -0.2], [-0.1, -0.8]], [[0.1, 0.1], [0.7, -0.2], [0.9, 0.3]]],
    [[[0, -0.8], [-0.7, -0.1], [-0.5, 0.8]], [[0, -0.8], [0.6, 0], [0.4, 0.75]], [[-0.7, -0.1], [0.6, 0]]],
    [[[0.9, -0.9], [0.75, -0.55], [0.85, -0.2]], [[0.75, -0.55], [0.35, -0.35], [0.1, -0.1], [-0.1, 0.3], [-0.15, 0.7], [-0.45, 0.9], [-0.8, 0.75], [-0.9, 0.4], [-0.7, 0.25]]],
    [[[-0.5, 0.5], [0.3, 0.55], [0.6, 0], [0.2, -0.3], [-0.3, -0.2], [-0.5, 0.5]], [[0.2, -0.3], [-0.05, -0.75], [-0.3, -0.2]], [[-0.3, -0.2], [-0.9, 0.15], [-0.5, 0.5]], [[0.6, 0], [0.95, 0.2], [0.3, 0.55]]],
    [[[-0.9, -0.5], [-0.2, 0.2], [0.4, 0.7], [0.9, 0.1], [0.5, -0.3], [-0.9, -0.5]]],
    [[[-0.9, -0.6], [-0.3, -0.4], [0.1, -0.5], [0.5, -0.2]], [[0.1, -0.5], [0, 0.1], [0.4, 0.5], [0.1, 0.9]], [[0, 0.1], [-0.5, 0.6]]],
    [[[-0.9, -0.8], [-0.75, -0.3], [-0.4, 0.3], [0, 0.85], [0.4, 0.45], [0.75, 0.2]], [[0.75, 0.2], [0.95, 0], [0.85, -0.25], [0.6, -0.2], [0.75, 0.2]]],
  ];
  // i sette pianeti degli antichi, dal più vicino alla Terra: simbolo, colore, deferente R ed epiciclo r (in parti della ruota),
  // rap = giri dell'epiciclo per ogni giro del deferente, giri = giri che servono a chiudere la rosetta
  const CI_PIANETI = [
    { g: [[...ciAP(0.1, 0, 0.85, 60, 300, 18), ...ciAP(0.6, 0, 0.74, 264.2, 95.8, 14)]], h: 205, sa: 35, R: 0.095, r: 0, rap: 1, giri: 5 },   // Luna
    { g: [ciAP(0, -0.1, 0.33, 90, 450, 16), [[0, 0.23], [0, 0.95]], [[-0.28, 0.62], [0.28, 0.62]], ciAP(0, -0.78, 0.36, 10, 170, 10)], h: 275, sa: 95, R: 0.175, r: 0.055, rap: 4, giri: 2 },   // Mercurio
    { g: [ciAP(0, -0.35, 0.45, 90, 450, 18), [[0, 0.1], [0, 0.95]], [[-0.35, 0.55], [0.35, 0.55]]], h: 150, sa: 95, R: 0.235, r: 0.17, rap: 13 / 8, giri: 8 },   // Venere
    { g: [ciAP(0, 0, 0.8, 0, 360, 24), ciAP(0, 0, 0.13, 0, 360, 8)], h: 45, sa: 100, R: 0.345, r: 0, rap: 1, giri: 2 },   // Sole
    { g: [ciAP(-0.2, 0.25, 0.5, -45, 315, 18), [[0.15, -0.1], [0.8, -0.75]], [[0.35, -0.75], [0.8, -0.75], [0.8, -0.3]]], h: 5, sa: 100, R: 0.47, r: 0.085, rap: 8, giri: 1 },   // Marte
    { g: [[...ciAP(-0.45, -0.45, 0.35, 200, 420, 12), [-0.7, 0.25], [0.75, 0.25]], [[0.4, -0.8], [0.4, 0.95]]], h: 215, sa: 95, R: 0.585, r: 0.055, rap: 12, giri: 1 },   // Giove
    { g: [[[-0.35, -0.95], [-0.35, 0.5]], [[-0.7, -0.6], [0.05, -0.6]], [[-0.35, 0.05], ...ciAP(0, 0.05, 0.35, 180, 360, 10), [0.35, 0.45], ...ciAP(0.6, 0.45, 0.25, 180, 30, 8)]], h: 28, sa: 75, R: 0.665, r: 0.03, rap: 24, giri: 1 },   // Saturno
  ];
  const CI_TERRA = [ciAP(0, 0, 0.8, 0, 360, 20), [[-0.8, 0], [0.8, 0]], [[0, -0.8], [0, 0.8]]];
  const CI_ELEMENTI = [[8, -1, -1], [115, -1, 1], [52, 1, -1], [210, 1, 1]];   // fuoco, terra, aria, acqua: colore e angolo dello schermo
  // un glifo (elenco di tratti) messo in (x,y) con mezza misura sz, tracciato per la parte k; torna la punta della penna
  const ciGlifo = (p, tratti, x, y, sz, k = 1) => {
    const n = tratti.length;
    let punta = null;
    for (let i = 0; i < n; i++) {
      const f = clamp(k * n - i, 0, 1);
      if (f <= 0) break;
      const q = ciTraccia(p, tratti[i].map(([a, b]) => [x + a * sz, y + b * sz]), f);
      if (f < 1) punta = q;
    }
    return punta;
  };
  // dov'è un pianeta sul suo epiciclo quando il disegno è arrivato a k (0-1 = tutta la rosetta), in parti della ruota
  const ciPianeta = (pl, k, n) => { const th = n * 0.9 + k * pl.giri * TAU; return [pl.R * Math.cos(th) + pl.r * Math.cos(pl.rap * th), pl.R * Math.sin(th) + pl.r * Math.sin(pl.rap * th), th]; };

  scena({
    id: 'zodiaco', nome: 'La ruota dello zodiaco', tema: 'Mistica',
    storia: [['Il cielo antico', 13], ["L'astrolabio", 15], ['I dodici segni', 15], ['I sette pianeti', 15], ['I quattro elementi', 14],
      ["L'eclissi", 14], ['La musica delle sfere', 14]],
    foto: 70.5,
    lascia(st) { ciButta(st); },
    disegna(g, L, A, s, st) {
      const u = Math.min(L, A), cx = L / 2, cy = A / 2, ts = s.ts, w = Math.max(1, u * 0.0024), D = Math.hypot(L, A) / 2, T = (a, b) => tra(s, a, b);
      const R = 0.47 * u * lerp(0.86, 1, T(27, 31)), ru = ciGiro(ts - 28, 0.02, 4), aS = i => Math.PI - (i + 0.5) * TAU / 12 + ru;
      // l'eclissi: dove sta la Luna rispetto al Sole, quanto lo copre, quanto è buio, quanta corona si vede
      const Rs = 0.105 * u, mx = ts < 80 ? lerp(0.36 * u, 0, T(73.5, 78)) : -0.36 * u * T(81.6, 91);
      const cop = clamp(1 - Math.abs(mx) / (2 * Rs), 0, 1), buio = cop * cop, tot = liscio((cop - 0.94) / 0.05), lum = 1 - 0.8 * buio;
      const punte = [];

      // ---- il cielo: la Via Lattea, le stelle che girano piano attorno al polo, qualche stella cadente ----
      const hf = 232 + 22 * T(41, 46) - 16 * T(57, 61);
      const fondo = g.createRadialGradient(cx, cy, 0, cx, cy, D * 1.05);
      fondo.addColorStop(0, hsl(hf, 70, (8 + s.bassi * 3) * (1 - 0.8 * buio))); fondo.addColorStop(0.6, hsl(hf + 20, 75, 4.2 * (1 - 0.6 * buio))); fondo.addColorStop(1, '#01010a');
      sfondo(g, L, A, s, fondo, 0.42);
      g.globalCompositeOperation = 'lighter';
      const gc = ts * 0.012, be = -0.6 + gc, cb = Math.cos(be), sb = Math.sin(be), vl = (lerp(1, 0.5, T(13, 20)) + 0.6 * buio) * T(0, 3.5), fS = lerp(0.95, 0.55, T(13, 20)) + 0.6 * buio;
      // la Via Lattea non cambia, gira soltanto: nubi e polvere di stelle su una tela pronta; dal vivo solo le stelle che tremano
      ciStampa(g, ciTela(st, 'lattea', L + '|' + A, 2.16 * D + 0.66 * u, 0.84 * u, 1536, x => {
        for (let i = 0; i < 30; i++) luce(x, ((i + hash(i * 2.3)) / 15 - 1) * D * 1.08, (hash(i * 5.1) - 0.5) * 0.16 * u, u * (0.15 + 0.17 * hash(i)), [225, 255, 285, 205, 30, 240][i % 6], i % 6 === 4 ? 0.078 : 0.13);
        for (let i = 0; i < 320; i++) luce(x, (hash(i * 1.31 + 7) * 2 - 1) * D * 1.05, (hash(i * 3.7) + hash(i * 9.1) + hash(i * 5.3) - 1.5) * 0.15 * u, u * (0.0035 + 0.006 * hash(i * 2.2)), 205 + hash(i * 4.4) * 90, 0.5);
      }), cx, cy, vl / 1.3, be);
      for (let i = 0; i < 90; i++) {
        const t = (hash(i * 1.31 + 7) * 2 - 1) * D * 1.05, o = (hash(i * 3.7) + hash(i * 9.1) + hash(i * 5.3) - 1.5) * 0.15 * u, tw = 0.5 + 0.5 * Math.sin(s.t * (0.6 + hash(i) * 2) + i);
        luce(g, cx + cb * t - sb * o, cy + sb * t + cb * o, u * (0.004 + 0.007 * hash(i * 2.2)) * (1 + s.alti * tw), 205 + hash(i * 4.4) * 90, vl * 0.55 * tw);
      }
      for (let i = 0; i < 120; i++) {
        const rr = Math.sqrt(hash(i * 6.1 + 2)) * D * 1.05, a = hash(i * 2.9) * TAU + gc, tw = 0.5 + 0.5 * Math.sin(s.t * (0.5 + hash(i * 1.7) * 2.5) + i);
        luce(g, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, u * (0.004 + 0.007 * hash(i * 1.3)) * (hash(i * 8.8) > 0.9 ? 2.2 : 1) * (0.8 + s.alti * tw), 200 + hash(i * 5.9) * 70, fS * (0.25 + 0.6 * tw));
      }
      const nc = Math.floor(ts / 3.9), fc = (ts / 3.9) % 1 / 0.2;
      if (fc < 1 && (ts < 14 || buio > 0.4)) {
        const an = 0.5 + hash(nc) * 0.6, dl = u * 0.5, xh = (0.1 + 0.6 * hash(nc * 3.3)) * L + Math.cos(an) * dl * fc, yh = (0.06 + 0.3 * hash(nc * 7.7)) * A + Math.sin(an) * dl * fc;
        const sc = new Path2D(), cd = dl * 0.25 * Math.sin(Math.PI * fc);
        sc.moveTo(xh - Math.cos(an) * cd, yh - Math.sin(an) * cd); sc.lineTo(xh, yh);
        ciFilo(g, sc, hsl(200, 80, 85), w * 0.7, Math.sin(Math.PI * fc)); luce(g, xh, yh, u * 0.014, 200, Math.sin(Math.PI * fc));
      }
      // atto I: i cerchi della ruota, ancora in ombra
      const omb = T(3, 11) * (1 - T(13, 17));
      if (omb > 0.01) {
        const p = new Path2D();
        for (const q of [1, 0.93, 0.72, 0.42, 0.2]) cerchio(p, cx, cy, R * q);
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12; p.moveTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72); p.lineTo(cx + Math.cos(a) * R * 0.93, cy + Math.sin(a) * R * 0.93); }
        ciFilo(g, p, hsl(238, 50, 48), w * 0.8, 0.5 * omb * (0.7 + 0.3 * Math.sin(ts * 0.8)));
      }

      // ---- il lembo: tre cerchi e le tacche dei gradi (dall'astrolabio in poi resta come bordo della ruota) ----
      if (ts >= 19.5) {   // finito, non cambia più: tela pronta, che gira (e cresce) con la ruota
        const Rf = 0.47 * u;
        ciStampa(g, ciTela(st, 'lembo', u + '|' + w, 2 * Rf + w * 9, 2 * Rf + w * 9, 2048, x => {
          const lembo = new Path2D(), tac = new Path2D();
          for (const q of [1, 0.965, 0.93]) cerchio(lembo, 0, 0, Rf * q);
          for (let d = 0; d < 360; d += 2) {
            const a = -Math.PI / 2 + d * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), r0 = d % 30 === 0 ? 0.93 : 0.965, r1 = d % 10 === 0 ? 0.992 : 0.98;
            tac.moveTo(c * Rf * r0, sn * Rf * r0); tac.lineTo(c * Rf * r1, sn * Rf * r1);
          }
          neon(x, lembo, hsl(42, 100, 60), w, 0.95); ciFilo(x, tac, hsl(46, 100, 66), w * 0.5, 0.85);
        }), cx, cy, lum * (0.78 + s.medi * 0.35), ru, R / Rf);
      } else if (ts > 12.8) {
        const lembo = new Path2D(), tac = new Path2D(), kT = T(14.5, 19.5);
        [1, 0.965, 0.93].forEach((q, j) => { const pu = ciArco(lembo, cx, cy, R * q, -Math.PI / 2 + ru, T(13 + j * 0.7, 16.2 + j * 0.7), j % 2 ? -1 : 1); if (ts < 16.2 + j * 0.7) punte.push(pu); });
        for (let d = 0; d < 360 * kT; d += 2) {
          const a = -Math.PI / 2 + ru + d * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), r0 = d % 30 === 0 ? 0.93 : 0.965, r1 = d % 10 === 0 ? 0.992 : 0.98;
          tac.moveTo(cx + c * R * r0, cy + sn * R * r0); tac.lineTo(cx + c * R * r1, cy + sn * R * r1);
          if (kT < 1 && d + 2 >= 360 * kT) punte.push([cx + c * R * 0.98, cy + sn * R * 0.98]);
        }
        neon(g, lembo, hsl(42, 100, 60), w, lum * (0.7 + s.medi * 0.4));
        ciFilo(g, tac, hsl(46, 100, 66), w * 0.5, lum * 0.85);
      }

      // ---- atto II: l'astrolabio (timpano con tropici, almucantarat e azimut; rete con le fiamme delle stelle; alidada; trono) ----
      const wA = T(12.8, 14) * (1 - T(27.5, 31));
      if (wA > 0.01) {
        const Rp = 0.9 * R, Re = Rp / 1.523, Rc = Re * 0.6566, sl = Math.sin(0.7156), cl = Math.cos(0.7156), kM = T(17.5, 19.5);
        const tim = new Path2D(), alm = new Path2D(), azi = new Path2D(), ta = new Path2D(), or = new Path2D();
        [[Rp, 16, 1], [Re, 16.6, -1], [Rc, 17.2, 1]].forEach(([r, t0, v]) => { const pu = ciArco(tim, cx, cy, r, -Math.PI / 2, T(t0, t0 + 2.4), v); if (ts < t0 + 2.4 && ts > t0) punte.push(pu); });
        tim.moveTo(cx, cy - Rp * kM); tim.lineTo(cx, cy + Rp * kM); tim.moveTo(cx - Rp * kM, cy); tim.lineTo(cx + Rp * kM, cy);
        ciFilo(g, tim, hsl(44, 90, 58), w * 0.7, wA * 0.85);
        g.save();
        cerchio(ta, cx, cy, Rp); g.clip(ta);
        for (let i = 0; i < 9; i++) {   // i cerchi di uguale altezza sopra l'orizzonte, per la latitudine di 41 gradi
          const al = i * Math.PI / 18, den = sl + Math.sin(al), k = T(18.5 + i * 0.4, 20.3 + i * 0.4);
          if (k > 0) ciArco(alm, cx, cy - Re * cl / den, Re * Math.cos(al) / den, Math.PI / 2, k);
        }
        ciFilo(g, alm, hsl(186, 90, 55), w * 0.6, wA * 0.8);
        cerchio(or, cx, cy - Re * cl / sl, Re / sl); g.clip(or);
        for (let i = 1; i < 12; i++) { const xc = Re / cl / Math.tan(i * Math.PI / 12); cerchio(azi, cx + xc, cy + Re * sl / cl, Math.hypot(xc, Re / cl)); }   // gli archi di azimut, dallo zenit
        ciFilo(g, azi, hsl(186, 90, 55), w * 0.5, wA * 0.65 * T(20.5, 23));
        g.restore();
        const wRe = T(21, 24) * wA;
        if (wRe > 0.01) {   // la rete che gira: la fascia dell'eclittica e i puntatori delle stelle
          g.save(); g.translate(cx, cy); g.rotate(0.12 * (ts - 21) + 0.4);
          const rete = new Path2D(), fiam = new Path2D(), ey = (Rp - Rc) / 2, Rl = (Rp + Rc) / 2, kR = T(21, 24.5), stp = [];
          ciArco(rete, 0, ey, Rl, Math.PI / 2, kR); ciArco(rete, 0, ey, Rl * 0.92, Math.PI / 2, kR, -1);
          for (let i = 0; i < 12 * kR; i++) { const a = Math.PI / 2 + i * TAU / 12; rete.moveTo(Math.cos(a) * Rl * 0.92, ey + Math.sin(a) * Rl * 0.92); rete.lineTo(Math.cos(a) * Rl, ey + Math.sin(a) * Rl); }
          rete.moveTo(Math.cos(Math.PI * 0.14) * Rp * 0.975, Math.sin(Math.PI * 0.14) * Rp * 0.975); rete.arc(0, 0, Rp * 0.975, Math.PI * 0.14, Math.PI * (0.14 + 0.72 * kR));
          rete.moveTo(Math.cos(Math.PI * 1.2) * Rp * 0.975, Math.sin(Math.PI * 1.2) * Rp * 0.975); rete.arc(0, 0, Rp * 0.975, Math.PI * 1.2, Math.PI * (1.2 + 0.6 * kR));
          for (const q of [-1, 1]) { rete.moveTo(-Rp * 0.97 * kR, q * Rp * 0.018); rete.lineTo(Rp * 0.97 * kR, q * Rp * 0.018); }
          for (let j = 0; j < 13; j++) {
            const dentro = j < 7, a = dentro ? 0.4 + j * TAU / 7 : Math.PI * (1.13 + (j - 7) * 0.148), rb = dentro ? Rl * 0.92 : Rl, da = a + (dentro ? Math.PI + 0.7 : -0.6);
            const bx = Math.cos(a) * rb, by = ey + Math.sin(a) * rb, len = Rp * (0.1 + 0.09 * hash(j * 3.3)) * T(22 + j * 0.15, 23.5 + j * 0.15), dx = Math.cos(da), dy = Math.sin(da), wd = len * 0.16;
            if (len <= 0) continue;
            fiam.moveTo(bx - dy * wd, by + dx * wd); fiam.quadraticCurveTo(bx + dx * len * 0.5 - dy * len * 0.32, by + dy * len * 0.5 + dx * len * 0.32, bx + dx * len, by + dy * len);
            fiam.quadraticCurveTo(bx + dx * len * 0.45 - dy * len * 0.05, by + dy * len * 0.45 + dx * len * 0.05, bx + dy * wd, by - dx * wd);
            stp.push([bx + dx * len, by + dy * len, j]);
          }
          neon(g, rete, hsl(48, 100, 62), w * 0.9, wRe * (0.8 + s.medi * 0.4));
          g.fillStyle = hsl(48, 100, 60, 0.2 * wRe); g.fill(fiam); ciFilo(g, fiam, hsl(50, 100, 68), w * 0.6, wRe);
          for (const [x, y, j] of stp) luce(g, x, y, u * 0.016 * (1 + s.alti * 2), 50 + j * 12, wRe * (0.5 + 0.5 * Math.sin(ts * 3 + j) ** 2));
          g.restore();
        }
        const wAl = T(23.5, 25.5) * wA;
        if (wAl > 0.01) {   // l'alidada: il regolo con le due pinnule, che cerca le stelle
          g.save(); g.translate(cx, cy); g.rotate(-0.4 + 0.35 * (ts - 23.5) + 0.3 * Math.sin((ts - 23.5) * 0.9));
          const al = new Path2D(), mira = new Path2D(), b = 0.011 * R, e = 0.93 * R;
          g.setLineDash([u * 0.006, u * 0.02]); mira.moveTo(-D * 1.1, 0); mira.lineTo(-e - 0.08 * R, 0); mira.moveTo(e + 0.08 * R, 0); mira.lineTo(D * 1.1, 0);
          ciFilo(g, mira, hsl(48, 100, 70), w * 0.5, 0.5 * wAl * (0.6 + s.alti)); g.setLineDash([]);
          al.moveTo(-e, -b); al.lineTo(e, -b); al.lineTo(e + 0.05 * R, 0); al.lineTo(e, b); al.lineTo(-e, b); al.lineTo(-e - 0.05 * R, 0); al.closePath();
          al.moveTo(-e, 0); al.lineTo(e, 0); cerchio(al, 0, 0, 0.035 * R); cerchio(al, 0, 0, 0.016 * R);
          for (const q of [-1, 1]) al.rect(q * 0.6 * R - 0.008 * R, -0.045 * R, 0.016 * R, 0.09 * R);
          g.fillStyle = hsl(45, 80, 60, 0.06 * wAl); g.fill(al);
          neon(g, al, hsl(40, 95, 66), w * 0.6, wAl * 0.75, false);
          luce(g, 0, 0, 0.05 * R * (1 + s.colpo), 46, wAl); luce(g, e, 0, 0.03 * R, 46, 0.7 * wAl); luce(g, -e, 0, 0.03 * R, 46, 0.7 * wAl);
          g.restore();
        }
        const tr = new Path2D(), yT = cy - R;   // il trono con l'anello, in cima
        tr.moveTo(cx - 0.12 * R, yT + 0.008 * R); tr.quadraticCurveTo(cx - 0.1 * R, yT - 0.07 * R, cx - 0.04 * R, yT - 0.06 * R); tr.quadraticCurveTo(cx - 0.035 * R, yT - 0.12 * R, cx, yT - 0.125 * R);
        tr.quadraticCurveTo(cx + 0.035 * R, yT - 0.12 * R, cx + 0.04 * R, yT - 0.06 * R); tr.quadraticCurveTo(cx + 0.1 * R, yT - 0.07 * R, cx + 0.12 * R, yT + 0.008 * R);
        cerchio(tr, cx, yT - 0.165 * R, 0.042 * R); cerchio(tr, cx, yT - 0.07 * R, 0.014 * R);
        neon(g, tr, hsl(42, 100, 60), w * 0.8, wA * T(15, 17));
      }

      // ---- atto III: i dodici segni si accendono uno a uno lungo la ruota, con le loro costellazioni ----
      const wZ = T(27.5, 30.5), wCo = T(2, 8) * (1 - T(42.5, 45.5)) * lerp(1, 0.5, T(13, 16) * (1 - T(27, 29)));
      const eE = CI_ELEMENTI.map((x, el) => T(58.8 + el * 2.7, 60.8 + el * 2.7)), fine7 = T(86, 89);
      if (wZ > 0.01 || wCo > 0.01) {
        const anello = new Path2D(), gl = [0, 1, 2, 3].map(() => new Path2D()), fant = new Path2D(), cost = new Path2D(), costAcc = new Path2D();
        const fisso = ts >= 31, pronti = ts >= 42, a0S = i => Math.PI - (i + 0.5) * TAU / 12;   // anello e glifi finiti: tele pronte (disegnate a ruota ferma)
        if (!fisso) { cerchio(anello, cx, cy, 0.72 * R); cerchio(anello, cx, cy, 0.705 * R); }
        for (let i = 0; i < 12; i++) {
          const a = aS(i), c = Math.cos(a), sn = Math.sin(a), tOn = 29 + i * 1.05, on = clamp((ts - tOn) / 1.3, 0, 1), el = i % 4;
          if (wCo > 0.01) {
            const kc = clamp((ts - tOn - 0.3) / 1.8, 0, 1), xx = cx + c * 0.565 * R, yy = cy + sn * 0.565 * R, sz = 0.115 * R;
            ciGlifo(cost, CI_COST[i], xx, yy, sz);
            if (kc > 0) ciGlifo(costAcc, CI_COST[i], xx, yy, sz, kc);
            CI_COST[i].forEach((tr, n) => tr.forEach(([px, py], m) => luce(g, xx + px * sz, yy + py * sz, u * 0.011 * (1 + kc * 0.7 + s.alti),
              lerp(215, 48, kc), wCo * (0.4 + 0.5 * kc) * (0.6 + 0.4 * Math.sin(s.t * 2 + i + n * 3 + m * 1.7)))));
          }
          if (wZ <= 0.01) continue;
          const a0 = a - TAU / 24, gx = cx + c * 0.825 * R, gy = cy + sn * 0.825 * R, sz = 0.07 * R, sp = new Path2D();
          if (!fisso) {
            anello.moveTo(cx + Math.cos(a0) * R * 0.72, cy + Math.sin(a0) * R * 0.72); anello.lineTo(cx + Math.cos(a0) * R * 0.93, cy + Math.sin(a0) * R * 0.93);
            ciGlifo(fant, CI_SEGNI[i], gx, gy, sz);
          }
          if (on <= 0) continue;
          if (!pronti) { const pu = ciGlifo(gl[el], CI_SEGNI[i], gx, gy, sz, on); if (pu) punte.push(pu); }
          sp.arc(cx, cy, 0.93 * R, a0, a0 + TAU / 12); sp.arc(cx, cy, 0.72 * R, a0 + TAU / 12, a0, true); sp.closePath();   // lo spicchio prende luce
          g.fillStyle = hsl(lerp(45, CI_ELEMENTI[el][0], eE[el]), 100, 60, wZ * lum * (0.035 + 0.22 * Math.exp(-(ts - tOn) * 0.8) + 0.07 * s.v[i * 4] * (0.4 + fine7) + 0.03 * eE[el] * (1 - fine7)));
          g.fill(sp);
          if (ts < tOn + 1.5) luce(g, cx + c * R * 0.965, cy + sn * R * 0.965, u * 0.03, 48, wZ);
        }
        const wC = T(28.5, 31) * (1 - T(42.5, 45));
        if (wC > 0.01) {   // al centro: la rosa a dodici punte e la lancetta che fa il giro dei segni
          const rosa = new Path2D(), lan = new Path2D(), al = Math.PI - (clamp((ts - 29) / 1.05, 0, 12) + 0.25) * TAU / 12 + ru, lc = Math.cos(al), ls = Math.sin(al);
          ciSegmenti(rosa, ciStella(cx, cy, 0.2 * R, 12, 5, ru - Math.PI / 2)); ciSegmenti(rosa, ciStella(cx, cy, 0.3 * R, 12, 4, ru - Math.PI / 2 + Math.PI / 12));
          cerchio(rosa, cx, cy, 0.32 * R); cerchio(rosa, cx, cy, 0.4 * R);
          ciFilo(g, rosa, hsl(44, 100, 60), w * 0.6, wC * (0.55 + s.medi * 0.5));
          lan.moveTo(cx - ls * 0.02 * R, cy + lc * 0.02 * R); lan.lineTo(cx + lc * 0.7 * R, cy + ls * 0.7 * R); lan.lineTo(cx + ls * 0.02 * R, cy - lc * 0.02 * R); lan.lineTo(cx - lc * 0.08 * R, cy - ls * 0.08 * R); lan.closePath();
          g.fillStyle = hsl(48, 100, 65, 0.12 * wC); g.fill(lan); neon(g, lan, hsl(48, 100, 68), w * 0.7, wC * 0.9);
          luce(g, cx, cy, 0.09 * R * (1 + s.colpo * 0.5), 46, wC); luce(g, cx + lc * 0.7 * R, cy + ls * 0.7 * R, 0.05 * R, 48, wC);
        }
        const spazio = L / 2 - 0.49 * u, mm = Math.min(1, spazio / (0.35 * u)) * u, xl = 0.49 * u + spazio / 2;   // lo spazio libero a lato della ruota
        const ia = Math.floor((ts - 29) / 1.05), fa = Math.sin(Math.PI * clamp((ts - 29) / 1.05 - ia, 0, 1)) ** 0.5;
        if (spazio > 0.2 * u && ia >= 0 && ia < 12 && ts > 29) {   // nei quadri larghi: in grande, il glifo a sinistra e la costellazione a destra
          const gg = new Path2D(), cc = new Path2D(), cor = new Path2D(), sz = 0.115 * mm;
          ciGlifo(gg, CI_SEGNI[ia], cx - xl, cy, 0.085 * mm); ciGlifo(cc, CI_COST[ia], cx + xl, cy, sz);
          for (const q of [-1, 1]) { cerchio(cor, cx + q * xl, cy, 0.155 * mm); ciArco(cor, cx + q * xl, cy, 0.168 * mm, ts * 0.3 * q, 0.7); }
          ciFilo(g, cor, hsl(42, 100, 58), w * 0.6, 0.6 * fa); neon(g, gg, hsl(46, 100, 66), w * 1.3, fa); ciFilo(g, cc, hsl(50, 100, 72), w * 0.7, fa);
          luce(g, cx - xl, cy, 0.2 * mm, 44, 0.22 * fa);
          for (const tr of CI_COST[ia]) for (const [px, py] of tr) luce(g, cx + xl + px * sz, cy + py * sz, 0.022 * mm * (1 + s.alti), 48, fa);
        }
        if (fisso) ciStampa(g, ciTela(st, 'segni', u + '|' + w, 2 * R, 2 * R, 2048, x => {
          const an = new Path2D(), fa = new Path2D();
          cerchio(an, 0, 0, 0.72 * R); cerchio(an, 0, 0, 0.705 * R);
          for (let i = 0; i < 12; i++) {
            const a = a0S(i), a0 = a - TAU / 24;
            an.moveTo(Math.cos(a0) * R * 0.72, Math.sin(a0) * R * 0.72); an.lineTo(Math.cos(a0) * R * 0.93, Math.sin(a0) * R * 0.93);
            ciGlifo(fa, CI_SEGNI[i], Math.cos(a) * 0.825 * R, Math.sin(a) * 0.825 * R, 0.07 * R);
          }
          ciFilo(x, an, hsl(42, 100, 58), w * 0.7, 0.8); ciFilo(x, fa, hsl(45, 60, 55), w * 0.6, 0.25);
        }), cx, cy, wZ * lum, ru);
        else { ciFilo(g, anello, hsl(42, 100, 58), w * 0.7, wZ * lum * 0.8); ciFilo(g, fant, hsl(45, 60, 55), w * 0.6, wZ * lum * 0.25); }
        if (pronti) {   // ogni glifo su due tele piccole, d'oro e col colore del suo elemento: si stampano al loro posto, girati con la ruota
          // (prima: due tele grandi quanto la ruota, stampate 8 volte a fotogramma dentro 4 ritagli a spicchi; il risultato è lo stesso)
          const sg = 0.07 * R, lg = 2.6 * sg + w * 9;
          for (let i = 0; i < 12; i++) {
            const el = i % 4, f = wZ * lum * (0.8 + 0.4 * eE[el] * (0.5 + s.v[el * 9 + 2]) + 0.3 * s.colpo) / 1.2, a = a0S(i) + ru;
            for (let colore = 0; colore < 2; colore++) {
              const fc = f * (colore ? eE[el] : 1 - eE[el]);
              if (fc <= 0.004) continue;
              ciStampa(g, ciTela(st, 'glifo' + colore + '-' + i, u + '|' + w, lg, lg, 512, x => {
                const p = new Path2D();
                ciGlifo(p, CI_SEGNI[i], 0, 0, sg);
                neon(x, p, hsl(colore ? CI_ELEMENTI[el][0] : 45, 100, 66), w * 1.1, 1.2);
              }), cx + Math.cos(a) * 0.825 * R, cy + Math.sin(a) * 0.825 * R, fc, ru);
            }
          }
        } else gl.forEach((p, el) => neon(g, p, hsl(lerp(45, CI_ELEMENTI[el][0], eE[el]), 100, 66), w * 1.1, wZ * lum * (0.8 + 0.4 * eE[el] * (0.5 + s.v[el * 9 + 2]) + 0.3 * s.colpo)));
        ciFilo(g, cost, hsl(225, 70, 70), w * 0.5, wCo * 0.3);
        ciFilo(g, costAcc, hsl(50, 100, 72), w * 0.6, wCo * 0.9);
      }

      // ---- atti IV-VII: i sette pianeti sui deferenti e sugli epicicli; ognuno disegna la sua rosetta ----
      const vib = T(86.5, 89.5) * (1 - T(95, 99.3));   // atto VII: gli anelli vibrano come corde
      const raggio = (n, a) => {   // il raggio dell'anello n all'angolo a: onde ferme, onde che corrono e un'onda sola che fa il giro
        const pl = CI_PIANETI[n];
        if (vib <= 0) return pl.R * R;
        const m = n + 3, da = Math.atan2(Math.sin(a - ts * (0.95 - n * 0.09) - n * 1.3), Math.cos(a - ts * (0.95 - n * 0.09) - n * 1.3));
        return pl.R * R + R * 0.034 * (0.3 + 1.05 * pl.R) * (0.4 + 2.4 * s.v[n * 6 + 2] + 0.7 * s.colpo) * vib * (0.7 * Math.sin(m * a + ts * (1.4 + n * 0.25) * (n % 2 ? 1 : -1))
          + 0.45 * Math.sin(2 * m * a - ts * 2.3 + n) + 1.7 * Math.exp(-da * da / 0.04));
      };
      const sole = [cx, cy], arr = T(72, 74.8), wLu = T(73, 74.5) * (1 - T(85.9, 88.2));
      if (ts > 43) {
        const terra = new Path2D(), wT = T(43, 45) * (1 - T(71.5, 73.5));
        ciGlifo(terra, CI_TERRA, cx, cy, 0.03 * R); neon(g, terra, hsl(170, 80, 60), w * 0.7, wT * 0.8); luce(g, cx, cy, 0.05 * R, 170, 0.5 * wT);
        const alR = lerp(1, 0.32, T(58, 61)) * lum * (1 - fine7);
        const corde = new Path2D();
        CI_PIANETI.forEach((pl, n) => {
          const t0 = 43.8 + n * 0.45, k = T(t0, 57.2), col = hsl(pl.h, pl.sa, 64), def = new Path2D(), epi = new Path2D();
          if (ts < t0 - 0.8) return;
          // il deferente (nell'atto VII è una corda che vibra)
          if (vib > 0) for (let i = 0; i <= 100; i++) {
            const a = i / 100 * TAU, r = raggio(n, a), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
            if (i) { def.lineTo(x, y); corde.lineTo(x, y); } else { def.moveTo(x, y); corde.moveTo(x, y); }
          } else { ciArco(def, cx, cy, pl.R * R, n * 0.9, T(t0 - 0.8, t0 + 0.8)); if (fine7 > 0) cerchio(corde, cx, cy, pl.R * R); }
          if (fine7 > 0) ciFilo(g, def, col, w * 1.15, lum * (0.5 + 0.5 * fine7) * (0.85 + 1.5 * s.v[n * 6 + 2] * vib)); else ciFilo(g, def, col, w * 0.5, 0.45 * lum);
          // la rosetta: tutta la strada fatta fin qui
          if (pl.r > 0 && alR > 0.01 && k > 0) {   // su una tela sua, dove si aggiunge solo il pezzetto nuovo: così non si ritraccia mai tutta
            const lato = 2 * (pl.R + pl.r) * R + w * 6, N = Math.ceil(pl.giri * (pl.rap * 26 + 40)), nuova = () => ciTela(st, 'ros' + n, R + '|' + w, lato, lato, 2048, null);
            let tela = nuova();
            if (tela._d.k > k + 1e-9) { tela._firma = ''; tela = nuova(); }   // il tempo è tornato indietro: da capo
            const k0 = tela._d.k || 0;
            if (k > k0) {
              const x = tela.getContext('2d'), ro = new Path2D(), punto = kk => { const z = ciPianeta(pl, kk, n); return [z[0] * R, z[1] * R]; };
              let z = punto(k0);
              ro.moveTo(z[0], z[1]);
              for (let i = Math.floor(k0 * N) + 1; i < k * N; i++) { z = punto(i / N); ro.lineTo(z[0], z[1]); }
              z = punto(k); ro.lineTo(z[0], z[1]);
              x.lineCap = 'butt'; ciFilo(x, ro, col, w * (n === 2 ? 0.8 : 0.6), 1);
              tela._d.k = k;
            }
            ciStampa(g, tela, cx, cy, alR * (n === 2 ? 1 : 0.8) * (0.75 + s.v[n * 6 + 2]));
          }
          // il pianeta: sulla rosetta; nell'atto VII sul suo anello; Sole e Luna vanno al centro per l'eclissi
          const [px, py, th] = ciPianeta(pl, k + Math.max(0, ts - 57.2) * 0.012 / pl.giri, n), av = n * 0.9 + 2 + (ts - 86) * (0.5 / (n + 1.5) + 0.05), rv = raggio(n, av);
          let x = cx + px * R, y = cy + py * R, f = n === 3 ? 0 : n === 0 ? T(87, 90) : fine7;
          if (n === 3) { x = lerp(x, cx, arr); y = lerp(y, cy, arr); sole[0] = x; sole[1] = y; }
          if (n === 0) { const v = T(72.5, 74.5); x = lerp(x, cx + mx, v); y = lerp(y, cy, v); }
          x = lerp(x, cx + Math.cos(av) * rv, f); y = lerp(y, cy + Math.sin(av) * rv, f);
          if (pl.r > 0 && k > 0 && k < 1) {   // l'epiciclo: il cerchietto che porta il pianeta
            const ex = cx + Math.cos(th) * pl.R * R, ey = cy + Math.sin(th) * pl.R * R;
            cerchio(epi, ex, ey, pl.r * R); epi.moveTo(ex, ey); epi.lineTo(x, y);
            ciFilo(g, epi, col, w * 0.5, 0.6 * Math.sin(Math.PI * k) ** 0.3);
          }
          const wG = (T(t0 - 0.5, t0 + 1) * (1 - T(57, 59.5)) + T(88 + n * 0.3, 90 + n * 0.3)) * lum;
          if (L / 2 > 0.74 * u && wG > 0.01) {   // nei quadri larghi: il simbolo in grande a lato della ruota, che pulsa con la sua sfera
            const tondo = new Path2D(), ag = n < 4 ? Math.PI + (n - 1.5) * 0.41 : (n - 5) * 0.41, bx = cx + Math.cos(ag) * 0.665 * u, by = cy + Math.sin(ag) * 0.665 * u, bt = s.v[n * 6 + 2];
            ciStampa(g, ciTela(st, 'grande' + n, u + '|' + w, 0.2 * u, 0.2 * u, 512, x => {
              const big = new Path2D(), to = new Path2D();
              ciGlifo(big, pl.g, 0, 0, 0.04 * u); cerchio(to, 0, 0, 0.072 * u);
              neon(x, big, hsl(pl.h, pl.sa, 68), w * 1.1, 1.2); ciFilo(x, to, col, w * 0.5, 0.7);
            }), bx, by, wG * (0.7 + bt) / 1.2, 0, 1 + bt * 0.2);
            ciArco(tondo, bx, by, 0.082 * u * (1 + bt * 0.2), ts * (0.2 + n * 0.05), 0.25 + 0.5 * bt);
            g.strokeStyle = col; g.lineWidth = w * 0.6; g.globalAlpha = Math.min(1, wG * 0.7); g.stroke(tondo); g.globalAlpha = 1;
            luce(g, bx, by, 0.1 * u * (1 + bt), pl.h, 0.25 * wG);
          }
          const vis = T(t0 - 0.5, t0 + 0.5) * (n === 3 ? 1 - arr : n === 0 ? 1 - wLu : 1) * lerp(lum, 1, 0.3);
          if (vis <= 0.01) return;
          luce(g, x, y, u * (n === 3 ? 0.05 : 0.026) * (1 + s.v[n * 6 + 2] * 1.5), pl.h, vis); luce(g, x, y, u * 0.07, pl.h, 0.25 * vis);
          const sz = 0.03 * R, ox = x + 0.052 * R, oy = y - 0.052 * R;
          ciStampa(g, ciTela(st, 'sim' + n, R + '|' + w, 2 * sz + w * 9, 2 * sz + w * 9, 256, x => {
            const sim = new Path2D();
            ciGlifo(sim, pl.g, 0, 0, sz); neon(x, sim, hsl(pl.h, pl.sa, 72), w * 0.8, 1);
          }), ox, oy, vis);
        });
        if (fine7 > 0) { g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = w * 0.45; g.globalAlpha = 0.5 * lum * fine7; g.stroke(corde); g.globalAlpha = 1; }   // l'anima chiara delle corde, tutte insieme
      }

      // ---- atto V: i quattro triangoli degli elementi uniscono i segni dentro la ruota ----
      const wE = T(58, 59) * lum * (1 - fine7);
      if (wE > 0.01) for (let el = 0; el < 4; el++) {
        const [hh, qx, qy] = CI_ELEMENTI[el], t0 = 58.8 + el * 2.7, k = clamp((ts - t0) / 2.3, 0, 1);
        if (k <= 0) continue;
        const tri = new Path2D(), pts = [0, 1, 2].map(j => { const a = aS(el + 4 * j); return [cx + Math.cos(a) * 0.705 * R, cy + Math.sin(a) * 0.705 * R]; }), pu = ciTraccia(tri, pts, k, true);
        if (k < 1) punte.push(pu);
        else { g.fillStyle = hsl(hh, 100, 58, 0.05 * wE * (0.7 + s.v[el * 9 + 2] + s.colpo * 0.5)); g.fill(tri); }
        neon(g, tri, hsl(hh, 100, 62), w * 1.1, wE * (0.7 + 0.6 * s.v[el * 9 + 2]));
        for (let j = 0; j < 3; j++) {
          if (k > j / 3) luce(g, pts[j][0], pts[j][1], u * 0.03 * (1 + s.colpo * 0.5), hh, wE * 0.9);
          const a = aS(el + 4 * j); luce(g, cx + Math.cos(a) * 0.825 * R, cy + Math.sin(a) * 0.825 * R, 0.13 * R, hh, 0.4 * eE[el] * wE * (0.6 + s.v[el * 9 + 2]));
        }
        // nell'angolo dello schermo: il segno alchemico dell'elemento e la sua materia viva
        const ex = cx + qx * Math.min(L / 2 - 0.12 * u, 0.74 * u), ey = cy + qy * 0.3 * u, em = new Path2D(), d = 0.05 * u, su = el === 0 || el === 2, wS = T(t0 + 0.5, t0 + 2.5) * wE * (1 - fine7);
        if (wS <= 0.01) continue;
        poligono(em, ex, ey + (su ? 0.012 : -0.012) * u, d, 3, su ? -Math.PI / 2 : Math.PI / 2);
        if (el === 1 || el === 2) { const yy = ey + (su ? -0.006 : 0.006) * u; em.moveTo(ex - d * 0.72, yy); em.lineTo(ex + d * 0.72, yy); }
        cerchio(em, ex, ey, 0.085 * u);
        if (el === 2) for (let i = 0; i < 3; i++) spirale(em, ex, ey, 0.095 * u, 0.15 * u, 0.4, ts * 0.9 + i * TAU / 3);   // aria: soffi che girano
        if (el === 3) for (let i = 0; i < 3; i++) { const f = (ts * 0.3 + i / 3) % 1; em.moveTo(ex + (0.09 + 0.07 * f) * u, ey + 0.1 * u); em.ellipse(ex, ey + 0.1 * u, (0.09 + 0.07 * f) * u, (0.012 + 0.012 * f) * u, 0, 0, Math.PI); }   // acqua: onde
        if (el === 1) for (let i = 0; i < 6; i++) poligono(em, ex + (hash(i * 3.1) - 0.5) * 0.24 * u, ey + (0.105 + 0.02 * hash(i)) * u, (0.008 + 0.01 * hash(i * 7)) * u, 4, ts * 0.3 * (i % 2 ? 1 : -1) + i);   // terra: cristalli
        neon(g, em, hsl(hh, 100, 64), w * 0.8, wS * (0.8 + s.v[el * 9 + 2]));
        luce(g, ex, ey, 0.13 * u, hh, 0.3 * wS);
        for (let i = 0; i < 12; i++) {
          const f = (ts * (0.35 + 0.2 * hash(i * 1.9)) + hash(i * 4.7)) % 1, hx = hash(i * 2.3) - 0.5, sen = Math.sin(Math.PI * f);
          if (el === 0) luce(g, ex + hx * 0.1 * u * (1 - f) + Math.sin(f * 9 + i) * 0.012 * u, ey + 0.03 * u - f * 0.17 * u, u * 0.013 * (1 - f * 0.6), 10 + 35 * f, wS * sen);   // fuoco: faville che salgono
          else if (el === 1) luce(g, ex + hx * 0.2 * u, ey - 0.12 * u + f * 0.22 * u, u * 0.008, 95 + 30 * hash(i), wS * sen * 0.8);   // terra: polvere che si posa
          else if (el === 2) { const a = f * TAU + i; luce(g, ex + Math.cos(a) * (0.1 + 0.05 * f) * u, ey + Math.sin(a) * (0.1 + 0.05 * f) * u, u * 0.008, 55, wS * sen * 0.8); }
          else luce(g, ex + hx * 0.16 * u, ey - 0.1 * u + f * f * 0.2 * u, u * 0.009, 200 + 20 * hash(i), wS * sen);   // acqua: gocce che cadono
        }
      }
      for (const [x, y] of punte) luce(g, x, y, u * 0.026 * (1 + s.alti), 48, lum);

      // ---- atto VI: l'eclissi. Il Sole al centro, il disco nero della Luna, la corona, l'anello di diamante ----
      if (ts > 71.8) {
        const rS = lerp(lerp(0.02 * u, Rs, arr), 0.042 * u, T(86.5, 90)), [sx, sy] = sole, giorno = 1 - cop;
        if (tot > 0.01) {   // la corona: pennacchi lunghi sull'equatore, corti ai poli, che cambiano piano
          const co = new Path2D();
          const al = g.createRadialGradient(cx, cy, Rs, cx, cy, Rs * 3.4);
          al.addColorStop(0, hsl(205, 60, 92, 0.55 * tot)); al.addColorStop(0.25, hsl(210, 70, 80, 0.2 * tot)); al.addColorStop(1, hsl(220, 80, 60, 0));
          g.fillStyle = al; g.beginPath(); g.ellipse(cx, cy, Rs * 3.4, Rs * 3.4, 0, 0, TAU); g.fill();
          for (let j = 0; j < 220; j++) {
            const a = j * TAU / 220 + 0.01 * Math.sin(j * 7.1), ln = Rs * (1.1 + 1.9 * rumore(j * 0.17, ts * 0.12) ** 2.2 + 0.4 * rumore(j * 1.3, ts * 0.5) ** 2) * (1 + 0.6 * Math.cos(a - 0.3) ** 2) * (1 + s.bassi * 0.12);
            const pg = 0.12 * (rumore(j * 0.05, 3) - 0.5);   // i pennacchi piegano un poco, come lungo linee di forza
            co.moveTo(cx + Math.cos(a) * Rs * 1.02, cy + Math.sin(a) * Rs * 1.02); co.quadraticCurveTo(cx + Math.cos(a) * ln * 0.6, cy + Math.sin(a) * ln * 0.6, cx + Math.cos(a + pg) * ln, cy + Math.sin(a + pg) * ln);
          }
          g.globalAlpha = 0.24 * tot; g.strokeStyle = hsl(208, 50, 88); g.lineWidth = Math.max(0.6, w * 0.4); g.stroke(co); g.globalAlpha = 1;
          luce(g, cx, cy, Rs * 4.8, 215, 0.4 * tot); luce(g, cx, cy, Rs * 2.1 * (1 + s.colpo * 0.06), 205, 0.5 * tot);
          for (let j = 0; j < 4; j++) { const a = 0.6 + j * 1.7 + 0.2 * Math.sin(j * 5); luce(g, cx + Math.cos(a) * Rs * 1.03, cy + Math.sin(a) * Rs * 1.03, Rs * 0.16 * (1 + 0.3 * Math.sin(ts * 2 + j)), 345, tot); }   // protuberanze
        }
        if (arr > 0.01 && giorno > 0.005) {   // i raggi e il disco
          const rg = new Path2D();
          for (let j = 0; j < 16; j++) {
            const a = j * TAU / 16 + ts * 0.05, lr = rS * (2 + (j % 2) * 0.7 + s.v[j * 2] * 1.2), da = 0.07;
            rg.moveTo(sx + Math.cos(a - da) * rS * 1.1, sy + Math.sin(a - da) * rS * 1.1); rg.lineTo(sx + Math.cos(a) * lr, sy + Math.sin(a) * lr); rg.lineTo(sx + Math.cos(a + da) * rS * 1.1, sy + Math.sin(a + da) * rS * 1.1);
          }
          g.fillStyle = hsl(46, 100, 62, 0.16 * arr * giorno); g.fill(rg); ciFilo(g, rg, hsl(46, 100, 66), w * 0.6, 0.7 * arr * giorno);
          luce(g, sx, sy, rS * 4.5 * (1 + s.bassi * 0.2), 44, lerp(0.6, 0.4, fine7) * arr * giorno);
        }
        if (arr > 0.01) {
          const gd = g.createRadialGradient(sx, sy, 0, sx, sy, rS);
          gd.addColorStop(0, hsl(52, 100, 94, arr)); gd.addColorStop(0.7, hsl(46, 100, 70, arr)); gd.addColorStop(1, hsl(36, 100, 55, 0.9 * arr));
          g.fillStyle = gd; g.beginPath(); g.arc(sx, sy, rS, 0, TAU); g.fill();
        }
        if (wLu > 0.01) {
          const bordo = new Path2D(), dm = Math.exp(-Math.pow((cop - 0.972) / 0.014, 2)), q = mx > 0 ? -1 : 1;
          g.globalCompositeOperation = 'source-over'; g.globalAlpha = wLu; g.fillStyle = '#02010a';
          g.beginPath(); g.arc(cx + mx, cy, Rs * 1.03, 0, TAU); g.fill();
          g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
          cerchio(bordo, cx + mx, cy, Rs * 1.03); ciFilo(g, bordo, hsl(215, 35, 72), w * 0.5, 0.3 * wLu * (1 - tot));
          if (tot > 0.01) neon(g, bordo, hsl(205, 50, 88), w * 0.7, 0.8 * tot);
          if (dm > 0.01) { luce(g, cx + q * Rs, cy, Rs * 1.5 * dm, 50, dm); luce(g, cx + q * Rs, cy, Rs * 0.5, 50, dm); }   // l'anello di diamante
        }
      }

      // ---- atto VII: la musica delle sfere. Luci che corrono sugli anelli, onde che partono dal centro a ogni battito ----
      if (ts > 86) {
        if (!st.onde) st.onde = [];
        if (s.battito && vib > 0.3) st.onde.push({ r: 0.06 * u, a: 0.8 });
        const dt = Math.min(s.dt, 0.1), on = new Path2D();
        for (let i = st.onde.length - 1; i >= 0; i--) {
          const o = st.onde[i]; o.r += dt * u * 0.3; o.a -= dt * 0.45;
          if (o.a <= 0) { st.onde.splice(i, 1); continue; }
          const p = new Path2D(); cerchio(p, cx, cy, o.r); ciFilo(g, p, hsl(46, 100, 70), w * 0.7, o.a * 0.6);
        }
        if (vib > 0.01) for (let n = 0; n < 7; n++) for (let j = 0; j < 3; j++) {
          const a = ts * (0.95 - n * 0.09) + n * 1.3 + j * TAU / 3 * (j ? 0.5 : 0), r = raggio(n, a);
          luce(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r, u * (j ? 0.012 : 0.024) * (1 + s.v[n * 6 + 2] * 2), CI_PIANETI[n].h, vib * (j ? 0.5 : 0.9));
        }
        const cuore = new Path2D(), eC = T(87, 90);
        cerchio(cuore, cx, cy, 0.06 * u); neon(g, cuore, hsl(46, 100, 70), w * 0.7, eC * 0.8);
      }
      g.globalCompositeOperation = 'source-over';
    },
  });
}
