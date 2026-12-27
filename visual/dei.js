// Radio Neon · visual degli dèi dell'India: Ganesh (16/12/2026, richiesta dell'utente; Shiva tolto il 18/12/2026)
// Le figure sono statue vere in tre dimensioni (vedi statue.js), costruite qui forma per forma secondo la loro iconografia
// tradizionale; attorno, mandala, loti, acqua, montagne e fuoco disegnati sul foglio come nelle altre scene.
'use strict';

(() => {
// =====================================================================================================
// GANESH · il dio dalla testa d'elefante che toglie gli ostacoli, signore degli inizi e delle lettere.
// =====================================================================================================
const GAN_MAT = () => [
  staMat(266, 62, 34, 0.42, 0.6), staMat(38, 96, 56, 1, 0.85), staMat(44, 45, 86, 0, 0.6), staMat(342, 90, 34, 0.3, 0.6), staMat(200, 30, 92, 0, 0.85), staMat(230, 60, 5, 0, 0.95),   // 0 pelle, 1 oro, 2 avorio, 3 seta, 4 bianco, 5 pupilla
  staMat(345, 95, 42, 0.2, 0.95, 0.5, 345, 55), staMat(172, 95, 40, 0.2, 0.95, 0.5, 172, 50), staMat(328, 88, 50, 0.1, 0.5), staMat(286, 80, 44, 0.1, 0.5), staMat(22, 96, 54, 0, 0.25), staMat(46, 98, 56, 0, 0.25),   // 6 rubino, 7 smeraldo, 8-9 petali, 10-11 calendule
  staMat(44, 40, 92, 0, 0.2, 0.5, 44, 88), staMat(225, 14, 60, 0, 0.35), staMat(38, 62, 82, 0, 0.4), staMat(190, 95, 50, 0.3, 0.8, 0.6, 190, 55), staMat(255, 75, 40, 0.15, 0.5), staMat(300, 60, 24, 0.3, 0.5), staMat(34, 95, 44, 0.3, 0.9, 0.3, 34, 50), staMat(150, 70, 26, 0.1, 0.5),   // 12 cenere, 13 topo, 14 dolci, 15 laccio, 16 seta blu, 17 pelle scura
];
// P: t secondi, orecchie -1…1, prob (quanto la proboscide si porta alla bocca 0-1), occhi 0-1 aperti, scrive 0-1, respiro
function ganesh(F, P) {
  const t = P.t, re = Math.sin(t * 1.1) * 0.006;
  // il corpo: pancia, petto, spalle
  const G = [RV.pietra, 0.0045, 24]; F.ovale(0, 0.3 - re, 0.1, 0.46 + re, 0.42 + re, 0.42 + re * 2, 0, 0, 0.1, ...G); F.ovale(0, -0.1 - re, 0.02, 0.38, 0.3, 0.28, 0, 0, 0.12, ...G);
  F.ovale(-0.17, -0.1 - re, 0.16, 0.17, 0.14, 0.13, 0, 0.2, 0.08); F.ovale(0.17, -0.1 - re, 0.16, 0.17, 0.14, 0.13, 0, -0.2, 0.08);
  F.arto(-0.36, -0.2 - re, 0, 0.15, 0.36, -0.2 - re, 0, 0.15, 0, 0.1);
  const corpo = F.n;
  F.gruppo(1);   // le gambe incrociate, nella seta
  for (const m of [-1, 1]) { F.arto(m * 0.22, 0.66, 0.05, 0.22, m * 0.74, 0.76, 0.2, 0.17, 3, 0.07, RV.pieghe, 0.007, 11); F.arto(m * 0.74, 0.77, 0.22, 0.165, m * 0.12, 0.86 - (m > 0 ? 0.03 : 0), m > 0 ? 0.5 : 0.4, 0.1, 3, 0.06, RV.pieghe, 0.006, 12); }
  F.ovale(0, 0.66, 0.16, 0.46, 0.17, 0.3, 3, 0, 0.06, RV.pieghe, 0.006, 9);
  F.gruppo(0); for (const m of [-1, 1]) { const x = m * -0.1, y = m > 0 ? 0.83 : 0.87, z = m > 0 ? 0.55 : 0.45; F.arto(x + m * 0.12, y, z, 0.085, x - m * 0.16, y + 0.015, z + 0.02, 0.06, 0, 0.04); for (let i = 0; i < 4; i++) F.arto(x - m * 0.17, y - 0.03 + i * 0.026, z + 0.02, 0.026, x - m * (0.235 - i * 0.012), y - 0.03 + i * 0.027, z + 0.03, 0.021, 0, 0.008); figBracciale(F, [x + m * 0.2, y, z, 0], [x, y, z, 0], 0.3, 0.1, 1, 7, 0.28); }
  // le braccia di dietro: il pungolo e il laccio; quelle davanti: la zanna spezzata (o la benedizione) e i dolci
  const al = Math.sin(t * 0.9) * 0.02, spD = [-0.4, -0.2 - re, -0.08], spS = [0.4, -0.2 - re, -0.08];
  const gD = [-0.8, -0.2 + al, -0.04], gS = [0.8, -0.2 - al, -0.04], pD = [-0.86, -0.6 + al, 0.08], pS = [0.86, -0.6 - al, 0.08];
  for (const [a, b, c, m] of [[spD, gD, pD, 1], [spS, gS, pS, -1]]) { F.arto(...a, 0.135, ...b, 0.1, 0, 0.06); F.arto(...b, 0.1, ...c, 0.066, 0, 0.05); figBracciale(F, a, b, 0.5, 0.122); figBracciale(F, b, c, 0.86, 0.074, 1, 7, 0.3); figMano(F, c[0], c[1], c[2], 0.13, -Math.PI / 2 + m * 0.1, 0.12, 0, m); }
  const sc = P.scrive || 0, gA = [-0.63, 0.24, 0.2], pA = figTra([-0.6, -0.04 + al * 0.5, 0.52], [-0.4 + 0.1 * Math.sin(t * 2.1) * sc, 0.34 + 0.025 * Math.sin(t * 9) * sc, 0.68], sc), gB = [0.64, 0.24, 0.16], pB = [0.42, 0.34 + al * 0.6, 0.56];
  F.arto(-0.42, -0.16 - re, 0.05, 0.135, ...gA, 0.105, 0, 0.07); F.arto(...gA, 0.105, ...pA, 0.068, 0, 0.05); F.arto(0.42, -0.16 - re, 0.05, 0.135, ...gB, 0.105, 0, 0.07); F.arto(...gB, 0.105, ...pB, 0.068, 0, 0.05);
  figBracciale(F, [-0.42, -0.16, 0.05], gA, 0.45, 0.128); figBracciale(F, [0.42, -0.16, 0.05], gB, 0.45, 0.128); figBracciale(F, gA, pA, 0.85, 0.078, 1, 7, 0.3); figBracciale(F, gB, pB, 0.85, 0.078, 1, 7, 0.3);
  figMano(F, ...pA, 0.135, lerp(-Math.PI / 2 - 0.05, 0.5, sc), lerp(1, 0.2, sc), 0, 1); if (sc < 0.5) F.pezzo(PZ.fiore, pA[0], pA[1] - 0.075, pA[2] + 0.05, 0.034, 0.034, 0.012, 0, 6, 1);
  F.gruppo(3); if (sc > 0.3) F.fila(figCurva([[pA[0] - 0.02, pA[1] - 0.14, pA[2] + 0.1, 0.034], [pA[0] + 0.07, pA[1] - 0.02, pA[2] + 0.12, 0.028], [pA[0] + 0.13, pA[1] + 0.13, pA[2] + 0.1, 0.004]], 10), 2, 0.03);
  // la ciotola con i modaka, i dolci che ama
  const cx = pB[0] - 0.07, cy = pB[1] + 0.0, cz = pB[2] + 0.06; F.gruppo(0); figMano(F, pB[0] + 0.03, pB[1] + 0.07, pB[2] - 0.04, 0.13, Math.PI - 0.1, 0.8, 0, -1); F.gruppo(3);
  F.ovale(cx, cy + 0.02, cz, 0.13, 0.075, 0.12, 1, 0, 0.004); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; F.perla(cx + Math.cos(a) * 0.132, cy - 0.015 + Math.sin(a) * 0.02, cz + Math.sin(a) * 0.12, 0.011, i % 3 ? 1 : 6); }
  for (const [dx, dy, dz] of [[-0.065, -0.035, 0.03], [0, -0.04, 0.06], [0.065, -0.035, 0.03], [-0.03, -0.085, 0.03], [0.035, -0.085, 0.03], [0, -0.13, 0.03]]) { F.ovale(cx + dx, cy + dy, cz + dz, 0.038, 0.034, 0.036, 14, 0, 0.004, RV.raggi, 0.006, 10); F.arto(cx + dx, cy + dy - 0.02, cz + dz, 0.02, cx + dx, cy + dy - 0.05, cz + dz, 0.004, 14, 0.015); }
  // il pungolo (ankusha) e il laccio (pasha)
  F.arto(pD[0] - 0.02, pD[1] + 0.2, pD[2] + 0.08, 0.018, pD[0] + 0.03, pD[1] - 0.42, pD[2] + 0.08, 0.016, 1, 0.005); F.fila(figCurva([[pD[0] + 0.02, pD[1] - 0.3, pD[2] + 0.08, 0.02], [pD[0] - 0.1, pD[1] - 0.34, pD[2] + 0.09, 0.022], [pD[0] - 0.14, pD[1] - 0.24, pD[2] + 0.09, 0.014], [pD[0] - 0.1, pD[1] - 0.18, pD[2] + 0.09, 0.004]], 18), 1, 0.02); F.arto(pD[0] + 0.03, pD[1] - 0.42, pD[2] + 0.08, 0.034, pD[0] + 0.037, pD[1] - 0.54, pD[2] + 0.08, 0.003, 1, 0.01); F.perla(pD[0] + 0.025, pD[1] - 0.36, pD[2] + 0.1, 0.028, 6);
  { const l = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 0.96 + 1.75; l.push([pS[0] + 0.01 + Math.cos(a) * 0.12, pS[1] - 0.3 + Math.sin(a) * 0.17 + Math.sin(t * 2 + i) * 0.004, pS[2] + 0.06, 0.016]); } F.fila(l, 15, 0.012, RV.ciocche, 0.005, 5); F.fila([[pS[0] - 0.02, pS[1] - 0.13, pS[2] + 0.07, 0.016], [pS[0] + 0.03, pS[1] + 0.1, pS[2] + 0.07, 0.016], [pS[0] + 0.07, pS[1] + 0.2 + 0.01 * Math.sin(t * 2), pS[2] + 0.06, 0.012]], 15, 0.004, RV.anelli, 0.004, 24); }
  F.gruppo(0);   // la testa d'elefante
  const H = F.n, hp = F.m, oc = 1 - (P.occhi ?? 1), or = P.orecchie || 0;
  F.ovale(0, -0.54, 0.16, 0.3, 0.3, 0.28, 0, 0, 0.08, ...G); F.ovale(-0.11, -0.68, 0.235, 0.18, 0.15, 0.17, 0, -0.15, 0.1, ...G); F.ovale(0.11, -0.68, 0.235, 0.18, 0.15, 0.17, 0, 0.15, 0.1, ...G); F.ovale(0, -0.66, 0.26, 0.13, 0.17, 0.15, 0, 0, 0.1, ...G);
  F.ovale(-0.18, -0.4, 0.26, 0.14, 0.15, 0.14, 0, 0, 0.09, ...G); F.ovale(0.18, -0.4, 0.26, 0.14, 0.15, 0.14, 0, 0, 0.09, ...G);
  for (const m of [-1, 1]) {   // le orecchie a ventaglio: battono piano
    const co = Math.cos(0.35 + 0.3 * or), X = u => m * (0.24 + u * co), zo = 0.04 + 0.16 * Math.sin(0.35 + 0.3 * or) * 0.6;
    F.ovale(X(0.25), -0.52, zo, 0.3 * co, 0.33, 0.06, 0, m * 0.2, 0.06, RV.raggi, 0.008, 9); F.ovale(X(0.17), -0.36, zo + 0.01, 0.19 * co, 0.23, 0.05, 0, m * 0.35, 0.08);
    F.fila(figCurva([[X(0.02), -0.78, zo + 0.05, 0.03], [X(0.24), -0.86, zo + 0.02, 0.036], [X(0.48), -0.73, zo - 0.01, 0.034], [X(0.55), -0.5, zo - 0.01, 0.032], [X(0.44), -0.28, zo, 0.032], [X(0.26), -0.12, zo + 0.02, 0.035], [X(0.12), -0.2, zo + 0.06, 0.03]], 24), 0, 0.05);
    F.ovale(X(0.27), -0.5, zo + 0.045, 0.15 * co, 0.2, 0.012, 17, m * 0.2, 0.05, RV.raggi, 0.006, 7);
    for (let i = 0; i < 3; i++) F.pezzo(PZ.anello, X(0.3) + m * 0.0, -0.13 + i * 0.055, zo + 0.06, 0.03 - i * 0.004, 0.034 - i * 0.004, 0.02, 0, i === 1 ? 6 : 1);
    F.pezzo(PZ.gemma, X(0.3), 0.04, zo + 0.06, 0.022, 0.034, 0.02, 0, 7);
  }
  // la proboscide: ondeggia e scende verso i dolci; ogni tanto ne porta uno alla bocca
  const pr = P.prob || 0, w1 = Math.sin(t * 0.8) * 0.03, w2 = Math.sin(t * 0.8 - 0.9) * 0.04;
  const giu = [[0, -0.52, 0.36, 0.1], [0, -0.32, 0.47, 0.125], [0.01 + w1 * 0.4, -0.08, 0.57, 0.12], [0.03 + w1, 0.13, 0.62, 0.1], [0.11 + w2, 0.29, 0.66, 0.083], [0.23 + w2 * 0.6, 0.315, 0.7, 0.068], [0.3, 0.235, 0.71, 0.055], [0.27, 0.165, 0.71, 0.043]];
  const su = [[0, -0.52, 0.36, 0.1], [0, -0.32, 0.47, 0.125], [0.03, -0.09, 0.6, 0.12], [0.11, 0.06, 0.66, 0.1], [0.22, 0.05, 0.7, 0.083], [0.23, -0.08, 0.72, 0.068], [0.13, -0.12, 0.72, 0.055], [0.06, -0.06, 0.74, 0.043]];
  const tr = figCurva(giu.map((q, i) => q.map((v, j) => lerp(v, su[i][j], liscio(pr)))), 26); F.fila(tr, 0, 0.008, RV.anelli, 0.0045, 9, 0.05);
  const pu = tr[26]; F.pezzo(PZ.anello, pu[0], pu[1], pu[2] + 0.02, 0.036, 0.036, 0.02, 0, 17); if (pr > 0.05) F.ovale(pu[0] - 0.01, pu[1] - 0.03, pu[2] + 0.03, 0.036, 0.034, 0.034, 14, 0, 0.004, RV.raggi, 0.006, 10);
  F.gruppo(4);   // le zanne: una intera, una spezzata (Ekadanta, «dal dente solo»)
  F.fila(figCurva([[0.15, -0.3, 0.42, 0.048], [0.2, -0.2, 0.54, 0.042], [0.27, -0.14, 0.64, 0.03], [0.34, -0.16, 0.7, 0.008]], 14), 2, 0.004); F.arto(-0.15, -0.3, 0.42, 0.048, -0.19, -0.22, 0.52, 0.043, 2, 0.008, RV.pietra, 0.01, 40);
  for (const m of [-1, 1]) for (let i = 0; i < 8; i++) { const a = i / 7 * Math.PI; F.perla(m * (0.163 + Math.cos(a) * 0.05), -0.275 + Math.sin(a) * 0.02, 0.45 + Math.sin(a) * 0.052, 0.011, 1); }
  F.gruppo(0);   // gli occhi, con le palpebre; le ciglia d'oro
  const gx = (P.guarda || 0) * 0.016;
  for (const m of [-1, 1]) {
    const x = m * 0.168, y = -0.5, z = 0.385; F.ovale(x, y, z - 0.005, 0.072, 0.05, 0.05, 17, m * 0.1, 0.02);
    F.pezzo(PZ.perla, x, y, z + 0.008, 0.058, 0.031 * Math.max(0.05, 1 - oc), 0.05, m * 0.1, 4); if (oc < 0.8) { F.pezzo(PZ.perla, x + gx, y, z + 0.04, 0.03, 0.031 * (1 - oc * 0.8), 0.024, 0, 18); F.pezzo(PZ.perla, x + gx, y, z + 0.052, 0.017, 0.019 * (1 - oc * 0.8), 0.018, 0, 5); F.perla(x + gx - 0.007, y - 0.009, z + 0.066, 0.005, 12); }
    const pa = y - lerp(0.034, -0.012, oc); F.fila(figCurva([[x - m * 0.062, y + 0.008, z + 0.01, 0.01], [x - m * 0.03, pa - 0.002, z + 0.03, 0.019], [x + m * 0.02, pa, z + 0.034, 0.02], [x + m * 0.07, y + 0.016, z, 0.011]], 9), 0, 0.02);
    for (let i = 0; i < 9; i++) { const u = i / 8, X = m * lerp(0.09, 0.27, u), Y = -0.585 - 0.025 * Math.sin(u * 3.1) + 0.02 * u; F.perla(X, Y, F.z(X, Y, H, F.n) + 0.002, 0.0075, i % 2 ? 12 : 1); }
  }
  // i segni sulla fronte: tre righe di cenere, il punto rosso, il tridente
  for (let r = 0; r < 3; r++) for (let i = -9; i <= 9; i++) { const X = i * 0.012, Y = -0.735 + r * 0.032 + 0.0006 * i * i * 0.4, z = F.z(X, Y, H, F.n); F.pezzo(PZ.perla, X, Y, z, 0.009, 0.0065, 0.005, 0, 12); }
  F.pezzo(PZ.gemma, 0, -0.655, F.z(0, -0.655, H, F.n) + 0.004, 0.022, 0.034, 0.014, 0, 6);
  F.gruppo(5);   // la corona: fascia, cupole, punta; file di perle e gemme
  for (const [y, rx, ry, rz] of [[-0.86, 0.265, 0.1, 0.25], [-0.97, 0.2, 0.1, 0.19], [-1.07, 0.14, 0.085, 0.135], [-1.16, 0.088, 0.065, 0.085], [-1.23, 0.05, 0.045, 0.05]]) F.ovale(0, y, 0.14, rx, ry, rz, 1, 0, 0.012, RV.raggi, 0.005, 24);
  F.arto(0, -1.25, 0.14, 0.022, 0, -1.37, 0.14, 0.003, 1, 0.02); F.perla(0, -1.285, 0.15, 0.03, 6);
  for (const [y, rx, rz, n, q] of [[-0.8, 0.285, 0.275, 34, 0.017], [-0.835, 0.28, 0.27, 40, 0.011], [-0.93, 0.232, 0.222, 30, 0.013], [-1.035, 0.17, 0.165, 24, 0.012], [-1.125, 0.112, 0.112, 18, 0.011], [-1.2, 0.066, 0.068, 12, 0.01]]) for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI; F.perla(Math.cos(a) * rx, y + Math.sin(a) * 0.035, 0.14 + Math.sin(a) * rz, q, q > 0.0165 ? (i % 4 === 1 ? 6 : i % 4 === 3 ? 7 : 1) : i % 5 === 2 ? 6 : 1); }
  for (let i = -3; i <= 3; i++) { const a = Math.PI / 2 + i * 0.34, x = Math.cos(a) * 0.28, z = 0.16 + Math.sin(a) * 0.26, q = 1 - Math.abs(i) * 0.12; F.pezzo(PZ.petalo, x, -0.9 + Math.abs(i) * 0.008, z, 0.052 * q, 0.095 * q, 0.04, 0, 1); F.pezzo(PZ.gemma, x, -0.885 + Math.abs(i) * 0.008, z + 0.035, 0.018 * q, 0.026 * q, 0.016, 0, i % 2 ? 7 : 6); }
  for (let i = 3; i < 24; i++) { const q = tr[i], d = tr[i + 1], a = Math.atan2(d[1] - q[1], d[0] - q[0]), nx = -Math.sin(a), ny = Math.cos(a); for (const v of [-0.62, 0.62]) F.pezzo(PZ.perla, q[0] + nx * v * q[3], q[1] + ny * v * q[3], q[2] + q[3] * 0.79, 0.008, 0.008, 0.006, 0, i % 2 ? 12 : 11); if (i % 3 === 0 && i < 20) { const r = q[3] * 0.26; F.pezzo(PZ.fiore, q[0], q[1], q[2] + q[3] - 0.002, r, r, 0.008, 0, i % 2 ? 6 : 11, i); } else if (i < 20) F.pezzo(PZ.perla, q[0], q[1], q[2] + q[3], 0.007, 0.007, 0.006, 0, 12); }
  for (const m of [-1, 1]) { for (let i = 0; i < 15; i++) { const a = i / 15 * TAU, X = m * 0.2 + Math.cos(a) * 0.052, Y = -0.375 + Math.sin(a) * 0.052; F.perla(X, Y, F.z(X, Y, H, F.n), 0.0062, i % 3 ? 12 : 11); } F.pezzo(PZ.fiore, m * 0.2, -0.375, F.z(m * 0.2, -0.375, H, F.n), 0.034, 0.034, 0.008, 0, 10, 1);
    for (let i = 0; i < 26; i++) { const a = -2.6 + i / 25 * 4.2, X = m * (0.46 + Math.cos(a) * 0.2 * (0.8 + 0.2 * or)), Y = -0.5 + Math.sin(a) * 0.25, z = F.z(X, Y, H, F.n); if (z > -5) F.perla(X, Y, z, 0.0075, i % 4 ? 12 : 7); } }
  if (P.testa) { const a = P.testa, c = Math.cos(a), s = Math.sin(a), R = (v, o) => { const x = v[o], y = v[o + 1] + 0.25; v[o] = x * c - y * s; v[o + 1] = -0.25 + x * s + y * c; }; for (let i = H; i < F.n; i++) { R(F.c, i * 16); if (F.c[i * 16 + 13] === 0) R(F.c, i * 16 + 4); else F.c[i * 16 + 6] += a; } for (let i = hp; i < F.m; i++) { R(F.p, i * 12); F.p[i * 12 + 7] += a; } }
  // collane: oro e gemme sul petto, una lunga ghirlanda di calendule, il filo sacro
  for (const [g, n, q] of [[0.1, 30, 0.014], [0.16, 36, 0.011], [0.215, 40, 0.015]]) figCollana(F, -0.25, -0.22, 0.25, -0.22, g, n, (x, y, z, i) => F.perla(x, y, z + 0.006, q, i % 4 === 2 ? (i % 8 === 2 ? 6 : 7) : 1), corpo);
  figCollana(F, -0.22, -0.14, 0.22, -0.14, 0.17, 13, (x, y, z, i, n, a) => F.pezzo(PZ.petalo, x, y + 0.03, z + 0.01, 0.016, 0.034, 0.02, 0, 1), corpo);
  figCollana(F, -0.36, -0.2, 0.36, -0.2, 0.75, 46, (x, y, z, i) => F.pezzo(PZ.fiore, x, y, z + 0.018, 0.041, 0.041, 0.036, i * 1.3, i % 2 ? 10 : 11, i), corpo);
  for (let i = 0; i < 40; i++) { const u = i / 39, x = lerp(-0.3, 0.34, u) , y = lerp(-0.24, 0.5, Math.pow(u, 0.8)), z = F.z(x, y, 0, corpo); if (z > -5) F.perla(x, y, z + 0.003, 0.0085, 12); }
  // la cintura, con la fibbia e i pendenti
  for (let r = 0; r < 3; r++) for (let i = 0; i < 40; i++) { const x = lerp(-0.43, 0.43, i / 39), y = 0.555 + r * 0.026 + 0.085 * (1 - (x / 0.45) ** 2), z = Math.max(F.z(x, y, 0, corpo + 6), 0.2); F.perla(x, y, z + 0.008, r === 1 ? 0.016 : 0.01, r === 1 ? (i % 3 ? 1 : 6) : 1); }
  F.pezzo(PZ.anello, 0, 0.67, 0.53, 0.06, 0.05, 0.03, 0, 1); F.pezzo(PZ.gemma, 0, 0.67, 0.53, 0.034, 0.028, 0.03, 0, 7);
  return F;
}

// ---------------- sfondi comuni ----------------
// una ruota di mandala su tela, disegnata una volta: corone di petali, puntini e raggi. anelli: [[raggio, quanti, tipo, tinta], …]
function ruotaTela(R, anelli) {
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * 2.1); const g = c.getContext('2d'); g.translate(c.width / 2, c.width / 2); g.lineJoin = g.lineCap = 'round';
  for (const [r0, r1, n, tipo, h] of anelli) {
    const p = new Path2D(), a = r0 * R, b = r1 * R, q = TAU / n;
    for (let i = 0; i < n; i++) {
      const A = i * q, P = (r, u) => [Math.cos(A + u * q) * r, Math.sin(A + u * q) * r];
      if (tipo === 'petali') { p.moveTo(...P(a, -0.5)); p.bezierCurveTo(...P(lerp(a, b, 0.55), -0.62), ...P(lerp(a, b, 0.85), -0.2), ...P(b, 0)); p.bezierCurveTo(...P(lerp(a, b, 0.85), 0.2), ...P(lerp(a, b, 0.55), 0.62), ...P(a, 0.5)); p.moveTo(...P(a, -0.24)); p.quadraticCurveTo(...P(lerp(a, b, 0.6), -0.3), ...P(lerp(a, b, 0.78), 0)); p.quadraticCurveTo(...P(lerp(a, b, 0.6), 0.3), ...P(a, 0.24)); p.moveTo(...P(a, 0)); p.lineTo(...P(lerp(a, b, 0.6), 0)); }
      else if (tipo === 'punti') { const [x, y] = P((a + b) / 2, 0); cerchio(p, x, y, (b - a) * 0.34); }
      else if (tipo === 'raggi') { p.moveTo(...P(a, 0)); p.lineTo(...P(i % 2 ? b : lerp(a, b, 0.6), 0)); }
      else if (tipo === 'fiamme') { p.moveTo(...P(a, -0.5)); p.bezierCurveTo(...P(lerp(a, b, 0.5), -0.7), ...P(lerp(a, b, 0.6), 0.25), ...P(b, 0.3)); p.bezierCurveTo(...P(lerp(a, b, 0.7), 0.55), ...P(lerp(a, b, 0.3), 0.75), ...P(a, 0.5)); }
      else if (tipo === 'riccioli') { const [x, y] = P((a + b) / 2, 0); spirale(p, x, y, (b - a) * 0.46, 1, 1.5, A, i % 2 ? 1 : -1); }
    }
    cerchio(p, 0, 0, a); if (tipo === 'punti') cerchio(p, 0, 0, b);
    if (tipo === 'petali' || tipo === 'fiamme') { const sf = g.createRadialGradient(0, 0, a, 0, 0, b); sf.addColorStop(0, hsl(h, 90, 40, 0.32)); sf.addColorStop(1, hsl(h + 30, 95, 55, 0.04)); g.fillStyle = sf; g.fill(p, 'evenodd'); }
    neon(g, p, hsl(h, 100, 62), Math.max(1, R * 0.0032), 0.8, false);
  }
  return c;
}
const girata = (g, c, x, y, r, a, al) => { if (al <= 0.004) return; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = Math.min(1, al); g.drawImage(c, -r, -r, 2 * r, 2 * r); g.restore(); };
// il cielo: sfumatura e stelle che tremano
function cieloStelle(g, L, A, s, alto, basso, n, al = 1) {
  const sf = g.createLinearGradient(0, 0, 0, A); sf.addColorStop(0, alto); sf.addColorStop(1, basso); g.fillStyle = sf; g.fillRect(0, 0, L, A); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const x = hash(i * 3.1) * L, y = hash(i * 7.7) * A, q = 0.35 + 0.65 * Math.abs(Math.sin(s.t * (0.4 + hash(i)) + i)); luce(g, x, y, (1.2 + 3.2 * hash(i * 1.7) ** 3) * L / 1300 * (1 + s.alti), 190 + hash(i * 5) * 130, q * al); }
  g.globalCompositeOperation = 'source-over';
}
// l'acqua scura sotto la riga y0: velo, onde di luce, bagliori; tinte h1 e h2
function acquaSacra(g, L, A, s, y0, h1, h2, forza = 1) {
  const sf = g.createLinearGradient(0, y0, 0, A); sf.addColorStop(0, hsl(h1, 80, 14, 0.5 * forza)); sf.addColorStop(1, hsl(h2, 80, 4, 0.82 * forza)); g.fillStyle = sf; g.fillRect(0, y0, L, A - y0);
  const gr = [new Path2D(), new Path2D(), new Path2D()]; for (let i = 0; i < 130; i++) { const u = hash(i * 2.3) ** 1.6, y = y0 + u * (A - y0), l = L * (0.012 + 0.07 * u) * (0.5 + hash(i)), x = ((hash(i * 9.1) + s.t * 0.004 * (i % 2 ? 1 : -1)) % 1 + 1) % 1 * L * 1.1 - L * 0.05, w = Math.sin(s.t * 1.3 + i * 2.1); if (w < -0.2) continue; const p = gr[i % 3]; p.moveTo(x - l, y); p.quadraticCurveTo(x, y - l * 0.07 * w, x + l, y); }
  gr.forEach((p, i) => neon(g, p, hsl([h1, h2, h1 + 40][i], 100, 66), Math.max(1, A * 0.0012), (0.32 + s.alti * 0.6) * forza, false));
  const sp = g.createLinearGradient(0, y0 - A * 0.01, 0, y0 + A * 0.012); sp.addColorStop(0, hsl(h1, 100, 70, 0)); sp.addColorStop(0.5, hsl(h1, 100, 76, 0.3 * forza)); sp.addColorStop(1, hsl(h1, 100, 70, 0)); g.fillStyle = sp; g.fillRect(0, y0 - A * 0.01, L, A * 0.022);
}
// la macchina da presa: [[secondo, x, y, ingrandimento], …] in unità della figura; passaggi morbidi
function ripresa(k, t) { let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const a = k[i], b = k[i + 1], u = liscio((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(j => lerp(a[j], b[j], u)); }
const fra = (t, a, b) => liscio((t - a) / (b - a)), tratto = (t, a, b, f = 1.5) => fra(t, a, a + f) * (1 - fra(t, b - f, b));
// la sillaba Om, scritta con la luce: quanto = 0-1 il tratto già scritto
function omLuce(g, x, y, r, quanto, h, forza, w) {
  if (forza <= 0.01 || quanto <= 0) return;
  g.save(); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${r}px "Kohinoor Devanagari", "Devanagari MT", serif`; g.lineJoin = 'round';
  g.globalCompositeOperation = 'lighter'; const lu = r * 6; if (quanto < 1) { g.setLineDash([lu * quanto, lu]); }
  for (const [q, al, l] of [[9, 0.08, 55], [4, 0.2, 60], [1.3, 0.9, 72]]) { g.strokeStyle = hsl(h, 100, l, Math.min(1, al * forza)); g.lineWidth = w * q; g.strokeText('ॐ', 0, 0); }
  g.setLineDash([]); g.fillStyle = hsl(h + 10, 100, 60, 0.35 * forza * fra(quanto, 0.7, 1)); g.fillText('ॐ', 0, 0); g.restore();
}

// ---------------- la storia di Ganesh ----------------
// I il suono, II il loto, III il dio, IV i doni, V la zanna che scrive, VI il topolino e le lampade, VII le strade aperte
const GAN_T = [0, 12, 25, 40, 56, 71, 86, 101];
const GAN_CAMERA = [[0, 0, 0.35, 1.0], [12, 0, 0.75, 1.5], [24, 0, 0.6, 1.35], [31, 0, -0.06, 0.94], [35, 0, -0.1, 0.96], [39.5, 0, -0.38, 1.9], [42, 0, -0.1, 1.0], [44, -0.72, -0.62, 2.5], [46.6, -0.72, -0.6, 2.6], [48.2, 0.75, -0.62, 2.5], [50.6, 0.75, -0.62, 2.6], [52.2, 0.36, 0.12, 2.3], [55, 0.34, 0.1, 2.35], [58.5, 0, -0.06, 1.0], [69, 0, -0.08, 0.94], [73, 0.1, 0.02, 0.92], [84, 0.05, 0.0, 0.95], [90, 0, -0.08, 0.93], [101, 0, -0.08, 1.1]];
const VERSI = ['धर्मक्षेत्रे कुरुक्षेत्रे समवेता युयुत्सवः', 'मामकाः पाण्डवाश्चैव किमकुर्वत सञ्जय', 'नारायणं नमस्कृत्य नरं चैव नरोत्तमम्', 'देवीं सरस्वतीं चैव ततो जयमुदीरयेत्'];   // versi veri del Mahabharata, in sanscrito
// il topolino Mushika: di tre quarti, con il dolce tra le zampe. Origine ai piedi
function topolino(F, t, dx, dy, dz, sc, m) {
  const a = F.n, b = F.m, c = Math.abs(Math.sin(t * 7)) * 0.02; F.ovale(0, -0.2, 0, 0.2, 0.2, 0.17, 13, 0, 0.06, RV.ciocche, 0.005, 30); F.ovale(0.12, -0.3 - c, 0.06, 0.13, 0.14, 0.12, 13, 0, 0.07, RV.ciocche, 0.004, 30); F.ovale(0.22, -0.45 - c, 0.1, 0.12, 0.1, 0.1, 13, 0.35, 0.06); F.arto(0.26, -0.44 - c, 0.13, 0.07, 0.37, -0.4 - c, 0.16, 0.03, 13, 0.05); F.perla(0.395, -0.4 - c, 0.17, 0.018, 6);
  F.ovale(0.13, -0.58 - c, 0.06, 0.075, 0.08, 0.02, 13, -0.3, 0.02); F.ovale(0.13, -0.58 - c, 0.075, 0.05, 0.055, 0.015, 9, -0.3, 0.01); F.ovale(0.27, -0.58 - c, 0.03, 0.06, 0.075, 0.02, 13, 0.3, 0.02); F.perla(0.265, -0.475 - c, 0.18, 0.022, 5); F.perla(0.272, -0.483 - c, 0.2, 0.006, 12);
  F.arto(0.14, -0.28, 0.14, 0.04, 0.29, -0.27 - c, 0.2, 0.026, 13, 0.02); F.ovale(0.33, -0.29 - c, 0.2, 0.06, 0.058, 0.058, 14, 0, 0.004, RV.raggi, 0.008, 10); F.ovale(0.1, -0.03, 0.12, 0.11, 0.04, 0.06, 13, 0, 0.02);
  F.fila(figCurva([[-0.15, -0.08, -0.05, 0.03], [-0.32, -0.02, -0.05, 0.022], [-0.46, -0.12 + 0.03 * Math.sin(t * 3), -0.05, 0.016], [-0.42, -0.28 + 0.04 * Math.sin(t * 3), -0.05, 0.008]], 14), 17, 0.02); for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9 * Math.PI; F.perla(0.17 + Math.cos(q) * 0.11, -0.37 - c + Math.sin(q) * 0.03, 0.08 + Math.sin(q) * 0.11, 0.015, i % 2 ? 1 : 6); }
  F.posa(a, b, dx, dy, dz, sc, 0, m);
}
// una lampada di terracotta con la fiamma (2D), sull'acqua
function lampada(g, x, y, r, t, i, forza) {
  g.globalCompositeOperation = 'source-over'; g.fillStyle = hsl(20, 70, 16); g.beginPath(); g.ellipse(x, y, r, r * 0.36, 0, 0, TAU); g.fill(); g.fillStyle = hsl(26, 80, 34); g.beginPath(); g.ellipse(x, y - r * 0.1, r * 0.86, r * 0.24, 0, 0, TAU); g.fill();
  const f = 1 + 0.2 * Math.sin(t * 9 + i * 3) + 0.1 * Math.sin(t * 17 + i), p = new Path2D(), dx = r * 0.14 * Math.sin(t * 5 + i); p.moveTo(x, y - r * 0.05); p.bezierCurveTo(x - r * 0.3, y - r * 0.4, x - r * 0.1 + dx, y - r * 0.8 * f, x + dx * 2, y - r * 1.25 * f); p.bezierCurveTo(x + r * 0.15 + dx, y - r * 0.8 * f, x + r * 0.3, y - r * 0.4, x, y - r * 0.05); g.globalCompositeOperation = 'lighter'; g.fillStyle = hsl(38, 100, 66, 0.95 * forza); g.fill(p);
  luce(g, x + dx, y - r * 0.6, r * 2.6, 30, 0.55 * forza); luce(g, x + dx, y - r * 0.45, r * 0.6, 46, forza); g.globalCompositeOperation = 'source-over';
}

// La statua si scolpisce un fotogramma sì e uno no (19/12/2026, per la fluidità: ogni statua costa alla scheda grafica e la copia sul
// foglio ferma il Mac un momento). Va su una tela sua, un po' più larga di ciò che si vede e con la stessa finezza che avrebbe
// avuto sul foglio; a ogni fotogramma la tela si ristampa con la ripresa di adesso, così la statua segue la macchina da presa
// senza scatti. Si rifà subito se la ripresa esce dalla tela, se l'ingrandimento cambia troppo o se il tempo salta.
function ganVista(g, x, y, sc, box, mg) {   // la parte della figura che si vede sul foglio (come in statua()), allargata di mg
  const m = g.getTransform(); let [bx, by, bw, bh] = box;
  if (Math.abs(m.b) < 1e-6 && Math.abs(m.c) < 1e-6) {
    const X = v => (v - m.e) / m.a, Y = v => (v - m.f) / m.d, W = g.canvas.width, H = g.canvas.height;
    const x0 = (Math.min(X(0), X(W)) - x) / sc - mg, x1 = (Math.max(X(0), X(W)) - x) / sc + mg, y0 = (Math.min(Y(0), Y(H)) - y) / sc - mg, y1 = (Math.max(Y(0), Y(H)) - y) / sc + mg;
    const ex = Math.min(bx + bw, x1), ey = Math.min(by + bh, y1); bx = Math.max(bx, x0); by = Math.max(by, y0); bw = ex - bx; bh = ey - by;
  }
  return [bx, by, bw, bh];
}
function ganStatua(g, st, t, op, crea) {
  const { x, y, sc, box, a = 1 } = op; if (a <= 0.004 || (op.rivela ?? 1) <= 0) return;
  const m = g.getTransform(), kx = Math.hypot(m.a, m.b) || 1, v = ganVista(g, x, y, sc, box, 0.02); if (v[2] <= 0.001 || v[3] <= 0.001) return;
  const k = Math.min(sc * kx * 1.1, Math.sqrt(1.3e6 / (v[2] * v[3])), 2300 / v[2], 2300 / v[3]);   // la finezza che statua() sceglierebbe
  let C = st.cs; const e = 1e-4;
  const buona = C && !C.usata && t >= C.t && t - C.t < 0.12 && Math.abs(k / C.k - 1) < 0.05 && v[0] >= C.b[0] - e && v[1] >= C.b[1] - e && v[0] + v[2] <= C.b[0] + C.b[2] + e && v[1] + v[3] <= C.b[1] + C.b[3] + e;
  if (buona) C.usata = true;
  else {
    const b = ganVista(g, x, y, sc, box, 0.07), W = Math.max(2, Math.ceil(b[2] * k)), H = Math.max(2, Math.ceil(b[3] * k));
    const c = st.ct || (st.ct = document.createElement('canvas'));
    if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    const cg = c.getContext('2d'); cg.clearRect(0, 0, Math.max(W, C ? C.w : 0), Math.max(H, C ? C.h : 0));
    statua(cg, crea(), { ...op, x: -b[0] * k, y: -b[1] * k, sc: k, box: b, qualita: 1, punti: 1e13, riflesso: null, a: 1 });
    C = st.cs = { k, b, t, w: W, h: H, usata: false };
  }
  const c = st.ct, dx = x + C.b[0] * sc, dy = y + C.b[1] * sc, dw = C.w / C.k * sc, dh = C.h / C.k * sc, ga = g.globalAlpha;
  g.globalAlpha = ga * a; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, C.w, C.h, dx, dy, dw, dh);
  if (op.riflesso) { const [yr, fo, sch] = op.riflesso; g.save(); g.beginPath(); g.rect(dx - 9, yr, dw + 18, 4e3); g.clip(); g.translate(0, yr); g.scale(1, -sch); g.globalAlpha = ga * a * fo; g.drawImage(c, 0, 0, C.w, C.h, dx, dy - yr, dw, dh); g.restore(); }
  g.globalAlpha = ga;
}

scena({
  id: 'ganesh', nome: 'Ganesh', tema: 'Dèi e re antichi', foto: 38,
  storia: [['Il suono Om', 12], ["Il loto sull'acqua", 13], ["Il dio dalla testa d'elefante", 15], ['I doni delle quattro mani', 16], ['La zanna che scrive', 15], ['Il topolino e le lampade', 15], ['Le strade si aprono', 15]],
  disegna(g, L, A, s, st) {
    const U = Math.min(L, A * 1.15), t = s.ts, w = Math.max(1, A / 700);
    if (!st.F) { st.F = new Figura(); st.M = GAN_MAT(); const R = Math.min(760, Math.max(200, U * 0.62)); st.r1 = ruotaTela(R, [[0.3, 0.46, 24, 'petali', 320], [0.47, 0.5, 72, 'punti', 45], [0.5, 0.68, 32, 'petali', 190], [0.69, 0.72, 96, 'punti', 320], [0.73, 0.98, 48, 'fiamme', 30]]); st.r2 = ruotaTela(R, [[0.2, 0.34, 16, 'petali', 45], [0.36, 0.44, 36, 'riccioli', 285], [0.46, 0.64, 40, 'petali', 265], [0.66, 0.74, 56, 'riccioli', 175], [0.76, 0.97, 72, 'raggi', 48]]); }
    const [cx, cy, zo] = ripresa(GAN_CAMERA, t), sc = U * 0.335 * zo, ox = L / 2 - cx * sc, oy = A * 0.5 - cy * sc, X = v => ox + v * sc, Y = v => oy + v * sc, acqua = Y(1.14);
    const apre = fra(t, 14, 24), nasce = fra(t, 25.5, 33), fine = fra(t, 93, 100), mand = fra(t, 27, 36), scrive = tratto(t, 57, 71, 2), battito = s.colpo;
    cieloStelle(g, L, A, s, '#05021a', t > 86 ? '#2a0a3a' : '#150626', 110);
    // la nebbia calda dietro al dio
    g.globalCompositeOperation = 'lighter'; luce(g, X(0), Y(0), sc * 2.6, 290, 0.35 * mand + 0.12); luce(g, X(0), Y(-0.4), sc * 1.7, 25, (0.28 + s.bassi * 0.35) * mand); g.globalCompositeOperation = 'source-over';
    // i mandala girano in versi opposti; alla fine si allargano e aprono la strada
    g.globalCompositeOperation = 'lighter'; const al = mand * (0.45 + 0.35 * s.medi + 0.25 * battito) * (1 - fine * 0.55), gr = 1 + fine * 1.3 + 0.03 * battito;
    girata(g, st.r1, X(0), Y(-0.25), sc * 1.62 * gr, t * 0.06, al); girata(g, st.r2, X(0), Y(-0.25), sc * 1.28 * (1 + fine * 2.2), -t * 0.09, al * 0.9);
    if (t > 84) for (let i = 0; i < 5; i++) { const q = ((t - 86) * 0.16 + i / 5) % 1; if (t > 86 + i * 0.6) girata(g, i % 2 ? st.r1 : st.r2, X(0), Y(-0.25), sc * (0.3 + q * q * 4.2), t * 0.1 * (i % 2 ? 1 : -1), Math.sin(q * Math.PI) * 0.3 * fra(t, 86, 89)); }
    g.globalCompositeOperation = 'source-over';
    // l'Om: nasce dal buio, con cerchi di suono; alla fine torna dietro la corona
    const om = tratto(t, 1, 15, 2); if (om > 0) { const x = L / 2, y = A * 0.42, r = U * 0.36 * (1 - 0.6 * fra(t, 11, 15)), yy = lerp(y, Y(0.7), fra(t, 11, 15)); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const q = (t * 0.22 + i / 7) % 1, p = new Path2D(); for (let k = 0; k <= 90; k++) { const a = k / 90 * TAU, rr = U * (0.12 + q * 0.75) * (1 + 0.02 * (1 + s.bassi * 4) * Math.sin(a * 12 + t * 3 + i)); k ? p.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr) : p.moveTo(x + rr, yy); } neon(g, p, hsl(280 + q * 120, 100, 62), w * 1.2, (1 - q) * om * fra(t, 3, 7) * (0.5 + s.bassi), false); } luce(g, x, yy, r * 1.3, 35, om * 0.22); omLuce(g, x, yy, r, fra(t, 1, 8), 42, om * (0.9 + battito * 0.4), w * 1.5); g.globalCompositeOperation = 'source-over'; }
    // i versi che la zanna scrive: archi di lettere d'oro che si accendono una alla volta
    if (scrive > 0) { g.globalCompositeOperation = 'lighter'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = sc * 0.2; g.font = `600 ${fs}px "Kohinoor Devanagari", "Devanagari MT", serif`; VERSI.forEach((v, r) => { const q = fra(t, 58.2 + r * 2.6, 61.6 + r * 2.6); if (q <= 0) return; const lu = g.measureText(v).width, k = Math.min(1.25, sc * 4.3 / lu), y = Y(-1 + r * 0.5) + sc * 0.03 * Math.sin(t * 0.9 + r * 1.4), x0 = X(0) - lu * k / 2, xq = x0 + lu * k * q; g.save(); g.beginPath(); g.rect(x0 - fs, y - fs * 1.2, xq - x0 + fs, fs * 2.4); g.clip(); g.translate(X(0), y); g.scale(k, k); g.fillStyle = hsl(42 + r * 5, 100, 62, scrive * (0.75 + s.medi * 0.3)); g.fillText(v, 0, 0); g.strokeStyle = hsl(30, 100, 55, 0.25 * scrive); g.lineWidth = fs * 0.12; g.strokeText(v, 0, 0); g.restore(); if (q < 1) { luce(g, xq, y, fs * 1.5, 42, scrive); for (let i = 0; i < 7; i++) luce(g, xq - hash(i) * fs * 2, y + (hash(i * 3 + Math.floor(t * 9)) - 0.5) * fs * 2, fs * 0.16, 44, scrive); } }); g.globalCompositeOperation = 'source-over'; }
    acquaSacra(g, L, A, s, acqua, 285, 225);
    // le lampade sull'acqua: arrivano da lontano
    const lam = fra(t, 71, 77) * 0.999 + 0.001 * (t > 71); if (t > 70.5) for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, d = Math.pow(u, 1.5), y = acqua + A * 0.012 + d * (A - acqua) * 1.02, x = L * (0.5 + (hash(i * 4.4) - 0.5) * (1 + (1 - lam) * 0.5)) + Math.sin(t * 0.4 + i) * L * 0.006, f = fra(t, 71 + hash(i * 1.3) * 6, 73 + hash(i * 1.3) * 6); if (f > 0.01 && (u < 0.45 || Math.abs(x - X(0)) > sc * 1.05)) lampada(g, x, y + Math.sin(t * 1.2 + i) * A * 0.002, U * lerp(0.008, 0.034, d), t, i, f); }
    // la statua
    const vivo = t > 25; if (t > 12) {
      const dono = [tratto(t, 43, 47.4), tratto(t, 47.4, 51.4), tratto(t, 51.4, 56)], lu = 1 - 0.35 * fine;
      const box = [-1.75, -1.5, 3.5, 3.3], op = { x: ox, y: oy, sc, box, mat: st.M, luce: [-0.55, -0.75, 0.45], luceC: [3.2 * lu, 2.3 * lu, 1.5 * lu], lato1C: [0.1, 2.0 + s.medi, 3.0 + s.medi * 2], lato2C: [3.2 + s.bassi * 2, 0.3, 2.2 + s.bassi], cielo: [0.13, 0.1, 0.36], terra: [0.3, 0.07, 0.12], riflesso: [acqua, 0.42, 0.55], punto: t > 70 ? [0, 1.1, 1.1, 1.4 * lam] : [0, 0.4, 1.2, (1 - fra(t, 24, 34)) * 1.5], puntoC: [3, 1.5, 0.4] };
      if (nasce < 1) { if (vivo) { op.rivela = lerp(0.16, 1, nasce); op.rivelaC = [1, 0.75, 0.3]; } } else op.a = 1 - fra(t, 94, 98.5) * 0.93;
      ganStatua(g, st, t, op, () => {
        const F = st.F.vuota();
        for (let i = 0; i < 9; i++) { const a = i * 2.4, x = Math.cos(a) * (1.15 + 0.3 * (i % 3)), z = -0.3 + 0.1 * (i % 4); if (Math.abs(x) > 0.7 && Math.abs(x) < 1.48) F.ovale(x, 1.15 + 0.04 * (i % 3) + (1 - fra(t, 12, 16)) * 0.5, z, 0.26, 0.05, 0.03, 19, 0.04 * Math.sin(t + i), 0.004, RV.raggi, 0.004, 14); }
        figLoto(F, 0, lerp(1.16, 0.98, apre) + (1 - fra(t, 12, 17)) * 0.75, 0.1, lerp(0.28, 0.82, apre), lerp(0.2, 0.5, apre), 22, apre, 8, 9, 3, 0.3);
        if (vivo) {
          const pr = Math.max(tratto(t, 53, 58, 1.6), tratto(t, 78, 84, 1.8)), danza = fra(t, 74, 78) * (1 - fra(t, 92, 96));
          ganesh(F, { t, orecchie: Math.sin(t * 1.25) * 0.9 + battito * 0.3 * danza, prob: pr, occhi: fra(t, 34, 37) * (((t * 0.21) % 1) < 0.025 ? 0.1 : 1) * 0.86, guarda: Math.sin(t * 0.35) * (1 - scrive) - scrive, scrive, testa: 0.025 * Math.sin(t * 0.7) + 0.07 * danza * Math.sin(t * 2.6) - 0.05 * scrive });
          F.gira(0.2 * Math.sin(t * 0.32) + 0.1 * danza * Math.sin(t * 1.3));
        }
        if (t > 71) { const e = fra(t, 72, 78); topolino(F, e < 1 ? t : t * 0.25, lerp(2.4, 1.02, e), 1.06, 0.75, 0.62, -1); }
        st.M[15].b[3] = Math.round((0.35 + battito * 0.6 + dono[1] * 0.8) * 8) + 0.6; for (const i of [6, 7]) st.M[i].b[3] = Math.round((0.35 + s.medi * 1.2 + battito * 0.8) * 8) + 0.95;
        return F;
      });
      // i doni si accendono quando la ripresa ci arriva vicino
      g.globalCompositeOperation = 'lighter'; [[-0.83, -0.95, 42], [0.87, -0.9, 190], [0.35, 0.18, 35]].forEach(([x, y, h], i) => { if (dono[i] <= 0.01) return; const p = new Path2D(), k = dono[i]; for (let j = 0; j < 28; j++) { const a = j / 28 * TAU + t * 0.3, r0 = sc * 0.2, r1 = r0 + sc * (0.06 + 0.16 * s.v[j]) * k; p.moveTo(X(x) + Math.cos(a) * r0, Y(y) + Math.sin(a) * r0); p.lineTo(X(x) + Math.cos(a) * r1, Y(y) + Math.sin(a) * r1); } neon(g, p, hsl(h, 100, 64), w * 1.5, k * 0.8, false); luce(g, X(x), Y(y), sc * 0.4, h, 0.3 * k); });
      if (scrive > 0.2) { const px = X(-0.27), py = Y(0.45); for (let i = 0; i < 26; i++) { const q = (t * 0.7 + i / 26) % 1, a = -0.9 - 1.3 * hash(i); luce(g, px + Math.cos(a) * q * sc * 0.9, py + Math.sin(a) * q * sc * 1.1, sc * 0.02 * (1 - q) + 1, 44, (1 - q) * scrive); } }
      g.globalCompositeOperation = 'source-over';
    }
    // petali di calendula che cadono, e alla fine polvere d'oro
    const pet = fra(t, 74, 80); if (pet > 0) { for (let i = 0; i < 70; i++) { const q = (hash(i * 2.2) + t * 0.05 * (0.7 + hash(i))) % 1, x = (hash(i * 6.1) * 1.1 - 0.05) * L + Math.sin(t + i) * L * 0.012, y = q * A * 1.1 - A * 0.05, r = U * 0.009 * (0.6 + hash(i * 3)), a = t * (0.6 + hash(i)) + i; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t * 1.4 + i))); g.globalAlpha = pet * 0.9; g.fillStyle = hsl([26, 44, 330][i % 3], 96, 56); g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r, -r * 0.2, 0, r * 1.2); g.quadraticCurveTo(-r, -r * 0.2, 0, -r); g.fill(); g.restore(); } g.globalAlpha = 1; }
    if (fine > 0) { g.globalCompositeOperation = 'lighter'; luce(g, X(0), Y(-0.2), sc * 1.9 * fine, 42, fine * 0.3); for (let i = 0; i < 150; i++) { const a = hash(i) * TAU, q = (hash(i * 3) + (t - 93) * 0.12) % 1; luce(g, X(0) + Math.cos(a) * q * L * 0.7, Y(-0.2) + Math.sin(a) * q * L * 0.5, w * 4 * (1 - q) + 1, 44, fine * (1 - q)); } omLuce(g, L / 2, A * 0.46, U * 0.4, fra(t, 95.5, 99.5), 44, fine, w * 1.5); g.globalCompositeOperation = 'source-over'; }
    else { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const q = (hash(i * 5.3) + t * 0.03 * (0.5 + hash(i))) % 1; luce(g, L * ((hash(i * 8.1) + 0.02 * Math.sin(t * 0.7 + i)) % 1), A * (1.02 - q), U * 0.005 * (0.5 + hash(i * 2)) * (1 + battito), [42, 320, 185][i % 3], Math.sin(q * Math.PI) * 0.8); } g.globalCompositeOperation = 'source-over'; }
  },
});

// (Shiva è stato tolto il 18/12/2026 su richiesta dell'utente: non rimetterlo. Resta l'attrezzo linguaFuoco in window.DEI, oggi non usato da nessuna scena)
// una lingua di fuoco fatta di luce: base in (x, y), verso l'angolo a, lunga l, larga q
function linguaFuoco(g, x, y, a, l, q, h, t, forza) {
  const co = Math.cos(a), si = Math.sin(a), o = Math.sin(t) * 0.22, P = (u, v) => [x + co * u * l - si * v * q, y + si * u * l + co * v * q];
  for (const [k, hh, li, al] of [[1, h, 50, 0.5], [0.68, h + 20, 58, 0.6], [0.4, h + 36, 78, 0.8]]) { const p = new Path2D(), K = (u, v) => P(u * k, v * k); p.moveTo(...K(0, 0)); p.bezierCurveTo(...K(0.1, -1.1), ...K(0.5, -0.8 + o), ...K(0.62, -0.15 + o)); p.quadraticCurveTo(...K(0.8, 0.3 + o), ...K(1, o * 2.4)); p.bezierCurveTo(...K(0.85, 0.9 + o), ...K(0.2, 1.2), ...K(0, 0)); g.fillStyle = hsl(hh, 100, li, al * forza); g.fill(p); }
}
// gli attrezzi comuni, per le altre storie di questa famiglia (babilonia.js)
window.DEI = { ruotaTela, girata, cieloStelle, acquaSacra, ripresa, fra, tratto, linguaFuoco };
})();
